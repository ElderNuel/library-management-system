import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowRequest, BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const allowedTransitions: Record<BorrowStatus, BorrowStatus[]> = {
  [BorrowStatus.REQUESTED]: [BorrowStatus.APPROVED, BorrowStatus.CANCELLED],
  [BorrowStatus.APPROVED]: [
    BorrowStatus.BORROWED,
    BorrowStatus.CANCELLED,
  ],
  [BorrowStatus.BORROWED]: [BorrowStatus.RETURNED, BorrowStatus.OVERDUE],
  [BorrowStatus.OVERDUE]: [BorrowStatus.RETURNED, BorrowStatus.CANCELLED],
  [BorrowStatus.RETURNED]: [],
  [BorrowStatus.CANCELLED]: [],
};

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    userId: number,
    dto: CreateBorrowRequestDto,
  ): Promise<BorrowRequest[]> {
    const bookIds = dto.bookIds ?? (dto.bookId ? [dto.bookId] : []);
    if (bookIds.length === 0) {
      throw new BadRequestException('A bookId or bookIds is required');
    }

    const uniqueBookIds = [...new Set(bookIds)];
    const books = await this.prisma.book.findMany({
      where: { id: { in: uniqueBookIds } },
    });
    const foundIds = new Set(books.map((book) => book.id));
    const missingId = uniqueBookIds.find((id) => !foundIds.has(id));
    if (missingId !== undefined) {
      throw new NotFoundException(`Book ${missingId} not found`);
    }

    return this.prisma.$transaction(
      books.map((book) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId: book.id,
            bookTitle: book.title,
            bookAuthor: book.author,
          },
        }),
      ),
    );
  }

  findAll(): Promise<BorrowRequest[]> {
    return this.prisma.borrowRequest.findMany({
      include: { user: true, book: true },
      orderBy: { requestDate: 'desc' },
    });
  }

  async findOne(id: number): Promise<BorrowRequest> {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: { user: true, book: true },
    });
    if (!request) {
      throw new NotFoundException(`Borrow request ${id} not found`);
    }
    return request;
  }

  async update(
    id: number,
    dto: UpdateBorrowRequestDto,
  ): Promise<BorrowRequest> {
    const request = await this.findOne(id);
    if (!allowedTransitions[request.status].includes(dto.status)) {
      throw new BadRequestException(
        `Cannot change borrow request status from ${request.status} to ${dto.status}`,
      );
    }

    let dueDate = request.dueDate;
    if (dto.dueDate) {
      dueDate = new Date(dto.dueDate);
      if (Number.isNaN(dueDate.getTime())) {
        throw new BadRequestException('Invalid dueDate');
      }
    }

    if (
      dto.status === BorrowStatus.BORROWED &&
      !dueDate
    ) {
      throw new BadRequestException(
        'dueDate is required when marking a request as BORROWED',
      );
    }

    let fineAmount = 0;
    let returnDate: Date | undefined;

    if (dto.status === BorrowStatus.RETURNED) {
      if (!dueDate) {
        throw new BadRequestException(
          'dueDate is required before a borrow request can be returned',
        );
      }
      returnDate = new Date();
      fineAmount = calculateFine(dueDate, returnDate);
    } else if (dto.status === BorrowStatus.OVERDUE) {
      fineAmount = request.fineAmount;
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        ...(dueDate ? { dueDate } : {}),
        ...(returnDate ? { returnDate } : {}),
        fineAmount,
      },
    });
  }
}
