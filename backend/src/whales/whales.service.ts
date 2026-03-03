import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWhaleDto } from './dto/create-whale.dto';
import { UpdateWhaleDto } from './dto/update-whale.dto';

@Injectable()
export class WhalesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, createWhaleDto: CreateWhaleDto) {
    return this.prisma.whale.create({
      data: {
        ...createWhaleDto,
        userId,
      },
    });
  }

  async findAll(userId: number) {
    return this.prisma.whale.findMany({
      where: { userId },
    });
  }

  // Novo método para o Watcher buscar todas as baleias ativas do sistema
  async findAllActive() {
    return this.prisma.whale.findMany({
      where: { isEnabled: true },
      include: { user: true }, // Inclui dados do usuário para verificar licença/config
    });
  }

  async findOne(id: number, userId: number) {
    return this.prisma.whale.findFirst({
      where: { id, userId },
    });
  }

  async update(id: number, userId: number, updateWhaleDto: UpdateWhaleDto) {
    const whale = await this.prisma.whale.findFirst({
      where: { id, userId },
    });

    if (!whale) {
      throw new Error('Whale not found or access denied');
    }

    return this.prisma.whale.update({
      where: { id },
      data: updateWhaleDto,
    });
  }

  async remove(id: number, userId: number) {
    const whale = await this.prisma.whale.findFirst({
      where: { id, userId },
    });

    if (!whale) {
      throw new Error('Whale not found or access denied');
    }

    return this.prisma.whale.delete({
      where: { id },
    });
  }
}
