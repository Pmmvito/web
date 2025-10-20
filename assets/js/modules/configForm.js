import { updateFormField, initStaticIpToggle, resetFeedback, showFeedback } from "./ui.js";
import { fetchConfigData, postConfigData } from "./api.js";

const formFieldMap = [
    "use_static_ip",
    "static_ip",
    "gateway",
    "subnet",
    "rede_pin",
    "gerador_pin",
    "pino_sensor_dc_bateria",
    "pino_sensor_corrente",
    "fator_divisor_tensao_dc",
    "pino_rele_partida_gerador",
    "pino_rele_parada_gerador",
    "pino_rele_contator_rede",
    "pino_rele_contator_gerador",
    "sensitivity",
    "tensao_minima_rede",
    "tensao_maxima_rede",
    "tempo_falha_rede_para_ativar_s",
    "tempo_estabilizacao_gerador_s",
    "tempo_retorno_rede_para_desativar_s",
    "tensao_minima_gerador",
    "tensao_maxima_gerador",
    "habilitar_carga_bateria_auto",
    "tensao_bateria_para_iniciar_carga",
    "tensao_bateria_para_parar_carga",
    "habilitar_manutencao_programada",
    "intervalo_manutencao_dias",
    "duracao_manutencao_min",
    "mains_freq",
    "voltage_offset",
    "corrente_sensibilidade",
    "tarifa_kwh",
    "custo_diesel_kwh"
];

let cachedConfig = null;

export async function populateConfigForm() {
    try {
        cachedConfig = await fetchConfigData();
        formFieldMap.forEach(field => {
            updateFormField(field, cachedConfig?.[field]);
        });
        initStaticIpToggle();
    } catch (error) {
        console.error("Erro ao carregar configurações", error);
        showFeedback({
            success: false,
            message: "Não foi possível carregar as configurações. Verifique a conexão com o dispositivo."
        });
    }
}

function readFormValues(form) {
    const payload = {};
    formFieldMap.forEach(field => {
        const element = form.elements[field];
        if (!element) return;
        if (element.type === "checkbox") {
            payload[field] = element.checked;
        } else if (element.type === "number") {
            const value = element.value;
            payload[field] = value !== "" ? Number(value) : null;
        } else {
            payload[field] = element.value;
        }
    });
    return payload;
}

export function initConfigForm() {
    const form = document.getElementById("config-form");
    const resetButton = document.getElementById("reset-form-btn");

    if (!form) return;

    form.addEventListener("submit", async event => {
        event.preventDefault();
        resetFeedback();
        try {
            const payload = readFormValues(form);
            await postConfigData(payload);
            showFeedback({
                success: true,
                message: "Configuração enviada com sucesso! O dispositivo reiniciará para aplicar as mudanças."
            });
        } catch (error) {
            console.error("Falha ao salvar configuração", error);
            showFeedback({
                success: false,
                message: "Não foi possível salvar. Confira os valores e tente novamente."
            });
        }
    });

    resetButton?.addEventListener("click", () => {
        if (!cachedConfig) return;
        formFieldMap.forEach(field => updateFormField(field, cachedConfig?.[field]));
        initStaticIpToggle();
        resetFeedback();
    });
}
