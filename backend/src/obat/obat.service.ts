import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateObatDto, UpdateObatDto } from './dto/obat.dto';

@Injectable()
export class ObatService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.obat.findMany({
      orderBy: { id: 'desc' },
    });
  }

  async create(dto: CreateObatDto) {
    const existing = await this.prisma.obat.findUnique({
      where: { kodeObat: dto.kodeObat },
    });
    if (existing) {
      throw new BadRequestException('Kode obat sudah terdaftar');
    }

    return this.prisma.obat.create({
      data: {
        kodeObat: dto.kodeObat,
        namaObat: dto.namaObat,
        kategori: dto.kategori,
        stok: dto.stok,
        satuan: dto.satuan,
        kedaluwarsa: new Date(dto.kedaluwarsa),
      },
    });
  }

  async update(id: number, dto: UpdateObatDto) {
    const existing = await this.prisma.obat.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Obat dengan ID ${id} tidak ditemukan`);
    }

    return this.prisma.obat.update({
      where: { id },
      data: {
        ...dto,
        ...(dto.kedaluwarsa ? { kedaluwarsa: new Date(dto.kedaluwarsa) } : {}),
      },
    });
  }

  async remove(id: number) {
    const existing = await this.prisma.obat.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Obat dengan ID ${id} tidak ditemukan`);
    }

    await this.prisma.obat.delete({ where: { id } });
    return { message: 'Data obat berhasil dihapus' };
  }
}
