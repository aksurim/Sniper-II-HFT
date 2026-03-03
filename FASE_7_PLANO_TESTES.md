# 🧪 Fase 7: Testes e Otimização - Plano Metodicamente Estruturado

## 📋 Situação Atual

✅ **Completado:**
- [x] Banco de dados criado e sincronizado com Prisma
- [x] Tabelas criadas (User, BotConfig, Whale, Log)
- [x] Dados de teste inseridos via seed script
- [x] Usuário inicial criado
- [x] 3 baleias de teste adicionadas

### Credenciais de Teste
```
Email:  teste@sniper.com
Senha:  senha123
User ID: 1
```

### Baleias de Teste
- 🐋 **Baleia Trump** (ID: 1) - maxPrice: 0.35, betAmount: 100 USDC
- 🐋 **Baleia Bitcoin** (ID: 2) - maxPrice: 0.40, betAmount: 150 USDC
- 🐋 **Baleia Ethereum** (ID: 3) - maxPrice: 0.30, betAmount: 80 USDC

---

## 🎯 Plano de Testes - FASE 7

### **NÍVEL 1: TESTES CRÍTICOS DE SEGURANÇA** 🔐

#### 1.1 Autenticação
- [ ] Login com email correto e senha correta → Deve retornar JWT token
- [ ] Login com email errado → Deve rejeitar com erro 401
- [ ] Login com senha errada → Deve rejeitar com erro 401
- [ ] Requisição sem token → Deve rejeitar com erro 401
- [ ] Token expirado → Deve rejeitar e redirecionar para login
- [ ] Token inválido → Deve rejeitar com erro 401

#### 1.2 Autorização (Isolamento de Dados)
- [ ] User A não consegue ver baleias do User B
- [ ] User A não consegue ver logs do User B
- [ ] User A não consegue editar config do User B
- [ ] User A não consegue acessar endpoints de admin

#### 1.3 Validação de Entrada (Prevenção de Injeção)
- [ ] Campo email: Validar formato de email
- [ ] Campo email: Rejeitar SQL injection attempts
- [ ] Campo password: Rejeitar senhas muito curtas (<8 caracteres)
- [ ] Campo price: Rejeitar valores negativos
- [ ] Campo price: Rejeitar valores muito altos (>1000)
- [ ] Campo address: Validar formato de endereço Ethereum (0x...)
- [ ] Campo allowedAssets: Validar se são assets conhecidos

---

### **NÍVEL 2: TESTES DE LÓGICA DE NEGÓCIO** 💼

#### 2.1 Cálculos de P&L (CRÍTICO!)
- [ ] P&L positivo: entrada 0.30, saída 0.35 → Lucro correto
- [ ] P&L negativo: entrada 0.35, saída 0.30 → Prejuízo correto
- [ ] Taxa de acerto: 3 wins em 5 trades → 60% correto
- [ ] Média de retorno: Σ P&L / total trades → Cálculo correto
- [ ] Recomendação EXCELLENT: winRate ≥ 70% E averageReturn > 0
- [ ] Recomendação GOOD: winRate ≥ 60% E averageReturn > 0
- [ ] Recomendação AVERAGE: winRate ≥ 50% E averageReturn > 0
- [ ] Recomendação POOR: Outros cenários

#### 2.2 Isolamento de Paper Trading
- [ ] P&L da baleia A não interfere com baleia B
- [ ] Reset de baleia A não afeta baleia B
- [ ] Recomendações individuais por baleia

#### 2.3 Validações de Execução (4 Pontos)
- [ ] Ponto 1 (Timing): marketAge > 60s → REJECT
- [ ] Ponto 2 (Price): price > maxPrice → REJECT
- [ ] Ponto 3 (Asset): asset NOT in whitelist → REJECT
- [ ] Ponto 4 (Technical): RSI > 75 sem pullback → REJECT
- [ ] Todos os 4 pontos OK → APPROVE

---

### **NÍVEL 3: TESTES DE INTEGRAÇÃO FRONTEND-BACKEND** 🔗

#### 3.1 Fluxo de Autenticação
```
1. Abrir http://localhost:3000/login
2. Digitar teste@sniper.com
3. Digitar senha123
4. Clicar em "Entrar"
5. Validar: Redirecionou para /dashboard
6. Validar: JWT salvo em localStorage
7. Validar: Navbar mostra email do usuário
```

#### 3.2 Fluxo de Dashboard
```
1. Estar logado
2. Acessar /dashboard
3. Validar: Feed de logs carrega
4. Validar: StatsCards mostram dados corretos
5. Validar: Sidebar mostra links ativos
6. Validar: Logout funciona
```

#### 3.3 Fluxo de Paper Trading
```
1. Estar logado
2. Acessar /paper-trading
3. Validar: Tabela carrega com 3 baleias
4. Validar: Botão "Atualizar Agora" funciona
5. Validar: Dados atualizam a cada 5 segundos
6. Validar: Recomendações coloridas aparecem
```

#### 3.4 Fluxo de Configuração
```
1. Estar logado
2. Acessar /config
3. Validar: Form de API Keys carrega
4. Validar: Form de Baleias carrega
5. Validar: Pode salvar API Keys
6. Validar: Pode adicionar nova baleia
7. Validar: Validações funcionam
```

#### 3.5 Fluxo de WebSocket
```
1. Estar logado em /dashboard
2. Abrir DevTools → Console
3. Validar: "✅ WebSocket conectado" aparece
4. Validar: Mensagens chegam em tempo real
5. Validar: Auto-reconnect funciona se desconectar
```

#### 3.6 Kill Switch
```
1. Estar logado
2. Clicar em botão "🛑 Kill Switch"
3. Validar: Confirmação aparece
4. Validar: POST /api/admin/kill-switch é chamado
5. Validar: WebSocket broadcast chega a todos os clientes
6. Validar: Sistema para de monitorar trades
```

---

### **NÍVEL 4: TESTES DE RESPONSIVIDADE** 📱

#### 4.1 Desktop (1920x1080)
- [ ] Layout correto
- [ ] Tabelas legíveis
- [ ] Sidebar visível
- [ ] Botões acessíveis

#### 4.2 Tablet (768x1024)
- [ ] Sidebar colapsável
- [ ] Tabelas responsivas
- [ ] Botões adequados

#### 4.3 Mobile (375x667)
- [ ] Menu hamburger funciona
- [ ] Todos os elementos visíveis
- [ ] Toque é fácil
- [ ] Sem scroll horizontal

---

### **NÍVEL 5: TESTES DE PERFORMANCE** ⚡

#### 5.1 Carregamento de Página
- [ ] /login carrega em < 2s
- [ ] /dashboard carrega em < 2s
- [ ] /paper-trading carrega em < 2s
- [ ] /config carrega em < 2s

#### 5.2 Operações de Dados
- [ ] Login completa em < 500ms
- [ ] Fetch de stats em < 1s
- [ ] Update de baleias em < 500ms

#### 5.3 WebSocket
- [ ] Primeira conexão em < 1s
- [ ] Reconexão em < 2s
- [ ] Latência de mensagens < 100ms

---

### **NÍVEL 6: TESTES DE ACESSIBILIDADE** ♿

#### 6.1 Teclado
- [ ] Tab navega por todos os campos
- [ ] Enter submete forms
- [ ] Escape fecha modais

#### 6.2 Cores e Contraste
- [ ] Texto legível em todos os fundos
- [ ] Ícones têm alternativa de texto
- [ ] Sem depender apenas de cor

#### 6.3 Screen Reader
- [ ] Labels associados aos inputs
- [ ] Estrutura semântica HTML
- [ ] ARIA attributes quando necessário

---

## 📊 Checklist de Execução

### Antes de Começar
- [x] Banco de dados criado
- [x] Dados de teste inseridos
- [x] Backend compilável
- [x] Frontend compilável
- [ ] Backend rodando em http://localhost:3000
- [ ] Frontend rodando em http://localhost:3000 (via create-react-app)

### Durante os Testes
- [ ] Usar DevTools (F12) para verificar console/network
- [ ] Documentar bugs encontrados
- [ ] Testar em navegadores diferentes (Chrome, Firefox, Edge)
- [ ] Testar em devices reais quando possível

### Depois dos Testes
- [ ] Corrigir bugs críticos
- [ ] Reexecutar testes afetados
- [ ] Documentar resultados
- [ ] Preparar para Phase 8 (Deploy)

---

## 🚀 Próximas Etapas

1. **Executar Level 1 (Segurança)** - Criticamente importante
2. **Executar Level 2 (Lógica de Negócio)** - Valores de P&L devem estar 100% corretos
3. **Executar Level 3 (Integração)** - Fluxo completo do usuário
4. **Executar Level 4-6** - Refinamento final

---

## ⚠️ Notas Importantes

1. **Este sistema mexe com carteira de clientes** - Qualquer erro em cálculos de P&L é inaceitável
2. **Segurança é prioridade 1** - Isolamento de dados entre usuários DEVE ser validado
3. **WebSocket é crítico** - Se cair, clientes não recebem logs
4. **Kill Switch DEVE funcionar** - Forma de parar o sistema em emergência
5. **Testes devem ser repetíveis** - Usar seed script para reset

---

## 📞 Contatos de Suporte

Se encontrar bugs:
1. Descrever o passo-a-passo
2. Anexar screenshot/video
3. Verificar console (F12)
4. Verificar logs do backend
5. Reportar com dados de teste

---

**Status: PRONTO PARA COMEÇAR OS TESTES ✅**

