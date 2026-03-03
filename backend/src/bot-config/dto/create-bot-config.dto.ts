import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateBotConfigDto {
  @IsString()
  @IsNotEmpty()
  polymarketApiKey: string;

  @IsString()
  @IsNotEmpty()
  polymarketSecret: string;

  @IsString()
  @IsNotEmpty()
  passphrase: string;

  @IsString()
  @IsOptional()
  proxyUrl?: string;
}
