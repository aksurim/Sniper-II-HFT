import { Controller, Get, Post, UseGuards, Inject } from '@nestjs/common';
import { AppService } from './app.service';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { AppGateway } from './app.gateway';

@Controller('api')
export class AppController {
  constructor(
    private readonly appService: AppService,
    @Inject(AppGateway) private readonly appGateway: AppGateway,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  getHealth() {
    return {
      status: 'OK',
      timestamp: new Date().toISOString(),
      service: 'Sniper II HFT',
      version: '1.0.0',
    };
  }

  @Post('admin/kill-switch')
  @UseGuards(JwtAuthGuard)
  killSwitch() {
    this.appGateway.broadcastSystemStatus({
      isConnected: false,
      botActive: false,
      message: 'Sistema interrompido pelo usuário',
      timestamp: new Date().toISOString(),
    });

    return {
      success: true,
      message: 'Kill Switch ativado - Sistema interrompido',
      timestamp: new Date().toISOString(),
    };
  }
}

