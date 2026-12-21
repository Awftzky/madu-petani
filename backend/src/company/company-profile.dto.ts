import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';

class TrustPillarDto {
  @IsString()
  @MaxLength(300)
  title!: string;

  @IsString()
  @MaxLength(6000)
  description!: string;
}

class TestimonialDto {
  @IsString()
  @MaxLength(300)
  customerName!: string;

  @IsString()
  @MaxLength(300)
  variantBought!: string;

  @IsString()
  @MaxLength(6000)
  quote!: string;
}

export class CompanyProfileDto {
  @IsOptional()
  @IsString()
  @Matches(/^628\d{7,12}$/)
  whatsappNumber?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  brandName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  announcementText?: string;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  whatsappTemplate?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  @Matches(/^https:\/\/(?:www\.)?instagram\.com\/[^\s]+$/)
  instagramUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  heroTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  heroSubtitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  @Matches(
    /^(?:https?:\/\/[^\s]+|\/?(?:assets|src\/assets)\/[\w./-]+|\/media\/[a-f0-9]{64}\.(?:png|jpg|webp))$/,
  )
  heroImageUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  heroImageAlt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  brandOverview?: string;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  aboutTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  @Matches(
    /^(?:https?:\/\/[^\s]+|\/?(?:assets|src\/assets)\/[\w./-]+|\/media\/[a-f0-9]{64}\.(?:png|jpg|webp))$/,
  )
  aboutImageUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  aboutImageAlt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  brandStory?: string;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  vision?: string;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  values?: string;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  addressText?: string;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  operatingHours?: string;

  @IsOptional()
  @IsString()
  @MaxLength(6000)
  trustSectionTitle?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => TrustPillarDto)
  trustPillars?: TrustPillarDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => TestimonialDto)
  testimonials?: TestimonialDto[];
}
