import { headerTemplate, tabsTemplate, dashboardTemplate, statusTemplate, settingsTemplate } from "./components/templates.js";
import {
    initTabs,
    initConfigNavigation,
    updateConnectionStatus,
    updateDashboardCards,
    updateStatusDetails,
    initDebugTools
} from "./modules/ui.js";
import { initCharts, updateCharts } from "./modules/charts.js";
import { fetchStatusData } from "./modules/api.js";
import { initConfigForm, populateConfigForm } from "./modules/configForm.js";

const REFRESH_INTERVAL = 3000;

function renderApp() {
    const app = document.getElementById("app");
    if (!app) return;

    app.innerHTML = `
        ${headerTemplate}
        ${tabsTemplate}
        <main class="space-y-6">
            ${dashboardTemplate}
            ${statusTemplate}
            ${settingsTemplate}
        </main>
    `;
}

async function refreshLoop(charts) {
    try {
        const data = await fetchStatusData();
        updateConnectionStatus({ connected: true, message: "Conectado" });
        updateDashboardCards(data);
        updateStatusDetails(data);
        updateCharts(charts, data);
    } catch (error) {
        console.error("Erro ao buscar dados do gerador", error);
        updateConnectionStatus({ connected: false, message: "Sem conexão" });
    }
}

function startDataPolling(charts) {
    refreshLoop(charts);
    return setInterval(() => refreshLoop(charts), REFRESH_INTERVAL);
}

function init() {
    renderApp();
    window.lucide?.createIcons();
    initTabs();
    initConfigNavigation();
    initConfigForm();
    populateConfigForm();
    const charts = initCharts();
    initDebugTools({
        onScenarioTriggered: () => refreshLoop(charts)
    });
    startDataPolling(charts);
}

window.addEventListener("DOMContentLoaded", init);
