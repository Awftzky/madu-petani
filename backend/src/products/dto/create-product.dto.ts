import { IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateProductDto {
  @IsString()
  @MinLength(3)
  name!: string;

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
