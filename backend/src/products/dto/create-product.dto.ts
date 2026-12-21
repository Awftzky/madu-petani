import { IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { ProductFieldsDto } from './product-fields.dto.js';

export class CreateProductDto extends ProductFieldsDto {
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  @Matches(/\S[\s\S]+\S/)
  name!: string;
}
