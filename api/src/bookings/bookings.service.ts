import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Booking } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto): Promise<Booking> {
    const date = new Date(dto.date);
    let startTime = new Date(dto.startTime);
    let endTime = new Date(dto.endTime);

    if (
      dto.startTime.match(/^\d{2}:\d{2}$/) &&
      dto.endTime.match(/^\d{2}:\d{2}$/)
    ) {
      startTime = new Date(`${dto.date}T${dto.startTime}:00.000Z`);
      endTime = new Date(`${dto.date}T${dto.endTime}:00.000Z`);
    }

    if (
      Number.isNaN(date.getTime()) ||
      Number.isNaN(startTime.getTime()) ||
      Number.isNaN(endTime.getTime())
    ) {
      throw new BadRequestException('Invalid booking date or time');
    }
    if (startTime >= endTime) {
      throw new BadRequestException('startTime must be before endTime');
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });
    if (!space) {
      throw new NotFoundException(`Space ${dto.spaceId} not found`);
    }

    const normalizedDate = new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
    );
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date: normalizedDate,
        status: 'CONFIRMED',
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (conflict) {
      throw new ConflictException(
        'This space is already booked for that time',
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: normalizedDate,
        startTime,
        endTime,
        status: 'CONFIRMED',
      },
    });
  }

  findAll(): Promise<Booking[]> {
    return this.prisma.booking.findMany({
      include: { user: true, space: true },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }
}
