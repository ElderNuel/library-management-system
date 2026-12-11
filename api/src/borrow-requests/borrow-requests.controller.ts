import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { BorrowRequest, Role } from '@prisma/client';
import { AuthenticatedUser } from '../auth/jwt.strategy';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';

@Controller()
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  @Post('borrow-requests')
  @UseGuards(JwtAuthGuard)
  create(
    @Req() request: { user: AuthenticatedUser },
    @Body() dto: CreateBorrowRequestDto,
  ): Promise<BorrowRequest[]> {
    return this.service.create(request.user.userId, dto);
  }

  @Get('admin/borrow-requests')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  findAll(): Promise<BorrowRequest[]> {
    return this.service.findAll();
  }

  @Patch('admin/borrow-requests/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  updateAdmin(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ): Promise<BorrowRequest> {
    return this.service.update(id, dto);
  }

  @Patch('borrow-requests/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ): Promise<BorrowRequest> {
    return this.service.update(id, dto);
  }
}
