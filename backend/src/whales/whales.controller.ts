import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { WhalesService } from './whales.service';
import { CreateWhaleDto } from './dto/create-whale.dto';
import { UpdateWhaleDto } from './dto/update-whale.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ActiveGuard } from '../auth/active.guard';

@UseGuards(JwtAuthGuard, ActiveGuard)
@Controller('api/whales')
export class WhalesController {
  constructor(private readonly whalesService: WhalesService) {}

  @Post()
  create(@Request() req, @Body() createWhaleDto: CreateWhaleDto) {
    return this.whalesService.create(req.user.userId, createWhaleDto);
  }

  @Get()
  findAll(@Request() req) {
    return this.whalesService.findAll(req.user.userId);
  }

  @Get(':id')
  findOne(@Request() req, @Param('id') id: string) {
    return this.whalesService.findOne(+id, req.user.userId);
  }

  @Patch(':id')
  update(@Request() req, @Param('id') id: string, @Body() updateWhaleDto: UpdateWhaleDto) {
    return this.whalesService.update(+id, req.user.userId, updateWhaleDto);
  }

  @Delete(':id')
  remove(@Request() req, @Param('id') id: string) {
    return this.whalesService.remove(+id, req.user.userId);
  }
}
