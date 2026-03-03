import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Configurar CORS para aceitar requisições do Frontend
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',
      'http://localhost:3003',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001',
      'http://127.0.0.1:3002',
      'http://127.0.0.1:3003',
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  const port = process.env.PORT || 3000;

  try {
    await app.listen(port);
    console.log(`\n✅ Backend rodando em http://localhost:${port}\n`);
  } catch (error: any) {
    if (error.code === 'EADDRINUSE') {
      console.error(`\n❌ ERRO: Porta ${port} já está em uso!`);
      console.error(`\nSOLUÇÃO: Execute um desses comandos:\n`);
      console.error(`  1. Parar tudo: Ctrl+C`);
      console.error(`  2. Usar porta alternativa: PORT=3001 npm run start:dev\n`);
      process.exit(1);
    }
    throw error;
  }
}

bootstrap();
