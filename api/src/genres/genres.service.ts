import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Genre, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGenreDto } from './dto/create-genre.dto';
import { UpdateGenreDto } from './dto/update-genre.dto';

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Genre[]> {
    return this.prisma.genre.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number): Promise<Genre> {
    const genre = await this.prisma.genre.findUnique({
      where: { id },
      include: { books: true },
    });

    if (!genre) {
      throw new NotFoundException(`Genre ${id} not found`);
    }

    return genre;
  }

  async create(dto: CreateGenreDto): Promise<Genre> {
    const cleanName = dto.name.trim();
    const slug = dto.slug?.trim() ? toSlug(dto.slug) : toSlug(cleanName);

    try {
      return await this.prisma.genre.create({
        data: {
          name: cleanName,
          slug,
        },
      });
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(`Genre "${cleanName}" already exists`);
      }
      throw error;
    }
  }

  async update(id: number, dto: UpdateGenreDto): Promise<Genre> {
    await this.findOne(id);

    const nextName = dto.name?.trim();
    const nextSlug = dto.slug?.trim()
      ? toSlug(dto.slug)
      : nextName
        ? toSlug(nextName)
        : undefined;

    try {
      return await this.prisma.genre.update({
        where: { id },
        data: {
          ...(nextName !== undefined ? { name: nextName } : {}),
          ...(nextSlug !== undefined ? { slug: nextSlug } : {}),
        },
      });
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Genre "${nextName ?? dto.name}" already exists`,
        );
      }
      throw error;
    }
  }

  async remove(id: number): Promise<Genre> {
    await this.findOne(id);

    return this.prisma.genre.delete({
      where: { id },
    });
  }
}