const { coletarPorData, coletarPorAno, coletarPorPeriodo, coletarPorMes } = require('./scraper');
const { construirGrafo } = require('./grafo');
const { exportarBancos } = require('./exportar-bancos');
const { execSync } = require('child_process');
const path = require('path');

const JANELA_DIAS_PADRAO = 7;

function formatarDataBrasil(date = new Date()) {
  const partes = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).formatToParts(date);
  const get = (type) => partes.find(p => p.type === type)?.value || '';
  return `${get('day')}/${get('month')}/${get('year')}`;
}

async function executarPipeline() {
  const args = process.argv.slice(2);
  const agora = new Date();
  const dataHoje = formatarDataBrasil(agora);
  const anoAtual = parseInt(dataHoje.split('/')[2], 10);
  const force = args.includes('--force');

  console.log('==================================================');
  console.log('   PIPELINE ANVISA-NORMAS - ACERVO REGULATÓRIO    ');
  console.log('==================================================');

  if (args.includes('--full')) {
    console.log(`Modo Completo: Coletando resenha histórica (1999 a ${anoAtual})...`);
    for (let ano = anoAtual; ano >= 1999; ano--) {
      await coletarPorAno(ano, 0, force);
    }
  } else if (args.includes('--mes')) {
    const idx = args.indexOf('--mes');
    const valor = args[idx + 1] || '11/2026';
    let mes, ano;
    if (valor.includes('/')) {
      [mes, ano] = valor.split('/');
    } else if (valor.includes('-')) {
      [ano, mes] = valor.split('-');
    } else {
      mes = valor;
      ano = anoAtual;
    }
    await coletarPorMes(mes, ano, force);
  } else if (args.includes('--periodo')) {
    const idx = args.indexOf('--periodo');
    const dataInicio = args[idx + 1];
    const dataFim = args[idx + 2] || dataHoje;
    await coletarPorPeriodo(dataInicio, dataFim, force);
  } else if (args.includes('--ano')) {
    const idx = args.indexOf('--ano');
    const ano = parseInt(args[idx + 1], 10) || anoAtual;
    await coletarPorAno(ano, 0, force);
  } else if (args.includes('--data')) {
    const idx = args.indexOf('--data');
    const dataAlvo = args[idx + 1] || dataHoje;
    await coletarPorData(dataAlvo, force);
  } else {
    // Modo padrão diário: janela deslizante de 7 dias no fuso de Brasília
    const dataInicioJanela = formatarDataBrasil(new Date(agora.getTime() - (JANELA_DIAS_PADRAO - 1) * 86400000));
    console.log(`Modo Diário (janela de ${JANELA_DIAS_PADRAO} dias): Verificando atos de ${dataInicioJanela} a ${dataHoje}...`);
    await coletarPorPeriodo(dataInicioJanela, dataHoje, force);
  }

  console.log('\n--- 1. Atualizando Grafo de Relações e Estatísticas ---');
  construirGrafo();

  console.log('\n--- 2. Regenerando Visualizador Web Interativo ---');
  try {
    require('./gerar-visualizador');
  } catch (e) {
    console.warn('[Aviso] Falha ao invocar gerar-visualizador diretamente, tentando via processo:', e.message);
    execSync(`node "${path.join(__dirname, 'gerar-visualizador.js')}"`, { stdio: 'inherit' });
  }

  console.log('\n--- 3. Exportando Bancos Consolidados (SQLite, JSON, CSV) ---');
  await exportarBancos();

  console.log('\n==================================================');
  console.log('   PIPELINE CONCLUÍDO COM SUCESSO!                ');
  console.log('==================================================');
}

executarPipeline().catch(err => {
  console.error('Falha crítica no pipeline:', err);
  process.exit(1);
});
