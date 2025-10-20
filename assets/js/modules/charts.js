const MAX_POINTS = 30;

const PHASE_COLORS = [
    {
        label: "Fase A",
        borderColor: "#4ade80",
        backgroundColor: "rgba(74, 222, 128, 0.15)"
    },
    {
        label: "Fase B",
        borderColor: "#22d3ee",
        backgroundColor: "rgba(34, 211, 238, 0.15)"
    },
    {
        label: "Fase C",
        borderColor: "#a855f7",
        backgroundColor: "rgba(168, 85, 247, 0.15)"
    }
];

const VOLTAGE_NOISE_THRESHOLD = 15;
const FREQUENCY_NOISE_THRESHOLD = 5;
const CURRENT_NOISE_THRESHOLD = 0.3;

function sanitizeNumeric(value, threshold, active = true) {
    if (!Number.isFinite(value)) return active ? 0 : null;
    if (!active) return 0;
    const filtered = Math.abs(value) < threshold ? 0 : value;
    return filtered;
}

function sanitizeArray(values, threshold, active = true) {
    if (!Array.isArray(values)) return [];
    return values.map(value => sanitizeNumeric(value, threshold, active));
}

const chartConfigs = {
    redeVoltage: {
        datasets: PHASE_COLORS,
        yRange: { suggestedMin: 0, suggestedMax: 160 }
    },
    geradorVoltage: {
        datasets: PHASE_COLORS,
        yRange: { suggestedMin: 0, suggestedMax: 160 }
    },
    redeCurrent: {
        datasets: PHASE_COLORS,
        yRange: { suggestedMin: 0, suggestedMax: 80 }
    },
    geradorCurrent: {
        datasets: PHASE_COLORS,
        yRange: { suggestedMin: 0, suggestedMax: 80 }
    },
    bateriaVoltage: {
        label: "Bateria (V)",
        borderColor: "#facc15",
        backgroundColor: "rgba(250, 204, 21, 0.15)",
        yRange: { suggestedMin: 11, suggestedMax: 15 }
    },
    frequency: {
        datasets: [
            {
                label: "Rede (Hz)",
                borderColor: "#38bdf8",
                backgroundColor: "rgba(56, 189, 248, 0.15)"
            },
            {
                label: "Gerador (Hz)",
                borderColor: "#c084fc",
                backgroundColor: "rgba(192, 132, 252, 0.15)"
            }
        ],
        yRange: { suggestedMin: 0, suggestedMax: 70 }
    },
    power: {
        label: "Potência (kW)",
        borderColor: "#c084fc",
        backgroundColor: "rgba(192, 132, 252, 0.15)",
        yRange: { suggestedMin: 0, suggestedMax: 12 }
    },
    energy: {
        label: "Energia (kWh)",
        borderColor: "#34d399",
        backgroundColor: "rgba(52, 211, 153, 0.15)",
        yRange: { suggestedMin: 0 }
    },
    cost: {
        datasets: [
            {
                label: "Rede (R$)",
                borderColor: "#22c55e",
                backgroundColor: "rgba(34, 197, 94, 0.15)"
            },
            {
                label: "Gerador (R$)",
                borderColor: "#f97316",
                backgroundColor: "rgba(249, 115, 22, 0.15)"
            }
        ],
        yRange: { suggestedMin: 0 }
    },
    energySource: {
        datasets: [
            {
                label: "Rede (kWh)",
                borderColor: "#0ea5e9",
                backgroundColor: "rgba(14, 165, 233, 0.15)"
            },
            {
                label: "Gerador (kWh)",
                borderColor: "#facc15",
                backgroundColor: "rgba(250, 204, 21, 0.15)"
            }
        ],
        yRange: { suggestedMin: 0 }
    }
};

function createLineDatasets(config) {
    if (config.datasets) {
        return config.datasets.map(dataset => ({
            label: dataset.label,
            data: [],
            borderColor: dataset.borderColor,
            backgroundColor: dataset.backgroundColor,
            borderWidth: 2,
            tension: 0.3,
            fill: true,
            pointRadius: 0,
            pointHitRadius: 12
        }));
    }

    return [
        {
            label: config.label,
            data: [],
            borderColor: config.borderColor,
            backgroundColor: config.backgroundColor,
            borderWidth: 2,
            tension: 0.35,
            fill: true,
            pointRadius: 0,
            pointHitRadius: 12
        }
    ];
}

function createChart(ctx, config) {
    if (!ctx) return null;
    const yRange = config.yRange ?? {};
    return new Chart(ctx, {
        type: "line",
        data: {
            labels: [],
            datasets: createLineDatasets(config)
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: "#cbd5f5"
                    }
                },
                tooltip: {
                    mode: "index"
                }
            },
            scales: {
                x: {
                    ticks: { color: "#94a3b8" },
                    grid: { color: "rgba(148, 163, 184, 0.1)" }
                },
                y: {
                    ticks: { color: "#94a3b8" },
                    grid: { color: "rgba(148, 163, 184, 0.1)" },
                    suggestedMin: yRange.suggestedMin,
                    suggestedMax: yRange.suggestedMax,
                    min: yRange.min,
                    max: yRange.max
                }
            }
        }
    });
}

function appendData(chart, values) {
    if (!chart) return;

    const dataArray = Array.isArray(values) ? values : [values];

    const now = new Date();
    const label = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}`;

    chart.data.labels.push(label);

    chart.data.datasets.forEach((dataset, index) => {
        const value = dataArray[index];
        let numericValue = Number.isFinite(value) ? value : null;
        dataset.data.push(numericValue);

        if (dataset.data.length > MAX_POINTS) {
            dataset.data.shift();
        }
    });

    if (chart.data.labels.length > MAX_POINTS) {
        chart.data.labels.shift();
    }

    chart.update("none");
}

export function initCharts() {
    const charts = {
        redeVoltage: createChart(document.getElementById("redeVoltageChart"), chartConfigs.redeVoltage),
        geradorVoltage: createChart(document.getElementById("geradorVoltageChart"), chartConfigs.geradorVoltage),
        redeCurrent: createChart(document.getElementById("redeCurrentChart"), chartConfigs.redeCurrent),
        geradorCurrent: createChart(document.getElementById("geradorCurrentChart"), chartConfigs.geradorCurrent),
        bateriaVoltage: createChart(document.getElementById("bateriaVoltageChart"), chartConfigs.bateriaVoltage),
        frequency: createChart(document.getElementById("frequencyChart"), chartConfigs.frequency),
        power: createChart(document.getElementById("powerChart"), chartConfigs.power),
        energy: createChart(document.getElementById("energyChart"), chartConfigs.energy),
        cost: createChart(document.getElementById("costChart"), chartConfigs.cost),
        energySource: createChart(document.getElementById("energySourceChart"), chartConfigs.energySource)
    };
    return charts;
}

export function updateCharts(charts, data) {
    if (!charts) return;


    const redeFases = sanitizeArray(
        Array.isArray(data?.rede?.fases) ? data.rede.fases : [data?.rede?.tensao],
        VOLTAGE_NOISE_THRESHOLD,
        true
    );
    const redeFreq = sanitizeNumeric(data?.rede?.frequencia, FREQUENCY_NOISE_THRESHOLD, true);
    const geradorFases = sanitizeArray(
        Array.isArray(data?.gerador?.fases) ? data.gerador.fases : [data?.gerador?.tensao],
        VOLTAGE_NOISE_THRESHOLD,
        true
    );
    const geradorFreq = sanitizeNumeric(data?.gerador?.frequencia, FREQUENCY_NOISE_THRESHOLD, true);
    const redeCorrentes = sanitizeArray(data?.rede?.correntes, CURRENT_NOISE_THRESHOLD, (data?.consumo?.fonte_ativa ?? "") === "rede");
    const geradorCorrentes = sanitizeArray(data?.gerador?.correntes, CURRENT_NOISE_THRESHOLD, (data?.consumo?.fonte_ativa ?? "") === "gerador");
    const bateriaTensao = data?.bateria_tensao ?? null;
    const potenciaKw = data?.consumo?.potencia_kw ?? null;
    const energiaKwh = data?.consumo?.energia_kwh ?? null;
    const custos = [data?.consumo?.custo_rede, data?.consumo?.custo_diesel];
    const energiasFonte = [data?.consumo?.energia_rede_kwh, data?.consumo?.energia_gerador_kwh];

    if (redeFases.some(Number.isFinite)) appendData(charts.redeVoltage, redeFases);
    if (geradorFases.some(Number.isFinite)) appendData(charts.geradorVoltage, geradorFases);
    if (redeCorrentes.some(Number.isFinite)) appendData(charts.redeCurrent, redeCorrentes);
    if (geradorCorrentes.some(Number.isFinite)) appendData(charts.geradorCurrent, geradorCorrentes);
    if (Number.isFinite(bateriaTensao)) appendData(charts.bateriaVoltage, bateriaTensao);

    const freqValues = [redeFreq, geradorFreq];
    if (freqValues.some(Number.isFinite)) appendData(charts.frequency, freqValues);

    if (Number.isFinite(potenciaKw)) appendData(charts.power, potenciaKw);
    if (Number.isFinite(energiaKwh)) appendData(charts.energy, energiaKwh);
    if (charts.cost && custos.some(Number.isFinite)) appendData(charts.cost, custos);
    if (charts.energySource && energiasFonte.some(Number.isFinite)) appendData(charts.energySource, energiasFonte);
}
