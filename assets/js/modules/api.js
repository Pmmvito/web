import {
    getMockStatusData,
    getMockConfigData,
    postMockConfigData,
    resetMockState,
    triggerMockScenario
} from "./mockData.js";

const DEFAULT_HEADERS = {
    "Content-Type": "application/json"
};

const { API_BASE_URL, MOCK_MODE } = (() => {
    if (typeof window === "undefined") {
        return { API_BASE_URL: "", MOCK_MODE: false };
    }

    const params = new URLSearchParams(window.location.search);
    const result = {
        API_BASE_URL: "",
        MOCK_MODE: false
    };

    if (params.has("mock")) {
        const flag = params.get("mock") ?? "";
        const enabled = flag !== "0" && flag.toLowerCase() !== "false";
        sessionStorage.setItem("useMockApi", enabled ? "true" : "false");
        if (enabled) {
            resetMockState();
        }
    }

    result.MOCK_MODE = sessionStorage.getItem("useMockApi") === "true";

    if (!result.MOCK_MODE && params.has("api")) {
        const override = params.get("api")?.trim();
        if (override) {
            sessionStorage.setItem("apiBaseUrl", override);
            result.API_BASE_URL = override;
            return result;
        }
    }

    const storedBase = sessionStorage.getItem("apiBaseUrl");
    if (storedBase) {
        result.API_BASE_URL = storedBase;
        return result;
    }

    const origin = window.location.origin;
    if (origin && origin !== "null" && !origin.startsWith("file:")) {
        result.API_BASE_URL = origin;
    }

    return result;
})();

function resolveUrl(path) {
    if (/^https?:\/\//i.test(path)) {
        return path;
    }
    const base = API_BASE_URL ?? "";
    if (!base) {
        return path;
    }
    const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return `${normalizedBase}${normalizedPath}`;
}

async function safeFetch(url, options = {}) {
    if (MOCK_MODE) {
        throw new Error("Mock mode ativo – fetch real bloqueado");
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), options.timeout ?? 8000);

    try {
        const response = await fetch(resolveUrl(url), {
            ...options,
            signal: controller.signal
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(`Falha na requisição (${response.status}): ${text || response.statusText}`);
        }

        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
            return await response.json();
        }
        return await response.text();
    } finally {
        clearTimeout(timeout);
    }
}

export async function fetchStatusData() {
    if (MOCK_MODE) {
        return getMockStatusData();
    }
    return safeFetch("/dados");
}

export async function fetchConfigData() {
    if (MOCK_MODE) {
        return getMockConfigData();
    }
    return safeFetch("/config");
}

export async function postConfigData(payload) {
    if (MOCK_MODE) {
        return postMockConfigData(payload);
    }
    return safeFetch("/config", {
        method: "POST",
        headers: DEFAULT_HEADERS,
        body: JSON.stringify(payload)
    });
}

export function isMockMode() {
    return MOCK_MODE;
}

export async function triggerScenario(action) {
    if (MOCK_MODE) {
        return triggerMockScenario(action);
    }
    return Promise.reject(new Error("Disparo de cenários só está disponível no modo mock."));
}
