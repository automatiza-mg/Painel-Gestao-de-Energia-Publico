import rawDemoData from "./demo-data.json";

export type UnitRow = {
  uc_key: string;
  numero: string;
  orgao: string;
  nome_unidade: string;
  cnpj: string | null;
  cidade: string | null;
  endereco: string | null;
  cep: string | null;
  concessionaria: string;
  mod_tarifaria: string | null;
  fase: string | null;
  consumo_total: number;
  energia_compensada_total: number | null;
  energia_nao_compensada: number | null;
  energia_compensada_status: "carregada" | "aguardando fatura";
  ateste_status: string | null;
  energia_insuficiente: boolean | null;
  icms_indevido: string | null;
  dif_tar_percentual: number | null;
};

export type HistoryRow = {
  competencia: string;
  endereco: string | null;
  mod_tarifaria: string | null;
  fase: string | null;
  consumo: number | null;
  tensao_equivalente_kwh: number | null;
  bandeira_padrao: string | null;
  energia_injetada: number | null;
  energia_compensavel: number | null;
  energia_compensada_fatura: number | null;
  energia_nao_compensada: number | null;
  saldo_compensar_gerado: number | null;
  saldo_compensar_anterior: number | null;
  saldo_compensar: number | null;
  energia_insuficiente: boolean | null;
  aliquota_icms: number | null;
  valor_icms: number | null;
  icms_indevido: string | null;
  percentual_pasep: number | null;
  valor_pasep: number | null;
  percentual_cofins: number | null;
  valor_cofins: number | null;
  tarifa_referencia: number | null;
  tarifa_calculada: number | null;
  tarifa_com_desconto: number | null;
  economia_obtida: number | null;
  dif_tar_calc: number | null;
  dif_tar_percentual: number | null;
  ateste_status: string | null;
  cemig_d_status: "carregada" | "aguardando fatura CEMIG D";
  sim_status: "carregada" | "aguardando fatura";
  pdf_available: boolean;
};

export type UnitDetails = {
  uc_key: string;
  numero: string;
  orgao: string;
  nome_unidade: string;
  cnpj: string | null;
  endereco: string | null;
  cidade: string | null;
  cep: string | null;
  concessionaria: string;
  mod_tarifaria: string | null;
  fase: string | null;
  competencia_atual: string | null;
  classificacao_atual: string | null;
  custo_disponibilidade_atual: number | null;
};

export type Indicators = {
  total_ucs: number;
  consumo_total: number;
  energia_compensada_total: number;
  energia_injetada_total: number;
  economia_total: number;
  icms_sinalizados: number;
  energia_compensada_aguardando: number;
};

export type UnitPayload = {
  orgao: string;
  nome_unidade: string;
  cnpj: string;
  numero_instalacao: string;
  cidade: string;
  endereco: string;
  cep: string;
  concessionaria: string;
  mod_tarifaria: string;
  fase: string;
};

export type AneelTariff = {
  reference_key: string;
  competencia: string;
  sig_agente: string;
  cnpj_distribuidora: string | null;
  resolucao: string | null;
  vigencia_inicio: string;
  vigencia_fim: string;
  subgrupo: string;
  modalidade: string;
  classe: string | null;
  subclasse: string | null;
  detalhe: string | null;
  posto: string | null;
  unidade: string;
  tusd_mwh: number;
  te_mwh: number;
  bandeira: string;
  adicional_mwh: number;
  tarifa_total_kwh: number;
};

export type ImportRun = {
  id: number;
  executed_at: string;
  distribuidora: string | null;
  competencia: string | null;
  file_name: string | null;
  file_hash: string | null;
  uploaded_by: string | null;
  rows_loaded: number;
  status: string;
  message: string | null;
  reconciliation_errors: string[];
  removed_at: string | null;
  removed_by: string | null;
};

export type AuthUser = {
  id: number;
  email: string;
  role: "admin" | "regular";
  orgao: string | null;
  active: boolean;
};

export type ManagedUser = AuthUser & {
  created_at?: string;
  updated_at?: string;
};

type DemoRegistryRow = Pick<UnitDetails, "uc_key" | "numero" | "orgao" | "nome_unidade" | "cnpj" | "endereco" | "cidade" | "cep" | "concessionaria" | "mod_tarifaria" | "fase">;

type DemoData = {
  registry: DemoRegistryRow[];
  history: Record<string, HistoryRow[]>;
  tariffs: AneelTariff[];
  imports: ImportRun[];
};

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";
const demoData = rawDemoData as DemoData;
export const DEMO_USER: AuthUser = {
  id: 0,
  email: "demo@painel-energia.local",
  role: "regular",
  orgao: null,
  active: true,
};

const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

function demoRows(ucKey: string, dataInicio?: string, dataFim?: string) {
  return (demoData.history[ucKey] ?? []).filter((row) =>
    (!dataInicio || row.competencia >= dataInicio) && (!dataFim || row.competencia <= dataFim),
  );
}

function demoUnit(ucKey: string) {
  return demoData.registry.find((unit) => unit.uc_key === ucKey) ?? null;
}

function demoUnitDetails(ucKey: string): UnitDetails | null {
  const unit = demoUnit(ucKey);
  if (!unit) return null;
  const rows = demoRows(ucKey);
  const latest = rows[rows.length - 1];
  return {
    ...unit,
    competencia_atual: latest?.competencia ?? null,
    classificacao_atual: latest?.fase ?? unit.fase,
    custo_disponibilidade_atual: latest?.tensao_equivalente_kwh ?? null,
  };
}

function demoUnitRow(unit: DemoRegistryRow, dataInicio?: string, dataFim?: string): UnitRow {
  const rows = demoRows(unit.uc_key, dataInicio, dataFim);
  const latest = rows[rows.length - 1];
  const sum = (key: "consumo" | "energia_compensada_fatura") => rows.reduce((total, row) => total + (row[key] ?? 0), 0);
  const energyNotCompensated = rows.reduce((total, row) => total + (row.energia_nao_compensada ?? 0), 0);
  return {
    uc_key: unit.uc_key,
    numero: unit.numero,
    orgao: unit.orgao,
    nome_unidade: unit.nome_unidade,
    cnpj: unit.cnpj,
    cidade: unit.cidade,
    endereco: unit.endereco,
    cep: unit.cep,
    concessionaria: unit.concessionaria,
    mod_tarifaria: unit.mod_tarifaria,
    fase: unit.fase,
    consumo_total: sum("consumo"),
    energia_compensada_total: rows.length ? sum("energia_compensada_fatura") : null,
    energia_nao_compensada: energyNotCompensated,
    energia_compensada_status: rows.some((row) => row.sim_status !== "carregada") ? "aguardando fatura" : "carregada",
    ateste_status: latest?.ateste_status ?? "aguardando dados",
    energia_insuficiente: latest?.energia_insuficiente ?? null,
    icms_indevido: latest?.icms_indevido ?? null,
    dif_tar_percentual: latest?.dif_tar_percentual ?? null,
  };
}

function demoUnits(orgao = "", uc = "", dataInicio?: string, dataFim?: string) {
  return demoData.registry
    .filter((unit) => (!orgao || unit.orgao === orgao) && (!uc || unit.numero.toLocaleLowerCase().includes(uc.toLocaleLowerCase())))
    .map((unit) => demoUnitRow(unit, dataInicio, dataFim));
}

function demoIndicators(orgao = "", uc = "", dataInicio?: string, dataFim?: string): Indicators {
  const units = demoData.registry.filter((unit) => (!orgao || unit.orgao === orgao) && (!uc || unit.numero.toLocaleLowerCase().includes(uc.toLocaleLowerCase())));
  const selectedRows = units.flatMap((unit) => demoRows(unit.uc_key, dataInicio, dataFim));
  return {
    total_ucs: units.length,
    consumo_total: selectedRows.reduce((total, row) => total + (row.consumo ?? 0), 0),
    energia_compensada_total: selectedRows.reduce((total, row) => total + (row.energia_compensada_fatura ?? 0), 0),
    energia_injetada_total: selectedRows.reduce((total, row) => total + (row.energia_injetada ?? 0), 0),
    economia_total: selectedRows.reduce((total, row) => total + (row.economia_obtida ?? 0), 0),
    icms_sinalizados: selectedRows.filter((row) => row.icms_indevido === "sim").length,
    energia_compensada_aguardando: selectedRows.filter((row) => row.sim_status !== "carregada").length,
  };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  const token = getAuthToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (!response.ok) {
    if (response.status === 401) {
      clearAuthToken();
      window.dispatchEvent(new Event("auth-expired"));
    }
    let message = `API retornou ${response.status}`;
    try {
      const body = await response.json() as { detail?: string };
      if (body.detail) message = body.detail;
    } catch {
      // Keep the HTTP status when the response is not JSON.
    }
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}

const AUTH_TOKEN_KEY = "painel-energia-auth-token";

export function getAuthToken() {
  if (DEMO_MODE) return "demo-session";
  return window.localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token: string) {
  if (DEMO_MODE) return;
  window.localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function clearAuthToken() {
  if (DEMO_MODE) return;
  window.localStorage.removeItem(AUTH_TOKEN_KEY);
}

export function getAuthOrgaos() {
  if (DEMO_MODE) return Promise.resolve({ orgaos: Array.from(new Set(demoData.registry.map((unit) => unit.orgao))).sort() });
  return request<{ orgaos: string[] }>("/api/auth/orgaos");
}

export function login(email: string, senha: string, orgao: string) {
  if (DEMO_MODE) return Promise.resolve({ token: "demo-session", user: DEMO_USER });
  return request<{ token: string; user: AuthUser }>("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha, orgao: orgao || null }),
  });
}

export function getCurrentUser() {
  if (DEMO_MODE) return Promise.resolve({ user: DEMO_USER });
  return request<{ user: AuthUser }>("/api/auth/me");
}

export function logout() {
  if (DEMO_MODE) return Promise.resolve({ status: "ok" });
  return request<{ status: string }>("/api/auth/logout", { method: "POST" });
}

export function getManagedUsers() {
  if (DEMO_MODE) return Promise.resolve({ data: [], total: 0 });
  return request<{ data: ManagedUser[]; total: number }>("/api/usuarios");
}

export function createManagedUser(payload: { email: string; senha: string; role: AuthUser["role"]; orgao: string | null }) {
  if (DEMO_MODE) return Promise.reject(new Error("A administração de usuários está desabilitada no modo demonstração."));
  return request<ManagedUser>("/api/usuarios", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateManagedUser(userId: number, payload: Partial<{ email: string; senha: string; role: AuthUser["role"]; orgao: string | null; active: boolean }>) {
  if (DEMO_MODE) return Promise.reject(new Error("A administração de usuários está desabilitada no modo demonstração."));
  return request<ManagedUser>(`/api/usuarios/${userId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function deactivateManagedUser(userId: number) {
  if (DEMO_MODE) return Promise.reject(new Error("A administração de usuários está desabilitada no modo demonstração."));
  return request<ManagedUser>(`/api/usuarios/${userId}`, { method: "DELETE" });
}

export function getFilters() {
  if (DEMO_MODE) {
    return Promise.resolve({
      orgaos: Array.from(new Set(demoData.registry.map((unit) => unit.orgao))).sort(),
      ucs: demoData.registry.map((unit) => unit.numero).sort(),
      competencias: Array.from(new Set(Object.values(demoData.history).flat().map((row) => row.competencia))).sort(),
    });
  }
  return request<{ orgaos: string[]; ucs: string[]; competencias: string[] }>("/api/filters");
}

function periodParams(dataInicio?: string, dataFim?: string) {
  const params = new URLSearchParams();
  if (dataInicio) params.set("data_inicio", dataInicio);
  if (dataFim) params.set("data_fim", dataFim);
  return params;
}

export function getUnits(orgao: string, uc: string, dataInicio?: string, dataFim?: string) {
  if (DEMO_MODE) return Promise.resolve({ data: demoUnits(orgao, uc, dataInicio, dataFim), total: demoUnits(orgao, uc, dataInicio, dataFim).length });
  const params = periodParams(dataInicio, dataFim);
  if (orgao) params.set("orgao", orgao);
  if (uc) params.set("uc", uc);
  return request<{ data: UnitRow[]; total: number }>(`/api/unidades?${params}`);
}

export function getIndicators(orgao: string, uc: string, dataInicio?: string, dataFim?: string) {
  if (DEMO_MODE) return Promise.resolve(demoIndicators(orgao, uc, dataInicio, dataFim));
  const params = periodParams(dataInicio, dataFim);
  if (orgao) params.set("orgao", orgao);
  if (uc) params.set("uc", uc);
  return request<Indicators>(`/api/indicadores?${params}`);
}

export function getHistory(ucKey: string, dataInicio?: string, dataFim?: string) {
  if (DEMO_MODE) {
    const unit = demoUnitDetails(ucKey);
    if (!unit) return Promise.reject(new Error("Unidade consumidora não encontrada."));
    return Promise.resolve({ unit, data: demoRows(ucKey, dataInicio, dataFim), total: demoRows(ucKey, dataInicio, dataFim).length });
  }
  const params = periodParams(dataInicio, dataFim);
  return request<{ unit: UnitDetails; data: HistoryRow[]; total: number }>(
    `/api/unidades/${encodeURIComponent(ucKey)}/historico?${params}`,
  );
}

export async function downloadInvoicePdf(ucKey: string, competencia: string) {
  if (DEMO_MODE) {
    return {
      blob: new Blob([`Arquivo demonstrativo da fatura ${competencia} da unidade ${ucKey}.`], { type: "text/plain" }),
      fileName: `demo-fatura-${competencia}.txt`,
    };
  }
  const headers = new Headers();
  const token = getAuthToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(
    `${API_URL}/api/unidades/${encodeURIComponent(ucKey)}/historico/${encodeURIComponent(competencia)}/pdf`,
    { headers },
  );
  if (!response.ok) {
    let message = `API retornou ${response.status}`;
    try {
      const body = await response.json() as { detail?: string };
      if (body.detail) message = body.detail;
    } catch {
      // Keep the HTTP status when the response is not JSON.
    }
    throw new Error(message);
  }
  const disposition = response.headers.get("Content-Disposition") ?? "";
  const encodedName = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  return {
    blob: await response.blob(),
    fileName: encodedName ? decodeURIComponent(encodedName) : `fatura-${competencia}.pdf`,
  };
}

export function getImports() {
  if (DEMO_MODE) return Promise.resolve({ data: demoData.imports, total: demoData.imports.length });
  return request<{ data: ImportRun[]; total: number }>("/api/importacoes");
}

export function deleteImport(runId: number) {
  if (DEMO_MODE) return Promise.reject(new Error("A importação está desabilitada no modo demonstração."));
  return request<{
    run_id: number;
    status: string;
    deleted_rows: number;
    ateste_rows: number;
    message: string;
  }>(`/api/importacoes/${runId}`, { method: "DELETE" });
}

export function uploadInvoices(
  distribuidora: "cemig-d" | "cemig-sim" | "energisa-mr" | "energisa-ss",
  file: File,
) {
  if (DEMO_MODE) return Promise.reject(new Error("A importação está desabilitada no modo demonstração."));
  const body = new FormData();
  body.append("file", file);
  return request<{
    run_id: number;
    distribuidora: string;
    competencia: string;
    rows_loaded: number;
    ateste_rows: number;
    pending_sim: number;
    unmatched_sim: string[];
    status: string;
    message: string;
  }>(`/api/importar/${distribuidora}`, { method: "POST", body });
}

export function updateUnitName(ucKey: string, nomeUnidade: string) {
  if (DEMO_MODE) {
    const unit = demoUnit(ucKey);
    if (!unit) return Promise.reject(new Error("Unidade consumidora não encontrada."));
    return Promise.resolve({ ...demoUnitRow(unit), nome_unidade: nomeUnidade });
  }
  return request<UnitRow>(
    `/api/unidades/${encodeURIComponent(ucKey)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome_unidade: nomeUnidade }),
    },
  );
}

export function createUnit(payload: UnitPayload) {
  if (DEMO_MODE) return Promise.reject(new Error("O cadastro de unidades está desabilitado no modo demonstração."));
  return request<UnitRow>("/api/unidades", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateUnit(ucKey: string, payload: Partial<UnitPayload>) {
  if (DEMO_MODE) return Promise.reject(new Error("O cadastro de unidades está desabilitado no modo demonstração."));
  return request<UnitRow>(`/api/unidades/${encodeURIComponent(ucKey)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function getAneelTariffFilters() {
  if (DEMO_MODE) {
    return Promise.resolve({
      competencias: Array.from(new Set(demoData.tariffs.map((row) => row.competencia))).sort(),
      agentes: Array.from(new Set(demoData.tariffs.map((row) => row.sig_agente))).sort(),
      subgrupos: Array.from(new Set(demoData.tariffs.map((row) => row.subgrupo))).sort(),
      modalidades: Array.from(new Set(demoData.tariffs.map((row) => row.modalidade))).sort(),
    });
  }
  return request<{ competencias: string[]; agentes: string[]; subgrupos: string[]; modalidades: string[] }>(
    "/api/tarifas-aneel/filtros",
  );
}

export function getAneelTariffs(competencia?: string, agente?: string, subgrupo?: string, modalidade?: string) {
  if (DEMO_MODE) {
    const data = demoData.tariffs.filter((row) =>
      (!competencia || row.competencia === competencia) &&
      (!agente || row.sig_agente === agente) &&
      (!subgrupo || row.subgrupo === subgrupo) &&
      (!modalidade || row.modalidade === modalidade),
    );
    return Promise.resolve({ data, total: data.length });
  }
  const params = new URLSearchParams();
  if (competencia) params.set("competencia", competencia);
  if (agente) params.set("agente", agente);
  if (subgrupo) params.set("subgrupo", subgrupo);
  if (modalidade) params.set("modalidade", modalidade);
  return request<{ data: AneelTariff[]; total: number }>(`/api/tarifas-aneel?${params}`);
}
