# Painel do Gerador QAS – Front-end Web

Este diretório agrupa a versão modularizada do painel web. A interface consome a API exposta pelo ESP32, mas é possível desenvolver localmente através de uma API mockada.

## Estrutura

- `index.html` – entrada principal da aplicação.
- `assets/css/styles.css` – estilos globais.
- `assets/js/main.js` – ponto de inicialização.
- `assets/js/components/` – templates HTML reutilizáveis.
- `assets/js/modules/` – lógica de UI, gráficos, API e formulário.
- `mock-server.js` – API mockada que simula `/dados` e `/config`.

## Executando a API mockada

```powershell
cd c:\Users\pmmvi\Documents\Arduino\GeradorPrototipo\web
npm install
npm run mock
```

O mock sobe em `http://localhost:5174`. Abra `index.html` em um navegador moderno e utilize uma extensão como "Live Server" ou sirva o arquivo estaticamente para evitar restrições de CORS.

### Apontando o front-end para o mock

#### 1. Mock embutido (sem servidor)

Use o parâmetro `mock=true` ao abrir a página. Todo o tráfego passa a usar dados gerados localmente:

```
http://127.0.0.1:5500/index.html?mock=true
```

- O estado fica salvo em `sessionStorage`. Para desativar, recarregue com `?mock=false` ou limpe a sessão do navegador.

#### 2. Mock via servidor Express

Depois de rodar `npm run mock`, direciona o painel para o endereço do mock usando `?api=`:

```
http://127.0.0.1:5500/index.html?api=http://localhost:5174
```

- Se quiser parar de usar esse endpoint, remova o parâmetro e limpe o `sessionStorage`.

## Integração com o ESP32

1. Faça o upload dos arquivos do diretório `web/` para o sistema de arquivos embarcado (SPIFFS/LittleFS) do ESP32.
2. Garanta que os endpoints `/dados` e `/config` estejam acessíveis.
3. Ajuste as calibrações dos sensores de tensão, corrente e tarifa através das abas de configuração.

## Novidades

- Monitoramento RMS de corrente, potência instantânea e energia acumulada com estimativa de custo.
- Gráficos históricos de potência e energia lado a lado com tensões e frequências.
- Campos de configuração para sensor de corrente (pino e sensibilidade) e tarifa de energia.
- API mockada para desenvolvimento sem hardware.
- Cenário mockado simula queda da rede, partida do gerador e retorno com log em tempo real.
