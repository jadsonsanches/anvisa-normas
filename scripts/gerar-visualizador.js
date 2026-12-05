const fs = require('fs');
const path = require('path');

function serializarJsonParaScript(dados) {
  const json = JSON.stringify(dados === undefined ? null : dados);
  return json
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

const DEFAULT_VISUALIZER_CONFIG = {
  relacoesUrl: 'data/grafo/relacoes.json',
  estatisticasUrl: 'data/grafo/estatisticas.json',
};

function gerarHtmlVisualizador(config = {}) {
  const mergedConfig = {
    ...DEFAULT_VISUALIZER_CONFIG,
    ...(config && typeof config === 'object' ? config : {}),
  };
  return `<!DOCTYPE html>
<html lang="pt-BR" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Anvisa Normas | Intelligence & Graph Analytics</title>
  <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌿</text></svg>">
  <script src="https://www.gstatic.com/antigravity/web/dev/tailwindcss.min.js"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-main: #040e0a;
      --bg-card: rgba(8, 26, 18, 0.72);
      --border-emerald: rgba(16, 185, 129, 0.18);
      --accent-neon: #00ff87;
    }
    body {
      margin: 0;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      background-color: var(--bg-main);
      color: #e6f4ee;
      overflow-x: hidden;
      background-image: 
        radial-gradient(circle at 15% 10%, rgba(0, 255, 135, 0.07) 0%, transparent 40%),
        radial-gradient(circle at 85% 60%, rgba(16, 185, 129, 0.05) 0%, transparent 45%),
        radial-gradient(circle at 50% 90%, rgba(20, 184, 166, 0.06) 0%, transparent 50%);
      background-attachment: fixed;
    }
    .font-mono {
      font-family: 'JetBrains Mono', monospace;
    }
    .glass-card {
      background: var(--bg-card);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid var(--border-emerald);
      box-shadow: 0 12px 32px 0 rgba(0, 0, 0, 0.45);
    }
    .glass-card-hover {
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .glass-card-hover:hover {
      border-color: rgba(0, 255, 135, 0.35);
      box-shadow: 0 14px 36px -4px rgba(0, 255, 135, 0.12);
      transform: translateY(-2px);
    }
    .neon-glow {
      box-shadow: 0 0 20px rgba(0, 255, 135, 0.25);
    }
    .neon-text {
      text-shadow: 0 0 12px rgba(0, 255, 135, 0.4);
    }
    canvas {
      cursor: grab;
    }
    canvas:active {
      cursor: grabbing;
    }
    ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    ::-webkit-scrollbar-track {
      background: rgba(4, 14, 10, 0.6);
    }
    ::-webkit-scrollbar-thumb {
      background: rgba(16, 185, 129, 0.25);
      border-radius: 9999px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: rgba(0, 255, 135, 0.45);
    }
    .timeline-pill {
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .timeline-pill.active {
      background: linear-gradient(135deg, rgba(0, 255, 135, 0.25), rgba(16, 185, 129, 0.35));
      border-color: #00ff87;
      box-shadow: 0 0 16px rgba(0, 255, 135, 0.3);
      transform: scale(1.05);
    }
    .donut-segment:hover {
      filter: brightness(1.25);
      stroke-width: 20;
    }
    .cal-dot {
      width: 4px;
      height: 4px;
      background-color: #00ff87;
      border-radius: 9999px;
      box-shadow: 0 0 4px #00ff87;
    }
    .no-scrollbar::-webkit-scrollbar {
      display: none;
    }
    .no-scrollbar {
      -ms-overflow-style: none;
      scrollbar-width: none;
    }
    #graph-canvas {
      touch-action: none;
    }
  </style>
</head>
<body class="min-h-screen flex flex-col md:flex-row text-slate-200 antialiased selection:bg-emerald-500/30 selection:text-emerald-200 overflow-x-hidden">

  <!-- Backdrop escuro para fechar menu no mobile -->
  <div id="sidebar-backdrop" onclick="toggleSidebar(false)" class="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 hidden md:hidden transition-opacity"></div>

  <!-- Sidebar Lateral Moderna Retrátil (Estilo AI Dashboard) -->
  <aside id="app-sidebar" class="fixed inset-y-0 left-0 z-50 w-64 bg-[#05140d]/95 border-r border-emerald-500/15 flex flex-col justify-between p-4 h-screen shrink-0 backdrop-blur-2xl transition-all duration-300 ease-in-out -translate-x-full md:translate-x-0 md:sticky md:top-0 shadow-2xl md:shadow-none overflow-y-auto">
    <div class="space-y-6">
      <!-- Logo / Marca -->
      <div class="flex items-center justify-between px-1 pt-1 border-b border-emerald-500/15 pb-3">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-emerald-500/20 shrink-0">
            🌿
          </div>
          <div class="overflow-hidden">
            <div class="font-bold text-sm tracking-wide text-white flex items-center gap-1.5">
              <span>AnvisaNormas</span>
              <span class="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono border border-emerald-500/30">AI</span>
            </div>
            <p class="text-[11px] text-emerald-400/70 truncate">Inteligência Regulatória</p>
            <div class="mt-1 flex items-center gap-1.5 text-[10px] text-emerald-300 font-mono bg-emerald-500/15 px-2 py-0.5 rounded-md border border-emerald-500/25 w-fit">
              <span>📅</span>
              <span>Desde 01/01/2022</span>
            </div>
          </div>
        </div>
        <button onclick="toggleSidebar(false)" class="md:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-emerald-500/20 border border-transparent hover:border-emerald-500/30 transition shrink-0" aria-label="Fechar Menu">
          ✕
        </button>
      </div>

      <!-- Menu Principal de Navegação -->
      <nav class="space-y-1.5 pt-1">
        <button onclick="scrollToSection('radar-section'); if(window.innerWidth < 768) toggleSidebar(false);" class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-emerald-500/15 text-emerald-300 font-medium text-xs md:text-sm border border-emerald-500/30 shadow-sm transition hover:bg-emerald-500/20 group">
          <span class="text-base group-hover:scale-110 transition">📊</span>
          <span class="font-semibold">Dashboard</span>
        </button>
      </nav>

      <!-- Seção de Downloads Consolidados -->
      <div class="pt-4 border-t border-emerald-500/15 space-y-2">
        <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-400/80 px-2">Bases Abertas (Data)</span>
        <div class="space-y-1">
          <a href="data/dist/anvisa.db" download class="flex items-center justify-between px-3 py-2 rounded-lg bg-[#082016] hover:bg-emerald-950/70 border border-emerald-500/20 text-xs text-slate-200 hover:text-emerald-300 transition">
            <span class="flex items-center gap-2">💾 SQLite (DB)</span>
            <span class="text-[10px] text-emerald-400 font-mono">~226 MB</span>
          </a>
          <a href="data/dist/normas.json" download class="flex items-center justify-between px-3 py-2 rounded-lg bg-[#082016] hover:bg-emerald-950/70 border border-emerald-500/20 text-xs text-slate-200 hover:text-emerald-300 transition">
            <span class="flex items-center gap-2">📊 JSON Consolidado</span>
            <span class="text-[10px] text-emerald-400 font-mono">~231 MB</span>
          </a>
          <a href="data/dist/normas.csv" download class="flex items-center justify-between px-3 py-2 rounded-lg bg-[#082016] hover:bg-emerald-950/70 border border-emerald-500/20 text-xs text-slate-200 hover:text-emerald-300 transition">
            <span class="flex items-center gap-2">📑 Planilha CSV</span>
            <span class="text-[10px] text-emerald-400 font-mono">Raw</span>
          </a>
        </div>
      </div>
    </div>

    <!-- Rodapé Sidebar -->
    <div class="border-t border-emerald-500/15 pt-3 mt-4">
      <div class="flex items-center justify-between text-[11px] text-slate-400 mb-2">
        <span class="flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Pipeline Ativo</span>
        </span>
        <span class="font-mono text-emerald-300/80">6/6h</span>
      </div>
      <a href="https://github.com/jadsonsanches/anvisa-normas" target="_blank" class="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/25 text-xs font-semibold transition">
        <span>GitHub Repo</span> ↗
      </a>
    </div>
  </aside>

  <!-- Conteúdo Principal -->
  <main class="flex-1 p-3 sm:p-5 md:p-6 lg:p-8 space-y-5 sm:space-y-6 overflow-y-auto w-full min-w-0 transition-all duration-300">

    <!-- Topbar: Botão Hamburger + Barra de Busca & Filtros Rápidos / Calendário -->
    <header class="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
      <div class="flex items-center gap-2 sm:gap-2.5 flex-1 w-full lg:max-w-xl min-w-0">
        <!-- Botão Hamburger para alternar Menu Lateral -->
        <button 
          id="btn-toggle-sidebar" 
          type="button"
          onclick="toggleSidebar()" 
          class="p-2 sm:p-2.5 rounded-xl bg-[#082016] hover:bg-emerald-950/80 border border-emerald-500/25 text-emerald-300 hover:text-white transition shadow-sm flex items-center justify-center shrink-0 cursor-pointer group" 
          title="Alternar Menu Lateral"
          aria-label="Alternar Menu Lateral"
        >
          <svg class="w-5 h-5 group-hover:scale-110 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
          </svg>
        </button>

        <!-- Barra de Busca -->
        <div class="relative flex-1 min-w-0">
          <div class="absolute inset-y-0 left-0 pl-3 sm:pl-3.5 flex items-center pointer-events-none text-emerald-400/80">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>
          <input 
            id="search-input" 
            type="text" 
            placeholder="Buscar por número do ato, ementa, setor..." 
            class="w-full pl-9 sm:pl-10 pr-20 sm:pr-24 py-2 sm:py-2.5 rounded-full bg-[#081f15]/80 border border-emerald-500/25 text-slate-100 placeholder-emerald-400/40 text-xs sm:text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition shadow-inner"
          >
          <div class="absolute inset-y-0 right-0 pr-2 flex items-center gap-1">
            <span id="count-filtered" class="text-[9px] sm:text-[10px] font-mono font-medium px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
              Carregando...
            </span>
          </div>
        </div>
      </div>

      <!-- Área de Controles de Período (7d, 14d, 30d, 60d + Calendário Moderno) -->
      <div class="flex items-center gap-2 self-start lg:self-auto flex-wrap w-full sm:w-auto">
        <!-- Filtros Rápidos de Período -->
        <div id="radar-filtros-rapidos" class="flex items-center gap-1 bg-[#061810] p-1 rounded-xl border border-emerald-500/20 shadow-sm overflow-x-auto no-scrollbar max-w-full">
          <button onclick="aplicarFiltroRapido('7_DIAS')" data-filtro="7_DIAS" class="filtro-rapido-btn px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 transition shrink-0">7 dias</button>
          <button onclick="aplicarFiltroRapido('14_DIAS')" data-filtro="14_DIAS" class="filtro-rapido-btn px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold bg-transparent text-slate-300 hover:text-white transition shrink-0">14 dias</button>
          <button onclick="aplicarFiltroRapido('30_DIAS')" data-filtro="30_DIAS" class="filtro-rapido-btn px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold bg-transparent text-slate-300 hover:text-white transition shrink-0">30 dias</button>
          <button onclick="aplicarFiltroRapido('60_DIAS')" data-filtro="60_DIAS" class="filtro-rapido-btn px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold bg-transparent text-slate-300 hover:text-white transition shrink-0">60 dias</button>
        </div>

        <!-- Componente Moderno de Calendário (Custom Date Range Picker Dark Emerald) -->
        <div class="relative" id="calendar-picker-wrapper">
          <button 
            id="calendar-trigger-btn"
            type="button"
            onclick="toggleCustomCalendar(event)" 
            class="flex items-center gap-1.5 sm:gap-2 bg-[#061810] hover:bg-[#0c2a1d] px-2.5 sm:px-3 py-1.5 rounded-xl border border-emerald-500/25 text-xs text-slate-200 hover:text-white transition shadow-sm cursor-pointer group active:scale-95 shrink-0"
            title="Selecionar período personalizado no calendário"
          >
            <span class="text-sm">📅</span>
            <span id="calendar-trigger-label" class="font-mono text-emerald-300 font-semibold text-xs">Últimos 7 dias</span>
            <svg id="calendar-trigger-chevron" class="w-3.5 h-3.5 text-emerald-400/80 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
          </button>

          <!-- Inputs ocultos para preservação de estado e integração -->
          <input type="hidden" id="filtro-data-inicio">
          <input type="hidden" id="filtro-data-fim">

          <!-- Popover Dropdown de Calendário Customizado -->
          <div 
            id="custom-calendar-popover" 
            class="hidden absolute left-0 sm:left-auto sm:right-0 top-full mt-2 z-50 w-[300px] sm:w-[310px] max-w-[calc(100vw-24px)] bg-[#05150e]/95 backdrop-blur-2xl border border-emerald-500/30 rounded-2xl p-3 sm:p-4 shadow-2xl shadow-black/90 select-none"
          >
            <!-- Header do Popover: Navegação Mês / Ano -->
            <div class="flex items-center justify-between pb-3 border-b border-emerald-500/15">
              <button type="button" onclick="calNavegarMes(-1)" class="w-7 h-7 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 flex items-center justify-center transition border border-emerald-500/20 active:scale-95" title="Mês anterior">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
              </button>
              <span id="cal-month-year-title" class="font-semibold text-xs md:text-sm text-white tracking-wide">Novembro 2026</span>
              <button type="button" onclick="calNavegarMes(1)" class="w-7 h-7 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 flex items-center justify-center transition border border-emerald-500/20 active:scale-95" title="Próximo mês">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
              </button>
            </div>

            <!-- Cabeçalho Dias da Semana -->
            <div class="grid grid-cols-7 gap-1 text-center py-2 text-[10px] font-bold text-emerald-400/70 uppercase">
              <span>Dom</span>
              <span>Seg</span>
              <span>Ter</span>
              <span>Qua</span>
              <span>Qui</span>
              <span>Sex</span>
              <span>Sáb</span>
            </div>

            <!-- Grid de Dias -->
            <div id="cal-days-grid" class="grid grid-cols-7 gap-1 text-xs">
              <!-- Gerado dinamicamente via JS -->
            </div>

            <!-- Resumo e Dicas do Intervalo -->
            <div class="pt-3 mt-3 border-t border-emerald-500/15 space-y-1">
              <div class="flex items-center justify-between text-[11px]">
                <span class="text-slate-400">De:</span>
                <span id="cal-summary-inicio" class="font-mono text-emerald-300 font-medium">--/--/----</span>
              </div>
              <div class="flex items-center justify-between text-[11px]">
                <span class="text-slate-400">Até:</span>
                <span id="cal-summary-fim" class="font-mono text-emerald-300 font-medium">--/--/----</span>
              </div>
              <div id="cal-prompt-msg" class="text-[10px] text-emerald-400/80 pt-1 text-center">
                Clique na data inicial e depois na data final
              </div>
            </div>

            <!-- Ações do Popover -->
            <div class="pt-3 flex items-center justify-end gap-2 border-t border-emerald-500/10">
              <button type="button" onclick="fecharCustomCalendar()" class="px-3 py-1 rounded-lg text-xs text-slate-400 hover:text-white transition">
                Cancelar
              </button>
              <button type="button" onclick="calAplicarSelecao()" class="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition active:scale-95 shadow-sm shadow-emerald-500/20">
                Aplicar
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Componente Estrela: RADAR REGULATÓRIO DIÁRIO -->
    <section id="radar-section" class="glass-card rounded-2xl p-3.5 sm:p-5 md:p-6 space-y-3 sm:space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 border-b border-emerald-500/15 pb-3">
        <div>
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-lg sm:text-xl">📅</span>
            <h2 class="text-sm sm:text-base md:text-lg font-bold text-white tracking-wide flex items-center gap-2 flex-wrap">
              <span>Linha do Tempo Diária no DOU</span>
              <span id="radar-badge-periodo" class="text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-normal">Últimos 7 dias</span>
            </h2>
          </div>
          <p class="text-[11px] sm:text-xs text-slate-400 mt-0.5">
            Clique em um dia específico para filtrar o grafo e analisar os atos publicados no DOU.
          </p>
        </div>
      </div>

      <!-- Carrossel de Dias com Contador de Atos por Dia -->
      <div id="daily-timeline-carousel" class="flex items-stretch gap-2 sm:gap-2.5 overflow-x-auto pb-2 pt-1 scroll-smooth touch-pan-x">
        <div class="w-full py-4 text-center text-xs text-emerald-300/70">Carregando linha do tempo regulatória...</div>
      </div>
    </section>

    <!-- Cards de Métricas Principais -->
    <section id="metrics-section" class="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
      <!-- Card 1: Total Normas -->
      <div class="glass-card glass-card-hover rounded-2xl p-3 sm:p-4 space-y-1.5 sm:space-y-2 relative overflow-hidden group">
        <div class="flex items-center justify-between text-slate-400">
          <span class="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-emerald-400/80">Normas no Período</span>
          <span class="text-sm sm:text-base group-hover:scale-110 transition">📑</span>
        </div>
        <div class="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
          <span class="text-xl sm:text-2xl md:text-3xl font-extrabold text-white font-mono" id="stat-total-normas">0</span>
          <span class="text-[11px] sm:text-xs text-emerald-400 font-medium">normas</span>
        </div>
        <div class="pt-0.5">
          <span class="inline-block text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30 truncate max-w-full" id="stat-filtradas-badge">
            Total no acervo: ...
          </span>
        </div>
        <p class="text-[10px] sm:text-[11px] text-slate-300">Atos com texto e dados desde <span class="text-emerald-300 font-semibold font-mono">01/01/2022</span></p>
        <div class="absolute -right-4 -bottom-4 w-16 h-16 bg-emerald-500/10 rounded-full blur-xl pointer-events-none"></div>
      </div>

      <!-- Card 2: Vigentes -->
      <div class="glass-card glass-card-hover rounded-2xl p-3 sm:p-4 space-y-1.5 sm:space-y-2 relative overflow-hidden group">
        <div class="flex items-center justify-between text-slate-400">
          <span class="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-teal-400/80">Normas Vigentes</span>
          <span class="text-sm sm:text-base group-hover:scale-110 transition">✅</span>
        </div>
        <div class="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
          <span class="text-xl sm:text-2xl md:text-3xl font-extrabold text-white font-mono" id="stat-vigentes">0</span>
          <span class="text-[11px] sm:text-xs text-teal-400 font-medium">vigentes</span>
          <span class="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30" id="stat-vigentes-pct">
            100%
          </span>
        </div>
        <div class="pt-0.5">
          <span class="inline-block text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30 truncate max-w-full" id="stat-vigentes-badge">
            Total no acervo: ...
          </span>
        </div>
        <p class="text-[10px] sm:text-[11px] text-slate-400">Plena eficácia jurídica em vigor no Brasil</p>
        <div class="absolute -right-4 -bottom-4 w-16 h-16 bg-teal-500/10 rounded-full blur-xl pointer-events-none"></div>
      </div>

      <!-- Card 3: Grafo de Relações -->
      <div class="glass-card glass-card-hover rounded-2xl p-3 sm:p-4 space-y-1.5 sm:space-y-2 relative overflow-hidden group">
        <div class="flex items-center justify-between text-slate-400">
          <span class="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-cyan-400/80">Conexões Mapeadas</span>
          <span class="text-sm sm:text-base group-hover:scale-110 transition">🕸️</span>
        </div>
        <div class="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
          <span class="text-xl sm:text-2xl md:text-3xl font-extrabold text-white font-mono" id="stat-relacoes">0</span>
          <span class="text-[11px] sm:text-xs text-cyan-400 font-medium">arestas</span>
        </div>
        <div class="pt-0.5">
          <span class="inline-block text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30 truncate max-w-full" id="stat-relacoes-badge">
            Total no acervo: ...
          </span>
        </div>
        <p class="text-[10px] sm:text-[11px] text-slate-400">Relações (altera, revoga, cita)</p>
        <div class="absolute -right-4 -bottom-4 w-16 h-16 bg-cyan-500/10 rounded-full blur-xl pointer-events-none"></div>
      </div>

      <!-- Card 4: Volume Médio / Picos -->
      <div class="glass-card glass-card-hover rounded-2xl p-3 sm:p-4 space-y-1.5 sm:space-y-2 relative overflow-hidden group">
        <div class="flex items-center justify-between text-slate-400">
          <span class="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-amber-400/80">Pico Regulatório</span>
          <span class="text-sm sm:text-base group-hover:scale-110 transition">⚡</span>
        </div>
        <div class="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
          <span class="text-xl sm:text-2xl md:text-3xl font-extrabold text-white font-mono" id="stat-pico-valor">0</span>
          <span class="text-[11px] sm:text-xs text-amber-400 font-medium">atos</span>
          <span class="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono border border-amber-500/30" id="stat-pico-data">-</span>
        </div>
        <div class="pt-0.5">
          <span class="inline-block text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30 truncate max-w-full" id="stat-pico-badge">
            Recorde histórico: ...
          </span>
        </div>
        <p class="text-[10px] sm:text-[11px] text-slate-400" id="stat-pico-sub">Maior volume diário no período</p>
        <div class="absolute -right-4 -bottom-4 w-16 h-16 bg-amber-500/10 rounded-full blur-xl pointer-events-none"></div>
      </div>
    </section>

    <!-- Área de Exploração em Duas Colunas: Grafo e Feed -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

      <!-- Coluna da Esquerda: Grafo Determinístico Interativo & Analytics -->
      <div id="graph-section" class="lg:col-span-12 space-y-4">
        <div class="glass-card rounded-2xl p-3.5 sm:p-5 space-y-3 relative">
          
          <div class="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 class="text-sm md:text-base font-bold text-white flex items-center gap-2">
                <span>🕸️</span>
                <span>Grafo de Relações Regulatórias</span>
              </h3>
              <p class="text-[11px] sm:text-xs text-slate-400">Física interativa de conexões entre RDCs, Portarias, REs e Leis</p>
            </div>
            <div class="flex items-center gap-1.5 text-xs">
              <button id="btn-zoom-in" class="w-8 h-8 rounded-lg bg-[#0b241a] hover:bg-emerald-950 text-emerald-300 border border-emerald-500/30 flex items-center justify-center font-bold" title="Aproximar">+</button>
              <button id="btn-zoom-out" class="w-8 h-8 rounded-lg bg-[#0b241a] hover:bg-emerald-950 text-emerald-300 border border-emerald-500/30 flex items-center justify-center font-bold" title="Afastar">-</button>
              <button id="btn-reset-view" class="px-2.5 h-8 rounded-lg bg-[#0b241a] hover:bg-emerald-950 text-emerald-300 border border-emerald-500/30 flex items-center justify-center text-xs" title="Resetar visualização">Reset</button>
            </div>
          </div>

          <!-- Canvas do Grafo -->
          <div class="relative w-full h-[340px] sm:h-[420px] md:h-[480px] lg:h-[520px] bg-[#030a07] rounded-xl overflow-hidden border border-emerald-500/20 shadow-[inset_0_4px_24px_rgba(0,0,0,0.65)]" style="background-image: radial-gradient(rgba(16, 185, 129, 0.12) 1px, transparent 1px); background-size: 22px 22px;">
            <canvas id="graph-canvas" class="w-full h-full block"></canvas>

            <!-- Overlay de Carregamento Assíncrono -->
            <div id="graph-loading-overlay" class="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#030a07]/90 backdrop-blur-sm p-4 text-center">
              <div class="w-10 h-10 rounded-full border-2 border-emerald-500/25 border-t-[#00ff87] animate-spin mb-3"></div>
              <p class="text-sm font-semibold text-white">Carregando grafo regulatório...</p>
              <p id="graph-loading-subtext" class="text-xs text-emerald-300/80 font-mono mt-1">Baixando data/grafo/relacoes.json (~23 MB)...</p>
            </div>

            <!-- Overlay de Erro / Fallback (ex.: abertura via file:// ou erro de rede) -->
            <div id="graph-error-overlay" class="hidden absolute inset-0 z-30 flex items-center justify-center bg-[#030a07]/95 backdrop-blur-md p-4 sm:p-6 overflow-y-auto">
              <div class="max-w-lg w-full glass-card rounded-2xl p-4 sm:p-5 space-y-3 border-rose-500/30 text-center">
                <div class="text-2xl">⚠️</div>
                <h4 class="text-sm sm:text-base font-bold text-white">Não foi possível carregar os dados do grafo</h4>
                <p id="graph-error-message" class="text-xs text-slate-300 leading-relaxed"></p>
                <pre id="graph-error-commands" class="hidden text-left text-[11px] font-mono bg-[#04130c] border border-emerald-500/25 rounded-xl p-3 text-emerald-300 overflow-x-auto select-all"></pre>
                <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button type="button" id="btn-retry-fetch" onclick="carregarDadosGrafo()" class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition cursor-pointer">
                    Tentar novamente
                  </button>
                  <label for="fallback-json-input" class="px-4 py-2 rounded-xl bg-[#082016] hover:bg-emerald-950 text-emerald-300 border border-emerald-500/35 font-semibold text-xs transition cursor-pointer inline-flex items-center gap-1.5">
                    <span>📂 Carregar relacoes.json manualmente</span>
                    <input id="fallback-json-input" type="file" accept=".json,application/json" class="hidden">
                  </label>
                </div>
              </div>
            </div>
            
            <!-- Legenda Flutuante Completa e Interativa com Botão Minimizar -->
            <div id="grafo-legenda-card" class="absolute bottom-2 sm:bottom-3 left-2 sm:left-3 bg-[#04130c]/95 backdrop-blur-md border border-emerald-500/30 rounded-xl p-2 sm:p-2.5 text-[10px] md:text-[11px] shadow-[0_12px_36px_rgba(0,0,0,0.7)] z-20 transition-all duration-200 max-w-[calc(100%-16px)] sm:max-w-[270px] pointer-events-auto">
              <div class="flex items-center justify-between gap-2 border-b border-emerald-500/20 pb-1.5 mb-1.5 cursor-pointer select-none" onclick="toggleLegendaGrafo()" title="Minimizar ou expandir legenda">
                <div class="font-bold text-slate-200 flex items-center gap-1.5">
                  <span class="text-emerald-400">🏷️</span>
                  <span>Legenda de Tipologias</span>
                </div>
                <button id="legenda-toggle-btn" type="button" class="w-5 h-5 flex items-center justify-center rounded hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-300 text-xs transition" aria-label="Alternar legenda">▼</button>
              </div>
              <div id="grafo-legenda-body" class="space-y-1.5">
                <div class="grid grid-cols-2 gap-x-2.5 gap-y-1">
                  <button type="button" onclick="filtrarPorTipo('RDC')" class="flex items-center gap-1.5 text-slate-300 hover:text-emerald-300 text-left transition cursor-pointer" title="Filtrar RDC">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#10b981] shadow-[0_0_8px_#10b981] shrink-0"></span> RDC
                  </button>
                  <button type="button" onclick="filtrarPorTipo('RE')" class="flex items-center gap-1.5 text-slate-300 hover:text-teal-300 text-left transition cursor-pointer" title="Filtrar RE">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#14b8a6] shadow-[0_0_8px_#14b8a6] shrink-0"></span> RE
                  </button>
                  <button type="button" onclick="filtrarPorTipo('PORTARIA')" class="flex items-center gap-1.5 text-slate-300 hover:text-amber-300 text-left transition cursor-pointer" title="Filtrar Portaria">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#f59e0b] shadow-[0_0_8px_#f59e0b] shrink-0"></span> Portaria
                  </button>
                  <button type="button" onclick="filtrarPorTipo('IN')" class="flex items-center gap-1.5 text-slate-300 hover:text-cyan-300 text-left transition cursor-pointer" title="Filtrar IN">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#06b6d4] shadow-[0_0_8px_#06b6d4] shrink-0"></span> IN
                  </button>
                  <button type="button" onclick="filtrarPorTipo('CPB')" class="flex items-center gap-1.5 text-slate-300 hover:text-pink-300 text-left transition cursor-pointer" title="Filtrar CPB">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#ec4899] shadow-[0_0_8px_#ec4899] shrink-0"></span> CPB
                  </button>
                  <button type="button" onclick="filtrarPorTipo('LEI_FEDERAL')" class="flex items-center gap-1.5 text-slate-300 hover:text-green-300 text-left transition cursor-pointer" title="Filtrar Lei Federal">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#22c55e] shadow-[0_0_8px_#22c55e] shrink-0"></span> Lei Federal
                  </button>
                  <button type="button" onclick="filtrarPorTipo('DEP')" class="flex items-center gap-1.5 text-slate-300 hover:text-blue-300 text-left transition cursor-pointer" title="Filtrar Despacho">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#3b82f6] shadow-[0_0_8px_#3b82f6] shrink-0"></span> Despacho
                  </button>
                  <button type="button" onclick="filtrarPorTipo('TAP')" class="flex items-center gap-1.5 text-slate-300 hover:text-red-300 text-left transition cursor-pointer" title="Filtrar Termo de Apreensão">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#ef4444] shadow-[0_0_8px_#ef4444] shrink-0"></span> Apreensão
                  </button>
                  <button type="button" onclick="filtrarPorTipo('OUTROS')" class="col-span-2 flex items-center gap-1.5 text-slate-400 hover:text-slate-200 text-left transition cursor-pointer pt-0.5" title="Outros atos regulatórios">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#64748b] shadow-[0_0_6px_#64748b] shrink-0"></span> Outros Atos
                  </button>
                </div>
                <div class="border-t border-emerald-500/15 pt-1.5 mt-1 space-y-1 text-[10px] text-slate-400">
                  <div class="flex items-center gap-2">
                    <span class="w-4 h-[2px] bg-emerald-500/50 shrink-0"></span>
                    <span>Citação / Relação</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="w-4 h-[2px] bg-[#00ff87] shadow-[0_0_6px_#00ff87] shrink-0"></span>
                    <span>Vínculo Ativo (Foco)</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Botão Limpar Foco -->
            <button id="btn-clear-focus" class="hidden absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-emerald-500/30 hover:bg-emerald-500/40 text-emerald-200 border border-emerald-400 text-xs font-semibold backdrop-blur shadow-lg transition z-20">
              Desfazer Foco no Nó
            </button>
          </div>

          <!-- Filtro de Tipos Rápido em Pills -->
          <div class="pt-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            <span class="text-[11px] text-slate-400 font-medium shrink-0">Filtrar:</span>
            <button data-tipo="ALL" class="tipo-filter-btn px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 transition shrink-0">Todos</button>
            <button data-tipo="RDC" class="tipo-filter-btn px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#092217] text-slate-300 hover:text-white border border-emerald-500/20 transition shrink-0">RDC</button>
            <button data-tipo="RE" class="tipo-filter-btn px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#092217] text-slate-300 hover:text-white border border-emerald-500/20 transition shrink-0">RE</button>
            <button data-tipo="PORTARIA" class="tipo-filter-btn px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#092217] text-slate-300 hover:text-white border border-emerald-500/20 transition shrink-0">Portaria</button>
            <button data-tipo="IN" class="tipo-filter-btn px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#092217] text-slate-300 hover:text-white border border-emerald-500/20 transition shrink-0">IN</button>
            <button data-tipo="CPB" class="tipo-filter-btn px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#092217] text-slate-300 hover:text-white border border-emerald-500/20 transition shrink-0">CPB</button>
            <button data-tipo="LEI_FEDERAL" class="tipo-filter-btn px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#092217] text-slate-300 hover:text-white border border-emerald-500/20 transition shrink-0">Lei Federal</button>
            <button data-tipo="DEP" class="tipo-filter-btn px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#092217] text-slate-300 hover:text-white border border-emerald-500/20 transition shrink-0">Despacho</button>
            <button data-tipo="TAP" class="tipo-filter-btn px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#092217] text-slate-300 hover:text-white border border-emerald-500/20 transition shrink-0">Apreensão</button>
            <button data-tipo="OUTROS" class="tipo-filter-btn px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#092217] text-slate-300 hover:text-white border border-emerald-500/20 transition shrink-0">Outros</button>
          </div>
        </div>

        <!-- Distribuição por Tipologia (Donut & Analytics) -->
        <div class="glass-card rounded-2xl p-3.5 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-5">
          <div class="space-y-1 text-center sm:text-left w-full sm:w-auto">
            <h4 class="text-sm font-bold text-white flex items-center justify-center sm:justify-start gap-2">
              <span>📊</span>
              <span>Proporção por Tipologia Normativa</span>
            </h4>
            <p class="text-[11px] sm:text-xs text-slate-400">Composição do acervo regulatório consolidado (2022–2026)</p>
          </div>
          <div id="donut-container" class="flex flex-wrap sm:flex-nowrap items-center justify-center gap-4">
            <!-- Donut SVG gerado dinamicamente -->
          </div>
        </div>
      </div>
            <!-- Donut SVG gerado dinamicamente -->
          </div>
        </div>
      </div>

      <!-- Inspetor de Detalhes & Feed de Normas -->
      <div id="feed-section" class="lg:col-span-12 grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        
        <!-- Painel de Inspeção do Nó Selecionado -->
        <div class="glass-card rounded-2xl p-4 md:p-5 space-y-3 border-emerald-500/30">
          <div class="flex items-center justify-between border-b border-emerald-500/20 pb-2.5">
            <div class="flex items-center gap-2">
              <span class="text-emerald-400 text-lg">🔍</span>
              <h3 class="text-sm font-bold text-white">Inspetor de Metadados Regulatórios</h3>
            </div>
            <span id="selected-badge-situacao" class="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Vigente
            </span>
          </div>

          <div id="inspector-content" class="space-y-3 text-xs">
            <!-- Conteúdo atualizado via JS -->
            <div class="text-slate-400 text-center py-6">
              Clique em qualquer nó do grafo ou ato na lista abaixo para inspecionar os detalhes completos.
            </div>
          </div>
        </div>

        <!-- Lista Filtrada de Normas -->
        <div class="glass-card rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-white flex items-center gap-2">
              <span>📋</span>
              <span>Lista de Normas</span>
            </h3>
            <span id="list-status-badge" class="text-[11px] text-emerald-400 font-mono">
              Mostrando normas
            </span>
          </div>

          <!-- Container Scrollável da Lista de Normas -->
          <div id="norms-list-container" class="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            <div class="text-xs text-emerald-300/70 text-center py-8 bg-[#05140d] rounded-xl border border-emerald-500/10">
              Carregando lista de normas...
            </div>
          </div>
        </div>

      </div>

    </div>

    <!-- Rodapé Geral -->
    <footer class="text-center text-xs text-white pt-8 pb-4 border-t border-emerald-500/10 space-y-1.5">
      <p class="text-white font-semibold">Acervo Aberto das Normas da Anvisa • Processamento Determinístico de Grafo Regulatório</p>
      <p class="text-xs text-white">Dados obtidos via portal oficial AnvisaLegis / Datalegis • Atualização contínua via GitHub Actions</p>
      <p class="text-[11px] text-emerald-300 font-mono">📅 Histórico regulatório contínuo com dados consolidados a partir de 01/01/2022</p>
    </footer>

    <!-- Toast Flutuante de Notificação / Performance -->
    <div id="toast-aviso" class="fixed bottom-6 right-6 z-50 transform translate-y-20 opacity-0 pointer-events-none transition-all duration-300 bg-[#061810]/95 border border-emerald-400/40 text-emerald-200 text-xs px-4 py-3 rounded-xl shadow-2xl backdrop-blur-md flex items-center gap-2.5">
      <span class="text-base">⚡</span>
      <span id="toast-aviso-msg">Aviso de desempenho</span>
    </div>

  </main>

  <script id="visualizer-config" type="application/json">${serializarJsonParaScript(mergedConfig)}</script>

  <script>
    let graphData = { nodes: [], edges: [] };
    let statsData = {};

    function escapeHtml(valor) {
      return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function construirUrlMarkdownSegura(arquivo) {
      const normalizado = String(arquivo || '').replace(/\\\\/g, '/').replace(/^\\/+/, '');
      if (!normalizado || normalizado.split('/').some(seg => !seg || seg === '..' || seg === '.')) {
        return null;
      }
      const caminhoCodificado = normalizado.split('/').map(encodeURIComponent).join('/');
      return 'https://github.com/jadsonsanches/anvisa-normas/blob/main/' + caminhoCodificado;
    }

    function normalizarCorHex(cor) {
      const valor = String(cor || '').trim();
      return /^#[0-9a-fA-F]{6}$/.test(valor) ? valor : '#64748b';
    }

    const CORES = {
      RDC: '#10b981',
      RE: '#14b8a6',
      PORTARIA: '#f59e0b',
      IN: '#06b6d4',
      CPB: '#ec4899',
      LEI_FEDERAL: '#22c55e',
      DEP: '#3b82f6',
      TAP: '#ef4444',
      OUTROS: '#64748b'
    };

    // Estado reativo preenchido após carregamento dinâmico via fetch()
    let atosPorDiaMap = {};
    let globalPicoValor = 0;
    let globalPicoData = '-';
    let statsTotalGeral = 0;
    let nodes = [];
    let nodeMap = new Map();
    let edges = [];
    let adjacency = new Map();
    let transform = { x: 0, y: 0, scale: 1 };
    let isDragging = false;
    let dragNode = null;
    let hoveredNode = null;
    let lastMouse = { x: 0, y: 0 };
    let selectedNode = null;
    let focusedNodeId = null;
    let filteredNodeIds = new Set();
    let alpha = 1.0;

    const carouselContainer = document.getElementById('daily-timeline-carousel');
    const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

    // Gerador de sequência contínua de dias em um intervalo [dtIni, dtFim]
    function gerarDiasIntervalo(dtIni, dtFim) {
      const dias = [];
      const cur = new Date(dtIni.getFullYear(), dtIni.getMonth(), dtIni.getDate());
      const fim = new Date(dtFim.getFullYear(), dtFim.getMonth(), dtFim.getDate());
      while (cur <= fim) {
        const d = cur.getDate();
        const m = cur.getMonth() + 1;
        const y = cur.getFullYear();
        const diaFormatado = String(d).padStart(2, '0');
        const mesFormatado = String(m).padStart(2, '0');
        const dataStr = \`\${diaFormatado}/\${mesFormatado}/\${y}\`;
        const sem = DIAS_SEMANA[cur.getDay()];
        dias.push({
          dia: diaFormatado,
          sem,
          data: dataStr,
          mesStr: \`\${mesFormatado}/\${y}\`
        });
        cur.setDate(cur.getDate() + 1);
      }
      return dias;
    }

    // Gerador dinâmico de dias para o mês selecionado
    function gerarDiasDoMes(mesStr) {
      const [mm, aaaa] = mesStr.split('/').map(Number);
      const totalDias = new Date(aaaa, mm, 0).getDate();
      const dias = [];
      for (let d = 1; d <= totalDias; d++) {
        const diaFormatado = String(d).padStart(2, '0');
        const dataStr = \`\${diaFormatado}/\${String(mm).padStart(2, '0')}/\${aaaa}\`;
        const dt = new Date(aaaa, mm - 1, d);
        const sem = DIAS_SEMANA[dt.getDay()];
        dias.push({ dia: diaFormatado, sem, data: dataStr, mesStr });
      }
      return dias;
    }

    // Gerador de datas ativas para visão do acervo completo (fallback)
    function gerarDiasAcervo() {
      const fimAcervo = getLatestAcervoDate();
      const iniAcervo = new Date(fimAcervo);
      iniAcervo.setDate(iniAcervo.getDate() - 13);
      return gerarDiasIntervalo(iniAcervo, fimAcervo);
    }

    function parseBrDate(str) {
      if (!str || typeof str !== 'string') return null;
      const parts = str.split('/');
      if (parts.length !== 3) return null;
      const d = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const y = parseInt(parts[2], 10);
      if (isNaN(d) || isNaN(m) || isNaN(y)) return null;
      return new Date(y, m, d);
    }

    function parseIsoDate(str) {
      if (!str || typeof str !== 'string') return null;
      const parts = str.split('-');
      if (parts.length !== 3) return null;
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const d = parseInt(parts[2], 10);
      if (isNaN(d) || isNaN(m) || isNaN(y)) return null;
      return new Date(y, m, d);
    }

    function mostrarToast(msg) {
      const toast = document.getElementById('toast-aviso');
      const toastMsg = document.getElementById('toast-aviso-msg');
      if (!toast || !toastMsg) return;
      toastMsg.textContent = msg;
      toast.classList.remove('translate-y-20', 'opacity-0', 'pointer-events-none');
      clearTimeout(window.__toastTimer);
      window.__toastTimer = setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0', 'pointer-events-none');
      }, 4000);
    }

    function getLatestAcervoDate() {
      let latest = null;
      Object.keys(atosPorDiaMap).forEach(d => {
        const dt = parseBrDate(d);
        if (dt && (!latest || dt > latest)) {
          latest = dt;
        }
      });
      return latest || new Date();
    }

    function formatIsoDate(d) {
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return \`\${yyyy}-\${mm}-\${dd}\`;
    }

    let dataInicioFiltro = '';
    let dataFimFiltro = '';
    let timelineBaseIni = '';
    let timelineBaseFim = '';
    let filtroRapidoAtivo = '7_DIAS';
    let mesSelecionado = 'ALL';
    let diaSelecionado = null;

    const inputInicio = document.getElementById('filtro-data-inicio');
    const inputFim = document.getElementById('filtro-data-fim');

    function validarETruncarPeriodoMaximo() {
      if (!dataInicioFiltro || !dataFimFiltro) return;
      const dIni = parseIsoDate(dataInicioFiltro);
      const dFim = parseIsoDate(dataFimFiltro);
      if (!dIni || !dFim) return;

      const diffDays = Math.round((dFim - dIni) / (1000 * 60 * 60 * 24));
      if (diffDays > 60) {
        const novoFim = new Date(dIni);
        novoFim.setDate(novoFim.getDate() + 59);
        dataFimFiltro = formatIsoDate(novoFim);
        if (inputFim) inputFim.value = dataFimFiltro;
        mostrarToast('⚡ Limite de 60 dias: Para manter o grafo veloz, o intervalo máximo foi ajustado para 60 dias.');
      } else if (diffDays < 0) {
        dataFimFiltro = dataInicioFiltro;
        if (inputFim) inputFim.value = dataFimFiltro;
      }
    }

    function renderDailyTimeline() {
      let diasList = [];
      const baseIni = timelineBaseIni || dataInicioFiltro;
      const baseFim = timelineBaseFim || dataFimFiltro;
      const dtIni = baseIni ? parseIsoDate(baseIni) : null;
      const dtFim = baseFim ? parseIsoDate(baseFim) : null;

      if (dtIni && dtFim) {
        diasList = gerarDiasIntervalo(dtIni, dtFim);
      } else if (mesSelecionado !== 'ALL') {
        diasList = gerarDiasDoMes(mesSelecionado);
      } else {
        diasList = gerarDiasAcervo();
      }

      if (diasList.length === 0) {
        const emptyDiv = document.createElement('div');
        emptyDiv.className = 'w-full py-4 text-center text-xs text-slate-400';
        emptyDiv.textContent = 'Nenhuma data com publicações no período selecionado.';
        carouselContainer.replaceChildren(emptyDiv);
        return;
      }
      
      let maxQtd = 0;
      diasList.forEach(item => {
        const q = atosPorDiaMap[item.data] || 0;
        if (q > maxQtd) maxQtd = q;
      });
      const peakThreshold = Math.max(15, Math.floor(maxQtd * 0.7));

      const MES_ABREV = {
        '01': 'Jan', '02': 'Fev', '03': 'Mar', '04': 'Abr',
        '05': 'Mai', '06': 'Jun', '07': 'Jul', '08': 'Ago',
        '09': 'Set', '10': 'Out', '11': 'Nov', '12': 'Dez'
      };

      const fragment = document.createDocumentFragment();
      diasList.forEach(item => {
        const qtd = atosPorDiaMap[item.data] || 0;
        const isPeak = qtd >= peakThreshold && qtd > 0;
        const isSelectedDay = diaSelecionado && item.data === diaSelecionado;

        const mesPart = item.mesStr ? item.mesStr.split('/')[0] : '';
        const abrev = MES_ABREV[mesPart] || '';
        const rotuloSemana = (mesSelecionado === 'ALL' || !mesSelecionado)
          ? (abrev ? \`\${item.sem} • \${abrev}\` : item.sem)
          : item.sem;

        let cardStyle = 'bg-[#040e0a]/50 border-emerald-500/10 text-slate-500 opacity-60 hover:opacity-100 hover:border-emerald-500/30';
        if (isSelectedDay) {
          cardStyle = 'active bg-emerald-500/30 border-emerald-400 text-white shadow-lg ring-2 ring-emerald-400/50 scale-[1.03] z-10';
        } else if (diaSelecionado) {
          cardStyle = qtd > 0 ? 'bg-[#061810]/70 border-emerald-500/15 text-slate-400 hover:text-white' : 'bg-[#040e0a]/30 border-emerald-500/5 text-slate-600 opacity-40';
        } else if (qtd > 0) {
          cardStyle = 'bg-[#081e15]/80 hover:bg-[#0c2a1e] border-emerald-500/25 text-slate-200 hover:border-emerald-400/50 shadow-sm';
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = \`timeline-pill flex-1 min-w-[66px] sm:min-w-[76px] p-2 sm:p-2.5 rounded-xl border flex flex-col items-center justify-between text-center transition cursor-pointer select-none \${cardStyle}\`;
        btn.title = \`\${item.data} (\${rotuloSemana}): \${qtd} \${qtd === 1 ? 'ato' : 'atos'}\${qtd === 0 ? ' (sem publicações)' : ''}\`;
        btn.addEventListener('click', () => filtrarPorDia(item.data));

        const topSpan = document.createElement('span');
        topSpan.className = 'text-[9px] sm:text-[10px] uppercase font-semibold text-slate-400 whitespace-nowrap';
        topSpan.textContent = rotuloSemana;

        const daySpan = document.createElement('span');
        daySpan.className = 'text-sm sm:text-base font-extrabold font-mono text-white my-0.5';
        daySpan.textContent = item.dia;

        const badgeSpan = document.createElement('span');
        if (qtd > 0) {
          badgeSpan.className = \`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold \${isPeak ? 'bg-emerald-400 text-slate-950 neon-glow' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'}\`;
          badgeSpan.textContent = \`\${qtd} \${qtd === 1 ? 'ato' : 'atos'}\`;
        } else {
          badgeSpan.className = 'text-[10px] font-mono px-1.5 py-0.2 rounded-full text-slate-600';
          badgeSpan.textContent = '0 atos';
        }

        btn.append(topSpan, daySpan, badgeSpan);
        fragment.appendChild(btn);
      });
      carouselContainer.replaceChildren(fragment);
    }

    // ==========================================
    // COMPONENTE DE CALENDÁRIO MODERNO DARK EMERALD
    // ==========================================
    const calPopover = document.getElementById('custom-calendar-popover');
    const calTriggerBtn = document.getElementById('calendar-trigger-btn');
    const calTriggerLabel = document.getElementById('calendar-trigger-label');
    const calTriggerChevron = document.getElementById('calendar-trigger-chevron');
    const calPickerWrapper = document.getElementById('calendar-picker-wrapper');
    const calMonthYearTitle = document.getElementById('cal-month-year-title');
    const calDaysGrid = document.getElementById('cal-days-grid');
    const calSummaryInicio = document.getElementById('cal-summary-inicio');
    const calSummaryFim = document.getElementById('cal-summary-fim');
    const calPromptMsg = document.getElementById('cal-prompt-msg');

    let calMesVisualizacao = null; // Date do mês em visualização
    let calTempStart = null;       // ISO 'YYYY-MM-DD'
    let calTempEnd = null;         // ISO 'YYYY-MM-DD'
    let calHoverDate = null;       // ISO 'YYYY-MM-DD'
    let calPickingState = 'IDLE';  // 'IDLE' ou 'PICKING_END'

    const NOMES_MESES = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];

    window.toggleCustomCalendar = function(e) {
      if (e) e.stopPropagation();
      if (!calPopover) return;
      const isHidden = calPopover.classList.contains('hidden');
      if (isHidden) {
        abrirCustomCalendar();
      } else {
        fecharCustomCalendar();
      }
    };

    window.abrirCustomCalendar = function() {
      if (!calPopover) return;
      calPopover.classList.remove('hidden');
      if (calTriggerChevron) calTriggerChevron.classList.add('rotate-180');

      calTempStart = dataInicioFiltro || formatIsoDate(new Date());
      calTempEnd = dataFimFiltro || calTempStart;
      calHoverDate = null;
      calPickingState = 'IDLE';

      const baseDate = parseIsoDate(calTempEnd) || parseIsoDate(calTempStart) || getLatestAcervoDate();
      calMesVisualizacao = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);

      atualizarResumoCalendario();
      renderCalGrid();
    };

    window.fecharCustomCalendar = function() {
      if (!calPopover) return;
      calPopover.classList.add('hidden');
      if (calTriggerChevron) calTriggerChevron.classList.remove('rotate-180');
      calHoverDate = null;
      calPickingState = 'IDLE';
    };

    // Fechar ao clicar fora do wrapper do calendário
    document.addEventListener('click', (e) => {
      if (calPickerWrapper && !calPickerWrapper.contains(e.target)) {
        fecharCustomCalendar();
      }
    });

    // Fechar com ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') fecharCustomCalendar();
    });

    window.calNavegarMes = function(delta) {
      if (!calMesVisualizacao) return;
      calMesVisualizacao = new Date(calMesVisualizacao.getFullYear(), calMesVisualizacao.getMonth() + delta, 1);
      renderCalGrid();
    };

    function atualizarTriggerLabel() {
      if (!calTriggerLabel) return;
      if (dataInicioFiltro && dataFimFiltro) {
        if (dataInicioFiltro === dataFimFiltro) {
          const [y, m, d] = dataInicioFiltro.split('-');
          calTriggerLabel.textContent = \`\${d}/\${m}/\${y}\`;
        } else {
          const [y1, m1, d1] = dataInicioFiltro.split('-');
          const [y2, m2, d2] = dataFimFiltro.split('-');
          calTriggerLabel.textContent = \`\${d1}/\${m1} a \${d2}/\${m2}/\${y2}\`;
        }
      } else {
        calTriggerLabel.textContent = 'Selecionar período';
      }
    }

    function atualizarResumoCalendario() {
      if (calSummaryInicio) {
        if (calTempStart) {
          const [y, m, d] = calTempStart.split('-');
          calSummaryInicio.textContent = \`\${d}/\${m}/\${y}\`;
        } else {
          calSummaryInicio.textContent = '--/--/----';
        }
      }
      if (calSummaryFim) {
        if (calTempEnd) {
          const [y, m, d] = calTempEnd.split('-');
          calSummaryFim.textContent = \`\${d}/\${m}/\${y}\`;
        } else {
          calSummaryFim.textContent = calTempStart ? 'Selecione o fim...' : '--/--/----';
        }
      }
      if (calPromptMsg) {
        if (calPickingState === 'PICKING_END') {
          calPromptMsg.textContent = '👆 Clique no dia final do período (máx 60 dias)';
          calPromptMsg.className = 'text-[10px] text-amber-300 font-semibold pt-1 text-center';
        } else {
          calPromptMsg.textContent = 'Clique na data inicial e depois na data final';
          calPromptMsg.className = 'text-[10px] text-emerald-400/80 pt-1 text-center';
        }
      }
    }

    function renderCalGrid() {
      if (!calDaysGrid || !calMesVisualizacao) return;

      const ano = calMesVisualizacao.getFullYear();
      const mes = calMesVisualizacao.getMonth();

      if (calMonthYearTitle) {
        calMonthYearTitle.textContent = \`\${NOMES_MESES[mes]} \${ano}\`;
      }

      const primeiroDiaSemana = new Date(ano, mes, 1).getDay(); // 0 = Domingo
      const ultimoDiaMes = new Date(ano, mes + 1, 0).getDate();
      const ultimoDiaMesAnterior = new Date(ano, mes, 0).getDate();

      const fragment = document.createDocumentFragment();

      // Dias do mês anterior para completar o grid inicial
      for (let i = primeiroDiaSemana - 1; i >= 0; i--) {
        const diaNum = ultimoDiaMesAnterior - i;
        const prevDiv = document.createElement('div');
        prevDiv.className = 'h-8 flex items-center justify-center text-slate-600 text-[11px] rounded-lg cursor-not-allowed select-none opacity-40';
        prevDiv.textContent = String(diaNum);
        fragment.appendChild(prevDiv);
      }

      // Dias do mês atual
      for (let dia = 1; dia <= ultimoDiaMes; dia++) {
        const mm = String(mes + 1).padStart(2, '0');
        const dd = String(dia).padStart(2, '0');
        const iso = \`\${ano}-\${mm}-\${dd}\`;
        const br = \`\${dd}/\${mm}/\${ano}\`;
        const qtdAtos = atosPorDiaMap[br] || 0;

        const isStart = calTempStart === iso;
        const isEnd = calTempEnd === iso;

        let isInRange = false;
        if (calTempStart && calTempEnd) {
          isInRange = iso > calTempStart && iso < calTempEnd;
        } else if (calTempStart && calHoverDate && calPickingState === 'PICKING_END') {
          if (calHoverDate >= calTempStart) {
            isInRange = iso > calTempStart && iso <= calHoverDate;
          }
        }

        let diaClass = 'h-8 flex flex-col items-center justify-center rounded-lg text-xs font-medium cursor-pointer transition relative ';
        if (isStart && isEnd) {
          diaClass += 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/40 z-10';
        } else if (isStart) {
          diaClass += 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/40 rounded-r-none z-10';
        } else if (isEnd) {
          diaClass += 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/40 rounded-l-none z-10';
        } else if (isInRange) {
          diaClass += 'bg-emerald-500/20 text-emerald-200 rounded-none hover:bg-emerald-500/30';
        } else {
          diaClass += 'text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-300';
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = diaClass;
        btn.title = \`\${br}: \${qtdAtos} \${qtdAtos === 1 ? 'ato' : 'atos'}\`;
        btn.addEventListener('click', () => calClickDia(iso));
        btn.addEventListener('mouseenter', () => calHoverDia(iso));

        const numSpan = document.createElement('span');
        numSpan.className = 'leading-none text-[11px]';
        numSpan.textContent = String(dia);
        btn.appendChild(numSpan);

        if (qtdAtos > 0) {
          const dotSpan = document.createElement('span');
          dotSpan.className = \`w-1 h-1 rounded-full \${isStart || isEnd ? 'bg-slate-950' : 'bg-emerald-400'} mt-0.5\`;
          btn.appendChild(dotSpan);
        }

        fragment.appendChild(btn);
      }

      // Dias do próximo mês para completar o grid final
      const totalCelulas = primeiroDiaSemana + ultimoDiaMes;
      const resto = totalCelulas % 7;
      if (resto !== 0) {
        const diasExtras = 7 - resto;
        for (let dia = 1; dia <= diasExtras; dia++) {
          const nextDiv = document.createElement('div');
          nextDiv.className = 'h-8 flex items-center justify-center text-slate-600 text-[11px] rounded-lg cursor-not-allowed select-none opacity-40';
          nextDiv.textContent = String(dia);
          fragment.appendChild(nextDiv);
        }
      }

      calDaysGrid.replaceChildren(fragment);
    }

    window.calHoverDia = function(iso) {
      if (calPickingState === 'PICKING_END') {
        calHoverDate = iso;
        renderCalGrid();
      }
    };

    window.calClickDia = function(iso) {
      if (calPickingState === 'IDLE') {
        calTempStart = iso;
        calTempEnd = null;
        calPickingState = 'PICKING_END';
        atualizarResumoCalendario();
        renderCalGrid();
      } else {
        // Segundo clique
        if (iso < calTempStart) {
          calTempStart = iso;
          calTempEnd = null;
          calPickingState = 'PICKING_END';
        } else {
          const dIni = parseIsoDate(calTempStart);
          const dFim = parseIsoDate(iso);
          const diffDays = Math.round((dFim - dIni) / (1000 * 60 * 60 * 24));
          if (diffDays > 60) {
            const limite = new Date(dIni);
            limite.setDate(limite.getDate() + 59);
            calTempEnd = formatIsoDate(limite);
            mostrarToast('⚡ Limite de 60 dias: Para manter o grafo veloz, o intervalo máximo foi ajustado para 60 dias.');
          } else {
            calTempEnd = iso;
          }
          calPickingState = 'IDLE';
          calHoverDate = null;
        }
        atualizarResumoCalendario();
        renderCalGrid();
      }
    };

    window.calAplicarSelecao = function() {
      if (!calTempStart) {
        fecharCustomCalendar();
        return;
      }
      if (!calTempEnd) {
        calTempEnd = calTempStart;
      }

      dataInicioFiltro = calTempStart;
      dataFimFiltro = calTempEnd;
      filtroRapidoAtivo = 'CUSTOM';
      diaSelecionado = null;

      if (inputInicio) inputInicio.value = dataInicioFiltro;
      if (inputFim) inputFim.value = dataFimFiltro;

      // Desmarcar botões rápidos
      document.querySelectorAll('.filtro-rapido-btn').forEach(b => {
        b.className = 'filtro-rapido-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-transparent text-slate-300 hover:text-white transition';
      });

      atualizarTriggerLabel();
      fecharCustomCalendar();

      alpha = 0.8;
      atualizarRadarBadge();
      renderDailyTimeline();
      aplicarFiltros();
      wakeRender();
    };

    // Filtros Globais
    let termoBusca = '';
    let tipoFiltro = 'ALL';

    // Controle do Menu Lateral Retrátil (Hamburger)
    window.toggleSidebar = function(forcado) {
      const sidebar = document.getElementById('app-sidebar');
      const backdrop = document.getElementById('sidebar-backdrop');
      if (!sidebar) return;

      const isMobile = window.innerWidth < 768;

      if (isMobile) {
        const isOpen = !sidebar.classList.contains('-translate-x-full');
        const shouldOpen = forcado !== undefined ? forcado : !isOpen;
        if (shouldOpen) {
          sidebar.classList.remove('-translate-x-full');
          sidebar.classList.add('translate-x-0');
          backdrop?.classList.remove('hidden');
        } else {
          sidebar.classList.add('-translate-x-full');
          sidebar.classList.remove('translate-x-0');
          backdrop?.classList.add('hidden');
        }
      } else {
        const isCollapsed = sidebar.classList.contains('md:w-0');
        const shouldCollapse = forcado !== undefined ? !forcado : !isCollapsed;
        if (shouldCollapse) {
          sidebar.classList.remove('md:w-64', 'md:p-4', 'md:border-r');
          sidebar.classList.add('md:w-0', 'md:p-0', 'md:border-0', 'md:opacity-0', 'overflow-hidden');
          try { localStorage.setItem('sidebar_visivel', 'false'); } catch (e) {}
        } else {
          sidebar.classList.remove('md:w-0', 'md:p-0', 'md:border-0', 'md:opacity-0', 'overflow-hidden');
          sidebar.classList.add('md:w-64', 'md:p-4', 'md:border-r');
          try { localStorage.setItem('sidebar_visivel', 'true'); } catch (e) {}
        }
        setTimeout(() => {
          if (typeof resizeCanvas === 'function') resizeCanvas();
          if (typeof wakeRender === 'function') wakeRender();
        }, 310);
      }
    };

    // Alternar visibilidade da legenda do grafo (minimizar/expandir)
    window.toggleLegendaGrafo = function() {
      const body = document.getElementById('grafo-legenda-body');
      const btn = document.getElementById('legenda-toggle-btn');
      if (!body || !btn) return;
      if (body.classList.contains('hidden')) {
        body.classList.remove('hidden');
        btn.textContent = '▼';
        btn.title = 'Minimizar legenda';
      } else {
        body.classList.add('hidden');
        btn.textContent = '▲';
        btn.title = 'Expandir legenda';
      }
    };

    // Filtrar por tipo (usado nos botões e na legenda do grafo)
    window.filtrarPorTipo = function(tipo) {
      tipoFiltro = tipo;
      document.querySelectorAll('.tipo-filter-btn').forEach(b => {
        if (b.dataset.tipo === tipo) {
          b.classList.remove('bg-[#092217]', 'text-slate-300');
          b.classList.add('bg-emerald-500', 'text-slate-950');
        } else {
          b.classList.remove('bg-emerald-500', 'text-slate-950');
          b.classList.add('bg-[#092217]', 'text-slate-300');
        }
      });
      alpha = 0.8;
      aplicarFiltros();
      wakeRender();
    };

    function atualizarRadarBadge() {
      const radarBadge = document.getElementById('radar-badge-periodo');
      if (!radarBadge) return;

      if (diaSelecionado) {
        radarBadge.textContent = \`📅 Dia focado: \${diaSelecionado}\`;
        radarBadge.className = 'text-[10px] px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950 font-bold shadow-sm';
      } else if (filtroRapidoAtivo === '7_DIAS') {
        radarBadge.textContent = 'Últimos 7 dias';
        radarBadge.className = 'text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-normal';
      } else if (filtroRapidoAtivo === '14_DIAS') {
        radarBadge.textContent = 'Últimos 14 dias';
        radarBadge.className = 'text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-normal';
      } else if (filtroRapidoAtivo === '30_DIAS') {
        radarBadge.textContent = 'Últimos 30 dias';
        radarBadge.className = 'text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-normal';
      } else if (filtroRapidoAtivo === '60_DIAS') {
        radarBadge.textContent = 'Últimos 60 dias';
        radarBadge.className = 'text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-normal';
      } else if (dataInicioFiltro && dataFimFiltro) {
        const [y1, m1, d1] = dataInicioFiltro.split('-');
        const [y2, m2, d2] = dataFimFiltro.split('-');
        radarBadge.textContent = \`📅 \${d1}/\${m1}/\${y1} até \${d2}/\${m2}/\${y2}\`;
        radarBadge.className = 'text-[10px] px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950 font-bold shadow-sm';
      } else {
        radarBadge.textContent = 'Últimos 7 dias';
        radarBadge.className = 'text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-normal';
      }
    }

    window.aplicarFiltroRapido = function(tipo) {
      filtroRapidoAtivo = tipo;
      diaSelecionado = null;

      const fim = getLatestAcervoDate();
      const ini = new Date(fim);

      if (tipo === '7_DIAS') {
        ini.setDate(ini.getDate() - 6);
        dataInicioFiltro = formatIsoDate(ini);
        dataFimFiltro = formatIsoDate(fim);
        mesSelecionado = 'ALL';
      } else if (tipo === '14_DIAS') {
        ini.setDate(ini.getDate() - 13);
        dataInicioFiltro = formatIsoDate(ini);
        dataFimFiltro = formatIsoDate(fim);
        mesSelecionado = 'ALL';
      } else if (tipo === '30_DIAS') {
        ini.setDate(ini.getDate() - 29);
        dataInicioFiltro = formatIsoDate(ini);
        dataFimFiltro = formatIsoDate(fim);
        mesSelecionado = 'ALL';
      } else if (tipo === '60_DIAS') {
        ini.setDate(ini.getDate() - 59);
        dataInicioFiltro = formatIsoDate(ini);
        dataFimFiltro = formatIsoDate(fim);
        mesSelecionado = 'ALL';
      }

      timelineBaseIni = dataInicioFiltro;
      timelineBaseFim = dataFimFiltro;

      if (inputInicio) inputInicio.value = dataInicioFiltro;
      if (inputFim) inputFim.value = dataFimFiltro;
      calTempStart = dataInicioFiltro;
      calTempEnd = dataFimFiltro;

      document.querySelectorAll('.filtro-rapido-btn').forEach(b => {
        if (b.dataset.filtro === tipo) {
          b.className = 'filtro-rapido-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 transition';
        } else {
          b.className = 'filtro-rapido-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-transparent text-slate-300 hover:text-white transition';
        }
      });

      atualizarTriggerLabel();
      alpha = 0.8;
      atualizarRadarBadge();
      renderDailyTimeline();
      aplicarFiltros();
      wakeRender();
    };

    function onDataManualChange() {
      dataInicioFiltro = inputInicio ? inputInicio.value : '';
      dataFimFiltro = inputFim ? inputFim.value : '';
      filtroRapidoAtivo = 'CUSTOM';
      diaSelecionado = null;

      validarETruncarPeriodoMaximo();

      timelineBaseIni = dataInicioFiltro;
      timelineBaseFim = dataFimFiltro;

      const iniMatch = dataInicioFiltro.match(/^(\\d{4})-(\\d{2})/);
      const fimMatch = dataFimFiltro.match(/^(\\d{4})-(\\d{2})/);

      if (iniMatch && fimMatch && iniMatch[1] === fimMatch[1] && iniMatch[2] === fimMatch[2]) {
        mesSelecionado = \`\${iniMatch[2]}/\${iniMatch[1]}\`;
      } else if (iniMatch && !fimMatch) {
        mesSelecionado = \`\${iniMatch[2]}/\${iniMatch[1]}\`;
      } else if (!iniMatch && fimMatch) {
        mesSelecionado = \`\${fimMatch[2]}/\${fimMatch[1]}\`;
      } else if (!dataInicioFiltro && !dataFimFiltro) {
        aplicarFiltroRapido('7_DIAS');
        return;
      } else {
        mesSelecionado = 'ALL';
      }

      document.querySelectorAll('.filtro-rapido-btn').forEach(b => {
        b.className = 'filtro-rapido-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-transparent text-slate-300 hover:text-white transition';
      });

      atualizarTriggerLabel();
      alpha = 0.8;
      atualizarRadarBadge();
      renderDailyTimeline();
      aplicarFiltros();
      wakeRender();
    }

    if (inputInicio) inputInicio.addEventListener('change', onDataManualChange);
    if (inputFim) inputFim.addEventListener('change', onDataManualChange);

    window.filtrarPorDia = function(data) {
      alpha = 0.8;
      if (diaSelecionado === data) {
        // Toggle: Se já estava filtrando por esse dia, desseleciona e volta para o período completo
        diaSelecionado = null;
        dataInicioFiltro = timelineBaseIni;
        dataFimFiltro = timelineBaseFim;
      } else {
        // Filtra pelo dia clicado, mantendo a visualização dos 14 dias com a pílula ativa
        diaSelecionado = data;
        if (data && data.length === 10) {
          const [dd, mm, yyyy] = data.split('/');
          const iso = \`\${yyyy}-\${mm}-\${dd}\`;
          dataInicioFiltro = iso;
          dataFimFiltro = iso;
        }
      }

      if (inputInicio) inputInicio.value = dataInicioFiltro;
      if (inputFim) inputFim.value = dataFimFiltro;
      calTempStart = dataInicioFiltro;
      calTempEnd = dataFimFiltro;

      atualizarTriggerLabel();
      atualizarRadarBadge();
      renderDailyTimeline();
      aplicarFiltros();
      wakeRender();
    };

    const btnVerTodosDias = document.getElementById('btn-ver-todos-dias');
    if (btnVerTodosDias) {
      btnVerTodosDias.addEventListener('click', () => {
        aplicarFiltroRapido('60_DIAS');
      });
    }

    window.limparTodosFiltros = function() {
      termoBusca = '';
      tipoFiltro = 'ALL';
      alpha = 0.8;
      const searchEl = document.getElementById('search-input');
      if (searchEl) searchEl.value = '';
      
      document.querySelectorAll('.tipo-filter-btn').forEach(b => {
        b.classList.remove('bg-emerald-500', 'text-slate-950');
        b.classList.add('bg-[#092217]', 'text-slate-300');
        if (b.dataset.tipo === 'ALL') {
          b.classList.add('bg-emerald-500', 'text-slate-950');
        }
      });

      aplicarFiltroRapido('7_DIAS');
    };

    // Canvas & Grafo Engine
    const canvas = document.getElementById('graph-canvas');
    const ctx = canvas.getContext('2d');
    let width, height;

    function resizeCanvas() {
      width = canvas.parentElement.clientWidth || 700;
      height = canvas.parentElement.clientHeight || 480;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    function isNodeVisible(n) {
      return filteredNodeIds.has(n.id);
    }

    // Raio visual com compensação de zoom (Semantic Zoom) para não ficar gigante ao aproximar
    function getNodeRenderRadius(n, isHighlighted, isHovered) {
      const zoomCompensation = Math.pow(transform.scale, 0.72);
      const baseR = n.radius / zoomCompensation;
      if (isHighlighted) return baseR * 1.45;
      if (isHovered) return baseR * 1.25;
      return baseR;
    }

    // Física estável e amortecida com Spatial Hash Grid O(N) e resfriamento térmico
    function stepPhysics() {
      if (alpha < 0.005 && !dragNode) return;

      const repulsion = 450;
      const springLength = 45;
      const springK = 0.05;
      const damping = 0.82;

      const visibleList = nodes.filter(isNodeVisible);
      if (visibleList.length === 0) return;

      // Spatial Hash Grid O(N) para acelerar repulsão em mais de 40x
      const cellSize = 130;
      const grid = new Map();

      for (let i = 0; i < visibleList.length; i++) {
        const n = visibleList[i];
        const cx = Math.floor(n.x / cellSize);
        const cy = Math.floor(n.y / cellSize);
        const key = cx + ',' + cy;
        let cell = grid.get(key);
        if (!cell) {
          cell = [];
          grid.set(key, cell);
        }
        cell.push(n);
      }

      const neighborOffsets = [
        [0, 0], [1, 0], [-1, 0], [0, 1], [0, -1],
        [1, 1], [1, -1], [-1, 1], [-1, -1]
      ];

      for (let i = 0; i < visibleList.length; i++) {
        const n1 = visibleList[i];
        const cx = Math.floor(n1.x / cellSize);
        const cy = Math.floor(n1.y / cellSize);

        for (let o = 0; o < 9; o++) {
          const key = (cx + neighborOffsets[o][0]) + ',' + (cy + neighborOffsets[o][1]);
          const cell = grid.get(key);
          if (!cell) continue;

          for (let j = 0; j < cell.length; j++) {
            const n2 = cell[j];
            if (n1.id >= n2.id) continue;

            let dx = n2.x - n1.x;
            let dy = n2.y - n1.y;
            let distSq = dx * dx + dy * dy + 49;
            if (distSq < 16900) {
              let dist = Math.sqrt(distSq);
              let force = (repulsion / distSq) * alpha;
              force = Math.min(force, 8);
              let fx = (dx / dist) * force;
              let fy = (dy / dist) * force;
              n1.vx -= fx;
              n1.vy -= fy;
              n2.vx += fx;
              n2.vy += fy;
            }
          }
        }
      }

      // Molas das arestas com tensão balanceada
      edges.forEach(e => {
        if (!isNodeVisible(e.sourceNode) || !isNodeVisible(e.targetNode)) return;
        let dx = e.targetNode.x - e.sourceNode.x;
        let dy = e.targetNode.y - e.sourceNode.y;
        let dist = Math.sqrt(dx * dx + dy * dy) || 1;
        let force = (dist - springLength) * springK * alpha;
        force = Math.max(-10, Math.min(10, force));
        let fx = (dx / dist) * force;
        let fy = (dy / dist) * force;
        e.sourceNode.vx += fx;
        e.sourceNode.vy += fy;
        e.targetNode.vx -= fx;
        e.targetNode.vy -= fy;
      });

      // Gravidade central e amortecimento
      const centerX = width / 2;
      const centerY = height / 2;
      visibleList.forEach(n => {
        let dx = centerX - n.x;
        let dy = centerY - n.y;
        n.vx += dx * 0.02 * alpha;
        n.vy += dy * 0.02 * alpha;

        n.vx = Math.max(-10, Math.min(10, n.vx * damping));
        n.vy = Math.max(-10, Math.min(10, n.vy * damping));

        if (n !== dragNode) {
          n.x += n.vx;
          n.y += n.vy;
        }
      });

      alpha *= 0.975;
    }

    // Reorganiza, estabiliza (warmup) e centraliza os nós visíveis no viewport
    function organizarLayoutVisivel(opts) {
      const reseed = opts && opts.reseed === true;
      const fit = !opts || opts.fit !== false;
      const visibleList = nodes.filter(isNodeVisible);
      const cx = (width || 700) / 2;
      const cy = (height || 480) / 2;

      if (visibleList.length === 0) {
        transform = { x: 0, y: 0, scale: 1 };
        return;
      }

      if (reseed) {
        const spacing = visibleList.length <= 1500 ? 18 : 11;
        for (let i = 0; i < visibleList.length; i++) {
          const n = visibleList[i];
          const angle = i * 2.39996;
          const r = Math.sqrt(i) * spacing;
          n.x = cx + Math.cos(angle) * r;
          n.y = cy + Math.sin(angle) * r;
          n.vx = 0;
          n.vy = 0;
        }
      }

      alpha = 1.0;

      if (visibleList.length <= 1500) {
        for (let t = 0; t < 120; t++) {
          stepPhysics();
        }
        alpha = Math.max(alpha, 0.25);

        if (fit) {
          let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
          for (let i = 0; i < visibleList.length; i++) {
            const n = visibleList[i];
            if (n.x < minX) minX = n.x;
            if (n.x > maxX) maxX = n.x;
            if (n.y < minY) minY = n.y;
            if (n.y > maxY) maxY = n.y;
          }
          const boxW = Math.max(80, maxX - minX);
          const boxH = Math.max(80, maxY - minY);
          const pad = 72;
          const availW = Math.max(120, (width || 700) - pad * 2);
          const availH = Math.max(120, (height || 480) - pad * 2);
          const targetScale = Math.min(1.4, Math.max(0.35, Math.min(availW / boxW, availH / boxH)));
          const boxCenterX = (minX + maxX) / 2;
          const boxCenterY = (minY + maxY) / 2;
          transform = {
            x: cx - boxCenterX * targetScale,
            y: cy - boxCenterY * targetScale,
            scale: targetScale
          };
        }
      } else if (fit) {
        transform = { x: 0, y: 0, scale: 1 };
      }
    }

    // Render loop sob demanda com Viewport Culling e Fast-Path
    let isRenderLoopActive = false;

    function wakeRender() {
      if (!isRenderLoopActive) {
        isRenderLoopActive = true;
        requestAnimationFrame(draw);
      }
    }

    function draw() {
      stepPhysics();

      const dpr = window.devicePixelRatio || 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      ctx.save();
      ctx.translate(transform.x, transform.y);
      ctx.scale(transform.scale, transform.scale);

      const invScale = 1 / transform.scale;
      const minX = -transform.x * invScale - 60;
      const minY = -transform.y * invScale - 60;
      const maxX = (width - transform.x) * invScale + 60;
      const maxY = (height - transform.y) * invScale + 60;

      function inViewport(x, y, r = 25) {
        return x + r >= minX && x - r <= maxX && y + r >= minY && y - r <= maxY;
      }

      const isFastPath = isDragging || dragNode;

      // Desenhar Arestas (apenas visíveis no viewport)
      edges.forEach(e => {
        if (!isNodeVisible(e.sourceNode) || !isNodeVisible(e.targetNode)) return;
        if (!inViewport(e.sourceNode.x, e.sourceNode.y, 20) && !inViewport(e.targetNode.x, e.targetNode.y, 20)) return;

        const isRelated = focusedNodeId && (e.source === focusedNodeId || e.target === focusedNodeId);
        ctx.beginPath();
        ctx.moveTo(e.sourceNode.x, e.sourceNode.y);
        ctx.lineTo(e.targetNode.x, e.targetNode.y);

        if (isRelated) {
          ctx.shadowColor = 'rgba(0, 255, 135, 0.45)';
          ctx.shadowBlur = isFastPath ? 0 : 8;
          ctx.strokeStyle = '#00ff87';
          ctx.lineWidth = 1.8 * invScale;
        } else {
          ctx.shadowBlur = 0;
          ctx.strokeStyle = focusedNodeId ? 'rgba(16, 185, 129, 0.08)' : 'rgba(16, 185, 129, 0.18)';
          ctx.lineWidth = 1 * invScale;
        }
        ctx.stroke();
      });
      ctx.shadowBlur = 0;

      // Desenhar Nós (Viewport Culling: ignora nós fora da tela)
      nodes.forEach(n => {
        if (!isNodeVisible(n)) return;
        if (!inViewport(n.x, n.y, 35)) return;

        const isSelected = selectedNode && selectedNode.id === n.id;
        const isFocused = focusedNodeId && focusedNodeId === n.id;
        const isHovered = hoveredNode && hoveredNode.id === n.id;
        const isHighlighted = isSelected || isFocused;
        const isNeighbor = focusedNodeId && adjacency.get(focusedNodeId)?.has(n.id);
        const isDimmed = focusedNodeId && !isHighlighted && !isNeighbor;

        const r = getNodeRenderRadius(n, isHighlighted, isHovered);
        const baseColor = CORES[n.tipo] || CORES.OUTROS;

        ctx.save();
        if (isDimmed) {
          ctx.globalAlpha = 0.35;
        }

        // Halo externo translúcido para nós selecionados, vizinhos ou em hover
        if (isHighlighted || isHovered || isNeighbor) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, r * (isHighlighted ? 1.65 : 1.4), 0, Math.PI * 2);
          ctx.fillStyle = isHighlighted ? 'rgba(0, 255, 135, 0.16)' : (baseColor + '24');
          ctx.fill();
        }

        // Shadow antes do fill (desativado durante arrasto para 60 FPS lisos)
        if (!isFastPath) {
          if (isHighlighted) {
            ctx.shadowColor = '#00ff87';
            ctx.shadowBlur = 18;
            ctx.shadowOffsetY = 0;
          } else if (isHovered || isNeighbor) {
            ctx.shadowColor = baseColor;
            ctx.shadowBlur = 14;
            ctx.shadowOffsetY = 2;
          } else {
            ctx.shadowColor = baseColor;
            ctx.shadowBlur = 9;
            ctx.shadowOffsetY = 3;
          }
        }

        // Esfera (Gradiente ou Flat no Fast-Path)
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        if (isFastPath) {
          ctx.fillStyle = baseColor;
        } else {
          const grad = ctx.createRadialGradient(
            n.x - r * 0.3,
            n.y - r * 0.3,
            r * 0.1,
            n.x,
            n.y,
            r
          );
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(0.28, baseColor);
          grad.addColorStop(1, baseColor);
          ctx.fillStyle = grad;
        }
        ctx.fill();

        // Resetar shadow para desenhar a borda nítida
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        if (isHighlighted) {
          ctx.strokeStyle = '#00ff87';
          ctx.lineWidth = 2.2 * invScale;
          ctx.stroke();
        } else if (isNeighbor || isHovered) {
          ctx.strokeStyle = '#e2f8ee';
          ctx.lineWidth = 1.5 * invScale;
          ctx.stroke();
        } else {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
          ctx.lineWidth = 0.9 * invScale;
          ctx.stroke();
        }

        // Rótulo de texto com pill glassmórfico e tamanho proporcional na tela
        if (isHighlighted || isHovered || isNeighbor || n.tipo === 'RDC' || (transform.scale > 1.35 && n.arquivo)) {
          const fontSize = (isHighlighted ? 11 : 10) * invScale;
          ctx.font = (isHighlighted ? '600 ' : '500 ') + fontSize + 'px "Plus Jakarta Sans", sans-serif';
          const textWidth = ctx.measureText(n.id).width;
          const padX = 5 * invScale;
          const padY = 2.5 * invScale;
          const labelX = n.x + r + 5 * invScale;
          const labelY = n.y - fontSize / 2 - padY + 1 * invScale;
          const pillW = textWidth + padX * 2;
          const pillH = fontSize + padY * 2;
          const pillRadius = 4 * invScale;

          if (!isFastPath) {
            ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
            ctx.shadowBlur = 8;
            ctx.shadowOffsetY = 2;
          }

          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(labelX, labelY, pillW, pillH, pillRadius);
          } else {
            ctx.rect(labelX, labelY, pillW, pillH);
          }
          ctx.fillStyle = isHighlighted ? 'rgba(6, 28, 19, 0.92)' : 'rgba(5, 20, 13, 0.82)';
          ctx.fill();

          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;
          ctx.strokeStyle = isHighlighted ? 'rgba(0, 255, 135, 0.5)' : 'rgba(16, 185, 129, 0.22)';
          ctx.lineWidth = 0.8 * invScale;
          ctx.stroke();

          ctx.fillStyle = isHighlighted ? '#00ff87' : '#e6f4ee';
          ctx.textBaseline = 'middle';
          ctx.fillText(n.id, labelX + padX, n.y + 0.5 * invScale);
        }

        ctx.restore();
      });

      ctx.restore();

      // On-demand rendering loop: encerra quando estabiliza e não há interação
      if (alpha > 0.005 || dragNode || isDragging) {
        requestAnimationFrame(draw);
      } else {
        isRenderLoopActive = false;
      }
    }

    // Busca de nó sob o cursor respeitando o raio compensado pelo zoom
    function findNodeAt(mx, my) {
      const hitPadding = 4 / transform.scale;
      for (let i = nodes.length - 1; i >= 0; i--) {
        const n = nodes[i];
        if (!isNodeVisible(n)) continue;
        const isHighlighted = (selectedNode && selectedNode.id === n.id) || (focusedNodeId && focusedNodeId === n.id);
        const r = getNodeRenderRadius(n, isHighlighted, false);
        const dx = n.x - mx;
        const dy = n.y - my;
        if (Math.sqrt(dx * dx + dy * dy) <= r + hitPadding) {
          return n;
        }
      }
      return null;
    }

    function applyZoomAt(factor, pivotX, pivotY) {
      const newScale = Math.max(0.35, Math.min(4.5, transform.scale * factor));
      const ratio = newScale / transform.scale;
      transform.x = pivotX - (pivotX - transform.x) * ratio;
      transform.y = pivotY - (pivotY - transform.y) * ratio;
      transform.scale = newScale;
      wakeRender();
    }

    // Eventos do Canvas (Pan & Zoom)
    canvas.addEventListener('mousedown', e => {
      const rect = canvas.getBoundingClientRect();
      const mx = (e.clientX - rect.left - transform.x) / transform.scale;
      const my = (e.clientY - rect.top - transform.y) / transform.scale;

      const clicked = findNodeAt(mx, my);

      if (clicked) {
        dragNode = clicked;
        selecionarNo(clicked);
      } else {
        isDragging = true;
        lastMouse = { x: e.clientX, y: e.clientY };
      }
      wakeRender();
    });

    window.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      if (dragNode) {
        dragNode.x = (e.clientX - rect.left - transform.x) / transform.scale;
        dragNode.y = (e.clientY - rect.top - transform.y) / transform.scale;
        dragNode.vx = 0;
        dragNode.vy = 0;
        alpha = Math.max(alpha, 0.3);
        wakeRender();
      } else if (isDragging) {
        transform.x += (e.clientX - lastMouse.x);
        transform.y += (e.clientY - lastMouse.y);
        lastMouse = { x: e.clientX, y: e.clientY };
        wakeRender();
      } else if (e.target === canvas) {
        const mx = (e.clientX - rect.left - transform.x) / transform.scale;
        const my = (e.clientY - rect.top - transform.y) / transform.scale;
        const prevHover = hoveredNode;
        hoveredNode = findNodeAt(mx, my);
        canvas.style.cursor = hoveredNode ? 'pointer' : 'grab';
        if (prevHover !== hoveredNode) {
          wakeRender();
        }
      }
    });

    window.addEventListener('mouseup', () => {
      dragNode = null;
      isDragging = false;
      wakeRender();
    });

    // Eventos de Toque Mobile (Touch / Pinch-to-Zoom / Pan)
    let lastTouchDist = null;
    let touchStartPos = null;

    canvas.addEventListener('touchstart', e => {
      const rect = canvas.getBoundingClientRect();
      if (e.touches.length === 1) {
        const touch = e.touches[0];
        const mx = (touch.clientX - rect.left - transform.x) / transform.scale;
        const my = (touch.clientY - rect.top - transform.y) / transform.scale;
        const clicked = findNodeAt(mx, my);

        touchStartPos = { x: touch.clientX, y: touch.clientY };
        lastMouse = { x: touch.clientX, y: touch.clientY };

        if (clicked) {
          dragNode = clicked;
          selecionarNo(clicked);
          e.preventDefault();
        } else {
          isDragging = true;
        }
      } else if (e.touches.length === 2) {
        e.preventDefault();
        isDragging = false;
        dragNode = null;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        lastTouchDist = Math.hypot(dx, dy);
      }
      wakeRender();
    }, { passive: false });

    window.addEventListener('touchmove', e => {
      if (e.touches.length === 2 && lastTouchDist) {
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const newDist = Math.hypot(dx, dy);
        const factor = newDist / lastTouchDist;
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;

        applyZoomAt(factor, midX, midY);
        lastTouchDist = newDist;
      } else if (e.touches.length === 1) {
        const touch = e.touches[0];
        if (dragNode) {
          e.preventDefault();
          const rect = canvas.getBoundingClientRect();
          dragNode.x = (touch.clientX - rect.left - transform.x) / transform.scale;
          dragNode.y = (touch.clientY - rect.top - transform.y) / transform.scale;
          dragNode.vx = 0;
          dragNode.vy = 0;
          alpha = Math.max(alpha, 0.3);
          wakeRender();
        } else if (isDragging && e.target === canvas) {
          const distMoved = touchStartPos ? Math.hypot(touch.clientX - touchStartPos.x, touch.clientY - touchStartPos.y) : 0;
          if (distMoved > 6) {
            e.preventDefault();
            transform.x += (touch.clientX - lastMouse.x);
            transform.y += (touch.clientY - lastMouse.y);
            lastMouse = { x: touch.clientX, y: touch.clientY };
            wakeRender();
          }
        }
      }
    }, { passive: false });

    window.addEventListener('touchend', e => {
      if (e.touches.length === 0) {
        dragNode = null;
        isDragging = false;
        lastTouchDist = null;
        wakeRender();
      } else if (e.touches.length === 1) {
        lastTouchDist = null;
        lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    });

    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const pivotX = e.clientX - rect.left;
      const pivotY = e.clientY - rect.top;
      const zoomFactor = e.deltaY < 0 ? 1.14 : 0.88;
      applyZoomAt(zoomFactor, pivotX, pivotY);
    });

    document.getElementById('btn-zoom-in').addEventListener('click', () => {
      applyZoomAt(1.25, width / 2, height / 2);
    });
    document.getElementById('btn-zoom-out').addEventListener('click', () => {
      applyZoomAt(0.8, width / 2, height / 2);
    });
    document.getElementById('btn-reset-view').addEventListener('click', () => {
      focusedNodeId = null;
      document.getElementById('btn-clear-focus').classList.add('hidden');
      organizarLayoutVisivel({ reseed: true, fit: true });
      wakeRender();
    });
    document.getElementById('btn-clear-focus').addEventListener('click', () => {
      focusedNodeId = null;
      document.getElementById('btn-clear-focus').classList.add('hidden');
      wakeRender();
    });

    // Função de Seleção e Atualização de Inspetor
    function selecionarNo(node) {
      selectedNode = node;
      focusedNodeId = node.id;
      document.getElementById('btn-clear-focus').classList.remove('hidden');
      wakeRender();

      const badgeSituacao = document.getElementById('selected-badge-situacao');
      badgeSituacao.textContent = node.situacao || 'vigente';
      if (node.situacao === 'revogada') {
        badgeSituacao.className = 'text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30';
      } else {
        badgeSituacao.className = 'text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
      }

      const vizinhos = Array.from(adjacency.get(node.id) || []);

      const content = document.getElementById('inspector-content');
      const wrapper = document.createElement('div');
      wrapper.className = 'space-y-3';

      const headerBox = document.createElement('div');
      const titleEl = document.createElement('h4');
      titleEl.className = 'text-base font-bold text-white tracking-wide';
      titleEl.textContent = node.id || '';

      const metaRow = document.createElement('div');
      metaRow.className = 'flex items-center gap-2 text-slate-400 text-[11px] mt-0.5';

      const dateSpan = document.createElement('span');
      dateSpan.textContent = '📅 ' + (node.data_ato || node.ano || 'Ano N/D');
      metaRow.appendChild(dateSpan);

      if (node.data_publicacao_dou) {
        const douSpan = document.createElement('span');
        douSpan.className = 'text-emerald-400 font-mono';
        douSpan.textContent = 'DOU: ' + node.data_publicacao_dou;
        metaRow.appendChild(douSpan);
      }

      const tipoSpan = document.createElement('span');
      tipoSpan.className = 'px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 font-mono';
      tipoSpan.textContent = node.tipo || '';
      metaRow.appendChild(tipoSpan);

      headerBox.append(titleEl, metaRow);
      wrapper.appendChild(headerBox);

      if (node.ementa) {
        const ementaBox = document.createElement('div');
        ementaBox.className = 'bg-[#05140d] p-3 rounded-xl border border-emerald-500/20 space-y-1';

        const ementaLabel = document.createElement('span');
        ementaLabel.className = 'text-[10px] font-bold uppercase tracking-wider text-emerald-400/80';
        ementaLabel.textContent = 'Ementa Oficial:';

        const ementaText = document.createElement('p');
        ementaText.className = 'text-slate-300 text-xs leading-relaxed';
        ementaText.textContent = node.ementa;

        ementaBox.append(ementaLabel, ementaText);
        wrapper.appendChild(ementaBox);
      }

      // Conexões Diretas
      const relSection = document.createElement('div');
      relSection.className = 'space-y-1.5 pt-1';

      const relHeader = document.createElement('span');
      relHeader.className = 'text-[10px] font-bold uppercase tracking-wider text-emerald-400/80 flex items-center justify-between';

      const relTitle = document.createElement('span');
      relTitle.textContent = 'Relações no Grafo:';

      const relCount = document.createElement('span');
      relCount.className = 'font-mono text-white';
      relCount.textContent = String(vizinhos.length);

      relHeader.append(relTitle, relCount);

      const relList = document.createElement('div');
      relList.className = 'flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1';

      if (vizinhos.length > 0) {
        vizinhos.forEach(v => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'px-2 py-1 rounded-lg bg-[#082016] hover:bg-emerald-900/60 text-emerald-300 border border-emerald-500/30 text-[11px] font-mono transition';
          btn.textContent = v;
          btn.addEventListener('click', () => selecionarPorId(v));
          relList.appendChild(btn);
        });
      } else {
        const emptyRel = document.createElement('span');
        emptyRel.className = 'text-slate-500 italic';
        emptyRel.textContent = 'Nenhuma relação direta identificada.';
        relList.appendChild(emptyRel);
      }

      relSection.append(relHeader, relList);
      wrapper.appendChild(relSection);

      if (node.arquivo) {
        const footerBox = document.createElement('div');
        footerBox.className = 'pt-2 border-t border-emerald-500/15 flex items-center justify-between gap-2';

        const fileSpan = document.createElement('span');
        fileSpan.className = 'text-[11px] text-slate-400 font-mono truncate max-w-[130px] sm:max-w-[200px]';
        fileSpan.textContent = node.arquivo;
        footerBox.appendChild(fileSpan);

        const urlSegura = construirUrlMarkdownSegura(node.arquivo);
        if (urlSegura) {
          const mdLink = document.createElement('a');
          mdLink.href = urlSegura;
          mdLink.target = '_blank';
          mdLink.rel = 'noopener noreferrer';
          mdLink.className = 'px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-[11px] font-semibold transition shrink-0';
          mdLink.textContent = 'Ver Markdown ↗';
          footerBox.appendChild(mdLink);
        }

        wrapper.appendChild(footerBox);
      }

      content.replaceChildren(wrapper);

      if (window.innerWidth < 1024 && !dragNode) {
        document.getElementById('inspector-content')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    window.selecionarPorId = function(id) {
      const target = nodes.find(n => n.id === id);
      if (target) {
        selecionarNo(target);
      }
    };

    // Filtros e Renderização da Lista de Normas
    const normsContainer = document.getElementById('norms-list-container');
    const searchInput = document.getElementById('search-input');

    let listRenderLimit = 30;
    let currentFilteredList = [];

    function renderNormsList() {
      const listItems = currentFilteredList.filter(n => n.arquivo);
      if (listItems.length === 0) {
        const emptyBox = document.createElement('div');
        emptyBox.className = 'text-xs text-slate-500 text-center py-8 bg-[#05140d] rounded-xl border border-emerald-500/10';
        emptyBox.textContent = 'Nenhuma norma encontrada para os filtros selecionados.';
        normsContainer.replaceChildren(emptyBox);
        return;
      }

      const visibleItems = listItems.slice(0, listRenderLimit);
      const hasMore = listItems.length > listRenderLimit;
      const fragment = document.createDocumentFragment();

      visibleItems.forEach(n => {
        const card = document.createElement('div');
        card.className = 'p-3 rounded-xl bg-[#061810]/90 hover:bg-[#0a261a] border border-emerald-500/20 cursor-pointer transition space-y-1.5 group';
        card.addEventListener('click', () => selecionarPorId(n.id));

        const topRow = document.createElement('div');
        topRow.className = 'flex items-center justify-between';

        const idSpan = document.createElement('span');
        idSpan.className = 'font-bold text-xs text-white group-hover:text-emerald-300 font-mono transition';
        idSpan.textContent = n.id || '';

        const sitSpan = document.createElement('span');
        const isRevogada = n.situacao === 'revogada';
        sitSpan.className = 'text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ' + (
          isRevogada ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
        );
        sitSpan.textContent = n.situacao || 'vigente';

        topRow.append(idSpan, sitSpan);
        card.appendChild(topRow);

        const metaRow = document.createElement('div');
        metaRow.className = 'flex items-center justify-between text-[10px] text-slate-400 font-mono';

        const dateSpan = document.createElement('span');
        dateSpan.textContent = '📅 ' + (n.data_ato || n.ano || 'N/D');
        metaRow.appendChild(dateSpan);

        if (n.data_publicacao_dou) {
          const douSpan = document.createElement('span');
          douSpan.className = 'text-emerald-400 font-bold';
          douSpan.textContent = 'DOU: ' + n.data_publicacao_dou;
          metaRow.appendChild(douSpan);
        }

        card.appendChild(metaRow);

        if (n.ementa) {
          const ementaP = document.createElement('p');
          ementaP.className = 'text-[11px] text-slate-300 line-clamp-2 leading-relaxed';
          ementaP.textContent = n.ementa;
          card.appendChild(ementaP);
        }

        fragment.appendChild(card);
      });

      if (hasMore) {
        const moreWrap = document.createElement('div');
        moreWrap.className = 'pt-2 text-center';

        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'w-full py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-semibold transition active:scale-98';
        moreBtn.textContent = 'Carregar mais 30 normas (+' + (listItems.length - listRenderLimit) + ' restantes)';
        moreBtn.addEventListener('click', carregarMaisNormas);

        moreWrap.appendChild(moreBtn);
        fragment.appendChild(moreWrap);
      }

      normsContainer.replaceChildren(fragment);
    }

    window.carregarMaisNormas = function() {
      listRenderLimit += 30;
      renderNormsList();
    };

    function atualizarMetricas(filtered) {
      const internal = filtered.filter(n => n.arquivo);
      const total = internal.length;
      const vigentes = internal.filter(n => (n.situacao || 'vigente') === 'vigente').length;
      const pct = total > 0 ? Math.round((vigentes / total) * 100) : 100;

      const fSet = new Set(filtered.map(n => n.id));
      const edgesCount = graphData.edges.filter(e => fSet.has(e.source) && fSet.has(e.target)).length;

      // Calcular pico diário no período
      const contagemDias = {};
      internal.forEach(n => {
        const d = n.data_publicacao_dou || n.data_ato;
        if (d) contagemDias[d] = (contagemDias[d] || 0) + 1;
      });
      let picoQtd = 0;
      let picoData = '-';
      Object.entries(contagemDias).forEach(([d, q]) => {
        if (q > picoQtd) {
          picoQtd = q;
          picoData = d;
        }
      });

      const elTotal = document.getElementById('stat-total-normas');
      const elFiltradasBadge = document.getElementById('stat-filtradas-badge');
      const elVigentes = document.getElementById('stat-vigentes');
      const elVigentesPct = document.getElementById('stat-vigentes-pct');
      const elVigentesBadge = document.getElementById('stat-vigentes-badge');
      const elRelacoes = document.getElementById('stat-relacoes');
      const elRelacoesBadge = document.getElementById('stat-relacoes-badge');
      const elPicoValor = document.getElementById('stat-pico-valor');
      const elPicoData = document.getElementById('stat-pico-data');
      const elPicoBadge = document.getElementById('stat-pico-badge');
      const elPicoSub = document.getElementById('stat-pico-sub');

      const fmt = n => Number(n || 0).toLocaleString('pt-BR');

      // Card 1: Destaque mostra o período, badge mostra o total full
      if (elTotal) elTotal.textContent = fmt(total);
      if (elFiltradasBadge) {
        elFiltradasBadge.textContent = \`Total no acervo: \${fmt(statsTotalGeral)}\`;
      }

      // Card 2: Destaque mostra vigentes no período, badge mostra total de vigentes no acervo
      if (elVigentes) elVigentes.textContent = fmt(vigentes);
      if (elVigentesPct) elVigentesPct.textContent = \`\${pct}%\`;
      if (elVigentesBadge) {
        elVigentesBadge.textContent = \`Total no acervo: \${fmt(statsData.vigentes || 0)}\`;
      }

      // Card 3: Destaque mostra arestas no período, badge mostra conexões no acervo
      if (elRelacoes) elRelacoes.textContent = fmt(edgesCount);
      if (elRelacoesBadge) {
        elRelacoesBadge.textContent = \`Total no acervo: \${fmt(statsData.totalRelacoes || graphData.edges.length)}\`;
      }

      // Card 4: Destaque mostra o pico no período, badge mostra recorde histórico
      if (elPicoValor) elPicoValor.textContent = fmt(picoQtd);
      if (elPicoData) elPicoData.textContent = picoData !== '-' ? picoData.slice(0, 5) : '-';
      if (elPicoBadge && globalPicoValor > 0) {
        elPicoBadge.textContent = \`Recorde histórico: \${fmt(globalPicoValor)} atos\`;
      }
      if (elPicoSub) {
        elPicoSub.textContent = picoData !== '-' ? \`Pico registrado em \${picoData}\` : 'Sem dados para o filtro';
      }
    }

    function aplicarFiltros() {
      const q = termoBusca.toLowerCase().trim();

      const dtIni = dataInicioFiltro ? parseIsoDate(dataInicioFiltro) : null;
      const dtFim = dataFimFiltro ? parseIsoDate(dataFimFiltro) : null;

      function estaNoPeriodo(dataStr) {
        if (!dataStr) return false;
        const dt = parseBrDate(dataStr);
        if (!dt) return false;
        if (dtIni && dt < dtIni) return false;
        if (dtFim && dt > dtFim) return false;
        return true;
      }

      // Se houver busca textual ativa, busca ampla em todo o banco e traz vizinhos imediatos
      let matchedByQuery = null;
      if (q) {
        matchedByQuery = new Set();
        nodes.forEach(n => {
          const inId = n.id.toLowerCase().includes(q);
          const inEmenta = n.ementa && n.ementa.toLowerCase().includes(q);
          const inAno = n.ano && n.ano.includes(q);
          const inDataAto = n.data_ato && n.data_ato.includes(q);
          const inDataDou = n.data_publicacao_dou && n.data_publicacao_dou.includes(q);
          if (inId || inEmenta || inAno || inDataAto || inDataDou) {
            matchedByQuery.add(n.id);
            const viz = adjacency.get(n.id);
            if (viz) {
              viz.forEach(v => matchedByQuery.add(v));
            }
          }
        });
      }

      // Mapear nós internos que atendem ao período
      const internalInPeriod = new Set();
      nodes.forEach(n => {
        if (!n.arquivo) return;
        if (!dtIni && !dtFim) {
          internalInPeriod.add(n.id);
          return;
        }
        if (estaNoPeriodo(n.data_publicacao_dou) || estaNoPeriodo(n.data_ato)) {
          internalInPeriod.add(n.id);
        }
      });

      const filtered = nodes.filter(n => {
        // Se houver busca de texto ativa, filtra pelo subgrafo da consulta
        if (matchedByQuery) {
          if (!matchedByQuery.has(n.id)) return false;
        } else if (dtIni || dtFim) {
          // Filtro por Período de Data
          if (n.arquivo) {
            if (!internalInPeriod.has(n.id)) return false;
          } else {
            const viz = adjacency.get(n.id);
            let hasConn = false;
            if (viz) {
              for (const v of viz) {
                if (internalInPeriod.has(v)) {
                  hasConn = true;
                  break;
                }
              }
            }
            if (!hasConn) return false;
          }
        }

        // Filtro por tipo
        if (tipoFiltro !== 'ALL') {
          if (tipoFiltro === 'OUTROS') {
            const tiposPrincipais = ['RDC', 'RE', 'PORTARIA', 'IN', 'CPB', 'LEI_FEDERAL', 'DEP', 'TAP'];
            if (tiposPrincipais.includes(n.tipo)) return false;
          } else if (n.tipo !== tipoFiltro) {
            return false;
          }
        }

        return true;
      });

      filteredNodeIds = new Set(filtered.map(n => n.id));
      const fmt = n => Number(n || 0).toLocaleString('pt-BR');
      document.getElementById('count-filtered').textContent = \`\${fmt(filtered.length)} de \${fmt(nodes.length)} nós\`;

      const listStatus = document.getElementById('list-status-badge');
      const internalCount = filtered.filter(n => n.arquivo).length;
      const fmtInternal = fmt(internalCount);
      if (q) {
        listStatus.textContent = \`Encontrados \${fmtInternal} atos para "\${q}"\`;
      } else if (diaSelecionado) {
        listStatus.textContent = \`Exibindo \${fmtInternal} atos do dia \${diaSelecionado} (clique no dia para ver todos)\`;
      } else if (dataInicioFiltro && dataFimFiltro && dataInicioFiltro === dataFimFiltro) {
        const [y, m, d] = dataInicioFiltro.split('-');
        listStatus.textContent = \`Exibindo \${fmtInternal} atos de \${d}/\${m}/\${y}\`;
      } else if (dataInicioFiltro && dataFimFiltro) {
        const [y1, m1, d1] = dataInicioFiltro.split('-');
        const [y2, m2, d2] = dataFimFiltro.split('-');
        listStatus.textContent = \`Exibindo \${fmtInternal} atos (\${d1}/\${m1} a \${d2}/\${m2}/\${y2})\`;
      } else if (filtroRapidoAtivo === '7_DIAS') {
        listStatus.textContent = \`Exibindo \${fmtInternal} atos dos últimos 7 dias\`;
      } else if (filtroRapidoAtivo === '14_DIAS') {
        listStatus.textContent = \`Exibindo \${fmtInternal} atos dos últimos 14 dias\`;
      } else if (filtroRapidoAtivo === '30_DIAS') {
        listStatus.textContent = \`Exibindo \${fmtInternal} atos dos últimos 30 dias\`;
      } else if (filtroRapidoAtivo === '60_DIAS') {
        listStatus.textContent = \`Exibindo \${fmtInternal} atos (últimos 60 dias)\`;
      } else {
        listStatus.textContent = \`Exibindo \${fmtInternal} atos\`;
      }

      atualizarMetricas(filtered);
      buildDonutChart(filtered);

      // Renderizar lista progressiva
      listRenderLimit = 30;
      currentFilteredList = filtered;
      renderNormsList();

      organizarLayoutVisivel({ reseed: filtered.length <= 1500, fit: true });
    }

    let searchDebounceTimer = null;
    searchInput.addEventListener('input', e => {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        termoBusca = e.target.value;
        alpha = 0.8;
        aplicarFiltros();
        wakeRender();
      }, 150);
    });

    // Filtros por Tipo de Ato
    document.querySelectorAll('.tipo-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        filtrarPorTipo(btn.dataset.tipo);
      });
    });

    // Construção do Donut Chart SVG dinâmico
    function buildDonutChart(filtered) {
      const container = document.getElementById('donut-container');
      if (!container) return;

      const targetNodes = filtered ? filtered.filter(n => n.arquivo) : nodes.filter(n => n.arquivo);
      const tiposCount = {};
      targetNodes.forEach(n => {
        tiposCount[n.tipo] = (tiposCount[n.tipo] || 0) + 1;
      });

      const total = Object.values(tiposCount).reduce((a, b) => a + b, 0) || 1;
      let acc = 0;

      const slices = Object.entries(tiposCount)
        .sort((a, b) => b[1] - a[1])
        .map(([tipo, count]) => {
          const pct = count / total;
          const start = acc;
          acc += pct;
          return { tipo, count, pct, start, end: acc, color: normalizarCorHex(CORES[tipo] || '#64748b') };
        });

      if (slices.length === 0) {
        const emptyDiv = document.createElement('div');
        emptyDiv.className = 'text-xs text-slate-500 py-4';
        emptyDiv.textContent = 'Sem dados.';
        container.replaceChildren(emptyDiv);
        return;
      }

      const SVG_NS = 'http://www.w3.org/2000/svg';
      const svgEl = document.createElementNS(SVG_NS, 'svg');
      svgEl.setAttribute('viewBox', '0 0 100 100');
      svgEl.setAttribute('class', 'w-20 h-20 transform -rotate-90 shrink-0');

      slices.forEach(s => {
        const a1 = s.start * 2 * Math.PI;
        const a2 = s.end * 2 * Math.PI;
        const x1 = 50 + 40 * Math.cos(a1);
        const y1 = 50 + 40 * Math.sin(a1);
        const x2 = 50 + 40 * Math.cos(a2);
        const y2 = 50 + 40 * Math.sin(a2);
        const largeArc = (s.end - s.start) > 0.5 ? 1 : 0;
        const d = s.pct >= 0.999 ? 'M 50 10 A 40 40 0 1 1 49.99 10 Z' :
                  \`M \${x1} \${y1} A 40 40 0 \${largeArc} 1 \${x2} \${y2}\`;

        const pathEl = document.createElementNS(SVG_NS, 'path');
        pathEl.setAttribute('d', d);
        pathEl.setAttribute('fill', 'none');
        pathEl.setAttribute('stroke', normalizarCorHex(s.color));
        pathEl.setAttribute('stroke-width', '16');
        pathEl.setAttribute('class', 'donut-segment cursor-pointer transition');

        const titleEl = document.createElementNS(SVG_NS, 'title');
        titleEl.textContent = String(s.tipo || '') + ': ' + Number(s.count).toLocaleString('pt-BR') + ' (' + Math.round(s.pct * 100) + '%)';
        pathEl.appendChild(titleEl);
        svgEl.appendChild(pathEl);
      });

      const legendEl = document.createElement('div');
      legendEl.className = 'grid grid-cols-2 gap-x-4 gap-y-1 text-xs';

      slices.slice(0, 4).forEach(s => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'flex items-center gap-1.5';

        const dotSpan = document.createElement('span');
        dotSpan.className = 'w-2 h-2 rounded-full';
        dotSpan.style.backgroundColor = normalizarCorHex(s.color);

        const labelSpan = document.createElement('span');
        labelSpan.className = 'text-slate-300 font-medium';
        labelSpan.textContent = String(s.tipo || '') + ':';

        const countStrong = document.createElement('strong');
        countStrong.className = 'text-white font-mono';
        countStrong.textContent = Number(s.count).toLocaleString('pt-BR');

        itemDiv.append(dotSpan, labelSpan, countStrong);
        legendEl.appendChild(itemDiv);
      });

      container.replaceChildren(svgEl, legendEl);
    }

    window.scrollToSection = function(id) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };

    function exibirErroCarregamento(err) {
      const loadingOverlay = document.getElementById('graph-loading-overlay');
      const errorOverlay = document.getElementById('graph-error-overlay');
      const errorMsgEl = document.getElementById('graph-error-message');
      const errorCmdEl = document.getElementById('graph-error-commands');
      const countEl = document.getElementById('count-filtered');
      const listStatusEl = document.getElementById('list-status-badge');
      const timelineEl = document.getElementById('daily-timeline-carousel');
      const normsEl = document.getElementById('norms-list-container');

      if (loadingOverlay) loadingOverlay.classList.add('hidden');
      if (errorOverlay) errorOverlay.classList.remove('hidden');

      const isFileProtocol = window.location.protocol === 'file:';
      const detail = err && err.message ? err.message : String(err || 'Erro desconhecido');

      if (errorMsgEl) {
        if (isFileProtocol) {
          errorMsgEl.textContent = 'Navegadores bloqueiam requisições fetch() locais quando o HTML é aberto diretamente via file:// (política CORS). Para carregar data/grafo/relacoes.json automaticamente, inicie um servidor HTTP local na raiz do repositório ou selecione o arquivo manualmente abaixo:';
        } else {
          errorMsgEl.textContent = 'Não foi possível carregar data/grafo/relacoes.json (' + detail + '). Verifique se o arquivo existe no servidor ou selecione-o manualmente abaixo.';
        }
      }

      if (errorCmdEl) {
        if (isFileProtocol) {
          errorCmdEl.textContent = 'npx serve .\\n# ou\\npython -m http.server 8000\\n# acesse: http://localhost:8000/visualizador.html';
          errorCmdEl.classList.remove('hidden');
        } else {
          errorCmdEl.textContent = '';
          errorCmdEl.classList.add('hidden');
        }
      }

      if (countEl) countEl.textContent = 'Erro ao carregar';
      if (listStatusEl) listStatusEl.textContent = 'Dados indisponíveis';

      if (timelineEl) {
        timelineEl.replaceChildren();
        const msgDiv = document.createElement('div');
        msgDiv.className = 'w-full py-4 text-center text-xs text-rose-300/80';
        msgDiv.textContent = isFileProtocol
          ? 'Linha do tempo indisponível via file:// até carregar data/grafo/relacoes.json.'
          : 'Erro ao carregar linha do tempo regulatória.';
        timelineEl.appendChild(msgDiv);
      }

      if (normsEl) {
        normsEl.replaceChildren();
        const msgDiv = document.createElement('div');
        msgDiv.className = 'text-xs text-rose-300/80 text-center py-8 bg-[#05140d] rounded-xl border border-rose-500/20';
        msgDiv.textContent = 'Dados do grafo não carregados. Use o painel acima para tentar novamente ou selecionar data/grafo/relacoes.json.';
        normsEl.appendChild(msgDiv);
      }
    }

    function inicializarVisualizador(grafo, stats) {
      if (!grafo || !Array.isArray(grafo.nodes) || !Array.isArray(grafo.edges)) {
        throw new Error('Estrutura JSON inválida: esperado objeto com arrays nodes e edges.');
      }

      graphData = grafo;

      const internalNodes = grafo.nodes.filter(n => n.arquivo);
      if (stats && typeof stats === 'object' && typeof stats.totalNormas === 'number') {
        statsData = stats;
      } else {
        const vigentesCount = internalNodes.filter(n => (n.situacao || 'vigente') === 'vigente').length;
        const porTipoFallback = {};
        internalNodes.forEach(n => {
          const t = n.tipo || 'OUTROS';
          porTipoFallback[t] = (porTipoFallback[t] || 0) + 1;
        });
        statsData = {
          totalNormas: internalNodes.length,
          vigentes: vigentesCount,
          revogadas: internalNodes.length - vigentesCount,
          porTipo: porTipoFallback,
          totalRelacoes: grafo.edges.length
        };
      }

      atosPorDiaMap = {};
      internalNodes.forEach(n => {
        const d = n.data_publicacao_dou || n.data_ato || '';
        if (d) {
          atosPorDiaMap[d] = (atosPorDiaMap[d] || 0) + 1;
        }
      });

      globalPicoValor = 0;
      globalPicoData = '-';
      Object.entries(atosPorDiaMap).forEach(([d, q]) => {
        if (q > globalPicoValor) {
          globalPicoValor = q;
          globalPicoData = d;
        }
      });

      statsTotalGeral = statsData.totalNormas || internalNodes.length;

      resizeCanvas();

      // Distribuição inicial em Espiral Áurea concêntrica e estável
      nodes = grafo.nodes.map((n, i) => {
        const angle = i * 2.39996;
        const r = Math.sqrt(i) * 11;
        return {
          ...n,
          x: (width || 700) / 2 + Math.cos(angle) * r,
          y: (height || 480) / 2 + Math.sin(angle) * r,
          vx: 0,
          vy: 0,
          radius: n.arquivo ? 6.5 : 4
        };
      });

      nodeMap = new Map(nodes.map(n => [n.id, n]));
      edges = grafo.edges
        .map(e => ({
          ...e,
          sourceNode: nodeMap.get(e.source),
          targetNode: nodeMap.get(e.target)
        }))
        .filter(e => e.sourceNode && e.targetNode);

      adjacency = new Map();
      nodes.forEach(n => adjacency.set(n.id, new Set()));
      edges.forEach(e => {
        adjacency.get(e.source)?.add(e.target);
        adjacency.get(e.target)?.add(e.source);
      });

      transform = { x: 0, y: 0, scale: 1 };
      isDragging = false;
      dragNode = null;
      hoveredNode = null;
      selectedNode = nodes[0] || null;
      focusedNodeId = null;
      document.getElementById('btn-clear-focus')?.classList.add('hidden');
      filteredNodeIds = new Set(nodes.map(n => n.id));
      alpha = 1.0;

      const loadingOverlay = document.getElementById('graph-loading-overlay');
      const errorOverlay = document.getElementById('graph-error-overlay');
      if (loadingOverlay) loadingOverlay.classList.add('hidden');
      if (errorOverlay) errorOverlay.classList.add('hidden');

      buildDonutChart();
      if (nodes.length > 0) {
        selecionarNo(nodes[0]);
      }
      window.aplicarFiltroRapido('7_DIAS');
      wakeRender();
    }

    window.carregarDadosGrafo = async function() {
      const loadingOverlay = document.getElementById('graph-loading-overlay');
      const loadingSubtext = document.getElementById('graph-loading-subtext');
      const errorOverlay = document.getElementById('graph-error-overlay');
      const countEl = document.getElementById('count-filtered');

      const cfgEl = document.getElementById('visualizer-config');
      let visualizerConfig = {};
      if (cfgEl && cfgEl.textContent) {
        try {
          visualizerConfig = JSON.parse(cfgEl.textContent);
        } catch (e) {}
      }
      const relacoesUrl = typeof visualizerConfig.relacoesUrl === 'string' && visualizerConfig.relacoesUrl
        ? visualizerConfig.relacoesUrl
        : 'data/grafo/relacoes.json';
      const estatisticasUrl = typeof visualizerConfig.estatisticasUrl === 'string' && visualizerConfig.estatisticasUrl
        ? visualizerConfig.estatisticasUrl
        : 'data/grafo/estatisticas.json';

      if (loadingOverlay) loadingOverlay.classList.remove('hidden');
      if (loadingSubtext) loadingSubtext.textContent = 'Baixando data/grafo/relacoes.json (~23 MB)...';
      if (errorOverlay) errorOverlay.classList.add('hidden');
      if (countEl) countEl.textContent = 'Carregando...';

      try {
        const [relRes, statsRes] = await Promise.all([
          fetch(relacoesUrl),
          fetch(estatisticasUrl).catch(() => null)
        ]);

        if (!relRes.ok) {
          throw new Error('HTTP ' + relRes.status + ' ao carregar data/grafo/relacoes.json');
        }

        const grafo = await relRes.json();
        const stats = (statsRes && statsRes.ok) ? await statsRes.json().catch(() => null) : null;
        inicializarVisualizador(grafo, stats);
      } catch (err) {
        console.error('Erro ao carregar dados do grafo:', err);
        exibirErroCarregamento(err);
      }
    };

    const fallbackFileInput = document.getElementById('fallback-json-input');
    if (fallbackFileInput) {
      fallbackFileInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;

        const loadingOverlay = document.getElementById('graph-loading-overlay');
        const loadingSubtext = document.getElementById('graph-loading-subtext');
        const errorOverlay = document.getElementById('graph-error-overlay');
        if (loadingOverlay) loadingOverlay.classList.remove('hidden');
        if (loadingSubtext) loadingSubtext.textContent = 'Lendo arquivo local selecionado...';
        if (errorOverlay) errorOverlay.classList.add('hidden');

        try {
          const text = await file.text();
          const grafo = JSON.parse(text);
          inicializarVisualizador(grafo, null);
        } catch (err) {
          console.error('Erro ao ler relacoes.json manual:', err);
          exibirErroCarregamento(err);
        } finally {
          e.target.value = '';
        }
      });
    }

    // Inicialização
    try {
      if (window.innerWidth < 640) {
        const legBody = document.getElementById('grafo-legenda-body');
        const legBtn = document.getElementById('legenda-toggle-btn');
        if (legBody && legBtn) {
          legBody.classList.add('hidden');
          legBtn.textContent = '▲';
          legBtn.title = 'Expandir legenda';
        }
      }
      if (window.innerWidth >= 768) {
        const preferHidden = localStorage.getItem('sidebar_visivel') === 'false';
        if (preferHidden) {
          toggleSidebar(false);
        }
      }
    } catch (e) {}

    window.carregarDadosGrafo();
  </script>
</body>
</html>
`;
}

// Salvar no repositório (visualizador.html e index.html para o GitHub Pages)
function salvarArquivoComRetry(destino, conteudo, tentativas = 5) {
  for (let i = 1; i <= tentativas; i++) {
    try {
      fs.writeFileSync(destino, conteudo, 'utf8');
      return;
    } catch (err) {
      if (i === tentativas) throw err;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300 * i);
    }
  }
}

const htmlContent = gerarHtmlVisualizador();

if (process.env.ANVISA_VISUALIZER_NO_WRITE !== '1') {
  salvarArquivoComRetry(path.join(__dirname, '../visualizador.html'), htmlContent);
  salvarArquivoComRetry(path.join(__dirname, '../index.html'), htmlContent);
  console.log('✅ Novo visualizador Dark Emerald AI gerado com sucesso em visualizador.html e index.html!');
}

module.exports = {
  serializarJsonParaScript,
  gerarHtmlVisualizador,
  salvarArquivoComRetry,
};
