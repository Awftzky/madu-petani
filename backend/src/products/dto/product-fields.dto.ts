import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class ProductFieldsDto {
  @IsOptional()
  @IsString()
  category?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  sizeMl?: number | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2_147_483_647)
  priceRupiah?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  @Matches(
    /^(?:https?:\/\/[^\s]+|\/?(?:assets|src\/assets)\/[\w./-]+|\/media\/[a-f0-9]{64}\.(?:png|jpg|webp))$/,
  )
  imagePath?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug?: string | null;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  nectarType?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  origin?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  description?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  imageAlt?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  flavorProfile?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  benefitsAndUsage?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  harvestStory?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  storageInstructions?: string | null;
}
