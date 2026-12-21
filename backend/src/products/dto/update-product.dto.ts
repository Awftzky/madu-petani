import {
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { ProductFieldsDto } from './product-fields.dto.js';

export class UpdateProductDto extends ProductFieldsDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  @Matches(/\S[\s\S]+\S/)
  name?: string;
}
