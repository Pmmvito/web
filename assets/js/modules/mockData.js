const configState = {
    use_static_ip: true,
    static_ip: "192.168.1.150",
    gateway: "192.168.1.1",
    subnet: "255.255.255.0",
    rede_pin: 4,
    gerador_pin: 7,
    pino_sensor_corrente: 8,
    sensitivity: 638.5,
    corrente_sensibilidade: 0.1,
    pino_sensor_dc_bateria: 5,
    fator_divisor_tensao_dc: 5.0,
    pino_rele_partida_gerador: 1,
    pino_rele_parada_gerador: 2,
    pino_rele_contator_rede: 3,
    pino_rele_contator_gerador: 6,
    tensao_minima_rede: 90,
    tensao_maxima_rede: 138,
    tempo_falha_rede_para_ativar_s: 60,
    tempo_estabilizacao_gerador_s: 30,
    tempo_retorno_rede_para_desativar_s: 60,
    tensao_minima_gerador: 110,
    tensao_maxima_gerador: 130,
    habilitar_carga_bateria_auto: true,
    tensao_bateria_para_iniciar_carga: 12.2,
    tensao_bateria_para_parar_carga: 13.8,
    habilitar_manutencao_programada: true,
    intervalo_manutencao_dias: 15,
    duracao_manutencao_min: 10,
    mains_freq: 60.0,
    voltage_offset: 2048,
    tarifa_kwh: 0.85,
    custo_diesel_kwh: 2.35
};

const BASE_REDE_PHASES = [118.5, 117.3, 119.1];
const BASE_GERADOR_PHASES = [119.8, 118.9, 117.8];
const LOW_PHASES = [50.0, 50.0, 50.0];
const HIGH_PHASES = [180.0, 180.0, 180.0];
const ZERO_PHASES = [0, 0, 0];
const ZERO_CURRENTS = [0, 0, 0];
const LOAD_KW = 6.4;
const POWER_FACTOR = 0.95;
const FAULT_GRACE_MS = 2000;

const ANOMALY_TYPES = {
    LOW: "baixa",
    HIGH: "alta"
};

const STATE_LABEL = {
    rede_normal: "Rede Normal",
    queda_rede: "Queda de Energia",
    partida_gerador: "Partida do Gerador",
    gerador_operando: "Gerador em Operação",
    rede_retorno: "Transferência para Rede",
    rede_alta: "Rede com Tensão Elevada",
    manutencao_gerador: "Manutenção do Gerador"
};

const STATE_EVENT_TYPE = {
    rede_normal: "info",
    queda_rede: "warning",
    partida_gerador: "action",
    gerador_operando: "success",
    rede_retorno: "info",
    rede_alta: "warning",
    manutencao_gerador: "warning"
};

let energiaAcumulada = 1.3;
let energiaRedeAcumulada = 1.0;
let energiaGeradorAcumulada = energiaAcumulada - energiaRedeAcumulada;
let custoRedeEstimado = energiaRedeAcumulada * configState.tarifa_kwh;
let custoDieselEstimado = energiaGeradorAcumulada * configState.custo_diesel_kwh;
let custoEstimado = Number((custoRedeEstimado + custoDieselEstimado).toFixed(2));
let uptimeStart = Date.now();
let ultimaAtualizacao = Date.now();
let manutencaoRequerida = false;

let redeFases = [...BASE_REDE_PHASES];
let geradorFases = [...ZERO_PHASES];
let redeFreq = 60.0;
let geradorFreq = 0.0;
let redeCorrentes = [...ZERO_CURRENTS];
let geradorCorrentes = [...ZERO_CURRENTS];

const scenario = {
    state: "rede_normal",
    startedAt: Date.now(),
    log: [],
    anomaly: null,
    debugRedeMode: null,
    debugProtectGenerator: false
};

const RELAY_PULSE_DURATION = {
    partida: 4500,
    parada: 3500
};

const relayState = {
    partida: { mode: "steady", state: "OFF", until: 0 },
    parada: { mode: "steady", state: "OFF", until: 0 },
    contator_rede: { mode: "steady", state: "ON", until: 0 },
    contator_gerador: { mode: "steady", state: "OFF", until: 0 }
};

let redeDentroDaFaixa = true;
let redeEstavelDesde = null;
let geradorAtivoDesde = null;
let geradorForaFaixaDesde = null;
let redeFalhaTotal = false;

function normalizeEventMessage(message) {
    if (typeof message !== "string") return message;
    return message.replace(/^\s*DEBUG:\s*/i, "").trim();
}

function resolveDebugRedeTarget() {
    switch (scenario.debugRedeMode) {
        case "queda_total":
            return {
                fases: ZERO_PHASES,
                freq: 0.5,
                supply: "none"
            };
        case "subtensao":
            return {
                fases: LOW_PHASES,
                freq: 48.5,
                supply: "none"
            };
        case "sobretensao":
            return {
                fases: HIGH_PHASES,
                freq: 68.5,
                supply: "none"
            };
        case "estavel":
            return {
                fases: [115.0, 115.0, 115.0],
                freq: 60.0,
                supply: "rede"
            };
        default:
            return null;
    }
}

function setRelaySteady(name, energized) {
    const relay = relayState[name];
    if (!relay) return;
    relay.mode = "steady";
    relay.state = energized ? "ON" : "OFF";
    relay.until = 0;
}

function pulseRelay(name, durationMs) {
    const relay = relayState[name];
    if (!relay) return;
    relay.mode = "pulse";
    relay.state = "ON";
    relay.until = Date.now() + durationMs;
}

function updateRelayPulses(now) {
    Object.values(relayState).forEach(relay => {
        if (relay.mode === "pulse" && now >= relay.until) {
            relay.mode = "steady";
            relay.state = "OFF";
            relay.until = 0;
        }
    });
}

function formatRelayDisplay(relay, now) {
    if (!relay) return "--";
    if (relay.mode === "pulse") {
        const remaining = Math.max(0, Math.ceil((relay.until - now) / 1000));
        return remaining > 0 ? `Pulso (${remaining}s)` : "Pulso";
    }
    return relay.state === "ON" ? "Energizado" : "Desenergizado";
}

function clamp(value, min = 0, max = 1) {
    return Math.max(min, Math.min(max, value));
}

function blendValue(current, target, factor = 0.25, noise = 0.1) {
    const jitter = (Math.random() - 0.5) * noise * 2;
    const aim = target + jitter;
    return Number((current * (1 - factor) + aim * factor).toFixed(2));
}

function blendPhases(current, target, factor = 0.25, noise = 0.6) {
    return current.map((value, index) => {
        const aim = target[index] + (Math.random() - 0.5) * noise;
        return Number((value * (1 - factor) + aim * factor).toFixed(2));
    });
}

function blendCurrents(current, target, factor = 0.3, noise = 0.08) {
    return current.map((value, index) => {
        const aim = target[index] + (Math.random() - 0.5) * noise;
        return Number((value * (1 - factor) + aim * factor).toFixed(2));
    });
}

function computePhaseCurrents(phases, totalKw, active = true) {
    if (!active || !Array.isArray(phases) || totalKw <= 0.01) {
        return phases ? phases.map(() => 0) : [];
    }
    const perPhaseKw = totalKw / phases.length;
    return phases.map(phaseVoltage => {
        if (!Number.isFinite(phaseVoltage) || Math.abs(phaseVoltage) < 1) {
            return 0;
        }
        const current = (perPhaseKw * 1000) / (Math.abs(phaseVoltage) * POWER_FACTOR);
        const jitter = (Math.random() - 0.5) * 0.25 * current;
        return Number(Math.max(0, current + jitter).toFixed(2));
    });
}

function rms(values) {
    if (!Array.isArray(values) || values.length === 0) return 0;
    const sumSquares = values.reduce((acc, value) => acc + value * value, 0);
    return Math.sqrt(sumSquares / values.length);
}

function computePowerFromPhases(phases, currents) {
    if (!Array.isArray(phases) || !Array.isArray(currents)) return 0;
    const powerWatts = phases.reduce((acc, voltage, index) => {
        const current = currents[index] ?? 0;
        if (!Number.isFinite(voltage) || !Number.isFinite(current)) return acc;
        return acc + voltage * current * POWER_FACTOR;
    }, 0);
    return powerWatts / 1000;
}

function pushLog(message, type = "info") {
    const entry = {
        time: new Date().toLocaleTimeString(),
        message: normalizeEventMessage(message),
        type
    };
    scenario.log.unshift(entry);
    scenario.log = scenario.log.slice(0, 10);
}

function forceStateChange(targetState, overrideMessage, options) {
    if (scenario.state === targetState) {
        scenario.state = `${targetState}_debug`;
    }
    setState(targetState, overrideMessage, options);
}

function isVoltageWithinRange(value, min, max) {
    if (!Number.isFinite(value)) return false;
    return value >= min && value <= max;
}

const STATE_MESSAGES = {
    rede_normal: () => "Rede normalizada. Carga atendida pela concessionária.",
    queda_rede: ({ config }) => `Subtensão detectada (< ${config.tensao_minima_rede ?? 90} V). Aguardando ${config.tempo_falha_rede_para_ativar_s ?? 60}s para acionar o gerador.`,
    rede_alta: ({ config }) => `Sobretensão detectada (> ${config.tensao_maxima_rede ?? 138} V). Aguardando ${config.tempo_falha_rede_para_ativar_s ?? 60}s para acionar o gerador.`,
    partida_gerador: ({ config, anomaly }) => {
        const motivo = anomaly === ANOMALY_TYPES.HIGH ? "sobretensão" : "subtensão";
        return `Liberando partida do gerador após ${motivo}. Aguardando ${config.tempo_estabilizacao_gerador_s ?? 30}s para estabilização antes da transferência.`;
    },
    gerador_operando: ({ config }) => `Gerador alimentando a carga. Tensão alvo entre ${config.tensao_minima_gerador ?? 110} V e ${config.tensao_maxima_gerador ?? 130} V.`,
    rede_retorno: ({ config }) => `Rede estabilizada. Aguardando ${config.tempo_retorno_rede_para_desativar_s ?? 60}s antes de retornar totalmente para a concessionária.`,
    manutencao_gerador: () => "Gerador desligado por segurança. Manutenção preventiva recomendada."
};

function resolveStateMessage(state, override) {
    if (override) return override;
    const resolver = STATE_MESSAGES[state];
    if (typeof resolver === "function") {
        return resolver({
            config: configState,
            anomaly: scenario.anomaly,
            manutencao: manutencaoRequerida
        });
    }
    return resolver ?? `Estado: ${state}`;
}

function applyRelayTransition(previousState, nextState, options = {}) {
    const now = Date.now();

    switch (nextState) {
        case "queda_rede":
            setRelaySteady("contator_rede", false);
            setRelaySteady("contator_gerador", false);
            break;
        case "partida_gerador":
            setRelaySteady("contator_rede", false);
            setRelaySteady("contator_gerador", false);
            pulseRelay("partida", RELAY_PULSE_DURATION.partida);
            break;
        case "gerador_operando":
            setRelaySteady("contator_rede", false);
            setRelaySteady("contator_gerador", true);
            setRelaySteady("partida", false);
            break;
        case "rede_retorno":
            setRelaySteady("contator_gerador", false);
            pulseRelay("parada", RELAY_PULSE_DURATION.parada);
            break;
        case "rede_normal":
            setRelaySteady("contator_rede", true);
            setRelaySteady("contator_gerador", false);
            setRelaySteady("partida", false);
            pulseRelay("parada", RELAY_PULSE_DURATION.parada);
            break;
        case "rede_alta":
            setRelaySteady("contator_rede", false);
            setRelaySteady("contator_gerador", false);
            break;
        case "manutencao_gerador":
            setRelaySteady("contator_rede", false);
            setRelaySteady("contator_gerador", false);
            pulseRelay("parada", RELAY_PULSE_DURATION.parada);
            break;
        default:
            break;
    }

    if (options.resetAnomaly) {
        setRelaySteady("partida", false);
    }

    if (options.setMaintenance) {
        setRelaySteady("contator_gerador", false);
        pulseRelay("parada", RELAY_PULSE_DURATION.parada);
    }

    // Garante que os pulsos não se sobreponham indeterminadamente
    updateRelayPulses(now);
}

function setState(newState, override, options = {}) {
    if (scenario.state === newState) return;
    const previousState = scenario.state;

    if (Object.prototype.hasOwnProperty.call(options, "anomaly")) {
        scenario.anomaly = options.anomaly;
    }
    if (options.resetAnomaly) {
        scenario.anomaly = null;
    }
    if (options.setMaintenance) {
        manutencaoRequerida = true;
    }
    if (options.clearMaintenance) {
        manutencaoRequerida = false;
    }

    scenario.state = newState;
    scenario.startedAt = Date.now();

    if (newState === "gerador_operando") {
        geradorAtivoDesde = scenario.startedAt;
        geradorForaFaixaDesde = null;
        scenario.debugProtectGenerator = false;
    } else if (newState === "rede_retorno") {
        geradorForaFaixaDesde = null;
        redeFalhaTotal = false;
        scenario.debugProtectGenerator = false;
    } else if (newState === "rede_normal") {
        redeFalhaTotal = false;
        scenario.debugProtectGenerator = false;
    } else if (newState !== "partida_gerador") {
        geradorAtivoDesde = null;
        geradorForaFaixaDesde = null;
    }

    if (newState === "partida_gerador") {
        scenario.debugProtectGenerator = false;
    }

    applyRelayTransition(previousState, newState, options);
    const message = resolveStateMessage(newState, override);
    const type = STATE_EVENT_TYPE[newState] ?? "info";
    pushLog(message, type);
}

function getStateFlow() {
    const tempoFalha = Math.max(1000, (configState.tempo_falha_rede_para_ativar_s ?? 60) * 1000);
    const tempoEstabilizacao = Math.max(1000, (configState.tempo_estabilizacao_gerador_s ?? 30) * 1000);
    const tempoRetorno = Math.max(1000, (configState.tempo_retorno_rede_para_desativar_s ?? 60) * 1000);
    return {
        rede_normal: { duration: 60000, next: "queda_rede" },
        queda_rede: { duration: tempoFalha, next: "partida_gerador" },
        partida_gerador: { duration: tempoEstabilizacao, next: "gerador_operando" },
        gerador_operando: { duration: tempoRetorno, next: "rede_retorno" },
        rede_retorno: { duration: 20000, next: "rede_normal" },
        rede_alta: { duration: tempoFalha, next: "partida_gerador" },
        manutencao_gerador: { duration: 45000, next: "rede_normal" }
    };
}

function updateStateMachine(now) {
    const flow = getStateFlow()[scenario.state];
    if (!flow) return;

    const tempoRetornoMs = Math.max(1000, (configState.tempo_retorno_rede_para_desativar_s ?? 60) * 1000);

    if (scenario.state === "gerador_operando") {
        const redePronta = redeEstavelDesde && now - redeEstavelDesde >= tempoRetornoMs;
        if (redePronta) {
            setState("rede_retorno", null, { anomaly: scenario.anomaly });
        }
        return;
    }

    if (scenario.state === "rede_retorno") {
        if (!redeDentroDaFaixa) {
            redeEstavelDesde = null;
            setState(
                "gerador_operando",
                "Rede perdeu estabilidade durante a transferência. Mantendo alimentação pelo gerador.",
                { anomaly: scenario.anomaly }
            );
            return;
        }
    }

    const elapsed = now - scenario.startedAt;
    if (elapsed < flow.duration) return;

    const next = flow.next;
    if (!next) return;

    const options = {};
    if (next === "queda_rede") {
        options.anomaly = ANOMALY_TYPES.LOW;
    } else if (next === "rede_alta") {
        options.anomaly = ANOMALY_TYPES.HIGH;
    } else if (next === "partida_gerador") {
        options.anomaly = scenario.anomaly;
    } else if (next === "rede_normal") {
        options.resetAnomaly = true;
        options.clearMaintenance = true;
    }

    setState(next, null, options);
}

function triggerGeneratorFault(voltage) {
    geradorFases = [...ZERO_PHASES];
    geradorFreq = 0.0;
    const mensagem = Number.isFinite(voltage)
        ? `Falha: tensão do gerador fora de faixa (${voltage.toFixed(1)} V). Desligando e sinalizando manutenção.`
        : "Falha: tensão do gerador indeterminada. Desligando e sinalizando manutenção.";
    setState("manutencao_gerador", mensagem, {
        setMaintenance: true,
        resetAnomaly: true
    });
}

function updateMeasurements(now) {
    const flow = getStateFlow()[scenario.state];
    const elapsed = now - scenario.startedAt;
    const duration = flow?.duration ?? 0;
    let supply = "none";
    const protectGenerator = Boolean(scenario.debugProtectGenerator);

    updateRelayPulses(now);

    switch (scenario.state) {
        case "rede_normal": {
            redeFases = blendPhases(redeFases, BASE_REDE_PHASES, 0.18, 0.5);
            redeFreq = blendValue(redeFreq, 60.0, 0.2, 0.05);
            if (!protectGenerator) {
                geradorFases = blendPhases(geradorFases, ZERO_PHASES, 0.35, 0.3);
                geradorFreq = blendValue(geradorFreq, 0.0, 0.25, 0.1);
            }
            supply = "rede";
            break;
        }
        case "queda_rede": {
            const target = redeFalhaTotal ? ZERO_PHASES : LOW_PHASES;
            redeFases = blendPhases(redeFases, target, 0.35, 0.5);
            redeFreq = blendValue(redeFreq, 6.0, 0.3, 1.5);
            if (!protectGenerator) {
                geradorFases = blendPhases(geradorFases, ZERO_PHASES, 0.3, 0.3);
                geradorFreq = blendValue(geradorFreq, 0.0, 0.25, 0.2);
            }
            supply = "none";
            break;
        }
        case "rede_alta": {
            redeFases = blendPhases(redeFases, HIGH_PHASES, 0.35, 0.8);
            redeFreq = blendValue(redeFreq, 68.0, 0.25, 1.2);
            if (!protectGenerator) {
                geradorFases = blendPhases(geradorFases, ZERO_PHASES, 0.3, 0.3);
                geradorFreq = blendValue(geradorFreq, 0.0, 0.25, 0.2);
            }
            supply = "none";
            break;
        }
        case "partida_gerador": {
            const progress = clamp(elapsed / Math.max(1, duration));
            const origem = redeFalhaTotal
                ? ZERO_PHASES
                : scenario.anomaly === ANOMALY_TYPES.HIGH
                    ? HIGH_PHASES
                    : scenario.anomaly === ANOMALY_TYPES.LOW
                        ? LOW_PHASES
                        : BASE_REDE_PHASES;
            const generatorTarget = BASE_GERADOR_PHASES.map(value => value * progress);
            redeFases = blendPhases(redeFases, origem, 0.25, 0.5);
            geradorFases = blendPhases(geradorFases, generatorTarget, 0.25, 0.6);
            redeFreq = blendValue(redeFreq, scenario.anomaly === ANOMALY_TYPES.HIGH ? 68.0 : 6.0, 0.25, 1.2);
            geradorFreq = blendValue(geradorFreq, 60.0 * progress, 0.25, 1.0);
            supply = "none";
            break;
        }
        case "gerador_operando": {
            const origem = redeFalhaTotal
                ? ZERO_PHASES
                : scenario.anomaly === ANOMALY_TYPES.HIGH
                    ? HIGH_PHASES
                    : scenario.anomaly === ANOMALY_TYPES.LOW
                        ? LOW_PHASES
                        : BASE_REDE_PHASES;
            redeFases = blendPhases(redeFases, origem, 0.2, 0.5);
            geradorFases = blendPhases(geradorFases, BASE_GERADOR_PHASES, 0.18, 0.6);
            redeFreq = blendValue(redeFreq, scenario.anomaly === ANOMALY_TYPES.HIGH ? 68.0 : 6.0, 0.25, 1.0);
            geradorFreq = blendValue(geradorFreq, 60.0, 0.25, 0.4);
            supply = "gerador";
            break;
        }
        case "rede_retorno": {
            const progress = clamp(elapsed / Math.max(1, duration));
            const origem = redeFalhaTotal
                ? ZERO_PHASES
                : scenario.anomaly === ANOMALY_TYPES.HIGH
                    ? HIGH_PHASES
                    : scenario.anomaly === ANOMALY_TYPES.LOW
                        ? LOW_PHASES
                        : BASE_REDE_PHASES;
            const redeTarget = BASE_REDE_PHASES.map((value, index) => origem[index] * (1 - progress) + value * progress);

            const rampStart = 0.85;
            const rampProgress = clamp((progress - rampStart) / (1 - rampStart));
            const geradorTarget = rampProgress <= 0
                ? BASE_GERADOR_PHASES
                : BASE_GERADOR_PHASES.map((value, index) => value * (1 - rampProgress));

            redeFases = blendPhases(redeFases, redeTarget, 0.25, 0.5);
            geradorFases = blendPhases(geradorFases, geradorTarget, 0.2, 0.4);
            redeFreq = blendValue(redeFreq, 60.0 * Math.max(progress, 0.1), 0.25, 0.6);
            const targetFreqGerador = rampProgress < 1 ? 60.0 : 0.0;
            geradorFreq = blendValue(geradorFreq, targetFreqGerador, 0.25, 0.6);
            supply = rampProgress >= 0.95 ? "rede" : "gerador";
            break;
        }
        case "manutencao_gerador": {
            redeFases = blendPhases(redeFases, BASE_REDE_PHASES, 0.2, 0.4);
            redeFreq = blendValue(redeFreq, 60.0, 0.25, 0.4);
            if (!protectGenerator) {
                geradorFases = blendPhases(geradorFases, ZERO_PHASES, 0.4, 0.3);
                geradorFreq = blendValue(geradorFreq, 0.0, 0.25, 0.2);
            }
            supply = "none";
            break;
        }
        default:
            supply = "none";
    }

    const debugOverride = resolveDebugRedeTarget();
    if (debugOverride) {
        redeFases = blendPhases(redeFases, debugOverride.fases, 0.28, 0.4);
        redeFreq = blendValue(redeFreq, debugOverride.freq, 0.3, 0.6);
        if (debugOverride.supply) {
            supply = debugOverride.supply;
        }
    }

    return {
        supply,
        elapsed,
        duration
    };
}

function average(values) {
    return values.reduce((acc, value) => acc + value, 0) / values.length;
}

export function getMockStatusData() {
    const agora = Date.now();
    updateStateMachine(agora);

    const horasDecorridas = (agora - ultimaAtualizacao) / 3600000;
    ultimaAtualizacao = agora;

    const measurement = updateMeasurements(agora);

    const redeMedia = average(redeFases);
    const geradorMedia = average(geradorFases);

    const redeMin = configState.tensao_minima_rede ?? 90;
    const redeMax = configState.tensao_maxima_rede ?? 138;
    const geradorMin = configState.tensao_minima_gerador ?? 110;
    const geradorMax = configState.tensao_maxima_gerador ?? 130;
    const tempoRetornoRedeMs = Math.max(1000, (configState.tempo_retorno_rede_para_desativar_s ?? 60) * 1000);
    const tempoEstabilizacaoGeradorMs = Math.max(1000, (configState.tempo_estabilizacao_gerador_s ?? 30) * 1000);

    const redeDentro = isVoltageWithinRange(redeMedia, redeMin, redeMax);
    const geradorDentro = isVoltageWithinRange(geradorMedia, geradorMin, geradorMax);

    if (redeDentro) {
        if (!redeDentroDaFaixa) {
            redeEstavelDesde = agora;
        } else if (!redeEstavelDesde) {
            redeEstavelDesde = agora;
        }
    } else {
        redeEstavelDesde = null;
    }
    redeDentroDaFaixa = redeDentro;

    let supply = measurement?.supply ?? "none";

    if (supply === "gerador") {
        if (!geradorAtivoDesde) {
            geradorAtivoDesde = agora;
        }

        if (geradorDentro) {
            geradorForaFaixaDesde = null;
        } else {
            if (!geradorForaFaixaDesde) {
                geradorForaFaixaDesde = agora;
            }

            const tempoOperando = geradorAtivoDesde ? agora - geradorAtivoDesde : 0;
            if (tempoOperando >= tempoEstabilizacaoGeradorMs) {
                const tempoForaFaixa = agora - geradorForaFaixaDesde;
                if (tempoForaFaixa >= FAULT_GRACE_MS) {
                    triggerGeneratorFault(geradorMedia);
                    supply = "none";
                }
            }
        }
    } else {
        geradorForaFaixaDesde = null;
        if (supply !== "none") {
            geradorAtivoDesde = null;
        }
    }

    if (scenario.state === "manutencao_gerador") {
        supply = "none";
    }

    let cargaReferenciaKw = 0;
    if (supply !== "none") {
        cargaReferenciaKw = LOAD_KW + (Math.random() - 0.5) * 0.25;
        cargaReferenciaKw = Math.max(0, cargaReferenciaKw);
    }

    const alvoCorrentesRede = computePhaseCurrents(redeFases, cargaReferenciaKw, supply === "rede");
    const alvoCorrentesGerador = computePhaseCurrents(geradorFases, cargaReferenciaKw, supply === "gerador");

    redeCorrentes = blendCurrents(redeCorrentes, alvoCorrentesRede, supply === "rede" ? 0.32 : 0.45, 0.12);
    geradorCorrentes = blendCurrents(geradorCorrentes, alvoCorrentesGerador, supply === "gerador" ? 0.32 : 0.45, 0.12);

    const potenciaRedeKw = supply === "rede" ? computePowerFromPhases(redeFases, redeCorrentes) : 0;
    const potenciaGeradorKw = supply === "gerador" ? computePowerFromPhases(geradorFases, geradorCorrentes) : 0;
    const cargaAtivaKw = potenciaRedeKw + potenciaGeradorKw;

    const energiaRedeIncremento = potenciaRedeKw * horasDecorridas;
    const energiaGeradorIncremento = potenciaGeradorKw * horasDecorridas;

    energiaRedeAcumulada += energiaRedeIncremento;
    energiaGeradorAcumulada += energiaGeradorIncremento;
    energiaRedeAcumulada = Math.max(0, energiaRedeAcumulada);
    energiaGeradorAcumulada = Math.max(0, energiaGeradorAcumulada);
    energiaAcumulada = energiaRedeAcumulada + energiaGeradorAcumulada;

    const correnteRmsRede = supply === "rede" ? rms(redeCorrentes) : 0;
    const correnteRmsGerador = supply === "gerador" ? rms(geradorCorrentes) : 0;
    const corrente = supply === "rede" ? correnteRmsRede : supply === "gerador" ? correnteRmsGerador : 0;

    custoRedeEstimado = Number((energiaRedeAcumulada * configState.tarifa_kwh).toFixed(2));
    custoDieselEstimado = Number((energiaGeradorAcumulada * configState.custo_diesel_kwh).toFixed(2));
    custoEstimado = Number((custoRedeEstimado + custoDieselEstimado).toFixed(2));

    const bateriaBase = supply === "gerador" ? 13.7 : scenario.state === "queda_rede" ? 12.5 : 13.1;
    const bateriaTensao = Number((bateriaBase + (Math.random() - 0.5) * 0.1).toFixed(2));
    const bateriaStatus = supply === "gerador" ? "Carregando" : scenario.state === "queda_rede" ? "Descarga leve" : "Normal";

    let tempoRestanteMs = measurement?.duration ? Math.max(0, measurement.duration - (measurement.elapsed ?? 0)) : 0;
    if (scenario.state === "gerador_operando") {
        if (redeEstavelDesde) {
            const tempoEstavel = agora - redeEstavelDesde;
            tempoRestanteMs = Math.max(0, tempoRetornoRedeMs - tempoEstavel);
        } else {
            tempoRestanteMs = tempoRetornoRedeMs;
        }
    }
    if (scenario.state === "rede_retorno") {
        tempoRestanteMs = measurement?.duration ? Math.max(0, measurement.duration - (measurement.elapsed ?? 0)) : 0;
    }

    const relaysSnapshot = Object.fromEntries(
        Object.entries(relayState).map(([key, relay]) => [key, formatRelayDisplay(relay, agora)])
    );

    return Promise.resolve({
        rede: {
            tensao: Number(redeMedia.toFixed(2)),
            frequencia: Number(redeFreq.toFixed(2)),
            fases: redeFases.map(value => Number(value.toFixed(2))),
            correntes: redeCorrentes.map(value => Number(value.toFixed(2))),
            corrente_rms: Number(correnteRmsRede.toFixed(2)),
            dentro_da_faixa: redeDentro
        },
        gerador: {
            tensao: Number(geradorMedia.toFixed(2)),
            frequencia: Number(geradorFreq.toFixed(2)),
            fases: geradorFases.map(value => Number(value.toFixed(2))),
            correntes: geradorCorrentes.map(value => Number(value.toFixed(2))),
            corrente_rms: Number(correnteRmsGerador.toFixed(2)),
            dentro_da_faixa: geradorDentro
        },
        bateria_tensao: bateriaTensao,
        consumo: {
            corrente_a: Number(corrente.toFixed(2)),
            corrente_rede_rms: Number(correnteRmsRede.toFixed(2)),
            corrente_gerador_rms: Number(correnteRmsGerador.toFixed(2)),
            correntes_rede: redeCorrentes.map(value => Number(value.toFixed(2))),
            correntes_gerador: geradorCorrentes.map(value => Number(value.toFixed(2))),
            potencia_kw: Number(cargaAtivaKw.toFixed(3)),
            potencia_rede_kw: Number(potenciaRedeKw.toFixed(3)),
            potencia_gerador_kw: Number(potenciaGeradorKw.toFixed(3)),
            energia_kwh: Number(energiaAcumulada.toFixed(3)),
            energia_rede_kwh: Number(energiaRedeAcumulada.toFixed(3)),
            energia_gerador_kwh: Number(energiaGeradorAcumulada.toFixed(3)),
            custo_estimado: custoEstimado,
            custo_rede: custoRedeEstimado,
            custo_diesel: custoDieselEstimado,
            fonte_ativa: supply
        },
        estado_sistema: STATE_LABEL[scenario.state] ?? "Monitorando",
        uptime_ms: Date.now() - uptimeStart,
        status_detalhado: {
            motivo_ultimo_evento: scenario.log[0]?.message ?? resolveStateMessage(scenario.state),
            temporizador_ativo: ["queda_rede", "partida_gerador", "rede_alta"].includes(scenario.state),
            tempo_restante_s: Math.ceil(tempoRestanteMs / 1000),
            proxima_manutencao_em: manutencaoRequerida ? "Agendar" : "12 dias",
            status_bateria: bateriaStatus,
            tarifa_kwh: configState.tarifa_kwh,
            custo_diesel_kwh: configState.custo_diesel_kwh,
            fonte_alimentacao: supply,
            limites_tensao: {
                rede_min: configState.tensao_minima_rede,
                rede_max: configState.tensao_maxima_rede,
                gerador_min: configState.tensao_minima_gerador,
                gerador_max: configState.tensao_maxima_gerador
            },
            configuracao_temporizadores: {
                tempo_falha_rede_s: configState.tempo_falha_rede_para_ativar_s,
                tempo_estabilizacao_gerador_s: configState.tempo_estabilizacao_gerador_s,
                tempo_retorno_rede_s: configState.tempo_retorno_rede_para_desativar_s
            },
            rede_estavel: redeDentro,
            rede_estavel_ms: redeEstavelDesde ? agora - redeEstavelDesde : null,
            gerador_operando_ms: geradorAtivoDesde ? agora - geradorAtivoDesde : null,
            gerador_fora_faixa_ms: geradorForaFaixaDesde ? agora - geradorForaFaixaDesde : null,
            anomalia_rede: scenario.anomaly,
            manutencao_requerida: manutencaoRequerida,
            reles: relaysSnapshot,
            eventos: scenario.log
        }
    });
}

export function triggerMockScenario(action) {
    const normalized = (action ?? "").toLowerCase();

    switch (normalized) {
        case "queda":
        case "queda_rede":
            redeFalhaTotal = true;
            scenario.debugRedeMode = "queda_total";
            scenario.debugProtectGenerator = true;
            forceStateChange("queda_rede", "DEBUG: Forçando queda total da rede para testar partida do gerador.", {
                anomaly: ANOMALY_TYPES.LOW
            });
            break;
        case "undervoltage":
        case "subtensao":
            redeFalhaTotal = false;
            scenario.debugRedeMode = "subtensao";
            scenario.debugProtectGenerator = true;
            forceStateChange("queda_rede", "DEBUG: Forçando subtensão na rede para testar partida do gerador.", {
                anomaly: ANOMALY_TYPES.LOW
            });
            break;
        case "overvoltage":
        case "sobretensao":
        case "rede_alta":
            redeFalhaTotal = false;
            scenario.debugRedeMode = "sobretensao";
            scenario.debugProtectGenerator = true;
            forceStateChange("rede_alta", "DEBUG: Forçando sobretensão na rede para testar partida do gerador.", {
                anomaly: ANOMALY_TYPES.HIGH
            });
            break;
        case "falha_gerador":
        case "manutencao":
            scenario.debugRedeMode = null;
            scenario.debugProtectGenerator = false;
            triggerGeneratorFault(geradorFases && geradorFases.length ? average(geradorFases) : null);
            break;
        case "reset":
        case "rede_normal":
            redeFalhaTotal = false;
            scenario.debugRedeMode = "estavel";
            scenario.debugProtectGenerator = false;
            redeFases = [115.0, 115.0, 115.0];
            redeFreq = 60.0;
            redeCorrentes = [...ZERO_CURRENTS];
            redeDentroDaFaixa = true;
            redeEstavelDesde = Date.now();
            scenario.anomaly = null;
            pushLog("Debug: Rede estabilizada em 115 V por fase. Temporizador de retorno iniciado.", "info");
            break;
        default:
            return Promise.resolve({
                success: false,
                message: `Ação de debug desconhecida: ${action}`
            });
    }

    scenario.startedAt = Date.now();
    return Promise.resolve({
        success: true,
        message: `Cenário '${normalized || action}' disparado.`
    });
}

export function getMockConfigData() {
    return Promise.resolve({ ...configState });
}

export function postMockConfigData(payload) {
    Object.assign(configState, payload ?? {});
    const tempoFalha = configState.tempo_falha_rede_para_ativar_s ?? 60;
    const tempoEstabilizacao = configState.tempo_estabilizacao_gerador_s ?? 30;
    pushLog(
        `Config mock atualizada. Falha→gerador: ${tempoFalha}s | Estabilização: ${tempoEstabilizacao}s | Rede: ${configState.tensao_minima_rede}/${configState.tensao_maxima_rede} V | Gerador: ${configState.tensao_minima_gerador}/${configState.tensao_maxima_gerador} V.`
    );
    custoRedeEstimado = Number((energiaRedeAcumulada * configState.tarifa_kwh).toFixed(2));
    custoDieselEstimado = Number((energiaGeradorAcumulada * configState.custo_diesel_kwh).toFixed(2));
    custoEstimado = Number((custoRedeEstimado + custoDieselEstimado).toFixed(2));
    scenario.startedAt = Date.now();
    redeEstavelDesde = Date.now();
    redeDentroDaFaixa = true;
    geradorAtivoDesde = null;
    geradorForaFaixaDesde = null;
    redeFalhaTotal = false;
    scenario.debugRedeMode = null;
    scenario.debugProtectGenerator = false;
    return Promise.resolve({
        success: true,
        message: "Mock atualizado (reinício fictício)."
    });
}

export function resetMockState() {
    energiaAcumulada = 1.3;
    energiaRedeAcumulada = energiaAcumulada;
    energiaGeradorAcumulada = 0;
    custoRedeEstimado = Number((energiaRedeAcumulada * configState.tarifa_kwh).toFixed(2));
    custoDieselEstimado = Number((energiaGeradorAcumulada * configState.custo_diesel_kwh).toFixed(2));
    custoEstimado = Number((custoRedeEstimado + custoDieselEstimado).toFixed(2));
    uptimeStart = Date.now();
    ultimaAtualizacao = Date.now();
    redeFases = [...BASE_REDE_PHASES];
    geradorFases = [...ZERO_PHASES];
    redeFreq = 60.0;
    geradorFreq = 0.0;
    redeCorrentes = [...ZERO_CURRENTS];
    geradorCorrentes = [...ZERO_CURRENTS];
    manutencaoRequerida = false;
    scenario.state = "rede_normal";
    scenario.startedAt = Date.now();
    scenario.log = [];
    scenario.anomaly = null;
    redeDentroDaFaixa = true;
    redeEstavelDesde = Date.now();
    geradorAtivoDesde = null;
    geradorForaFaixaDesde = null;
    redeFalhaTotal = false;
    scenario.debugRedeMode = null;
    scenario.debugProtectGenerator = false;
    pushLog("Rede normal - painel iniciado com carga na concessionária.");
}
