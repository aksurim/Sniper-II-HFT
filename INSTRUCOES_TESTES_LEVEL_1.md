# 🚀 INSTRUÇÕES PARA EXECUTAR OS TESTES LEVEL 1

## ⚠️ REQUISITO CRÍTICO

O **backend DEVE estar rodando** em `http://localhost:3000` ANTES de executar os testes.

---

## 📋 Passo-a-Passo para Execução Correta

### **PASSO 1: Abrir 2 Terminais**

Você precisa de **dois terminais paralelos**:
- **Terminal 1**: Para rodar o backend
- **Terminal 2**: Para rodar os testes

### **PASSO 2: No Terminal 1 - Iniciar o Backend**

```bash
cd D:\Aksurim_Software\projetos\sniper_II_HFT\backend

# Primeiro, compilar (importante!)
npm run build

# Depois, rodar em desenvolvimento
npm run start:dev
```

**Você deve ver algo assim:**
```
[Nest] 12345  - 03/03/2026, 12:30:00 PM     LOG [NestFactory] Starting Nest application...
[Nest] 12345  - 03/03/2026, 12:30:05 PM     LOG [InstanceLoader] AppGateway {+0ms}
[Nest] 12345  - 03/03/2026, 12:30:10 PM     LOG [InstanceLoader] PrismaService {+2ms}
[Nest] 12345  - 03/03/2026, 12:30:15 PM     LOG Listen on port 3000
✓ Application successfully started
```

**NÃO continue até ver essa mensagem!**

### **PASSO 3: No Terminal 2 - Validar Conexão**

```bash
# Validar que o backend está respondendo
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

### **PASSO 4: No Terminal 2 - Executar os Testes**

```bash
cd D:\Aksurim_Software\projetos\sniper_II_HFT\backend

npm run test:level-1
```

---

## 📊 O que Esperar

Se tudo estiver correto, você verá:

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

## 🔧 Se Falhar

### Possível Erro 1: "Connection Refused"
**Causa**: Backend não está rodando na porta 3000

**Solução**:
1. Verificar se Terminal 1 está com `npm run start:dev` rodando
2. Ver se há mensagem de erro no Terminal 1
3. Tentar `curl http://localhost:3000/api/health`

### Possível Erro 2: "EADDRINUSE: address already in use :::3000"
**Causa**: Outra aplicação está usando a porta 3000

**Solução**:
```bash
# Windows - Encontrar e matar processo na porta 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Depois rodar npm run start:dev novamente
```

### Possível Erro 3: "Cannot find module..."
**Causa**: Faltam dependências

**Solução**:
```bash
cd backend
npm install
npm run build
npm run start:dev
```

---

## ✅ Checklist Antes de Rodar

- [ ] Backend compilou sem erros (`npm run build`)
- [ ] Database foi sincronizada (`npm run db:push`)
- [ ] Dados de teste foram inseridos (`npm run seed`)
- [ ] Terminal 1 está rodando `npm run start:dev`
- [ ] Terminal 1 mostra "✓ Application successfully started"
- [ ] `curl http://localhost:3000/api/health` retorna JSON

---

## 📞 Debugging

Se algo dar errado, verifique:

**Terminal 1 (Backend)**:
- Há mensagens de erro vermelhas?
- Está escutando na porta 3000?
- Database conectou corretamente?

**Terminal 2 (Testes)**:
- Consegue fazer `curl http://localhost:3000/api/health`?
- Há timeout de conexão?
- Token JWT está sendo gerado?

---

## 🎯 Próximo Passo

Depois que **todos os 12 testes passarem**, você estará pronto para:
- LEVEL 2: Testes de Lógica de Negócio (P&L, isolamento)
- LEVEL 3: Testes de Integração (fluxos completos)
- E assim por diante...

---

**BOA SORTE! 🚀**

