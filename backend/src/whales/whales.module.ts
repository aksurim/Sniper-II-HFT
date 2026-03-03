import { Module } from '@nestjs/common';
import { WhalesService } from './whales.service';
import { WhalesController } from './whales.controller';
import { UsersModule } from '../users/users.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [UsersModule, PrismaModule],
  controllers: [WhalesController],
  providers: [WhalesService],
  exports: [WhalesService],
})
export class WhalesModule {}
