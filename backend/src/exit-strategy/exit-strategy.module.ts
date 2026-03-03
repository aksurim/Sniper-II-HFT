import { Module } from '@nestjs/common';
import { ExitStrategyService } from './exit-strategy.service';
import { ExecutionModule } from '../execution/execution.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [ExecutionModule, HttpModule],
  providers: [ExitStrategyService],
  exports: [ExitStrategyService],
})
export class ExitStrategyModule {}
