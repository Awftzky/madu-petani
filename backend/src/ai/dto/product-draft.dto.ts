import { IsString, Matches, MaxLength } from 'class-validator';

export class ProductDraftDto {
  @IsString({ message: 'Catatan produk harus berupa teks.' })
  @Matches(/\S[\s\S]+\S/, { message: 'Catatan produk minimal 3 karakter.' })
  @MaxLength(500, { message: 'Catatan produk paling panjang 500 karakter.' })
  notes!: string;
}
