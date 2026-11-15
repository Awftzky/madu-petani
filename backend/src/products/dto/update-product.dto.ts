import {
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';

export class UpdateProductDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MinLength(3)
  name?: string;

  @IsOptional()
  @IsString()
  category?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  sizeMl?: number | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  priceRupiah?: number | null;

  @IsOptional()
  @IsString()
  imagePath?: string | null;
}
