import { Module } from '@nestjs/common';
import { WatcherService } from './watcher.service';
import { WhalesModule } from '../whales/whales.module';
import { BotConfigModule } from '../bot-config/bot-config.module';
import { HttpModule } from '@nestjs/axios';
import { TechnicalAnalysisModule } from '../technical-analysis/technical-analysis.module';
import { ExecutionModule } from '../execution/execution.module';
import { ExitStrategyModule } from '../exit-strategy/exit-strategy.module';
import { PaperTradingModule } from '../paper-trading/paper-trading.module';

@Module({
  imports: [
    WhalesModule,
    BotConfigModule,
    HttpModule,
    TechnicalAnalysisModule,
    ExecutionModule,
    ExitStrategyModule,
    PaperTradingModule,
  ],
  providers: [WatcherService],
  exports: [WatcherService],
})
export class WatcherModule {}
