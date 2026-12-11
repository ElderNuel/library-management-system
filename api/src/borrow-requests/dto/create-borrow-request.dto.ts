import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsOptional,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateBorrowRequestDto {
  @ValidateIf((dto) => dto.bookId !== undefined || !dto.bookIds)
  @IsInt()
  @Min(1)
  bookId?: number;

  @ValidateIf((dto) => dto.bookIds !== undefined)
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  @Min(1, { each: true })
  bookIds?: number[];
}
