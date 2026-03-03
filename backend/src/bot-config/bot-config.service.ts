import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBotConfigDto } from './dto/create-bot-config.dto';
import { UpdateBotConfigDto } from './dto/update-bot-config.dto';

@Injectable()
export class BotConfigService {
  constructor(private prisma: PrismaService) {}

  async createOrUpdate(userId: number, createBotConfigDto: CreateBotConfigDto) {
    // Verifica se já existe configuração para este usuário
    const existingConfig = await this.prisma.botConfig.findUnique({
      where: { userId },
    });

    if (existingConfig) {
      return this.prisma.botConfig.update({
        where: { userId },
        data: createBotConfigDto,
      });
    }

    return this.prisma.botConfig.create({
      data: {
        ...createBotConfigDto,
        userId,
      },
    });
  }

  async findOne(userId: number) {
    return this.prisma.botConfig.findUnique({
      where: { userId },
    });
  }

  async remove(userId: number) {
    return this.prisma.botConfig.delete({
      where: { userId },
    });
  }
}
