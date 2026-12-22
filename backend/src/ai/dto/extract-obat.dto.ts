import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ExtractObatDto {
  @IsString({ message: 'Teks catatan harus berupa string' })
  @IsNotEmpty({ message: 'Teks catatan obat tidak boleh kosong' })
  @MinLength(5, { message: 'Teks catatan minimal 5 karakter' })
  @MaxLength(500, { message: 'Teks catatan maksimal 500 karakter' })
  text: string;
}
