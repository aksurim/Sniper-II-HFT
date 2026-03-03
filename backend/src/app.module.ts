import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { WhalesModule } from './whales/whales.module';
import { BotConfigModule } from './bot-config/bot-config.module';

@Module({
  imports: [PrismaModule, AuthModule, UsersModule, WhalesModule, BotConfigModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
