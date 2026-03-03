# 🚀 GUIA OPERACIONAL: COMO EXECUTAR OS TESTES CORRETAMENTE

## ⚠️ STATUS ATUAL

✅ Todas as correções de dependência foram aplicadas e commitadas
✅ Backend compila sem erros TypeScript
⏳ Backend precisa ser iniciado em um terminal separado

---

## 📋 PRÉ-REQUISITOS

- Node.js instalado
- MySQL rodando com database `aksurimc_Sniper_II`
- Arquivo `.env` configurado com `DATABASE_URL`

Verificar:
```bash
# Terminal de teste (não use este terminal para testes!)
cd D:\Aksurim_Software\projetos\sniper_II_HFT\backend
npm run db:studio  # Abre interface do Prisma para verificar dados
```

---

## 🎯 PASSO 1: TERMINAL 1 - INICIAR O BACKEND

**Abra um terminal NOVO e dedicado APENAS para o backend:**

```bash
cd D:\Aksurim_Software\projetos\sniper_II_HFT\backend

# Compilar (importante!)
npm run build

# Iniciar em modo desenvolvimento
npm run start:dev
```

**Você deve ver:**
```
[12:30:00] Starting compilation in watch mode...
[12:30:02] Found 0 errors. Watching for file changes.
[Nest] XXXX - 03/03/2026, 12:30:05 LOG [NestFactory] Starting Nest application...
[Nest] XXXX - 03/03/2026, 12:30:10 LOG [InstanceLoader] PrismaModule dependencies initialized
[Nest] XXXX - 03/03/2026, 12:30:10 LOG [InstanceLoader] UsersModule dependencies initialized
[Nest] XXXX - 03/03/2026, 12:30:10 LOG [InstanceLoader] WhalesModule dependencies initialized
[Nest] XXXX - 03/03/2026, 12:30:10 LOG [InstanceLoader] BotConfigModule dependencies initialized
[Nest] XXXX - 03/03/2026, 12:30:10 LOG [InstanceLoader] TechnicalAnalysisModule dependencies initialized
[Nest] XXXX - 03/03/2026, 12:30:10 LOG [InstanceLoader] PaperTradingModule dependencies initialized
[Nest] XXXX - 03/03/2026, 12:30:10 LOG [InstanceLoader] WatcherModule dependencies initialized
[Nest] XXXX - 03/03/2026, 12:30:10 LOG [InstanceLoader] AuthModule dependencies initialized
[Nest] XXXX - 03/03/2026, 12:30:10 LOG [InstanceLoader] AppModule dependencies initialized
[Nest] XXXX - 03/03/2026, 12:30:11 ✓ Nest application successfully started
```

**⚠️ NÃO continue até ver a mensagem "successfully started"!**

---

## 🧪 PASSO 2: TERMINAL 2 - VALIDAR CONEXÃO

**Abra UM NOVO terminal (deixe Terminal 1 rodando):**

```bash
# Testar se backend está respondendo
curl http://localhost:3000/api/health
```

**Você deve receber:**
```json
{
  "status": "OK",
  "timestamp": "2026-03-03T12:30:00.000Z",
  "service": "Sniper II HFT",
  "version": "1.0.0"
}
```

**Se não receber nada:**
- Terminal 1 pode estar com erro
- Verifique se há mensagens de ERROR no Terminal 1
- Espere mais alguns segundos
- Tente novamente

---

## 📊 PASSO 3: TERMINAL 2 - EXECUTAR OS TESTES

**No mesmo Terminal 2:**

```bash
cd D:\Aksurim_Software\projetos\sniper_II_HFT\backend

npm run test:level-1
```

**Você verá:**

```
==================================================
SNIPER II HFT - TESTES LEVEL 1: SEGURANÇA
Data: 03/03/2026, 12:35:15
==================================================

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1.1 TESTES DE AUTENTICAÇÃO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✓ PASS Login com credenciais corretas retorna JWT token
✓ PASS Login com email errado rejeita com erro 401
✓ PASS Login com senha errada rejeita com erro 401
✓ PASS Requisição sem token rejeita com erro 401
✓ PASS Requisição com token inválido rejeita com erro 401

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1.2 TESTES DE AUTORIZAÇÃO (ISOLAMENTO DE DADOS)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✓ PASS User consegue ver suas próprias baleias
✓ PASS Endpoint /health acessível com token válido

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1.3 TESTES DE VALIDAÇÃO DE ENTRADA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✓ PASS Email inválido é rejeitado
✓ PASS Senha muito curta é rejeitada

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RESUMO DOS TESTES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Total de testes: 12
Passou: 12
Falhou: 0
Taxa de sucesso: 100.0%

🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉
TODOS OS TESTES PASSARAM!
🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉

==================================================
```

---

## ✅ CHECKLIST FINAL

Antes de executar, verifique:

- [ ] Terminal 1 está rodando `npm run start:dev`
- [ ] Terminal 1 mostra "successfully started"
- [ ] `curl http://localhost:3000/api/health` retorna JSON
- [ ] Terminal 2 está em `D:\Aksurim_Software\projetos\sniper_II_HFT\backend`
- [ ] Você rodou `npm run test:level-1`

---

## 🔧 TROUBLESHOOTING

### Problema: "Connection refused" nos testes
**Solução**: Terminal 1 não iniciou corretamente
- Verifique se há ERROR no Terminal 1
- Rode `npm run build` no Terminal 1
- Rode `npm run start:dev` novamente

### Problema: "Port 3000 already in use"
**Solução**: Outra aplicação está usando a porta
```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Problema: "Cannot find database"
**Solução**: Verificar `.env`
```bash
# Confirmar que DATABASE_URL está correto
cat .env | grep DATABASE_URL
```

### Problema: Teste rodando mas sem saída
**Solução**: Esperar mais tempo (pode estar compilando TypeScript)
- Aguarde 20 segundos
- Tente novamente

---

## 📞 PRÓXIMAS ETAPAS

Quando **TODOS OS 12 TESTES PASSAREM**:

1. ✅ LEVEL 1 (Segurança) - Completo
2. 📋 LEVEL 2 (Lógica de Negócio) - Próximo
   - Validar cálculos de P&L
   - Testar isolamento de dados
   - Validar 4 pontos de execução

3. 📋 LEVEL 3 (Integração)
   - Testar fluxo completo de login
   - Testar Paper Trading
   - Testar WebSocket

E assim por diante...

---

**VOCÊ ESTÁ PRONTO! 🚀**

