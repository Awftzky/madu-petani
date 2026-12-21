import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsInt, IsObject, IsOptional, Min, ValidateNested } from 'class-validator';
import { CompanyProfileDto } from '../../company/company-profile.dto.js';
import { CreateProductDto } from './create-product.dto.js';

class CatalogItemDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  id?: number;

  @IsObject()
  @ValidateNested()
  @Type(() => CreateProductDto)
  product!: CreateProductDto;
}

export class ImportCatalogDto {
  @IsArray()
  @ArrayMaxSize(200)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => CatalogItemDto)
  products!: CatalogItemDto[];

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => CompanyProfileDto)
  profile?: CompanyProfileDto;
}
