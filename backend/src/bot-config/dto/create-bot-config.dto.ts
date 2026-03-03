import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateBotConfigDto {
  @IsString()
  @IsNotEmpty()
  // Onde encontrar: Configurações da Conta -> API Keys na Polymarket
  polymarketApiKey: string;

  @IsString()
  @IsNotEmpty()
  // Onde encontrar: Gerado ao criar uma nova API Key (guarde com segurança!)
  polymarketSecret: string;

  @IsString()
  @IsNotEmpty()
  // Onde encontrar: A senha que você definiu ao criar a API Key
  passphrase: string;

  @IsString()
  @IsOptional()
  // Opcional: URL de proxy para evitar rate limits (ex: http://user:pass@proxy.com:8080)
  proxyUrl?: string;
}
