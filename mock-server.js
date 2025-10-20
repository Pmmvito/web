import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT ?? 5174;

app.use(cors());
app.use(express.json());

const configKeys = [
  "use_static_ip",
  "static_ip",
  "gateway",
  "subnet",
  "rede_pin",
  "gerador_pin",
  "pino_sensor_corrente",
  "sensitivity",
  "corrente_sensibilidade",
  "pino_sensor_dc_bateria",
  "fator_divisor_tensao_dc",
  "pino_rele_partida_gerador",
  "pino_rele_parada_gerador",
  "pino_rele_contator_rede",
  "pino_rele_contator_gerador",
  "tensao_minima_rede",
  "tempo_falha_rede_para_ativar_s",
  "tempo_estabilizacao_gerador_s",
  "tempo_retorno_rede_para_desativar_s",
  "habilitar_carga_bateria_auto",
  "tensao_bateria_para_iniciar_carga",
  "tensao_bateria_para_parar_carga",
  "habilitar_manutencao_programada",
  "intervalo_manutencao_dias",
  "duracao_manutencao_min",
  "mains_freq",
  "voltage_offset",
  "tarifa_kwh"
];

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
  tempo_falha_rede_para_ativar_s: 10,
  tempo_estabilizacao_gerador_s: 15,
  tempo_retorno_rede_para_desativar_s: 60,
  habilitar_carga_bateria_auto: true,
  tensao_bateria_para_iniciar_carga: 12.2,
  tensao_bateria_para_parar_carga: 13.8,
  habilitar_manutencao_programada: true,
  intervalo_manutencao_dias: 15,
  duracao_manutencao_min: 10,
  mains_freq: 60.0,
  voltage_offset: 2048,
  tarifa_kwh: 0.85
};

let energiaAcumulada = 1.25;
let custoEstimado = energiaAcumulada * configState.tarifa_kwh;
let uptimeStart = Date.now();
let ultimaAtualizacao = Date.now();

function generateFloat(base, amplitude) {
  return Number((base + (Math.random() - 0.5) * amplitude).toFixed(2));
}

app.get("/dados", (_req, res) => {
  const agora = Date.now();
  const horasDecorridas = (agora - ultimaAtualizacao) / 3600000;
  ultimaAtualizacao = agora;

  const tensaoRede = generateFloat(220, 6);
  const tensaoGerador = generateFloat(218, 8);
  const corrente = Math.max(0, generateFloat(12, 3));
  const potenciaKw = Number(((tensaoGerador * corrente) / 1000).toFixed(3));
  energiaAcumulada += potenciaKw * horasDecorridas;
  custoEstimado = Number((energiaAcumulada * configState.tarifa_kwh).toFixed(2));

  res.json({
    rede: {
      tensao: tensaoRede,
      frequencia: generateFloat(configState.mains_freq, 0.6)
    },
    gerador: {
      tensao: tensaoGerador,
      frequencia: generateFloat(configState.mains_freq, 0.8)
    },
    bateria_tensao: generateFloat(13.4, 0.4),
    consumo: {
      corrente_a: Number(corrente.toFixed(2)),
      potencia_kw: potenciaKw,
      energia_kwh: Number(energiaAcumulada.toFixed(3)),
      custo_estimado: custoEstimado
    },
    estado_sistema: potenciaKw > 0.5 ? "Operando" : "Standby",
    uptime_ms: Date.now() - uptimeStart,
    status_detalhado: {
      motivo_ultimo_evento: "Operação automática",
      temporizador_ativo: false,
      tempo_restante_s: 0,
      proxima_manutencao_em: "12 dias",
      tarifa_kwh: configState.tarifa_kwh,
      reles: {
        partida: potenciaKw > 0.5 ? "ON" : "OFF",
        parada: potenciaKw > 0.5 ? "OFF" : "ON",
        contator_rede: potenciaKw > 0.5 ? "OFF" : "ON",
        contator_gerador: potenciaKw > 0.5 ? "ON" : "OFF"
      }
    }
  });
});

app.get("/config", (_req, res) => {
  res.json(configState);
});

app.post("/config", (req, res) => {
  const incoming = req.body ?? {};
  configKeys.forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(incoming, key)) {
      configState[key] = incoming[key];
    }
  });
  res.json({
    success: true,
    message: "Configuração mockada salva. Reinicialização fictícia aplicada."
  });
});

app.listen(PORT, () => {
  console.log(`Mock API escutando em http://localhost:${PORT}`);
});
