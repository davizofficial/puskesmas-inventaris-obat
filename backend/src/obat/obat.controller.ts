import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateObatDto, UpdateObatDto } from './dto/obat.dto';
import { ObatService } from './obat.service';

@Controller('obat')
@UseGuards(JwtAuthGuard)
export class ObatController {
  constructor(private readonly obatService: ObatService) {}

  @Get()
  findAll() {
    return this.obatService.findAll();
  }

  @Post()
  create(@Body() dto: CreateObatDto) {
    return this.obatService.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateObatDto) {
    return this.obatService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.obatService.remove(id);
  }
}
