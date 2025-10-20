import { triggerScenario, isMockMode } from "./api.js";

function switchActiveButton(targetButton) {
    document.querySelectorAll(".tab-button").forEach(button => {
        button.classList.toggle("active", button === targetButton);
    });
}

function toggleView(targetId) {
    document.querySelectorAll("[id$='-view']").forEach(view => {
        view.classList.toggle("hidden", view.id !== targetId);
    });
}

function toggleConfigSection(target) {
    document.querySelectorAll(".config-category-card").forEach(card => {
        const isTarget = card.dataset.configTarget === target;
        card.classList.toggle("active", isTarget);
    });

    document.querySelectorAll(".config-section").forEach(section => {
        const isTarget = section.dataset.section === target;
        section.classList.toggle("hidden", !isTarget);
    });
}

export function initTabs() {
    const tabConfig = [
        { button: "tab-dashboard", view: "dashboard-view" },
        { button: "tab-status", view: "status-view" },
        { button: "tab-settings", view: "settings-view" }
    ];

    tabConfig.forEach(({ button, view }) => {
        const buttonEl = document.getElementById(button);
        buttonEl?.addEventListener("click", () => {
            switchActiveButton(buttonEl);
            toggleView(view);
        });
    });
}

export function initConfigNavigation() {
    document.querySelectorAll(".config-category-card").forEach(card => {
        card.addEventListener("click", () => {
            toggleConfigSection(card.dataset.configTarget);
        });
    });

    // Exibe a primeira seção por padrão
    const firstCard = document.querySelector(".config-category-card");
    if (firstCard) {
        toggleConfigSection(firstCard.dataset.configTarget);
    }
}

export function updateConnectionStatus({ connected, message }) {
    const dot = document.getElementById("connection-status-dot");
    const text = document.getElementById("connection-status-text");

    const stateClasses = connected
        ? { color: "bg-emerald-400", text: "text-emerald-300" }
        : { color: "bg-rose-500", text: "text-rose-300" };

    dot?.classList.remove("bg-yellow-500", "bg-emerald-400", "bg-rose-500");
    dot?.classList.add(stateClasses.color);
    dot?.classList.toggle("animate-pulse", !connected);

    text?.classList.remove("text-gray-200", "text-emerald-300", "text-rose-300");
    text?.classList.add(stateClasses.text);
    text.textContent = message;
}

function formatVoltage(value) {
    return Number.isFinite(value) ? value.toFixed(1) : "--";
}

function formatFrequency(value) {
    return Number.isFinite(value) ? value.toFixed(2) : "--";
}

function formatRange(min, max) {
    const finiteMin = Number.isFinite(min);
    const finiteMax = Number.isFinite(max);
    if (!finiteMin || !finiteMax) return "--";
    const formatValue = value => (Math.abs(value) >= 100 ? value.toFixed(0) : value.toFixed(1));
    return `${formatValue(min)} - ${formatValue(max)} V`;
}

function formatSeconds(value) {
    if (!Number.isFinite(value)) return "--";
    const minutes = value / 60;
    if (minutes >= 1) {
        const minutesFormatted = Number.isInteger(minutes) ? minutes.toFixed(0) : minutes.toFixed(1);
        return `${value}s (${minutesFormatted} min)`;
    }
    return `${value}s`;
}

const VOLTAGE_NOISE_THRESHOLD = 15;
const FREQUENCY_NOISE_THRESHOLD = 5;
const CURRENT_NOISE_THRESHOLD = 0.3;

function sanitizeVoltage(value, active = true) {
    if (!active) return 0;
    if (!Number.isFinite(value)) return 0;
    return Math.abs(value) < VOLTAGE_NOISE_THRESHOLD ? 0 : value;
}

function sanitizeFrequency(value, active = true) {
    if (!active) return 0;
    if (!Number.isFinite(value)) return 0;
    return Math.abs(value) < FREQUENCY_NOISE_THRESHOLD ? 0 : value;
}

function sanitizePhases(values, active = true) {
    if (!Array.isArray(values)) return [];
    return values.map(value => sanitizeVoltage(value, active));
}

function sanitizeCurrents(values, active = true) {
    if (!Array.isArray(values)) return [];
    return values.map(value => {
        if (!active) return 0;
        if (!Number.isFinite(value)) return 0;
        return Math.abs(value) < CURRENT_NOISE_THRESHOLD ? 0 : value;
    });
}

function formatCurrent(value) {
    return Number.isFinite(value) ? value.toFixed(2) : "--";
}

function formatPower(value) {
    return Number.isFinite(value) ? value.toFixed(3) : "--";
}

function formatEnergy(value) {
    return Number.isFinite(value) ? value.toFixed(3) : "--";
}

function formatCurrency(value) {
    if (!Number.isFinite(value)) return "--";
    return value.toFixed(2);
}

function formatUptime(ms) {
    if (!Number.isFinite(ms)) return "--";
    const totalSeconds = Math.floor(ms / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}

function setPhaseValues(prefix, values) {
    if (!Array.isArray(values)) return;
    const labels = ["a", "b", "c"];
    labels.forEach((label, index) => {
        const value = values[index];
        const element = document.querySelector(`#${prefix}-${label} span`);
        if (element) {
            element.textContent = Number.isFinite(value) ? `${value.toFixed(1)} V` : "-- V";
        }
    });
}

function setCurrentValues(prefix, values) {
    if (!Array.isArray(values)) return;
    const labels = ["a", "b", "c"];
    labels.forEach((label, index) => {
        const value = values[index];
        const element = document.querySelector(`#${prefix}-${label} span`);
        if (element) {
            element.textContent = Number.isFinite(value) ? `${value.toFixed(2)} A` : "-- A";
        }
    });
}

function renderEventLog(events) {
    const container = document.getElementById("event-log");
    if (!container) return;

    if (!Array.isArray(events) || events.length === 0) {
        container.innerHTML = '<p class="event-log-empty">Sem eventos recentes.</p>';
        return;
    }

    const html = events
        .map(event => {
            const typeClass = event?.type ? ` event-log-${event.type}` : "";
            const time = event?.time ?? "--:--";
            const message = event?.message ?? "";
            return `
                <div class="event-log-item${typeClass}">
                    <span class="event-log-time">${time}</span>
                    <span class="event-log-message">${message}</span>
                </div>
            `;
        })
        .join("");

    container.innerHTML = html;
}

function setDebugFeedback({ message, success }) {
    const feedback = document.getElementById("debug-feedback");
    if (!feedback) return;
    feedback.innerHTML = `
        <div class="rounded-lg px-4 py-3 flex items-start space-x-3 ${success ? "bg-emerald-900/40 border border-emerald-500/40" : "bg-rose-900/40 border border-rose-600/40"}">
            <svg data-lucide="${success ? "zap" : "alert-triangle"}" class="w-5 h-5 mt-0.5"></svg>
            <p>${message}</p>
        </div>
    `;
    window.lucide?.createIcons();
}

function updateSupplyAlert(fonte) {
    const container = document.getElementById("supply-alert");
    const messageEl = document.getElementById("supply-alert-message");
    if (!container || !messageEl) return;

    const normalized = typeof fonte === "string" ? fonte.toLowerCase() : "";
    let message = "";

    if (normalized === "gerador") {
        message = "Rede ausente: gráficos da concessionária estão zerados até o retorno.";
    } else if (normalized === "none" || normalized === "") {
        message = "Rede e gerador indisponíveis: gráficos de tensão e frequência foram zerados.";
    }

    container.classList.toggle("hidden", !message);
    if (message) {
        messageEl.textContent = message;
    }
}

const FLOW_NODE_ACTIVE_CLASSES = [
    "border-emerald-400",
    "text-emerald-200",
    "bg-emerald-500/10",
    "shadow",
    "shadow-emerald-500/20"
];

const FLOW_NODE_INACTIVE_CLASSES = [
    "border-gray-700",
    "text-gray-400",
    "bg-gray-900/50",
    "shadow-none"
];

const FLOW_ICON_ACTIVE_CLASSES = ["bg-emerald-500/20", "text-emerald-200"];
const FLOW_ICON_INACTIVE_CLASSES = ["bg-gray-800/70", "text-gray-400"];

const FLOW_CONNECTOR_ACTIVE_CLASSES = ["bg-emerald-400", "shadow", "shadow-emerald-500/30"];
const FLOW_CONNECTOR_INACTIVE_CLASSES = ["bg-gray-700/70", "shadow-none"];

function setFlowNodeActive(nodeId, active, statusText) {
    const node = document.getElementById(nodeId);
    if (!node) return;

    FLOW_NODE_ACTIVE_CLASSES.forEach(cls => node.classList.toggle(cls, active));
    FLOW_NODE_INACTIVE_CLASSES.forEach(cls => node.classList.toggle(cls, !active));

    const icon = node.querySelector(".flow-icon");
    if (icon) {
        FLOW_ICON_ACTIVE_CLASSES.forEach(cls => icon.classList.toggle(cls, active));
        FLOW_ICON_INACTIVE_CLASSES.forEach(cls => icon.classList.toggle(cls, !active));
    }

    const statusEl = node.querySelector(".flow-status");
    if (statusEl && typeof statusText === "string") {
        statusEl.textContent = statusText;
        statusEl.classList.remove("text-emerald-300", "text-gray-500", "text-amber-300");
        statusEl.classList.toggle("text-emerald-300", active);
        statusEl.classList.toggle("text-gray-500", !active);
        statusEl.classList.toggle("text-amber-300", !active && statusText.includes("Instável"));
    }
}

function setFlowConnectorActive(connectorId, active) {
    const connector = document.getElementById(connectorId);
    if (!connector) return;
    FLOW_CONNECTOR_ACTIVE_CLASSES.forEach(cls => connector.classList.toggle(cls, active));
    FLOW_CONNECTOR_INACTIVE_CLASSES.forEach(cls => connector.classList.toggle(cls, !active));
}

function updateFlowDiagram(data) {
    const fonteRaw = data?.consumo?.fonte_ativa ?? data?.status_detalhado?.fonte_alimentacao ?? "";
    const fonte = typeof fonteRaw === "string" ? fonteRaw.toLowerCase() : "";

    const reles = data?.status_detalhado?.reles ?? {};
    const contatorRede = (reles?.contator_rede ?? "").toLowerCase().includes("energ");
    const contatorGerador = (reles?.contator_gerador ?? "").toLowerCase().includes("energ");
    const relePartida = (reles?.partida ?? "").toLowerCase().includes("pulso") || (reles?.partida ?? "").toLowerCase().includes("energ");

    const redeFreq = Number.isFinite(data?.rede?.frequencia) ? data.rede.frequencia : 0;
    const geradorFreq = Number.isFinite(data?.gerador?.frequencia) ? data.gerador.frequencia : 0;
    const redeEstavel = data?.status_detalhado?.rede_estavel === true;

    const gridActive = fonte === "rede";
    const gridStatus = gridActive
        ? "Fornecendo carga"
        : redeEstavel
            ? "Pronta"
            : redeFreq > 1
                ? "Instável"
                : "Ausente";
    setFlowNodeActive("flow-grid", gridActive || redeEstavel, gridStatus);

    setFlowConnectorActive("flow-conn-grid", contatorRede);

    const atsActive = contatorRede || contatorGerador;
    const atsStatus = contatorRede
        ? "Rede conectada"
        : contatorGerador
            ? "Gerador conectado"
            : "Isolado";
    setFlowNodeActive("flow-ats", atsActive, atsStatus);

    const loadActive = fonte === "rede" || fonte === "gerador";
    const loadStatus = loadActive ? "Energia presente" : "Sem alimentação";
    setFlowNodeActive("flow-load", loadActive, loadStatus);
    setFlowConnectorActive("flow-conn-load", loadActive);

    const generatorFeeding = fonte === "gerador";
    const generatorRunning = generatorFeeding || geradorFreq > 1 || relePartida;
    let generatorStatus = "Parado";
    if (generatorFeeding) {
        generatorStatus = "Fornecendo carga";
    } else if (generatorRunning) {
        generatorStatus = "Em partida";
    }
    setFlowNodeActive("flow-generator", generatorRunning, generatorStatus);

    setFlowConnectorActive("flow-conn-generator", contatorGerador || generatorFeeding);
    const atsGeneratorStatus = contatorGerador ? "Contato fechado" : "Aberto";
    setFlowNodeActive("flow-ats-generator", contatorGerador, atsGeneratorStatus);

    const bateriaStatus = data?.status_detalhado?.status_bateria ?? "--";
    const bateriaAtiva = typeof bateriaStatus === "string" && bateriaStatus.toLowerCase().includes("carreg");
    setFlowNodeActive("flow-battery", bateriaAtiva, bateriaStatus);

    const bypassAtivo = contatorRede && !contatorGerador;
    const bypassStatus = bypassAtivo ? "Rede direta" : "Isolado";
    setFlowNodeActive("flow-bypass", bypassAtivo, bypassStatus);
    setFlowConnectorActive("flow-conn-bypass", bypassAtivo);
}

export function updateDashboardCards(data) {
    setText("status-sistema", data?.estado_sistema ?? "--");

    const fonteRaw = data?.consumo?.fonte_ativa ?? data?.status_detalhado?.fonte_alimentacao ?? "";
    const fonte = typeof fonteRaw === "string" ? fonteRaw.toLowerCase() : "";
    const redeAtiva = fonte === "rede";
    const geradorAtivo = fonte === "gerador";

    const tensaoRede = sanitizeVoltage(data?.rede?.tensao, true);
    const tensaoGerador = sanitizeVoltage(data?.gerador?.tensao, true);

    setText("tensao-rede", formatVoltage(tensaoRede));
    setText("tensao-gerador", formatVoltage(tensaoGerador));
    setText("tensao-bateria", formatVoltage(data?.bateria_tensao));
    setText("corrente-atual", formatCurrent(data?.consumo?.corrente_a));
    setText("corrente-rede-rms", formatCurrent(data?.consumo?.corrente_rede_rms));
    setText("corrente-gerador-rms", formatCurrent(data?.consumo?.corrente_gerador_rms));
    setText("potencia-atual", formatPower(data?.consumo?.potencia_kw));
    setText("energia-acumulada", formatEnergy(data?.consumo?.energia_kwh));
    setText("custo-estimado", formatCurrency(data?.consumo?.custo_estimado));
    setText("custo-rede-resumo", formatCurrency(data?.consumo?.custo_rede));
    setText("custo-diesel-resumo", formatCurrency(data?.consumo?.custo_diesel));

    const correntesRede = sanitizeCurrents(data?.rede?.correntes, redeAtiva);
    const correntesGerador = sanitizeCurrents(data?.gerador?.correntes, geradorAtivo);
    setCurrentValues("dash-rede-corrente-fase", correntesRede);
    setCurrentValues("dash-gerador-corrente-fase", correntesGerador);

    const correnteRedeRms = formatCurrent(data?.consumo?.corrente_rede_rms);
    const correnteGeradorRms = formatCurrent(data?.consumo?.corrente_gerador_rms);
    const potenciaRedeKw = formatPower(data?.consumo?.potencia_rede_kw);
    const potenciaGeradorKw = formatPower(data?.consumo?.potencia_gerador_kw);
    const fonteLabel = fonte === "rede" ? "Rede" : fonte === "gerador" ? "Gerador" : "Sem fornecimento";

    setText("corrente-rede-card", `${correnteRedeRms} A`);
    setText("corrente-gerador-card", `${correnteGeradorRms} A`);
    setText("potencia-rede-card", `${potenciaRedeKw} kW`);
    setText("potencia-gerador-card", `${potenciaGeradorKw} kW`);
    setText("fonte-ativa-card", fonteLabel);

    updateSupplyAlert(fonte);
    updateFlowDiagram(data);
}

export function updateStatusDetails(data) {
    setText("det-estado-sistema", data?.estado_sistema ?? "--");
    setText("det-ultimo-evento", data?.status_detalhado?.motivo_ultimo_evento ?? "--");
    setText("det-uptime", formatUptime(data?.uptime_ms));

    setText("det-timer-ativo", data?.status_detalhado?.temporizador_ativo ? "Ativo" : "Inativo");

    const tempoRestante = data?.status_detalhado?.tempo_restante_s;
    setText("det-timer-restante", Number.isFinite(tempoRestante) ? `${tempoRestante}s` : "--");

    const redeEstavelMs = data?.status_detalhado?.rede_estavel_ms;
    setText("det-tempo-rede-estavel", Number.isFinite(redeEstavelMs) ? formatUptime(redeEstavelMs) : "--");

    setText("det-proxima-manutencao", data?.status_detalhado?.proxima_manutencao_em ?? "--");

    const configTimers = data?.status_detalhado?.configuracao_temporizadores ?? {};
    setText("det-tempo-falha-rede", formatSeconds(configTimers.tempo_falha_rede_s));
    setText("det-tempo-estabilizacao", formatSeconds(configTimers.tempo_estabilizacao_gerador_s));
    setText("det-tempo-retorno-rede", formatSeconds(configTimers.tempo_retorno_rede_s));

    const reles = data?.status_detalhado?.reles ?? {};
    setText("rele-partida", reles.partida ?? "--");
    setText("rele-parada", reles.parada ?? "--");
    setText("rele-rede", reles.contator_rede ?? "--");
    setText("rele-gerador", reles.contator_gerador ?? "--");

    const limitesTensao = data?.status_detalhado?.limites_tensao ?? {};
    setText("det-limite-rede", formatRange(limitesTensao.rede_min, limitesTensao.rede_max));
    setText("det-limite-gerador", formatRange(limitesTensao.gerador_min, limitesTensao.gerador_max));

    const fonteRaw = data?.consumo?.fonte_ativa ?? data?.status_detalhado?.fonte_alimentacao ?? "";
    const fonte = typeof fonteRaw === "string" ? fonteRaw.toLowerCase() : "";
    const redeAtiva = fonte === "rede";
    const geradorAtivo = fonte === "gerador";

    const tensaoRede = sanitizeVoltage(data?.rede?.tensao, true);
    const freqRede = sanitizeFrequency(data?.rede?.frequencia, true);
    const tensaoGerador = sanitizeVoltage(data?.gerador?.tensao, true);
    const freqGerador = sanitizeFrequency(data?.gerador?.frequencia, true);

    setText("det-tensao-rede", `${formatVoltage(tensaoRede)} V`);
    setText("det-freq-rede", `${formatFrequency(freqRede)} Hz`);
    setText("det-tensao-gerador", `${formatVoltage(tensaoGerador)} V`);
    setText("det-freq-gerador", `${formatFrequency(freqGerador)} Hz`);
    setText("det-tensao-bateria", `${formatVoltage(data?.bateria_tensao)} V`);
    setText("det-status-bateria", data?.status_detalhado?.status_bateria ?? "--");

    const redeRangeEl = document.getElementById("det-status-rede");
    if (redeRangeEl) {
        const dentro = data?.rede?.dentro_da_faixa;
        redeRangeEl.classList.remove("text-emerald-300", "text-rose-300", "text-gray-300");
        if (dentro === true) {
            redeRangeEl.textContent = "Dentro da faixa";
            redeRangeEl.classList.add("text-emerald-300");
        } else if (dentro === false) {
            redeRangeEl.textContent = "Fora da faixa";
            redeRangeEl.classList.add("text-rose-300");
        } else {
            redeRangeEl.textContent = "--";
            redeRangeEl.classList.add("text-gray-300");
        }
    }

    const geradorRangeEl = document.getElementById("det-status-gerador");
    if (geradorRangeEl) {
        const dentro = data?.gerador?.dentro_da_faixa;
        geradorRangeEl.classList.remove("text-emerald-300", "text-rose-300", "text-gray-300");
        if (dentro === true) {
            geradorRangeEl.textContent = "Dentro da faixa";
            geradorRangeEl.classList.add("text-emerald-300");
        } else if (dentro === false) {
            geradorRangeEl.textContent = "Fora da faixa";
            geradorRangeEl.classList.add("text-rose-300");
        } else {
            geradorRangeEl.textContent = "--";
            geradorRangeEl.classList.add("text-gray-300");
        }
    }

    setPhaseValues("det-rede-fase", sanitizePhases(data?.rede?.fases, true));
    setPhaseValues("det-gerador-fase", sanitizePhases(data?.gerador?.fases, true));

    const correntesRede = sanitizeCurrents(data?.rede?.correntes, redeAtiva);
    const correntesGerador = sanitizeCurrents(data?.gerador?.correntes, geradorAtivo);

    setCurrentValues("det-rede-corrente-fase", correntesRede);
    setCurrentValues("det-gerador-corrente-fase", correntesGerador);

    setText("det-corrente", `${formatCurrent(data?.consumo?.corrente_a)} A`);
    setText("det-potencia", `${formatPower(data?.consumo?.potencia_kw)} kW`);
    setText("det-energia", `${formatEnergy(data?.consumo?.energia_kwh)} kWh`);
    setText("det-custo", `R$ ${formatCurrency(data?.consumo?.custo_estimado)}`);
    const tarifa = data?.status_detalhado?.tarifa_kwh ?? data?.config?.tarifa_kwh;
    setText("det-tarifa", Number.isFinite(tarifa) ? `R$ ${tarifa.toFixed(3)}/kWh` : "R$ --/kWh");
    setText("det-custo-rede", `R$ ${formatCurrency(data?.consumo?.custo_rede)}`);
    setText("det-custo-diesel", `R$ ${formatCurrency(data?.consumo?.custo_diesel)}`);
    const precoDiesel = data?.status_detalhado?.custo_diesel_kwh ?? data?.config?.custo_diesel_kwh;
    setText("det-custo-diesel-tarifa", Number.isFinite(precoDiesel) ? `R$ ${precoDiesel.toFixed(3)}/kWh` : "R$ --/kWh");
    const fonteLabel = fonte === "rede" ? "Rede" : fonte === "gerador" ? "Gerador" : "Sem fornecimento";
    setText("det-fonte-alimentacao", fonteLabel);

    const anomalyEl = document.getElementById("det-anomalia-rede");
    if (anomalyEl) {
        const anomalyMap = { baixa: "Subtensão", alta: "Sobretensão" };
        const anomalyRaw = data?.status_detalhado?.anomalia_rede;
        const hasAnomaly = typeof anomalyRaw === "string" && anomalyRaw.length > 0;
        anomalyEl.textContent = hasAnomaly ? (anomalyMap[anomalyRaw] ?? anomalyRaw) : "Nenhuma";
        anomalyEl.classList.remove("text-emerald-300", "text-amber-300", "text-rose-300");
        if (!hasAnomaly) {
            anomalyEl.classList.add("text-emerald-300");
        } else if (anomalyRaw === "alta") {
            anomalyEl.classList.add("text-rose-300");
        } else {
            anomalyEl.classList.add("text-amber-300");
        }
    }

    const maintenanceEl = document.getElementById("det-status-manutencao");
    if (maintenanceEl) {
        const needsMaintenance = Boolean(data?.status_detalhado?.manutencao_requerida);
        maintenanceEl.textContent = needsMaintenance ? "Necessária" : "Em dia";
        maintenanceEl.classList.remove("text-emerald-300", "text-rose-300");
        maintenanceEl.classList.add(needsMaintenance ? "text-rose-300" : "text-emerald-300");
    }

    renderEventLog(data?.status_detalhado?.eventos);
}

export function initDebugTools({ onScenarioTriggered } = {}) {
    const container = document.getElementById("debug-tools");
    if (!container) return;

    const mockEnabled = isMockMode();
    container.classList.toggle("hidden", !mockEnabled);

    if (!mockEnabled) {
        setDebugFeedback({
            message: "As ferramentas de debug exigem o modo mock (?mock=1).",
            success: false
        });
        return;
    }

    const buttons = container.querySelectorAll("[data-debug-action]");
    buttons.forEach(button => {
        button.addEventListener("click", async () => {
            const action = button.dataset.debugAction;
            if (!action) return;

            button.disabled = true;
            button.classList.add("opacity-60");
            try {
                const result = await triggerScenario(action);
                setDebugFeedback({
                    message: result?.message ?? "Cenário disparado.",
                    success: Boolean(result?.success)
                });
                if (result?.success && typeof onScenarioTriggered === "function") {
                    await onScenarioTriggered();
                }
            } catch (error) {
                setDebugFeedback({
                    message: error?.message ?? "Falha ao disparar cenário.",
                    success: false
                });
            } finally {
                setTimeout(() => {
                    button.disabled = false;
                    button.classList.remove("opacity-60");
                }, 800);
            }
        });
    });
}

export function initStaticIpToggle() {
    const checkbox = document.getElementById("use_static_ip");
    const staticFields = document.getElementById("static-ip-fields");

    if (!checkbox || !staticFields) return;

    const refreshVisibility = () => {
        staticFields.classList.toggle("hidden", !checkbox.checked);
    };

    checkbox.addEventListener("change", refreshVisibility);
    refreshVisibility();
}

export function updateFormField(id, value) {
    const field = document.getElementById(id);
    if (!field) return;

    if (field.type === "checkbox") {
        field.checked = Boolean(value);
    } else {
        field.value = value ?? "";
    }
}

export function resetFeedback() {
    const container = document.getElementById("config-response");
    if (container) container.innerHTML = "";
}

export function showFeedback({ message, success }) {
    const container = document.getElementById("config-response");
    if (!container) return;
    container.innerHTML = `
        <div class="rounded-lg px-4 py-3 flex items-start space-x-3 ${success ? "bg-emerald-900/40 border border-emerald-600/40" : "bg-rose-900/40 border border-rose-600/40"}">
            <svg data-lucide="${success ? "check" : "alert-triangle"}" class="w-5 h-5 mt-0.5"></svg>
            <p>${message}</p>
        </div>
    `;
    window.lucide?.createIcons();
}
