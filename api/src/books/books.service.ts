import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Book, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    genreId?: string,
    search?: string,
    page = 1,
    limit = 20,
  ): Promise<Book[]> {
    const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
    const safeLimit =
      Number.isFinite(limit) && limit > 0 ? Math.min(Math.floor(limit), 100) : 20;

    const where: Prisma.BookWhereInput = {};

    if (genreId && !Number.isNaN(Number(genreId))) {
      where.genreId = Number(genreId);
    }

    if (search && search.trim().length > 0) {
      const term = search.trim();
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { author: { contains: term, mode: 'insensitive' } },
      ];
    }

    return this.prisma.book.findMany({
      where,
      include: { genre: true },
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number): Promise<Book> {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });

    if (!book) {
      throw new NotFoundException(`Book ${id} not found`);
    }

    return book;
  }

  async create(dto: CreateBookDto): Promise<Book> {
    try {
      return await this.prisma.book.create({
        data: {
          title: dto.title.trim(),
          author: dto.author.trim(),
          isbn: dto.isbn.trim(),
          description: dto.description.trim(),
          coverImage: dto.coverImage?.trim(),
          totalCopies: dto.totalCopies,
          availableCopies: dto.totalCopies,
          genreId: dto.genreId,
        },
        include: { genre: true },
      });
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            `A book with ISBN "${dto.isbn}" already exists`,
          );
        }
        if (error.code === 'P2003') {
          throw new NotFoundException(`Genre ${dto.genreId} not found`);
        }
      }
      throw error;
    }
  }

  async update(id: number, dto: UpdateBookDto): Promise<Book> {
    await this.findOne(id);

    try {
      return await this.prisma.book.update({
        where: { id },
        data: {
          ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
          ...(dto.author !== undefined ? { author: dto.author.trim() } : {}),
          ...(dto.isbn !== undefined ? { isbn: dto.isbn.trim() } : {}),
          ...(dto.description !== undefined
            ? { description: dto.description.trim() }
            : {}),
          ...(dto.coverImage !== undefined
            ? { coverImage: dto.coverImage.trim() }
            : {}),
          ...(dto.totalCopies !== undefined
            ? { totalCopies: dto.totalCopies }
            : {}),
          ...(dto.genreId !== undefined ? { genreId: dto.genreId } : {}),
        },
        include: { genre: true },
      });
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            `A book with ISBN "${dto.isbn}" already exists`,
          );
        }
        if (error.code === 'P2003') {
          throw new NotFoundException(`Genre ${dto.genreId} not found`);
        }
      }
      throw error;
    }
  }

  async remove(id: number): Promise<Book> {
    await this.findOne(id);

    return this.prisma.book.delete({
      where: { id },
    });
  }
}