import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Booking, Role } from '@prisma/client';
import { AuthenticatedUser } from '../auth/jwt.strategy';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller()
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  @Post('bookings')
  @UseGuards(JwtAuthGuard)
  create(
    @Req() request: { user: AuthenticatedUser },
    @Body() dto: CreateBookingDto,
  ): Promise<Booking> {
    return this.service.create(request.user.userId, dto);
  }

  @Get('admin/bookings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  findAll(): Promise<Booking[]> {
    return this.service.findAll();
  }
}
