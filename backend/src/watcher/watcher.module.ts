import { Module } from '@nestjs/common';
import { WatcherService } from './watcher.service';
import { WhalesModule } from '../whales/whales.module';
import { BotConfigModule } from '../bot-config/bot-config.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [WhalesModule, BotConfigModule, HttpModule],
  providers: [WatcherService],
  exports: [WatcherService],
})
export class WatcherModule {}
