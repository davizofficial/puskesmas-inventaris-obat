import { IsDateString, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateObatDto {
  @IsString()
  @IsNotEmpty({ message: 'Kode obat wajib diisi' })
  kodeObat: string;

  @IsString()
  @IsNotEmpty({ message: 'Nama obat wajib diisi' })
  namaObat: string;

  @IsString()
  @IsNotEmpty({ message: 'Kategori wajib diisi' })
  kategori: string;

  @IsInt({ message: 'Stok harus berupa bilangan bulat' })
  @Min(0, { message: 'Stok tidak boleh kurang dari 0' })
  stok: number;

  @IsString()
  @IsNotEmpty({ message: 'Satuan wajib diisi' })
  satuan: string;

  @IsDateString({}, { message: 'Format tanggal kedaluwarsa harus ISO (YYYY-MM-DD)' })
  kedaluwarsa: string;
}

export class UpdateObatDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  kodeObat?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  namaObat?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  kategori?: string;

  @IsOptional()
  @IsInt({ message: 'Stok harus berupa bilangan bulat' })
  @Min(0, { message: 'Stok tidak boleh kurang dari 0' })
  stok?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  satuan?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Format tanggal kedaluwarsa harus ISO (YYYY-MM-DD)' })
  kedaluwarsa?: string;
}
