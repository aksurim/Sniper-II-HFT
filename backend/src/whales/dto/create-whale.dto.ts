import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateWhaleDto {
  @IsString()
  @IsNotEmpty()
  address: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsNumber()
  @IsOptional()
  maxSharePrice?: number;

  @IsNumber()
  @IsOptional()
  marketAgeLimitSec?: number;

  @IsNumber()
  @IsNotEmpty()
  betAmount: number;

  @IsNumber()
  @IsNotEmpty()
  targetProfitPct: number;

  @IsNumber()
  @IsOptional()
  stopLossTimeout?: number;

  @IsString()
  @IsNotEmpty()
  allowedAssets: string;

  @IsBoolean()
  @IsOptional()
  isEnabled?: boolean;
}
