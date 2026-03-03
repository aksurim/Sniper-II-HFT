import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { PaperTradingService } from './paper-trading.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/paper-trading')
@UseGuards(JwtAuthGuard)
export class PaperTradingController {
  constructor(private paperTradingService: PaperTradingService) {}

  @Get('whale/:whaleId/stats')
  getWhaleStats(@Param('whaleId') whaleId: string) {
    return this.paperTradingService.getWhaleStatistics(parseInt(whaleId));
  }

  @Get('whale/:whaleId/history')
  getWhaleHistory(@Param('whaleId') whaleId: string) {
    return this.paperTradingService.getWhaleTradeHistory(parseInt(whaleId));
  }

  @Get('all-stats')
  getAllWhalesStats() {
    return this.paperTradingService.getAllWhalesStatistics();
  }

  @Get('report')
  getSimulationReport() {
    return this.paperTradingService.getSimulationReport();
  }

  @Post('reset/:whaleId')
  resetWhale(@Param('whaleId') whaleId: string) {
    this.paperTradingService.resetWhaleHistory(parseInt(whaleId));
    return { message: `Histórico da baleia ${whaleId} resetado` };
  }

  @Post('reset-all')
  resetAll() {
    this.paperTradingService.resetAll();
    return { message: 'TODO o histórico de simulação foi resetado' };
  }
}

