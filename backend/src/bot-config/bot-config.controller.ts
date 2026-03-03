import { Controller, Get, Post, Body, Delete, UseGuards, Request } from '@nestjs/common';
import { BotConfigService } from './bot-config.service';
import { CreateBotConfigDto } from './dto/create-bot-config.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ActiveGuard } from '../auth/active.guard';

@UseGuards(JwtAuthGuard, ActiveGuard)
@Controller('api/bot-config')
export class BotConfigController {
  constructor(private readonly botConfigService: BotConfigService) {}

  @Post()
  createOrUpdate(@Request() req, @Body() createBotConfigDto: CreateBotConfigDto) {
    return this.botConfigService.createOrUpdate(req.user.userId, createBotConfigDto);
  }

  @Get()
  findOne(@Request() req) {
    return this.botConfigService.findOne(req.user.userId);
  }

  @Delete()
  remove(@Request() req) {
    return this.botConfigService.remove(req.user.userId);
  }
}
