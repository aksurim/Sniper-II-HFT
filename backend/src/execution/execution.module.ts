import { Module } from '@nestjs/common';
import { ExecutionService } from './execution.service';
import { BotConfigModule } from '../bot-config/bot-config.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [BotConfigModule, HttpModule],
  providers: [ExecutionService],
  exports: [ExecutionService],
})
export class ExecutionModule {}
