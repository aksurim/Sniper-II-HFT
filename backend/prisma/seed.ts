import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...\n');

  // Deletar dados existentes (para testes)
  await prisma.log.deleteMany();
  await prisma.whale.deleteMany();
  await prisma.botConfig.deleteMany();
  await prisma.user.deleteMany();
  console.log('✓ Banco de dados limpo');

  // Criar usuário de teste
  const hashedPassword = await bcrypt.hash('senha123', 10);

  const testUser = await prisma.user.create({
    data: {
      email: 'teste@sniper.com',
      password: hashedPassword,
      isActive: true,
      licenseExpiredAt: null,
    },
  });

  console.log(`✓ Usuário criado: ${testUser.email}`);

  // Criar configuração de API
  const botConfig = await prisma.botConfig.create({
    data: {
      userId: testUser.id,
      polymarketApiKey: 'test_api_key_12345',
      polymarketSecret: 'test_secret_67890',
      passphrase: 'test_passphrase',
      proxyUrl: null,
    },
  });

  console.log(`✓ Configuração de API criada`);

  // Criar baleias de teste
  const whale1 = await prisma.whale.create({
    data: {
      userId: testUser.id,
      address: '0x742d35Cc6634C0532925a3b844Bc91e3cA2bEb3c',
      name: 'Baleia Trump',
      maxSharePrice: 0.35,
      marketAgeLimitSec: 60,
      betAmount: 100,
      targetProfitPct: 10,
      stopLossTimeout: 30,
      allowedAssets: 'BTC,ETH,TRUMP',
      isEnabled: true,
    },
  });

  const whale2 = await prisma.whale.create({
    data: {
      userId: testUser.id,
      address: '0x1234567890123456789012345678901234567890',
      name: 'Baleia Bitcoin',
      maxSharePrice: 0.40,
      marketAgeLimitSec: 90,
      betAmount: 150,
      targetProfitPct: 15,
      stopLossTimeout: 45,
      allowedAssets: 'BTC,ETH',
      isEnabled: true,
    },
  });

  const whale3 = await prisma.whale.create({
    data: {
      userId: testUser.id,
      address: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
      name: 'Baleia Ethereum',
      maxSharePrice: 0.30,
      marketAgeLimitSec: 45,
      betAmount: 80,
      targetProfitPct: 8,
      stopLossTimeout: 20,
      allowedAssets: 'ETH,USDC',
      isEnabled: true,
    },
  });

  console.log(`✓ 3 baleias de teste criadas`);

  // Criar alguns logs de exemplo
  await prisma.log.create({
    data: {
      userId: testUser.id,
      message: '[SISTEMA] Sniper II HFT inicializado com sucesso',
      type: 'INFO',
      metadata: {},
    },
  });

  await prisma.log.create({
    data: {
      userId: testUser.id,
      message: '[ANÁLISE] Baleia Trump - RSI em 45, Pullback 4.2%, condições ideais.',
      type: 'ANALYSIS',
      metadata: {
        rsi: 45.2,
        sma: 0.38,
        pullback: 4.2,
        whaleName: 'Baleia Trump',
      },
    },
  });

  await prisma.log.create({
    data: {
      userId: testUser.id,
      message: '[TRADE] Compra simulada executada para Baleia Trump a 0.32 USDC',
      type: 'SUCCESS',
      metadata: {
        whaleId: whale1.id,
        whaleName: 'Baleia Trump',
        price: 0.32,
      },
    },
  });

  console.log(`✓ 3 logs de exemplo criados`);

  console.log('\n✅ Seed completado com sucesso!');
  console.log('\n📋 Dados de Teste:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`Email:    teste@sniper.com`);
  console.log(`Senha:    senha123`);
  console.log(`User ID:  ${testUser.id}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('\n🐋 Baleias Criadas:');
  console.log(`1. ${whale1.name} (ID: ${whale1.id})`);
  console.log(`2. ${whale2.name} (ID: ${whale2.id})`);
  console.log(`3. ${whale3.name} (ID: ${whale3.id})`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main()
  .catch((e) => {
    console.error('❌ Erro durante seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

