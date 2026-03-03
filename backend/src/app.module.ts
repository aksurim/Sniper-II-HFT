import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AppGateway } from './app.gateway';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { WhalesModule } from './whales/whales.module';
import { BotConfigModule } from './bot-config/bot-config.module';
import { WatcherModule } from './watcher/watcher.module';
import { ExecutionModule } from './execution/execution.module';
import { ExitStrategyModule } from './exit-strategy/exit-strategy.module';
import { TechnicalAnalysisModule } from './technical-analysis/technical-analysis.module';
import { PaperTradingModule } from './paper-trading/paper-trading.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UsersModule,
    WhalesModule,
    BotConfigModule,
    WatcherModule,
    ExecutionModule,
    ExitStrategyModule,
    TechnicalAnalysisModule,
    PaperTradingModule,
  ],
  controllers: [AppController],
  providers: [AppService, AppGateway],
})
export class AppModule {}
