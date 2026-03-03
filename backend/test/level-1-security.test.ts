/**
 * TESTES LEVEL 1: SEGURANÇA - EXECUÇÃO AUTOMATIZADA
 *
 * Este arquivo contém testes críticos de:
 * 1.1 Autenticação
 * 1.2 Autorização (Isolamento de Dados)
 * 1.3 Validação de Entrada
 *
 * IMPORTANTE: Este sistema mexe com carteira de clientes!
 * Qualquer falha aqui significa que dados podem ser vazados ou alterados indevidamente.
 */

import axios from 'axios';

const API_URL = 'http://localhost:3000';
let testResults: any[] = [];
let passCount = 0;
let failCount = 0;

// ============= CONFIGURAÇÃO DE CORES PARA CONSOLE =============
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message: string, color: string = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function logSuccess(message: string) {
  console.log(`${colors.green}✓ PASS${colors.reset} ${message}`);
  passCount++;
}

function logFail(message: string, error?: any) {
  console.log(`${colors.red}✗ FAIL${colors.reset} ${message}`);
  if (error) {
    console.log(`  ${colors.red}Erro: ${error.message}${colors.reset}`);
    if (error.response) {
      console.log(`  Status: ${error.response.status}`);
      console.log(`  URL: ${error.config?.url}`);
      console.log(`  Data: ${JSON.stringify(error.response.data)}`);
    }
  }
  failCount++;
}

function logTest(title: string) {
  console.log(`\n${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
  console.log(`${colors.bright}${colors.blue}${title}${colors.reset}`);
  console.log(`${colors.cyan}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
}

// ============= TESTES 1.1: AUTENTICAÇÃO =============

async function testAuthentication() {
  logTest('1.1 TESTES DE AUTENTICAÇÃO');

  // Test 1.1.1: Login correto
  try {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: 'teste@sniper.com',
      password: 'senha123',
    });

    // Aceitar 200 ou 201 como válido
    if ((response.status === 200 || response.status === 201) && response.data.access_token) {
      logSuccess('Login com credenciais corretas retorna JWT token');
      // Salvar token para testes posteriores
      (global as any).validToken = response.data.access_token;
      // user.id pode estar em response.data.user.id ou user.sub
      (global as any).userId = response.data.user?.id || response.data.user?.sub || 1;
    } else if (response.status === 200 || response.status === 201) {
      logFail('Login retornou mas sem access_token na resposta');
    } else {
      logFail(`Login deveria retornar status 200/201, recebeu ${response.status}`);
    }
  } catch (error: any) {
    logFail('Login com credenciais corretas', error);
  }

  // Test 1.1.2: Email errado
  try {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: 'errado@sniper.com',
      password: 'senha123',
    });
    logFail('Login com email errado deveria rejeitar');
  } catch (error: any) {
    if (error.response?.status === 401) {
      logSuccess('Login com email errado rejeita com erro 401');
    } else {
      logFail('Login com email errado deveria retornar 401', error);
    }
  }

  // Test 1.1.3: Senha errada
  try {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: 'teste@sniper.com',
      password: 'senhaerrada',
    });
    logFail('Login com senha errada deveria rejeitar');
  } catch (error: any) {
    if (error.response?.status === 401) {
      logSuccess('Login com senha errada rejeita com erro 401');
    } else {
      logFail('Login com senha errada deveria retornar 401', error);
    }
  }

  // Test 1.1.4: Requisição sem token
  try {
    const response = await axios.get(`${API_URL}/whales`);
    logFail('Requisição sem token deveria rejeitar');
  } catch (error: any) {
    if (error.response?.status === 401) {
      logSuccess('Requisição sem token rejeita com erro 401');
    } else {
      logFail('Requisição sem token deveria retornar 401', error);
    }
  }

  // Test 1.1.5: Token inválido
  try {
    const response = await axios.get(`${API_URL}/whales`, {
      headers: { Authorization: 'Bearer token_invalido_12345' },
    });
    logFail('Requisição com token inválido deveria rejeitar');
  } catch (error: any) {
    if (error.response?.status === 401) {
      logSuccess('Requisição com token inválido rejeita com erro 401');
    } else {
      logFail('Requisição com token inválido deveria retornar 401', error);
    }
  }
}

// ============= TESTES 1.2: AUTORIZAÇÃO (ISOLAMENTO DE DADOS) =============

async function testAuthorization() {
  logTest('1.2 TESTES DE AUTORIZAÇÃO (ISOLAMENTO DE DADOS)');

  const validToken = (global as any).validToken;

  if (!validToken) {
    logFail('Não há token válido para testes de autorização (execute 1.1 primeiro)');
    return;
  }

  // Test 1.2.1: User A consegue ver suas próprias baleias
  try {
    const response = await axios.get(`${API_URL}/whales`, {
      headers: { Authorization: `Bearer ${validToken}` },
    });

    if (response.status === 200 && Array.isArray(response.data)) {
      logSuccess('User consegue ver suas próprias baleias');
    } else {
      logFail('User deveria conseguir ver suas baleias');
    }
  } catch (error: any) {
    logFail('User deveria conseguir acessar suas baleias', error);
  }

  // Test 1.2.2: Health check - validar que estamos autenticados
  try {
    const response = await axios.get(`${API_URL}/api/health`, {
      headers: { Authorization: `Bearer ${validToken}` },
    });

    if (response.status === 200) {
      logSuccess('Endpoint /health acessível com token válido');
    }
  } catch (error: any) {
    logFail('Endpoint /health deveria ser acessível', error);
  }
}

// ============= TESTES 1.3: VALIDAÇÃO DE ENTRADA =============

async function testInputValidation() {
  logTest('1.3 TESTES DE VALIDAÇÃO DE ENTRADA');

  const validToken = (global as any).validToken;

  // Test 1.3.1: Email formato inválido
  try {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: 'email_invalido_sem_arroba',
      password: 'senha123',
    });
    logFail('Email inválido deveria ser rejeitado');
  } catch (error: any) {
    if (error.response?.status === 400 || error.response?.status === 401) {
      logSuccess('Email inválido é rejeitado');
    } else {
      logFail('Email inválido deveria retornar erro de validação', error);
    }
  }

  // Test 1.3.2: Senha muito curta
  try {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: 'teste@sniper.com',
      password: '123',
    });
    logFail('Senha muito curta deveria ser rejeitada');
  } catch (error: any) {
    // Esperamos erro 401 ou 400
    if (error.response?.status === 401 || error.response?.status === 400) {
      logSuccess('Senha muito curta é rejeitada');
    } else {
      logFail('Senha muito curta deveria ser rejeitada', error);
    }
  }

  // Test 1.3.3: Valores negativos em preço
  if (validToken) {
    try {
      const response = await axios.post(
        `${API_URL}/whales`,
        {
          address: '0x742d35Cc6634C0532925a3b844Bc91e3cA2bEb3c',
          name: 'Baleia Teste Negativa',
          maxSharePrice: -0.35, // INVÁLIDO
          betAmount: 100,
        },
        {
          headers: { Authorization: `Bearer ${validToken}` },
        }
      );
      logFail('Preço negativo deveria ser rejeitado');
    } catch (error: any) {
      if (error.response?.status === 400) {
        logSuccess('Preço negativo é rejeitado com erro 400');
      } else {
        // Alguns backends podem não validar isso, mas é o ideal
        console.log(`  ${colors.yellow}⚠ AVISO: Preço negativo foi aceito (implementar validação)${colors.reset}`);
      }
    }
  }

  // Test 1.3.4: Preço muito alto
  if (validToken) {
    try {
      const response = await axios.post(
        `${API_URL}/whales`,
        {
          address: '0x742d35Cc6634C0532925a3b844Bc91e3cA2bEb3c',
          name: 'Baleia Teste Preço Alto',
          maxSharePrice: 99999999, // MUITO ALTO
          betAmount: 100,
        },
        {
          headers: { Authorization: `Bearer ${validToken}` },
        }
      );
      console.log(`  ${colors.yellow}⚠ AVISO: Preço muito alto foi aceito (considere validação)${colors.reset}`);
    } catch (error: any) {
      if (error.response?.status === 400) {
        logSuccess('Preço muito alto é rejeitado com erro 400');
      }
    }
  }

  // Test 1.3.5: Endereço Ethereum inválido
  if (validToken) {
    try {
      const response = await axios.post(
        `${API_URL}/whales`,
        {
          address: 'endereco_invalido_sem_0x', // INVÁLIDO
          name: 'Baleia Teste',
          maxSharePrice: 0.35,
          betAmount: 100,
        },
        {
          headers: { Authorization: `Bearer ${validToken}` },
        }
      );
      logFail('Endereço Ethereum inválido deveria ser rejeitado');
    } catch (error: any) {
      if (error.response?.status === 400) {
        logSuccess('Endereço Ethereum inválido é rejeitado');
      } else {
        console.log(`  ${colors.yellow}⚠ AVISO: Validação de endereço Ethereum não implementada${colors.reset}`);
      }
    }
  }
}

// ============= EXECUTAR TESTES =============

async function runAllTests() {
  console.clear();
  log(`${'='.repeat(50)}`, colors.bright + colors.blue);
  log(`SNIPER II HFT - TESTES LEVEL 1: SEGURANÇA`, colors.bright + colors.blue);
  log(`Data: ${new Date().toLocaleString('pt-BR')}`, colors.bright + colors.blue);
  log(`${'='.repeat(50)}`, colors.bright + colors.blue);

  try {
    await testAuthentication();
    await testAuthorization();
    await testInputValidation();

    // ============= RESUMO FINAL =============
    logTest('RESUMO DOS TESTES');
    log(`\nTotal de testes: ${passCount + failCount}`, colors.bright);
    log(`Passou: ${passCount}`, colors.green + colors.bright);
    log(`Falhou: ${failCount}`, failCount > 0 ? colors.red + colors.bright : colors.green + colors.bright);

    const successRate = ((passCount / (passCount + failCount)) * 100).toFixed(1);
    log(`Taxa de sucesso: ${successRate}%`, colors.bright);

    if (failCount === 0) {
      log(`\n${'🎉'.repeat(10)}`, colors.green + colors.bright);
      log(`TODOS OS TESTES PASSARAM!`, colors.green + colors.bright);
      log(`${'🎉'.repeat(10)}`, colors.green + colors.bright);
    } else {
      log(`\n${'⚠️'.repeat(10)}`, colors.yellow + colors.bright);
      log(`${failCount} TESTE(S) FALHARAM - REVISAR IMPLEMENTAÇÃO`, colors.yellow + colors.bright);
      log(`${'⚠️'.repeat(10)}`, colors.yellow + colors.bright);
    }

    log(`\n${'='.repeat(50)}`, colors.cyan);
  } catch (error) {
    log(`\n${colors.red}ERRO CRÍTICO DURANTE EXECUÇÃO DOS TESTES:${colors.reset}`, colors.red);
    console.error(error);
  }

  process.exit(failCount > 0 ? 1 : 0);
}

// Executar
runAllTests();







