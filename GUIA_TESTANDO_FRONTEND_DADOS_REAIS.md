# 🚀 GUIA: TESTANDO O FRONTEND COM DADOS REAIS

## ✅ PRÉ-REQUISITOS

Verifique se você tem:
- [x] Backend rodando em http://localhost:3000
- [x] Database sincronizado
- [x] Dados de teste inseridos (seed script)
- [x] Frontend compilado (sem erros)

---

## 📋 PASSO-A-PASSO PARA TESTAR

### **PASSO 1: Iniciar o Frontend**

```bash
cd D:\Aksurim_Software\projetos\sniper_II_HFT\frontend
npm start
```

**Esperado**:
- Abre automaticamente http://localhost:3000 (ou 3001 se 3000 estiver em uso)
- Você vê a tela de **LOGIN**

---

### **PASSO 2: Fazer Login**

**Credenciais de Teste:**
```
Email: teste@sniper.com
Senha: senha123
```

**O que testar:**
- [ ] Digite o email corretamente → Sem erro
- [ ] Digite a senha corretamente → Sem erro
- [ ] Clique em "Entrar"
- [ ] **Esperado**: Redireciona para `/dashboard` e mostra "Bem-vindo, teste@sniper.com"

**Se falhar:**
- Verificar se backend está rodando (`npm run start:dev` no backend)
- Verificar console do navegador (F12 → Console)
- Verificar se dados de teste existem (`npm run seed` no backend)

---

### **PASSO 3: Explorar o Dashboard**

Após fazer login, você verá:

#### ✅ Navbar (Topo)
- [ ] Seu email exibido
- [ ] Links para: Dashboard, Paper Trading, Configuração
- [ ] Botão de Logout

#### ✅ Sidebar (Esquerda)
- [ ] Menu de navegação
- [ ] Página atual marcada

#### ✅ Dashboard (Principal)
- [ ] Feed de logs com 3 logs de exemplo
- [ ] 4 cards com estatísticas:
  - Backend Status
  - WebSocket Status
  - Motor de Análise
  - Paper Trading
- [ ] Botões de ação (Paper Trading, Config, Kill Switch)

**O que testar:**
- [ ] Logs aparecem corretamente (verifique timestamp)
- [ ] Stats cards carregam sem erro
- [ ] Clique em cada link do Sidebar
  - [ ] Dashboard → Volta ao dashboard
  - [ ] Paper Trading → Vai para `/paper-trading`
  - [ ] Configuração → Vai para `/config`

---

### **PASSO 4: Configurar API Keys (CRÍTICO)**

Clique em **"Configuração"** na barra lateral.

**Tab: API Keys**

Preencha com credenciais da Polymarket (ou use dados fictícios para teste):
```
API Key: pk_clob_...(sua chave real ou teste123)
API Secret: sk_clob_... (sua chave real ou teste456)
Passphrase: sua_passphrase (ou testephrase)
Proxy URL: (deixe em branco se não usar)
```

**O que testar:**
- [ ] Todos os campos são obrigatórios (valide deixando em branco)
- [ ] Clique em "✓ Salvar Configuração"
- [ ] **Esperado**: Mensagem verde "Configuração salva com sucesso!"
- [ ] Se errar: Mensagem vermelha com erro

**Se falhar:**
- Verificar console (F12)
- Verificar se backend retorna 200/201
- Verificar se `POST /bot-config` está implementado no backend

---

### **PASSO 5: Adicionar Baleias (IMPORTANTE)**

Na mesma página, clique na **Tab: Baleias**

#### **Formulário: Adicionar Nova Baleia**

Preencha com dados reais ou fictícios:
```
Endereço Ethereum: 0x742d35Cc6634C0532925a3b844Bc91e3cA2bEb3c
Nome da Baleia: Minha Baleia Teste
Preço Máximo: 0.35
Idade Máxima: 60
Aposta: 100
Lucro Alvo: 10
Stop Loss: 30
Ativos: BTC,ETH,TRUMP
```

**O que testar:**
- [ ] Valide campos obrigatórios (deixe em branco)
- [ ] Clique em "➕ Adicionar Baleia"
- [ ] **Esperado**: Mensagem de sucesso + baleia aparece abaixo
- [ ] Verifique se baleia aparece na lista

#### **Seção: Baleias Monitoradas**

Você deve ver:
- [ ] Lista de todas as baleias adicionadas (incluindo as 3 do seed)
- [ ] Para cada baleia: Nome, Endereço, Preço máx, Aposta, Status
- [ ] Botão "Deletar" para cada baleia

**O que testar:**
- [ ] Clique em "Deletar" em uma baleia fictícia
- [ ] Confirmação: "Tem certeza que deseja deletar?"
- [ ] **Esperado**: Baleia desaparece da lista

**Se falhar:**
- Verificar se `GET /whales` retorna dados corretos
- Verificar console
- Verificar autenticação (token sendo enviado?)

---

### **PASSO 6: Checar Paper Trading**

Clique em **"Paper Trading"** no menu.

**O que você deve ver:**
- [ ] 3 cards no topo:
  - Total de Simulações
  - Lucro Total (Simulado)
  - Baleias Monitoradas
- [ ] Seção "Recomendações para Modo Real" (se houver baleias com bom desempenho)
- [ ] Tabela "Desempenho por Baleia" com:
  - Nome da baleia
  - Total de trades
  - Trades fechadas
  - Taxa de acerto
  - Lucro total
  - Status (EXCELLENT/GOOD/AVERAGE/POOR)

**O que testar:**
- [ ] Clique em "🔄 Atualizar Agora"
- [ ] **Esperado**: Dados atualizam
- [ ] Verifique se as 3 baleias do seed aparecem na tabela

**Se falhar:**
- Verificar se `GET /paper-trading/all-stats` retorna dados
- Verificar console
- Verificar se baleias foram criadas corretamente

---

### **PASSO 7: Testar Kill Switch (AVANÇADO)**

No Dashboard, clique em **"🛑 Kill Switch"**

**O que testar:**
- [ ] Botão está disponível
- [ ] Ao clicar, mostra confirmação (se implementado)
- [ ] Sistema deveria parar de monitorar
- [ ] Esperado: Mensagem de confirmação

---

## 🔧 VERIFICANDO ERROS

Se algo não funcionar, verifique:

### **Console do Navegador (F12)**
```javascript
// Deve haver algum erro aqui se falhar
// Ex: "Failed to fetch" = backend não respondendo
// Ex: "Unauthorized" = token JWT expirado
// Ex: "404 Not Found" = endpoint não existe
```

### **Network Tab (F12 → Network)**
```
// Verifique requisições HTTP:
// POST /auth/login → Status 200/201
// POST /bot-config → Status 200/201
// GET /whales → Status 200
// GET /paper-trading/all-stats → Status 200
```

### **Backend Logs (Terminal 1)**
```
// Procure por:
// ✓ [InstanceLoader] ... initialized
// ERROR [ExceptionHandler] ...
// LOG [WatcherService] ...
```

---

## 📊 CHECKLIST FINAL

Depois de testar tudo, marque:

- [ ] Login funciona com credenciais corretas
- [ ] Dashboard carrega após login
- [ ] Sidebar navega entre páginas
- [ ] Configuração salva API Keys
- [ ] Pode adicionar baleias
- [ ] Paper Trading mostra dados
- [ ] Logout funciona (volta ao login)
- [ ] Mensagens de erro aparecem corretamente
- [ ] Não há erros vermelhos no console

---

## 🎯 SE TUDO PASSOU

Parabéns! O frontend está **100% funcional** com o backend!

### **Próximos Passos:**

1. **Integrar WebSocket** (para logs em tempo real)
   - [ ] Conectar LogsFeed ao wsService
   - [ ] Receber logs do backend em tempo real
   - [ ] Atualizar Dashboard automaticamente

2. **Conectar PaperTrading ao Backend** (já está parcialmente feito)
   - [ ] Verificar se dados carregam corretamente
   - [ ] Testar refresh automático

3. **Testes de Performance**
   - [ ] Medir tempo de carregamento
   - [ ] Testar com muitas baleias
   - [ ] Verificar responsividade

4. **Testes em Dispositivos Reais**
   - [ ] Mobile (iPhone, Android)
   - [ ] Tablet
   - [ ] Desktop em diferentes resoluções

---

## 💾 SALVAR PROGRESSO

```bash
cd D:\Aksurim_Software\projetos\sniper_II_HFT
git add .
git commit -m "test: Frontend testado e validado com sucesso

✅ Login funciona
✅ Dashboard carrega
✅ ConfigPage integrada
✅ CRUD de Baleias funcional
✅ Paper Trading mostra dados
✅ Sem erros no console"
```

---

**BOA SORTE! Você conseguiu! 🎉**

