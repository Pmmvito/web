export const headerTemplate = `
<header class="flex flex-col sm:flex-row justify-between items-center mb-6 pb-4 border-b border-gray-700">
    <h1 class="text-3xl font-bold text-white mb-2 sm:mb-0">Painel do Gerador QAS</h1>
    <div class="flex items-center space-x-3">
        <span id="connection-status-dot" class="w-3 h-3 rounded-full bg-yellow-500 animate-pulse"></span>
        <span id="connection-status-text">Conectando...</span>
    </div>
</header>
`;

export const tabsTemplate = `
<div class="mb-6 flex justify-center space-x-2 bg-gray-800/50 backdrop-blur-sm p-2 rounded-xl shadow-lg">
    <button id="tab-dashboard" class="tab-button active w-full sm:w-auto px-6 py-3 rounded-lg font-semibold focus:outline-none flex items-center justify-center space-x-2">
        <svg data-lucide="layout-dashboard" class="w-4 h-4"></svg>
        <span>Dashboard</span>
    </button>
    <button id="tab-status" class="tab-button w-full sm:w-auto px-6 py-3 rounded-lg font-semibold focus:outline-none flex items-center justify-center space-x-2">
        <svg data-lucide="info" class="w-4 h-4"></svg>
        <span>Status Detalhado</span>
    </button>
    <button id="tab-settings" class="tab-button w-full sm:w-auto px-6 py-3 rounded-lg font-semibold focus:outline-none flex items-center justify-center space-x-2">
        <svg data-lucide="settings" class="w-4 h-4"></svg>
        <span>Configurações</span>
    </button>
</div>
`;

export const dashboardTemplate = `
<div id="dashboard-view">
    <div id="supply-alert" class="hidden bg-amber-500/10 border border-amber-400/40 text-amber-200 px-4 py-3 rounded-lg mb-6 flex items-start space-x-3 shadow-lg">
        <svg data-lucide="alert-triangle" class="w-5 h-5 mt-0.5 flex-shrink-0"></svg>
        <div>
            <p class="font-semibold uppercase tracking-wide text-amber-300 text-xs">Aviso de fornecimento</p>
            <p id="supply-alert-message" class="text-sm">--</p>
        </div>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg flex items-center space-x-4 card-hover">
            <div class="bg-indigo-600/80 p-3 rounded-full">
                <svg data-lucide="activity" class="w-6 h-6 text-white"></svg>
            </div>
            <div>
                <p class="text-sm text-gray-400">Estado do Sistema</p>
                <p id="status-sistema" class="text-xl font-bold">--</p>
            </div>
        </div>
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg flex items-center space-x-4 card-hover">
            <div class="bg-green-600/80 p-3 rounded-full">
                <svg data-lucide="zap" class="w-6 h-6 text-white"></svg>
            </div>
            <div>
                <p class="text-sm text-gray-400">Tensão da Rede</p>
                <p class="text-xl font-bold"><span id="tensao-rede">--</span> V</p>
            </div>
        </div>
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg flex items-center space-x-4 card-hover">
            <div class="bg-blue-600/80 p-3 rounded-full">
                <svg data-lucide="server" class="w-6 h-6 text-white"></svg>
            </div>
            <div>
                <p class="text-sm text-gray-400">Tensão do Gerador</p>
                <p class="text-xl font-bold"><span id="tensao-gerador">--</span> V</p>
            </div>
        </div>
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg flex items-center space-x-4 card-hover">
            <div class="bg-yellow-500/80 p-3 rounded-full">
                <svg data-lucide="battery-charging" class="w-6 h-6 text-white"></svg>
            </div>
            <div>
                <p class="text-sm text-gray-400">Tensão da Bateria</p>
                <p class="text-xl font-bold"><span id="tensao-bateria">--</span> V</p>
            </div>
        </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <div class="flex items-center justify-between mb-4">
                <h3 class="text-sm uppercase tracking-wide text-gray-400">Corrente RMS da Rede</h3>
                <svg data-lucide="plug" class="w-5 h-5 text-green-300"></svg>
            </div>
            <p class="text-3xl font-bold text-green-200"><span id="corrente-rede-rms">--</span> A</p>
            <p class="text-xs text-gray-400 mt-2">Somente quando a rede alimenta a carga</p>
        </div>
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <div class="flex items-center justify-between mb-4">
                <h3 class="text-sm uppercase tracking-wide text-gray-400">Corrente RMS do Gerador</h3>
                <svg data-lucide="cpu" class="w-5 h-5 text-blue-300"></svg>
            </div>
            <p class="text-3xl font-bold text-blue-200"><span id="corrente-gerador-rms">--</span> A</p>
            <p class="text-xs text-gray-400 mt-2">Somente quando o gerador alimenta a carga</p>
        </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div class="p-6 bg-gradient-to-br from-green-900/25 to-green-800/10 rounded-xl border border-green-700/30">
            <h3 class="text-sm uppercase tracking-wide text-green-300 mb-4 flex items-center space-x-2">
                <svg data-lucide="waves" class="w-4 h-4"></svg>
                <span>Rede – Correntes por Fase</span>
            </h3>
            <div class="grid grid-cols-3 gap-3 text-sm">
                <div class="phase-pill" id="dash-rede-corrente-fase-a">Fase A<br><span>-- A</span></div>
                <div class="phase-pill" id="dash-rede-corrente-fase-b">Fase B<br><span>-- A</span></div>
                <div class="phase-pill" id="dash-rede-corrente-fase-c">Fase C<br><span>-- A</span></div>
            </div>
        </div>
        <div class="p-6 bg-gradient-to-br from-blue-900/25 to-blue-800/10 rounded-xl border border-blue-700/30">
            <h3 class="text-sm uppercase tracking-wide text-blue-300 mb-4 flex items-center space-x-2">
                <svg data-lucide="loader" class="w-4 h-4"></svg>
                <span>Gerador – Correntes por Fase</span>
            </h3>
            <div class="grid grid-cols-3 gap-3 text-sm">
                <div class="phase-pill" id="dash-gerador-corrente-fase-a">Fase A<br><span>-- A</span></div>
                <div class="phase-pill" id="dash-gerador-corrente-fase-b">Fase B<br><span>-- A</span></div>
                <div class="phase-pill" id="dash-gerador-corrente-fase-c">Fase C<br><span>-- A</span></div>
            </div>
        </div>
    </div>

    <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover mb-8">
        <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-semibold text-gray-200 flex items-center space-x-2">
                <svg data-lucide="circuit-board" class="w-5 h-5 text-emerald-400"></svg>
                <span>Fluxo de Energia</span>
            </h2>
            <span class="text-xs uppercase tracking-wide text-gray-500">Visão esquemática</span>
        </div>
        <div class="space-y-6">
            <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0">
                <div class="flex items-center space-x-4 justify-center lg:justify-start">
                    <div id="flow-grid" class="flow-node bg-gray-900/50 border border-gray-700 rounded-xl px-4 py-3 text-center text-gray-400 transition-colors">
                        <div class="flow-icon mb-2 mx-auto w-10 h-10 rounded-full bg-gray-800/70 flex items-center justify-center">
                            <svg data-lucide="radio-tower" class="w-6 h-6"></svg>
                        </div>
                        <p class="font-semibold text-sm">Rede</p>
                        <p id="flow-grid-status" class="flow-status text-xs text-gray-500">--</p>
                    </div>
                    <div id="flow-conn-grid" class="flow-connector w-12 h-1 rounded bg-gray-700/70 transition-colors"></div>
                    <div id="flow-ats" class="flow-node bg-gray-900/50 border border-gray-700 rounded-xl px-4 py-3 text-center text-gray-400 transition-colors">
                        <div class="flow-icon mb-2 mx-auto w-10 h-10 rounded-full bg-gray-800/70 flex items-center justify-center">
                            <svg data-lucide="settings-2" class="w-6 h-6"></svg>
                        </div>
                        <p class="font-semibold text-sm">Transferência</p>
                        <p id="flow-ats-status" class="flow-status text-xs text-gray-500">--</p>
                    </div>
                    <div id="flow-conn-load" class="flow-connector w-12 h-1 rounded bg-gray-700/70 transition-colors"></div>
                    <div id="flow-load" class="flow-node bg-gray-900/50 border border-gray-700 rounded-xl px-4 py-3 text-center text-gray-400 transition-colors">
                        <div class="flow-icon mb-2 mx-auto w-10 h-10 rounded-full bg-gray-800/70 flex items-center justify-center">
                            <svg data-lucide="lightbulb" class="w-6 h-6"></svg>
                        </div>
                        <p class="font-semibold text-sm">Carga</p>
                        <p id="flow-load-status" class="flow-status text-xs text-gray-500">--</p>
                    </div>
                </div>
            </div>
            <div class="flex flex-col md:flex-row items-center justify-center md:justify-between space-y-6 md:space-y-0 md:space-x-4">
                <div class="flex items-center space-x-4">
                    <div id="flow-generator" class="flow-node bg-gray-900/50 border border-gray-700 rounded-xl px-4 py-3 text-center text-gray-400 transition-colors">
                        <div class="flow-icon mb-2 mx-auto w-10 h-10 rounded-full bg-gray-800/70 flex items-center justify-center">
                            <svg data-lucide="factory" class="w-6 h-6"></svg>
                        </div>
                        <p class="font-semibold text-sm">Gerador</p>
                        <p id="flow-generator-status" class="flow-status text-xs text-gray-500">--</p>
                    </div>
                    <div id="flow-conn-generator" class="flow-connector w-12 h-1 rounded bg-gray-700/70 transition-colors"></div>
                    <div id="flow-ats-generator" class="flow-node bg-gray-900/50 border border-gray-700 rounded-xl px-4 py-3 text-center text-gray-400 transition-colors">
                        <div class="flow-icon mb-2 mx-auto w-10 h-10 rounded-full bg-gray-800/70 flex items-center justify-center">
                            <svg data-lucide="git-merge" class="w-6 h-6"></svg>
                        </div>
                        <p class="font-semibold text-sm">Entrada ATS</p>
                        <p id="flow-ats-generator-status" class="flow-status text-xs text-gray-500">--</p>
                    </div>
                </div>
                <div class="flex items-center space-x-4">
                    <div id="flow-battery" class="flow-node bg-gray-900/50 border border-gray-700 rounded-xl px-4 py-3 text-center text-gray-400 transition-colors">
                        <div class="flow-icon mb-2 mx-auto w-10 h-10 rounded-full bg-gray-800/70 flex items-center justify-center">
                            <svg data-lucide="battery-charging" class="w-6 h-6"></svg>
                        </div>
                        <p class="font-semibold text-sm">Bateria</p>
                        <p id="flow-battery-status" class="flow-status text-xs text-gray-500">--</p>
                    </div>
                    <div id="flow-conn-bypass" class="flow-connector w-12 h-1 rounded bg-gray-700/70 transition-colors"></div>
                    <div id="flow-bypass" class="flow-node bg-gray-900/50 border border-gray-700 rounded-xl px-4 py-3 text-center text-gray-400 transition-colors">
                        <div class="flow-icon mb-2 mx-auto w-10 h-10 rounded-full bg-gray-800/70 flex items-center justify-center">
                            <svg data-lucide="repeat-2" class="w-6 h-6"></svg>
                        </div>
                        <p class="font-semibold text-sm">Bypass</p>
                        <p id="flow-bypass-status" class="flow-status text-xs text-gray-500">--</p>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <div class="flex items-center justify-between mb-4">
                <h3 class="text-sm uppercase tracking-wide text-gray-400">Corrente Total</h3>
                <svg data-lucide="waves" class="w-5 h-5 text-cyan-300"></svg>
            </div>
            <p class="text-3xl font-bold text-cyan-200"><span id="corrente-atual">--</span> A</p>
            <p class="text-xs text-gray-400 mt-2">Rede: <span id="corrente-rede-card">-- A</span> • Gerador: <span id="corrente-gerador-card">-- A</span></p>
            <p class="text-xs text-gray-400 mt-1">Fonte ativa: <span id="fonte-ativa-card">--</span></p>
        </div>
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <div class="flex items-center justify-between mb-4">
                <h3 class="text-sm uppercase tracking-wide text-gray-400">Potência Instantânea</h3>
                <svg data-lucide="gauge" class="w-5 h-5 text-purple-300"></svg>
            </div>
            <p class="text-3xl font-bold text-purple-200"><span id="potencia-atual">--</span> kW</p>
            <p class="text-xs text-gray-400 mt-2">Rede: <span id="potencia-rede-card">-- kW</span> • Gerador: <span id="potencia-gerador-card">-- kW</span></p>
            <p class="text-xs text-gray-400 mt-1">Atualizado a cada ciclo de leitura</p>
        </div>
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <div class="flex items-center justify-between mb-4">
                <h3 class="text-sm uppercase tracking-wide text-gray-400">Energia e Custo</h3>
                <svg data-lucide="wallet" class="w-5 h-5 text-emerald-300"></svg>
            </div>
            <div class="flex items-baseline space-x-4">
                <p class="text-3xl font-bold text-emerald-200"><span id="energia-acumulada">--</span> kWh</p>
                <p class="text-xl font-semibold text-emerald-300">R$ <span id="custo-estimado">--</span></p>
            </div>
            <p class="text-xs text-gray-400 mt-2">Valores acumulados desde o último boot</p>
            <p class="text-xs text-gray-400 mt-1">Rede: R$ <span id="custo-rede-resumo">--</span> • Gerador: R$ <span id="custo-diesel-resumo">--</span></p>
        </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <h2 class="text-xl font-semibold mb-4 text-center text-green-400">Tensão da Rede por Fase (V)</h2>
            <div class="chart-container">
                <canvas id="redeVoltageChart"></canvas>
            </div>
        </div>
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <h2 class="text-xl font-semibold mb-4 text-center text-blue-400">Tensão do Gerador por Fase (V)</h2>
            <div class="chart-container">
                <canvas id="geradorVoltageChart"></canvas>
            </div>
        </div>
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <h2 class="text-xl font-semibold mb-4 text-center text-green-200">Corrente da Rede por Fase (A)</h2>
            <div class="chart-container">
                <canvas id="redeCurrentChart"></canvas>
            </div>
        </div>
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <h2 class="text-xl font-semibold mb-4 text-center text-blue-200">Corrente do Gerador por Fase (A)</h2>
            <div class="chart-container">
                <canvas id="geradorCurrentChart"></canvas>
            </div>
        </div>
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <h2 class="text-xl font-semibold mb-4 text-center text-yellow-400">Tensão da Bateria (V)</h2>
            <div class="chart-container">
                <canvas id="bateriaVoltageChart"></canvas>
            </div>
        </div>
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <h2 class="text-xl font-semibold mb-4 text-center">Frequência (Hz)</h2>
            <div class="chart-container">
                <canvas id="frequencyChart"></canvas>
            </div>
        </div>
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <h2 class="text-xl font-semibold mb-4 text-center text-purple-300">Potência Instantânea (kW)</h2>
            <div class="chart-container">
                <canvas id="powerChart"></canvas>
            </div>
        </div>
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <h2 class="text-xl font-semibold mb-4 text-center text-emerald-300">Energia Acumulada (kWh)</h2>
            <div class="chart-container">
                <canvas id="energyChart"></canvas>
            </div>
        </div>
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <h2 class="text-xl font-semibold mb-4 text-center text-emerald-300">Custo Acumulado por Fonte (R$)</h2>
            <div class="chart-container">
                <canvas id="costChart"></canvas>
            </div>
        </div>
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <h2 class="text-xl font-semibold mb-4 text-center text-cyan-300">Energia por Fonte (kWh)</h2>
            <div class="chart-container">
                <canvas id="energySourceChart"></canvas>
            </div>
        </div>
    </div>
</div>

    <div id="debug-tools" class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover hidden">
        <h2 class="text-xl font-bold mb-3 flex items-center space-x-2">
            <svg data-lucide="bug" class="w-5 h-5 text-amber-300"></svg>
            <span>Ferramentas de Debug</span>
        </h2>
        <p class="text-sm text-gray-300/80 mb-4">Dispare cenários simulados para validar o comportamento do gerador. Disponível apenas no modo mock.</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button type="button" data-debug-action="queda_rede" class="debug-action-btn">
                <svg data-lucide="zap-off" class="w-4 h-4"></svg>
                <span>Queda de Rede</span>
            </button>
            <button type="button" data-debug-action="undervoltage" class="debug-action-btn">
                <svg data-lucide="arrow-down" class="w-4 h-4"></svg>
                <span>Subtensão</span>
            </button>
            <button type="button" data-debug-action="overvoltage" class="debug-action-btn">
                <svg data-lucide="arrow-up" class="w-4 h-4"></svg>
                <span>Sobretensão</span>
            </button>
            <button type="button" data-debug-action="rede_normal" class="debug-action-btn">
                <svg data-lucide="rotate-ccw" class="w-4 h-4"></svg>
                <span>Reset para Rede</span>
            </button>
        </div>
        <div class="mt-4" id="debug-feedback"></div>
    </div>
`;

export const statusTemplate = `
<div id="status-view" class="hidden">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <h2 class="text-xl font-bold mb-4 flex items-center space-x-2">
                <svg data-lucide="alert-circle" class="w-5 h-5 text-indigo-400"></svg>
                <span>Estado e Eventos</span>
            </h2>
            <div class="space-y-3">
                <div class="flex justify-between items-center p-3 bg-gray-700/50 rounded-lg">
                    <span class="text-gray-300">Estado do Sistema:</span>
                    <span id="det-estado-sistema" class="font-bold text-white">--</span>
                </div>
                <div class="flex justify-between items-center p-3 bg-gray-700/50 rounded-lg">
                    <span class="text-gray-300">Último Evento:</span>
                    <span id="det-ultimo-evento" class="font-medium text-yellow-400">--</span>
                </div>
                <div class="flex justify-between items-center p-3 bg-gray-700/50 rounded-lg">
                    <span class="text-gray-300">Uptime:</span>
                    <span id="det-uptime" class="font-mono text-sm text-blue-400">--</span>
                </div>
                <div class="flex justify-between items-center p-3 bg-gray-700/50 rounded-lg">
                    <span class="text-gray-300">Fonte de Energia:</span>
                    <span id="det-fonte-alimentacao" class="font-medium text-cyan-300">--</span>
                </div>
                <div class="flex justify-between items-center p-3 bg-gray-700/50 rounded-lg">
                    <span class="text-gray-300">Anomalia na Rede:</span>
                    <span id="det-anomalia-rede" class="font-semibold text-emerald-300 transition-colors">Nenhuma</span>
                </div>
                <div class="flex justify-between items-center p-3 bg-gray-700/50 rounded-lg">
                    <span class="text-gray-300">Manutenção:</span>
                    <span id="det-status-manutencao" class="font-semibold text-emerald-300 transition-colors">Em dia</span>
                </div>
            </div>
            <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div class="p-3 bg-gray-700/40 rounded-lg border border-gray-600/40">
                    <div class="text-gray-400 mb-1 flex items-center space-x-2">
                        <svg data-lucide="plug" class="w-4 h-4 text-green-300"></svg>
                        <span>Faixa Rede</span>
                    </div>
                    <span id="det-limite-rede" class="font-mono text-gray-100">--</span>
                </div>
                <div class="p-3 bg-gray-700/40 rounded-lg border border-gray-600/40">
                    <div class="text-gray-400 mb-1 flex items-center space-x-2">
                        <svg data-lucide="cpu" class="w-4 h-4 text-blue-300"></svg>
                        <span>Faixa Gerador</span>
                    </div>
                    <span id="det-limite-gerador" class="font-mono text-gray-100">--</span>
                </div>
            </div>
        </div>
        <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <h2 class="text-xl font-bold mb-4 flex items-center space-x-2">
                <svg data-lucide="clock" class="w-5 h-5 text-indigo-400"></svg>
                <span>Temporizadores</span>
            </h2>
            <div class="space-y-3">
                <div class="flex justify-between items-center p-3 bg-gray-700/50 rounded-lg">
                    <span class="text-gray-300">Temporizador Ativo:</span>
                    <span id="det-timer-ativo" class="font-bold">--</span>
                </div>
                <div class="flex justify-between items-center p-3 bg-gray-700/50 rounded-lg">
                    <span class="text-gray-300">Tempo Restante:</span>
                    <span id="det-timer-restante" class="font-mono text-lg text-green-400">--</span>
                </div>
                <div class="flex justify-between items-center p-3 bg-gray-700/50 rounded-lg">
                    <span class="text-gray-300">Rede estável há:</span>
                    <span id="det-tempo-rede-estavel" class="font-mono text-sm text-cyan-300">--</span>
                </div>
                <div class="flex justify-between items-center p-3 bg-gray-700/50 rounded-lg">
                    <span class="text-gray-300">Próxima Manutenção:</span>
                    <span id="det-proxima-manutencao" class="font-medium text-purple-400">--</span>
                </div>
                <div class="flex justify-between items-center p-3 bg-gray-700/50 rounded-lg">
                    <span class="text-gray-300">Falha rede → Gerador:</span>
                    <span id="det-tempo-falha-rede" class="font-mono text-gray-200">--</span>
                </div>
                <div class="flex justify-between items-center p-3 bg-gray-700/50 rounded-lg">
                    <span class="text-gray-300">Estabilização do Gerador:</span>
                    <span id="det-tempo-estabilizacao" class="font-mono text-gray-200">--</span>
                </div>
                <div class="flex justify-between items-center p-3 bg-gray-700/50 rounded-lg">
                    <span class="text-gray-300">Retorno Rede → Normal:</span>
                    <span id="det-tempo-retorno-rede" class="font-mono text-gray-200">--</span>
                </div>
            </div>
        </div>
    </div>

    <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover mb-6">
        <h2 class="text-xl font-bold mb-4 flex items-center space-x-2">
            <svg data-lucide="toggle-right" class="w-5 h-5 text-indigo-400"></svg>
            <span>Estado dos Relés</span>
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="flex flex-col items-center p-4 bg-gray-700/50 rounded-lg">
                <svg data-lucide="power" class="w-8 h-8 mb-2 text-green-400"></svg>
                <span class="text-sm text-gray-400 mb-1">Relé Partida</span>
                <span id="rele-partida" class="status-badge bg-gray-600 text-gray-300">--</span>
            </div>
            <div class="flex flex-col items-center p-4 bg-gray-700/50 rounded-lg">
                <svg data-lucide="power-off" class="w-8 h-8 mb-2 text-red-400"></svg>
                <span class="text-sm text-gray-400 mb-1">Relé Parada</span>
                <span id="rele-parada" class="status-badge bg-gray-600 text-gray-300">--</span>
            </div>
            <div class="flex flex-col items-center p-4 bg-gray-700/50 rounded-lg">
                <svg data-lucide="zap" class="w-8 h-8 mb-2 text-blue-400"></svg>
                <span class="text-sm text-gray-400 mb-1">Contator Rede</span>
                <span id="rele-rede" class="status-badge bg-gray-600 text-gray-300">--</span>
            </div>
            <div class="flex flex-col items-center p-4 bg-gray-700/50 rounded-lg">
                <svg data-lucide="cpu" class="w-8 h-8 mb-2 text-yellow-400"></svg>
                <span class="text-sm text-gray-400 mb-1">Contator Gerador</span>
                <span id="rele-gerador" class="status-badge bg-gray-600 text-gray-300">--</span>
            </div>
        </div>
    </div>

    <div class="bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
        <h2 class="text-xl font-bold mb-4 flex items-center space-x-2">
            <svg data-lucide="gauge" class="w-5 h-5 text-indigo-400"></svg>
            <span>Leituras em Tempo Real</span>
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="p-4 bg-gradient-to-br from-green-900/30 to-green-800/10 rounded-lg border border-green-700/30">
                <h3 class="font-semibold text-green-400 mb-2 flex items-center space-x-2">
                    <svg data-lucide="plug" class="w-4 h-4"></svg>
                    <span>Rede Elétrica</span>
                </h3>
                <div class="space-y-2 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-400">Tensão:</span>
                        <span id="det-tensao-rede" class="font-mono font-bold text-green-300">-- V</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-400">Frequência:</span>
                        <span id="det-freq-rede" class="font-mono font-bold text-green-300">-- Hz</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-400">Faixa:</span>
                        <span id="det-status-rede" class="font-medium text-emerald-300 transition-colors">--</span>
                    </div>
                </div>
            </div>
            <div class="p-4 bg-gradient-to-br from-blue-900/30 to-blue-800/10 rounded-lg border border-blue-700/30">
                <h3 class="font-semibold text-blue-400 mb-2 flex items-center space-x-2">
                    <svg data-lucide="cpu" class="w-4 h-4"></svg>
                    <span>Gerador</span>
                </h3>
                <div class="space-y-2 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-400">Tensão:</span>
                        <span id="det-tensao-gerador" class="font-mono font-bold text-blue-300">-- V</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-400">Frequência:</span>
                        <span id="det-freq-gerador" class="font-mono font-bold text-blue-300">-- Hz</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-400">Faixa:</span>
                        <span id="det-status-gerador" class="font-medium text-emerald-300 transition-colors">--</span>
                    </div>
                </div>
            </div>
            <div class="p-4 bg-gradient-to-br from-yellow-900/30 to-yellow-800/10 rounded-lg border border-yellow-700/30">
                <h3 class="font-semibold text-yellow-400 mb-2 flex items-center space-x-2">
                    <svg data-lucide="battery-charging" class="w-4 h-4"></svg>
                    <span>Bateria</span>
                </h3>
                <div class="space-y-2 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-400">Tensão:</span>
                        <span id="det-tensao-bateria" class="font-mono font-bold text-yellow-300">-- V</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-400">Status:</span>
                        <span id="det-status-bateria" class="font-medium text-yellow-300">--</span>
                    </div>
                </div>
            </div>
        </div>
        <div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="p-4 bg-gradient-to-br from-green-900/25 to-green-800/5 rounded-lg border border-green-700/30">
                <h3 class="font-semibold text-green-300 mb-2 flex items-center space-x-2">
                    <svg data-lucide="activity-square" class="w-4 h-4"></svg>
                    <span>Rede – Tensões por Fase</span>
                </h3>
                <div class="grid grid-cols-3 gap-3 text-sm">
                    <div class="phase-pill" id="det-rede-fase-a">Fase A<br><span>-- V</span></div>
                    <div class="phase-pill" id="det-rede-fase-b">Fase B<br><span>-- V</span></div>
                    <div class="phase-pill" id="det-rede-fase-c">Fase C<br><span>-- V</span></div>
                </div>
            </div>
            <div class="p-4 bg-gradient-to-br from-blue-900/25 to-blue-800/5 rounded-lg border border-blue-700/30">
                <h3 class="font-semibold text-blue-300 mb-2 flex items-center space-x-2">
                    <svg data-lucide="aperture" class="w-4 h-4"></svg>
                    <span>Gerador – Tensões por Fase</span>
                </h3>
                <div class="grid grid-cols-3 gap-3 text-sm">
                    <div class="phase-pill" id="det-gerador-fase-a">Fase A<br><span>-- V</span></div>
                    <div class="phase-pill" id="det-gerador-fase-b">Fase B<br><span>-- V</span></div>
                    <div class="phase-pill" id="det-gerador-fase-c">Fase C<br><span>-- V</span></div>
                </div>
            </div>
        </div>
        <div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="p-4 bg-gradient-to-br from-green-900/25 to-green-800/5 rounded-lg border border-green-700/30">
                <h3 class="font-semibold text-green-300 mb-2 flex items-center space-x-2">
                    <svg data-lucide="waves" class="w-4 h-4"></svg>
                    <span>Rede – Correntes por Fase</span>
                </h3>
                <div class="grid grid-cols-3 gap-3 text-sm">
                    <div class="phase-pill" id="det-rede-corrente-fase-a">Fase A<br><span>-- A</span></div>
                    <div class="phase-pill" id="det-rede-corrente-fase-b">Fase B<br><span>-- A</span></div>
                    <div class="phase-pill" id="det-rede-corrente-fase-c">Fase C<br><span>-- A</span></div>
                </div>
            </div>
            <div class="p-4 bg-gradient-to-br from-blue-900/25 to-blue-800/5 rounded-lg border border-blue-700/30">
                <h3 class="font-semibold text-blue-300 mb-2 flex items-center space-x-2">
                    <svg data-lucide="loader" class="w-4 h-4"></svg>
                    <span>Gerador – Correntes por Fase</span>
                </h3>
                <div class="grid grid-cols-3 gap-3 text-sm">
                    <div class="phase-pill" id="det-gerador-corrente-fase-a">Fase A<br><span>-- A</span></div>
                    <div class="phase-pill" id="det-gerador-corrente-fase-b">Fase B<br><span>-- A</span></div>
                    <div class="phase-pill" id="det-gerador-corrente-fase-c">Fase C<br><span>-- A</span></div>
                </div>
            </div>
        </div>
        <div class="mt-6 bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg card-hover">
            <h2 class="text-xl font-bold mb-4 flex items-center space-x-2">
                <svg data-lucide="activity" class="w-5 h-5 text-amber-300"></svg>
                <span>Log de Operação em Tempo Real</span>
            </h2>
            <div id="event-log" class="event-log">
                <p class="event-log-empty">Sem eventos recentes.</p>
            </div>
        </div>
        <div class="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="p-4 bg-gradient-to-br from-cyan-900/30 to-cyan-800/10 rounded-lg border border-cyan-700/30">
                <h3 class="font-semibold text-cyan-300 mb-2 flex items-center space-x-2">
                    <svg data-lucide="waves" class="w-4 h-4"></svg>
                    <span>Corrente</span>
                </h3>
                <div class="space-y-1 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-400">RMS:</span>
                        <span id="det-corrente" class="font-mono font-bold text-cyan-200">-- A</span>
                    </div>
                </div>
            </div>
            <div class="p-4 bg-gradient-to-br from-purple-900/30 to-purple-800/10 rounded-lg border border-purple-700/30">
                <h3 class="font-semibold text-purple-300 mb-2 flex items-center space-x-2">
                    <svg data-lucide="flashlight" class="w-4 h-4"></svg>
                    <span>Potência</span>
                </h3>
                <div class="space-y-1 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-400">Instantânea:</span>
                        <span id="det-potencia" class="font-mono font-bold text-purple-200">-- kW</span>
                    </div>
                </div>
            </div>
            <div class="p-4 bg-gradient-to-br from-emerald-900/30 to-emerald-800/10 rounded-lg border border-emerald-700/30">
                <h3 class="font-semibold text-emerald-300 mb-2 flex items-center space-x-2">
                    <svg data-lucide="wallet" class="w-4 h-4"></svg>
                    <span>Energia &amp; Custo</span>
                </h3>
                <div class="space-y-1 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-400">Energia:</span>
                        <span id="det-energia" class="font-mono font-bold text-emerald-200">-- kWh</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-400">Custo:</span>
                        <span id="det-custo" class="font-mono font-bold text-emerald-200">R$ --</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-400">Tarifa:</span>
                        <span id="det-tarifa" class="font-mono text-sm text-emerald-300">R$ --/kWh</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-400">Custo Rede:</span>
                        <span id="det-custo-rede" class="font-mono text-sm text-emerald-300">R$ --</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-400">Custo Diesel:</span>
                        <span id="det-custo-diesel" class="font-mono text-sm text-emerald-300">R$ --</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-400">Preço Diesel:</span>
                        <span id="det-custo-diesel-tarifa" class="font-mono text-sm text-emerald-300">R$ --/kWh</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
`;

export const settingsTemplate = `
<div id="settings-view" class="hidden">
    <div class="mb-6 bg-yellow-900/30 border border-yellow-700/50 rounded-xl p-4 flex items-start space-x-3">
        <svg data-lucide="alert-triangle" class="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0"></svg>
        <div>
            <h3 class="font-semibold text-yellow-300 mb-1">Atenção!</h3>
            <p class="text-sm text-yellow-200/80">Ao salvar as configurações, o dispositivo será reiniciado automaticamente para aplicar as mudanças. Certifique-se de que é seguro reiniciar o sistema.</p>
        </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside class="lg:col-span-1 space-y-4">
            <div class="bg-gray-800/70 backdrop-blur-sm p-5 rounded-xl shadow-lg">
                <h2 class="text-lg font-semibold text-white flex items-center space-x-2">
                    <svg data-lucide="compass" class="w-5 h-5 text-indigo-400"></svg>
                    <span>Selecione uma categoria</span>
                </h2>
                <p class="text-sm text-gray-300/80 mt-2">Escolha o módulo que deseja configurar. As alterações são agrupadas para facilitar a navegação.</p>
            </div>
            <div class="space-y-3">
                <button type="button" class="config-category-card active" data-config-target="rede">
                    <span class="icon-wrapper">
                        <svg data-lucide="wifi" class="w-5 h-5 text-indigo-300"></svg>
                    </span>
                    <div>
                        <div class="config-section-title">Rede</div>
                        <p class="config-section-description">IP estático, gateway e máscara de rede.</p>
                    </div>
                </button>
                <button type="button" class="config-category-card" data-config-target="pinos">
                    <span class="icon-wrapper">
                        <svg data-lucide="cable" class="w-5 h-5 text-indigo-300"></svg>
                    </span>
                    <div>
                        <div class="config-section-title">Pinos &amp; Sensores</div>
                        <p class="config-section-description">Sensores AC/DC e relés de comando.</p>
                    </div>
                </button>
                <button type="button" class="config-category-card" data-config-target="logica">
                    <span class="icon-wrapper">
                        <svg data-lucide="timer" class="w-5 h-5 text-indigo-300"></svg>
                    </span>
                    <div>
                        <div class="config-section-title">Lógica &amp; Tempos</div>
                        <p class="config-section-description">Tensões mínimas e tempos de comutação.</p>
                    </div>
                </button>
                <button type="button" class="config-category-card" data-config-target="bateria">
                    <span class="icon-wrapper">
                        <svg data-lucide="battery-charging" class="w-5 h-5 text-indigo-300"></svg>
                    </span>
                    <div>
                        <div class="config-section-title">Carga Inteligente</div>
                        <p class="config-section-description">Parâmetros de carga automática da bateria.</p>
                    </div>
                </button>
                <button type="button" class="config-category-card" data-config-target="manutencao">
                    <span class="icon-wrapper">
                        <svg data-lucide="wrench" class="w-5 h-5 text-indigo-300"></svg>
                    </span>
                    <div>
                        <div class="config-section-title">Manutenção</div>
                        <p class="config-section-description">Periodicidade e duração da manutenção.</p>
                    </div>
                </button>
                <button type="button" class="config-category-card" data-config-target="avancado">
                    <span class="icon-wrapper">
                        <svg data-lucide="sliders" class="w-5 h-5 text-indigo-300"></svg>
                    </span>
                    <div>
                        <div class="config-section-title">Avançado</div>
                        <p class="config-section-description">Frequência nominal e offset do ADC.</p>
                    </div>
                </button>
            </div>
        </aside>

        <div class="lg:col-span-3 space-y-6">
            <div id="config-response"></div>

            <form id="config-form" class="space-y-6">
                <fieldset data-section="rede" class="config-section hidden bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg">
                    <legend class="text-xl font-bold mb-4 flex items-center space-x-2">
                        <svg data-lucide="wifi" class="w-5 h-5 text-indigo-400"></svg>
                        <span class="gradient-text">Configurações de Rede</span>
                    </legend>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="flex items-start space-x-3">
                            <input type="checkbox" id="use_static_ip" name="use_static_ip" class="mt-1 h-5 w-5 rounded border-gray-600 bg-gray-700 text-indigo-600 focus:ring-indigo-500">
                            <label for="use_static_ip" class="font-medium">Usar IP Estático</label>
                        </div>
                        <div id="static-ip-fields" class="space-y-4 md:col-span-2 hidden">
                            <div>
                                <label for="static_ip" class="block text-sm font-medium mb-1">Endereço IP</label>
                                <input type="text" id="static_ip" name="static_ip" class="w-full input-field" placeholder="192.168.1.150">
                            </div>
                            <div>
                                <label for="gateway" class="block text-sm font-medium mb-1">Gateway</label>
                                <input type="text" id="gateway" name="gateway" class="w-full input-field" placeholder="192.168.1.1">
                            </div>
                            <div>
                                <label for="subnet" class="block text-sm font-medium mb-1">Subnet Mask</label>
                                <input type="text" id="subnet" name="subnet" class="w-full input-field" placeholder="255.255.255.0">
                            </div>
                        </div>
                    </div>
                </fieldset>

                <fieldset data-section="pinos" class="config-section hidden bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg">
                    <legend class="text-xl font-bold mb-4 flex items-center space-x-2">
                        <svg data-lucide="cable" class="w-5 h-5 text-indigo-400"></svg>
                        <span class="gradient-text">Pinos e Sensores</span>
                    </legend>
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div>
                            <label for="rede_pin" class="block text-sm font-medium mb-1">Pino Sensor Rede</label>
                            <input type="number" id="rede_pin" name="rede_pin" class="w-full input-field">
                        </div>
                        <div>
                            <label for="gerador_pin" class="block text-sm font-medium mb-1">Pino Sensor Gerador</label>
                            <input type="number" id="gerador_pin" name="gerador_pin" class="w-full input-field">
                        </div>
                        <div>
                            <label for="pino_sensor_dc_bateria" class="block text-sm font-medium mb-1">Pino Sensor Bateria</label>
                            <input type="number" id="pino_sensor_dc_bateria" name="pino_sensor_dc_bateria" class="w-full input-field">
                        </div>
                        <div>
                            <label for="pino_sensor_corrente" class="block text-sm font-medium mb-1">Pino Sensor Corrente</label>
                            <input type="number" id="pino_sensor_corrente" name="pino_sensor_corrente" class="w-full input-field">
                        </div>
                        <div>
                            <label for="pino_rele_partida_gerador" class="block text-sm font-medium mb-1">Pino Relé Partida</label>
                            <input type="number" id="pino_rele_partida_gerador" name="pino_rele_partida_gerador" class="w-full input-field">
                        </div>
                        <div>
                            <label for="pino_rele_parada_gerador" class="block text-sm font-medium mb-1">Pino Relé Parada</label>
                            <input type="number" id="pino_rele_parada_gerador" name="pino_rele_parada_gerador" class="w-full input-field">
                        </div>
                        <div>
                            <label for="pino_rele_contator_rede" class="block text-sm font-medium mb-1">Pino Contator Rede</label>
                            <input type="number" id="pino_rele_contator_rede" name="pino_rele_contator_rede" class="w-full input-field">
                        </div>
                        <div>
                            <label for="pino_rele_contator_gerador" class="block text-sm font-medium mb-1">Pino Contator Gerador</label>
                            <input type="number" id="pino_rele_contator_gerador" name="pino_rele_contator_gerador" class="w-full input-field">
                        </div>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <div>
                            <label for="sensitivity" class="block text-sm font-medium mb-1">Sensibilidade Sensor AC</label>
                            <input type="number" step="0.01" id="sensitivity" name="sensitivity" class="w-full input-field">
                        </div>
                        <div>
                            <label for="fator_divisor_tensao_dc" class="block text-sm font-medium mb-1">Fator Divisor Tensão DC</label>
                            <input type="number" step="0.01" id="fator_divisor_tensao_dc" name="fator_divisor_tensao_dc" class="w-full input-field">
                        </div>
                        <div>
                            <label for="corrente_sensibilidade" class="block text-sm font-medium mb-1">Sensibilidade Sensor Corrente (V/A)</label>
                            <input type="number" step="0.001" id="corrente_sensibilidade" name="corrente_sensibilidade" class="w-full input-field">
                        </div>
                    </div>
                </fieldset>

                <fieldset data-section="logica" class="config-section hidden bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg">
                    <legend class="text-xl font-bold mb-4 flex items-center space-x-2">
                        <svg data-lucide="timer" class="w-5 h-5 text-indigo-400"></svg>
                        <span class="gradient-text">Lógica e Temporizadores</span>
                    </legend>
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div>
                            <label for="tensao_minima_rede" class="block text-sm font-medium mb-1">Tensão Mínima Rede (V)</label>
                            <input type="number" step="0.1" id="tensao_minima_rede" name="tensao_minima_rede" class="w-full input-field">
                        </div>
                        <div>
                            <label for="tensao_maxima_rede" class="block text-sm font-medium mb-1">Tensão Máxima Rede (V)</label>
                            <input type="number" step="0.1" id="tensao_maxima_rede" name="tensao_maxima_rede" class="w-full input-field">
                        </div>
                        <div>
                            <label for="tempo_falha_rede_para_ativar_s" class="block text-sm font-medium mb-1">Tempo Falha Rede (s)</label>
                            <input type="number" id="tempo_falha_rede_para_ativar_s" name="tempo_falha_rede_para_ativar_s" class="w-full input-field">
                        </div>
                        <div>
                            <label for="tempo_estabilizacao_gerador_s" class="block text-sm font-medium mb-1">Tempo Estabilização Gerador (s)</label>
                            <input type="number" id="tempo_estabilizacao_gerador_s" name="tempo_estabilizacao_gerador_s" class="w-full input-field">
                        </div>
                        <div>
                            <label for="tempo_retorno_rede_para_desativar_s" class="block text-sm font-medium mb-1">Tempo Retorno Rede (s)</label>
                            <input type="number" id="tempo_retorno_rede_para_desativar_s" name="tempo_retorno_rede_para_desativar_s" class="w-full input-field">
                        </div>
                        <div>
                            <label for="tensao_minima_gerador" class="block text-sm font-medium mb-1">Tensão Mínima Gerador (V)</label>
                            <input type="number" step="0.1" id="tensao_minima_gerador" name="tensao_minima_gerador" class="w-full input-field">
                        </div>
                        <div>
                            <label for="tensao_maxima_gerador" class="block text-sm font-medium mb-1">Tensão Máxima Gerador (V)</label>
                            <input type="number" step="0.1" id="tensao_maxima_gerador" name="tensao_maxima_gerador" class="w-full input-field">
                        </div>
                    </div>
                </fieldset>

                <fieldset data-section="bateria" class="config-section hidden bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg">
                    <legend class="text-xl font-bold mb-4 flex items-center space-x-2">
                        <svg data-lucide="battery-charging" class="w-5 h-5 text-indigo-400"></svg>
                        <span class="gradient-text">Carga de Bateria Inteligente</span>
                    </legend>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div class="flex items-center space-x-3 md:col-span-3">
                            <input type="checkbox" id="habilitar_carga_bateria_auto" name="habilitar_carga_bateria_auto" class="h-5 w-5 rounded border-gray-600 bg-gray-700 text-indigo-600 focus:ring-indigo-500">
                            <label for="habilitar_carga_bateria_auto" class="font-medium">Habilitar Carga Automática</label>
                        </div>
                        <div>
                            <label for="tensao_bateria_para_iniciar_carga" class="block text-sm font-medium mb-1">Tensão Iniciar Carga (V)</label>
                            <input type="number" step="0.01" id="tensao_bateria_para_iniciar_carga" name="tensao_bateria_para_iniciar_carga" class="w-full input-field">
                        </div>
                        <div>
                            <label for="tensao_bateria_para_parar_carga" class="block text-sm font-medium mb-1">Tensão Parar Carga (V)</label>
                            <input type="number" step="0.01" id="tensao_bateria_para_parar_carga" name="tensao_bateria_para_parar_carga" class="w-full input-field">
                        </div>
                    </div>
                </fieldset>

                <fieldset data-section="manutencao" class="config-section hidden bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg">
                    <legend class="text-xl font-bold mb-4 flex items-center space-x-2">
                        <svg data-lucide="wrench" class="w-5 h-5 text-indigo-400"></svg>
                        <span class="gradient-text">Manutenção Programada</span>
                    </legend>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div class="flex items-center space-x-3 md:col-span-3">
                            <input type="checkbox" id="habilitar_manutencao_programada" name="habilitar_manutencao_programada" class="h-5 w-5 rounded border-gray-600 bg-gray-700 text-indigo-600 focus:ring-indigo-500">
                            <label for="habilitar_manutencao_programada" class="font-medium">Habilitar Manutenção Programada</label>
                        </div>
                        <div>
                            <label for="intervalo_manutencao_dias" class="block text-sm font-medium mb-1">Intervalo (dias)</label>
                            <input type="number" id="intervalo_manutencao_dias" name="intervalo_manutencao_dias" class="w-full input-field">
                        </div>
                        <div>
                            <label for="duracao_manutencao_min" class="block text-sm font-medium mb-1">Duração (min)</label>
                            <input type="number" id="duracao_manutencao_min" name="duracao_manutencao_min" class="w-full input-field">
                        </div>
                    </div>
                </fieldset>

                <fieldset data-section="avancado" class="config-section hidden bg-gray-800/70 backdrop-blur-sm p-6 rounded-xl shadow-lg">
                    <legend class="text-xl font-bold mb-4 flex items-center space-x-2">
                        <svg data-lucide="sliders" class="w-5 h-5 text-indigo-400"></svg>
                        <span class="gradient-text">Parâmetros Avançados</span>
                    </legend>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label for="mains_freq" class="block text-sm font-medium mb-1">Frequência da Rede (Hz)</label>
                            <input type="number" step="0.1" id="mains_freq" name="mains_freq" class="w-full input-field" placeholder="60.0">
                        </div>
                        <div>
                            <label for="voltage_offset" class="block text-sm font-medium mb-1">Offset de Tensão ADC</label>
                            <input type="number" id="voltage_offset" name="voltage_offset" class="w-full input-field" placeholder="2048">
                        </div>
                        <div>
                            <label for="tarifa_kwh" class="block text-sm font-medium mb-1">Tarifa Energia (R$/kWh)</label>
                            <input type="number" step="0.001" id="tarifa_kwh" name="tarifa_kwh" class="w-full input-field" placeholder="0.850">
                        </div>
                        <div>
                            <label for="custo_diesel_kwh" class="block text-sm font-medium mb-1">Custo Diesel (R$/kWh)</label>
                            <input type="number" step="0.001" id="custo_diesel_kwh" name="custo_diesel_kwh" class="w-full input-field" placeholder="2.350">
                        </div>
                    </div>
                </fieldset>

                <div class="flex justify-end items-center space-x-4 pt-6">
                    <button type="button" id="reset-form-btn" class="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg shadow-md transition-all duration-300 flex items-center space-x-2">
                        <svg data-lucide="rotate-ccw" class="w-4 h-4"></svg>
                        <span>Restaurar Valores</span>
                    </button>
                    <button type="submit" class="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-3 px-8 rounded-lg shadow-lg transition-all duration-300 flex items-center space-x-2">
                        <svg data-lucide="save" class="w-4 h-4"></svg>
                        <span>Salvar e Reiniciar</span>
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>
`;
