import { Module } from '@nestjs/common';
import { PriceTrackerService } from './price-tracker.service';
import { TechnicalAnalysisService } from './technical-analysis.service';
import { ExecutionDecisionEngine } from './execution-decision.engine';

@Module({
  providers: [PriceTrackerService, TechnicalAnalysisService, ExecutionDecisionEngine],
  exports: [PriceTrackerService, TechnicalAnalysisService, ExecutionDecisionEngine],
})
export class TechnicalAnalysisModule {}

