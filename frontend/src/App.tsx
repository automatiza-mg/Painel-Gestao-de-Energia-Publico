import { useEffect, useRef, useState } from "react";
import {
  getFilters,
  getHistory,
  getImports,
  getIndicators,
  getUnits,
  deleteImport,
  createUnit,
  getAneelTariffFilters,
  getAneelTariffs,
  AneelTariff,
  HistoryRow,
  Indicators,
  ImportRun,
  UnitPayload,
  UnitDetails,
  UnitRow,
  updateUnit,
  updateUnitName,
  uploadInvoices,
  AuthUser,
  ManagedUser,
  clearAuthToken,
  createManagedUser,
  deactivateManagedUser,
  getAuthOrgaos,
  getAuthToken,
  getCurrentUser,
  getManagedUsers,
  login,
  logout,
  setAuthToken,
  updateManagedUser,
  downloadInvoicePdf,
  DEMO_MODE,
  DEMO_USER,
} from "./api";

const numberFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
const currencyFormat = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 4,
});

function number(value: number | null | undefined) {
  return value === null || value === undefined ? "-" : numberFormat.format(value);
}

function currency(value: number | null | undefined) {
  return value === null || value === undefined ? "-" : currencyFormat.format(value);
}

function monthName(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { month: "long" }).format(new Date(`${value}-01T12:00:00`));
}

type Route = { kind: "home" } | { kind: "history"; ucKey?: string } | { kind: "imports" } | { kind: "registry" } | { kind: "tariffs" } | { kind: "users" } | { kind: "guide" };

function currentRoute(): Route {
  const pathname = DEMO_MODE ? (window.location.hash.replace(/^#/, "") || "/") : window.location.pathname;
  if (pathname === "/importar") return { kind: "imports" };
  if (pathname === "/cadastro-unidades") return { kind: "registry" };
  if (pathname === "/historico-tarifas-aneel") return { kind: "tariffs" };
  if (pathname === "/usuarios") return { kind: "users" };
  if (pathname === "/guia-fatura") return { kind: "guide" };
  const match = pathname.match(/^\/historico(?:\/([^/]+))?\/?$/);
  if (match) return { kind: "history", ucKey: match[1] ? decodeURIComponent(match[1]) : undefined };
  return { kind: "home" };
}

function Icon({ name }: { name: "menu" | "home" | "document" | "history" | "upload" | "download" | "settings" | "tariff" | "aneel" | "filter" | "search" | "email" | "lock" | "building" | "users" | "logout" | "help" }) {
  if (name === "menu") {
    return <svg className="filled-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7a1 1 0 0 1 1-1h14a1 1 0 1 1 0 2H5A1 1 0 0 1 4 7Zm0 5a1 1 0 0 1 1-1h14a1 1 0 1 1 0 2H5a1 1 0 0 1-1-1Zm0 5a1 1 0 0 1 1-1h14a1 1 0 1 1 0 2H5a1 1 0 0 1-1-1Z" /></svg>;
  }
  if (name === "home") {
    return <svg className="filled-icon" viewBox="0 0 302.452 302.452" aria-hidden="true"><path d="M276.658 126.91 159.56 3.474c-2.1-2.215-5.016-3.468-8.072-3.474-3.055-.005-5.977 1.245-8.081 3.459L25.813 126.896c-3.077 3.23-3.932 7.977-2.176 12.077 1.757 4.096 5.789 6.753 10.242 6.753h16.004v126.199c0 16.855 13.67 30.526 30.53 30.526h60.579V247.514c-16.129-4.483-28.033-19.119-28.033-36.677v-29.68c-5.629 0-10.192-4.563-10.192-10.192 0-5.627 4.563-10.191 10.192-10.191h16.552v-22.503c0-4.22 3.423-7.644 7.644-7.644 4.221 0 7.644 3.424 7.644 7.644v22.503h15.288v-22.509c0-4.22 3.423-7.644 7.644-7.644 4.22 0 7.644 3.423 7.644 7.644v22.509h14.033c5.629 0 10.192 4.564 10.192 10.191 0 5.629-4.563 10.192-10.192 10.192l-.004 29.685c-.005 17.558-11.904 32.188-28.028 36.667v54.941h60.589c16.86 0 30.525-13.671 30.525-30.526V145.727h16.079c4.454 0 8.48-2.652 10.237-6.743 1.757-4.096.911-8.839-2.154-12.074Z" /></svg>;
  }
  if (name === "document") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l3 3v15H6V3Zm9 0v4h3M9 12h6M9 16h6M9 8h3" /></svg>;
  }
  if (name === "history") {
    return <svg className="filled-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7h.5c.828 0 1.5.672 1.5 1.5 0 .276-.224.5-.5.5s-.5-.224-.5-.5S12.776 8 12.5 8h-4c-.276 0-.5.224-.5.5v1c0 .276.224.5.5.5h4c.828 0 1.5.672 1.5 1.5v1c0 .828-.672 1.5-1.5 1.5H12v.5c0 .276-.224.5-.5.5s-.5-.224-.5-.5V14H10v.5c0 .276-.224.5-.5.5s-.5-.224-.5-.5V14h-.5C7.672 14 7 13.328 7 12.5c0-.276.224-.5.5-.5s.5.224.5.5.224.5.5.5h4c.276 0 .5-.224.5-.5v-1c0-.276-.224-.5-.5-.5h-4C7.672 11 7 10.328 7 9.5v-1C7 7.672 7.672 7 8.5 7H9v-.5C9 6.224 9.224 6 9.5 6s.5.224.5.5V7h1v-.5c0-.276.224-.5.5-.5s.5.224.5.5V7ZM17 17V5.5c0-.828-.672-1.5-1.5-1.5h-10C4.672 4 4 4.672 4 5.5V19c0 .552.448 1 1 1s1-.448 1-1v-1.5c0-.276.224-.5.5-.5H17ZM18 17h2.5c.276 0 .5.224.5.5V18.5c0 1.381-1.119 2.5-2.5 2.5H5c-1.105 0-2-.895-2-2V5.5C3 4.119 4.119 3 5.5 3h10C16.881 3 18 4.119 18 5.5V17Z" /></svg>;
  }
  if (name === "settings") {
    return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M21 28V2C21 1.447 20.553 1 20 1H2C1.447 1 1 1.447 1 2V31H8V25H14V31H31V8C31 8 31 7 30 7H24M16 6V8M26 12V14M26 18V20M11 6V8M6 6V8M16 12V14M11 12V14M6 12V14M16 18V20M11 18V20M6 18V20" /></svg>;
  }
  if (name === "tariff") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5m0 14h16M7 16l3-4 3 2 4-6" /></svg>;
  }
  if (name === "aneel") {
    return <svg className="filled-icon aneel-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M11.6 7.26 11.45 9.36H7.9v2.18h3.05l-.05 2.06H7.15l-.12 2.29h3.12l-.07 2.17H4.93c-2.33-.66-3.73-2.86-3.7-5.16.07-2.1 1.27-3.6 2.9-4.63 1.07-.57 1.87-.87 2.97-1.01Zm6.38-.06c1.52.1 2.72.5 3.77 1.22 1.15 1.88 1.3 2.78 1.3 3.78-.05 1.4-.35 2-1.3 3.25-.75.85-1.55 1.45-1.81 1.67-.94.58-1.74.83-2.25.88l-1.67.06-.14-.43.29-1.16-.07-.58h-2.69l-.51-.66.37-1.45h3.26l.36-1.74-.07-.43h-2.75l-.51-.58.22-1.23.58-.44h2.53l.51-.43.22-1.38Z" /></svg>;
  }
  if (name === "filter") {
    return <svg className="filter-indicator" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6h-14c-1.1 0-1.4.6-.6 1.4l4.2 4.2c.8.8 1.4 2.3 1.4 3.4v5l4-2v-3.5c0-.8.6-2.1 1.4-2.9l4.2-4.2c.8-.8.5-1.4-.6-1.4z" /></svg>;
  }
  if (name === "search") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 5 5" /></svg>;
  }
  if (name === "email") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>;
  }
  if (name === "lock") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>;
  }
  if (name === "building") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M2 21h20M8 7h2m2 0h2M8 11h2m2 0h2M8 15h2m2 0h2M19 21V9h1a1 1 0 0 1 1 1v11" /></svg>;
  }
  if (name === "users") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0M16 6a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 6" /></svg>;
  }
  if (name === "logout") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M14 8l4 4-4 4M18 12H8" /></svg>;
  }
  if (name === "help") {
    return <span className="help-icon" aria-hidden="true">?</span>;
  }
  if (name === "download") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" /></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0-12L8 7m4-4 4 4M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" /></svg>;
}

function Sidebar({ route, user, navigate, onLogout }: { route: Route; user: AuthUser; navigate: (next: Route) => void; onLogout: () => void }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <aside className={`sidebar ${expanded ? "expanded" : ""}`} aria-label="Navegação principal">
      <button type="button" className="sidebar-menu" data-label="Menu" title="Menu" aria-label="Menu" aria-expanded={expanded} onClick={() => setExpanded((current) => !current)}><Icon name="menu" /><span className="sidebar-label">Menu</span></button>
      <div className="sidebar-brand"><span>GD</span><strong>Geração<br />Distribuída</strong></div>
      <nav className="sidebar-nav">
        <button className={route.kind === "home" ? "active" : ""} data-label="Unidades Consumidoras - Resumo Mensal" title="Unidades Consumidoras - Resumo Mensal" aria-label="Unidades Consumidoras - Resumo Mensal" onClick={() => navigate({ kind: "home" })}>
          <Icon name="home" /><span className="sidebar-label">Unidades Consumidoras - Resumo Mensal</span>
        </button>
        <button className={route.kind === "history" ? "active" : ""} data-label="Histórico de faturas" title="Histórico de faturas" aria-label="Histórico de faturas" onClick={() => navigate({ kind: "history" })}>
          <Icon name="history" /><span className="sidebar-label">Histórico de faturas</span>
        </button>
        {user.role === "admin" && <button className={route.kind === "registry" ? "active" : ""} data-label="Cadastro de unidades" title="Cadastro de unidades" aria-label="Cadastro de unidades" onClick={() => navigate({ kind: "registry" })}>
          <Icon name="settings" /><span className="sidebar-label">Cadastro de unidades</span>
        </button>}
        <button className={route.kind === "tariffs" ? "active" : ""} data-label="Histórico de tarifas vigentes da ANEEL" title="Histórico de tarifas vigentes da ANEEL" aria-label="Histórico de tarifas vigentes da ANEEL" onClick={() => navigate({ kind: "tariffs" })}>
          <Icon name="aneel" /><span className="sidebar-label">Histórico de tarifas vigentes da ANEEL</span>
        </button>
        <button className={route.kind === "guide" ? "active" : ""} data-label="Dúvidas frequentes" title="Dúvidas frequentes" aria-label="Dúvidas frequentes" onClick={() => navigate({ kind: "guide" })}>
          <Icon name="help" /><span className="sidebar-label">Dúvidas frequentes</span>
        </button>
        {user.role === "admin" && <button className={route.kind === "imports" ? "active" : ""} data-label="Importar faturas" title="Importar faturas" aria-label="Importar faturas" onClick={() => navigate({ kind: "imports" })}>
          <Icon name="upload" /><span className="sidebar-label">Importar faturas</span>
        </button>}
        {user.role === "admin" && <button className={route.kind === "users" ? "active" : ""} data-label="Usuários" title="Usuários" aria-label="Usuários" onClick={() => navigate({ kind: "users" })}>
          <Icon name="users" /><span className="sidebar-label">Usuários</span>
        </button>}
      </nav>
      {!DEMO_MODE && <button className="sidebar-logout" data-label="Sair" title="Sair" aria-label="Sair" onClick={onLogout}><Icon name="logout" /></button>}
    </aside>
  );
}

function PeriodFilters({
  competencias,
  dataInicio,
  dataFim,
  setDataInicio,
  setDataFim,
}: {
  competencias: string[];
  dataInicio: string;
  dataFim: string;
  setDataInicio: (value: string) => void;
  setDataFim: (value: string) => void;
}) {
  return (
    <>
      <label>Competência inicial<select value={dataInicio} onChange={(event) => setDataInicio(event.target.value)}>
        <option value="">Desde o início</option>
        {competencias.map((item) => <option key={item} value={item}>{item}</option>)}
      </select></label>
      <label>Competência final<select value={dataFim} onChange={(event) => setDataFim(event.target.value)}>
        <option value="">Até o fim</option>
        {competencias.map((item) => <option key={item} value={item}>{item}</option>)}
      </select></label>
    </>
  );
}

function MonthFilter({
  competencias,
  competencia,
  setCompetencia,
}: {
  competencias: string[];
  competencia: string;
  setCompetencia: (value: string) => void;
}) {
  return (
    <label>Competência<select value={competencia} onChange={(event) => setCompetencia(event.target.value)}>
      <option value="">Selecione o mês</option>
      {competencias.map((item) => <option key={item} value={item}>{item}</option>)}
    </select></label>
  );
}

function AneelTariffHistoryPage({ onOpenGuide }: { onOpenGuide: () => void }) {
  const [competencias, setCompetencias] = useState<string[]>([]);
  const [agentes, setAgentes] = useState<string[]>([]);
  const [subgrupos, setSubgrupos] = useState<string[]>([]);
  const [modalidades, setModalidades] = useState<string[]>([]);
  const [competencia, setCompetencia] = useState("");
  const [agente, setAgente] = useState("");
  const [subgrupo, setSubgrupo] = useState("");
  const [modalidade, setModalidade] = useState("");
  const [rows, setRows] = useState<AneelTariff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const tariffRequestSequence = useRef(0);
  function agentLabel(value: string) { return value === "CEMIG-D" ? "Cemig D" : value === "EMR" ? "Energisa Minas Rio" : value === "ESS" ? "Energisa Sul Sudeste" : value; }

  useEffect(() => {
    getAneelTariffFilters().then((data) => {
      setCompetencias(data.competencias);
      setAgentes(data.agentes);
      setSubgrupos(data.subgrupos);
      setModalidades(data.modalidades);
      setCompetencia(data.competencias[data.competencias.length - 1] ?? "");
    }).catch(() => setError("Não foi possível carregar os filtros de tarifas ANEEL."));
  }, []);

  useEffect(() => {
    if (!competencia) return;
    const sequence = ++tariffRequestSequence.current;
    setLoading(true);
    getAneelTariffs(competencia, agente, subgrupo, modalidade).then((result) => {
      if (sequence !== tariffRequestSequence.current) return;
      setRows(result.data);
      setError("");
    }).catch(() => {
      if (sequence === tariffRequestSequence.current) setError("Não foi possível carregar o histórico de tarifas ANEEL.");
    }).finally(() => {
      if (sequence === tariffRequestSequence.current) setLoading(false);
    });
  }, [competencia, agente, subgrupo, modalidade]);

  return <main className="page-shell">
       <header className="page-header"><div><p className="eyebrow">REFERÊNCIA TARIFÁRIA</p><h1>Histórico de tarifas vigentes da ANEEL</h1><p className="subtitle">Tarifas de aplicação por concessionária, com TUSD, TE e bandeira tarifária, armazenadas por competência.</p><a className="guide-link" href="/guia-fatura" onClick={(event) => { event.preventDefault(); onOpenGuide(); }}>Dúvidas frequentes sobre faturas de energia</a></div><div className="source-badge">{agente ? agentLabel(agente) : "Todas as concessionárias"}</div></header>
     <section className="filters" aria-label="Filtros de tarifas"><label>Competência<select value={competencia} onChange={(event) => setCompetencia(event.target.value)}>{competencias.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label>Concessionária<select value={agente} onChange={(event) => setAgente(event.target.value)}><option value="">Todas</option>{agentes.map((item) => <option key={item} value={item}>{agentLabel(item)}</option>)}</select></label><label>Subgrupo<select value={subgrupo} onChange={(event) => setSubgrupo(event.target.value)}><option value="">Todos</option>{subgrupos.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label>Modalidade tarifária<select value={modalidade} onChange={(event) => setModalidade(event.target.value)}><option value="">Todas</option>{modalidades.map((item) => <option key={item} value={item}>{item}</option>)}</select></label></section>
    {error && <p className="error-message">{error}</p>}
     <section className="table-panel"><div className="table-heading"><div><h2>Tarifas de aplicação</h2><p>{loading ? "Carregando..." : `${rows.length} registros encontrados`}</p></div><p className="table-hint">Valores ANEEL em R$/MWh e total convertido para R$/kWh.</p></div><div className="table-scroll tariff-table-scroll"><table className="tariff-table"><thead><tr><th>Competência</th><th>Concessionária</th><th>Vigência</th><th>Subgrupo</th><th>Modalidade</th><th>Classe</th><th>Subclasse</th><th>TUSD (R$/MWh)</th><th>TE (R$/MWh)</th><th>Bandeira</th><th>Adicional (R$/MWh)</th><th>Total (R$/kWh)</th><th>Resolução</th></tr></thead><tbody>{rows.map((row) => <tr key={row.reference_key}><td>{row.competencia}</td><td>{agentLabel(row.sig_agente)}</td><td>{row.vigencia_inicio} a {row.vigencia_fim}</td><td>{row.subgrupo}</td><td>{row.modalidade}</td><td>{row.classe || "-"}</td><td>{row.subclasse || "-"}</td><td>{number(row.tusd_mwh)}</td><td>{number(row.te_mwh)}</td><td>{row.bandeira}</td><td>{number(row.adicional_mwh)}</td><td>{currency(row.tarifa_total_kwh)}</td><td>{row.resolucao || "-"}</td></tr>)}</tbody></table>{!loading && rows.length === 0 && <p className="empty">Nenhuma tarifa encontrada para os filtros.</p>}</div></section>
  </main>;
}

function GuidePage({ onOpenTariffs, onOpenDashboard }: { onOpenTariffs: () => void; onOpenDashboard: () => void }) {
  function routeLink(event: React.MouseEvent<HTMLAnchorElement>, action: () => void) {
    event.preventDefault();
    action();
  }

  return <main className="page-shell guide-shell">
    <header className="guide-header">
      <p className="eyebrow">DÚVIDAS FREQUENTES</p>
      <h1>Dúvidas frequentes sobre faturas de energia elétrica na geração distribuída</h1>
      <p className="subtitle">Um guia para orientar os fiscais dos órgãos na interpretação do faturamento das unidades consumidoras e na conferência de faturas.</p>
    </header>

    <nav className="guide-toc" aria-label="Índice do guia">
      <strong>Conteúdo</strong>
      <a href="#guide-i">I. Geração distribuída compartilhada: como funciona?</a>
      <a href="#guide-ii">II. O que é a energia compensável?</a>
      <a href="#guide-iii">III. O que são os créditos de energia?</a>
      <a href="#guide-iv">IV. Como o desconto é aplicado?</a>
       <a href="#guide-v">V. O que é faturado pela concessionária?</a>
      <a href="#guide-vi">VI. Em que consiste a conferência de faturas?</a>
    </nav>

    <article className="guide-content">
      <section id="guide-i" className="guide-section">
        <h2>I. Geração distribuída compartilhada: como funciona?</h2>
        <p>As unidades consumidoras participantes do sistema de geração distribuída compartilhada podem receber créditos de energia provenientes de usinas solares vinculadas à CEMIG SIM.</p>
        <p>As usinas injetam energia na rede de distribuição. Essa energia é contabilizada e convertida em créditos, que podem compensar parte do consumo mensal das unidades participantes. A energia fornecida pela CEMIG SIM possui uma tarifa com desconto preestabelecido.</p>
        <p>Quando a energia disponibilizada para a unidade supera a energia efetivamente compensada no mês, a diferença pode formar um saldo de créditos de energia para utilização futura.</p>
        <p>Em regra, os créditos de energia podem ser utilizados por até 60 meses, conforme a legislação aplicável ao Sistema de Compensação de Energia Elétrica.</p>
      </section>

      <section id="guide-ii" className="guide-section">
        <h2>II. O que é a energia compensável?</h2>
        <p>A energia compensável é a parcela do consumo mensal que pode ser considerada para compensação após a dedução do custo de disponibilidade.</p>
        <p>Para unidades do Grupo B, o custo de disponibilidade é uma quantidade mínima faturável, expressa em kWh-equivalente:</p>
        <ul><li>30 kWh para unidade monofásica;</li><li>50 kWh para unidade bifásica;</li><li>100 kWh para unidade trifásica.</li></ul>
        <div className="guide-equation"><code>Energia compensável = energia consumida - custo de disponibilidade</code></div>
        <p>Considere uma unidade trifásica, pertencente ao subgrupo tarifário B3 e à classe Poder Público, que tenha consumido 2.000 kWh no mês:</p>
        <div className="guide-equation"><code>Energia compensável = 2.000 kWh - 100 kWh<br />Energia compensável = 1.900 kWh</code></div>
        <p>O custo de disponibilidade não representa necessariamente uma parcela adicional de consumo. Ele corresponde ao valor mínimo faturável pela utilização da rede de distribuição.</p>
      </section>

      <section id="guide-iii" className="guide-section">
        <h2>III. O que são os créditos de energia?</h2>
        <p>A energia injetada pela usina é atribuída às unidades participantes conforme as regras de alocação do contrato.</p>
        <p>Quando a energia injetada ou disponibilizada é superior à energia efetivamente compensada na fatura, pode ser gerado um saldo de créditos.</p>
        <p>No exemplo, suponha:</p>
        <div className="guide-equation"><code>Energia injetada:   2.200 kWh<br />Energia compensada: 1.900 kWh</code></div>
        <p>Então:</p>
        <div className="guide-equation"><code>Saldo gerado = Energia injetada - Energia compensada<br /><br />Saldo gerado = 2.200 kWh - 1.900 kWh<br />Saldo gerado = 300 kWh</code></div>
        <p>Esse saldo pode ser acumulado para utilização em faturas futuras, observados os prazos e as regras do Sistema de Compensação de Energia Elétrica.</p>
        <p>É importante diferenciar:</p>
        <ul><li><strong>Energia compensável:</strong> limite teórico de energia que pode ser compensado após o custo de disponibilidade.</li><li><strong>Energia compensada na fatura:</strong> quantidade efetivamente utilizada para abatimento naquele mês.</li><li><strong>Saldo gerado:</strong> crédito resultante da energia disponibilizada que não foi utilizada no mês.</li></ul>
      </section>

      <section id="guide-iv" className="guide-section">
        <h2>IV. Como o desconto é aplicado?</h2>
        <p>O desconto da CEMIG SIM é aplicado sobre a tarifa de referência da energia compensada. Essa tarifa é obtida a partir da referência tarifária vigente da ANEEL, considerando a competência, o subgrupo e a modalidade tarifária da unidade.</p>
        <p>A tarifa de referência pode ser consultada na página <a href="/historico-tarifas-aneel" onClick={(event) => routeLink(event, onOpenTariffs)}>Histórico de tarifas vigentes da ANEEL</a>.</p>
        <p>Suponha que:</p>
        <div className="guide-equation"><code>Tarifa de referência: R$ 0,92/kWh<br />Desconto contratado: 28%</code></div>
        <p>O cálculo é:</p>
        <div className="guide-equation"><code>Tarifa com desconto = Tarifa de referência × (1 - desconto/100)<br /><br />Tarifa com desconto = R$ 0,92 × (1 - 28/100)<br />Tarifa com desconto = R$ 0,92 × 0,72<br />Tarifa com desconto = R$ 0,6624/kWh</code></div>
        <p>Arredondando para duas casas decimais, a tarifa corresponde aproximadamente a R$ 0,66/kWh.</p>
        <p>Considerando 1.900 kWh de energia compensada:</p>
        <div className="guide-equation"><code>Valor da energia compensada = 1.900 kWh × R$ 0,6624<br />Valor da energia compensada = R$ 1.258,56</code></div>
        <p>Os valores exibidos na fatura podem apresentar pequenas diferenças devido ao uso de mais casas decimais, regras de arredondamento e demais componentes da cobrança.</p>
         <p>No modelo apresentado neste guia, a tarifa da CEMIG SIM é considerada sem PIS/PASEP e COFINS. Essas contribuições são destacadas na fatura da concessionária, conforme a regra aplicável à unidade e à operação.</p>
      </section>

      <section id="guide-v" className="guide-section">
         <h2>V. O que é faturado pela concessionária?</h2>
         <p>Para as unidades abrangidas por este modelo de geração distribuída compartilhada, podem existir duas cobranças mensais:</p>
         <ol><li>Fatura da CEMIG SIM, referente à energia compensada e ao desconto contratado.</li><li>Fatura da concessionária local, referente ao uso da rede, tributos e demais encargos aplicáveis.</li></ol>
         <p>Na fatura da concessionária podem aparecer:</p>
        <ol><li><a href="#guide-v-disponibilidade">Custo de disponibilidade;</a></li><li><a href="#guide-v-tributos">Tributos sobre a energia compensada;</a></li><li><a href="#guide-v-cip">Contribuição de Iluminação Pública, quando aplicável;</a></li><li><a href="#guide-v-irpj">Imposto de Renda Retido na Fonte, quando aplicável.</a></li></ol>
         <p>As alíquotas de PIS/PASEP, COFINS e outros tributos podem variar conforme a competência, a unidade consumidora, a legislação e os critérios utilizados pela concessionária. Os percentuais apresentados a seguir são apenas ilustrativos.</p>

        <h3 id="guide-v-disponibilidade">1. Custo de disponibilidade</h3>
        <p>Suponha que a tarifa de referência seja R$ 0,92/kWh e que a unidade seja trifásica, com custo de disponibilidade de 100 kWh.</p>
        <div className="guide-equation"><code>PIS/PASEP: 1,25%<br />COFINS: 5,74%</code></div>
        <p>Como essas contribuições são calculadas “por dentro” no exemplo, utiliza-se:</p>
        <div className="guide-equation"><code>Tarifa com tributos = Tarifa de referência / (1 - PIS/PASEP - COFINS)<br /><br />Tarifa com tributos = 0,92 / (1 - 0,0125 - 0,0574)<br />Tarifa com tributos = 0,92 / 0,9301<br />Tarifa com tributos ≈ R$ 0,9891/kWh</code></div>
        <p>Aplicando o custo de disponibilidade:</p>
        <div className="guide-equation"><code>Custo de disponibilidade = 100 kWh × R$ 0,9891<br />Custo de disponibilidade ≈ R$ 98,91</code></div>

        <h3 id="guide-v-tributos">2. Tributos sobre a energia compensada</h3>
         <p>No modelo deste guia, a CEMIG SIM fatura a energia compensada com a tarifa contratada, enquanto a concessionária destaca as contribuições incidentes na sua própria fatura.</p>
        <div className="guide-equation"><code>Energia compensada: 1.900 kWh<br />Tarifa com desconto: R$ 0,6624/kWh<br />PIS/PASEP: 1,25%<br />COFINS: 5,74%</code></div>
        <p>A tarifa com as contribuições calculadas por dentro seria:</p>
        <div className="guide-equation"><code>Tarifa com tributos = 0,6624 / (1 - 0,0125 - 0,0574)<br />Tarifa com tributos ≈ R$ 0,7122/kWh</code></div>
        <div className="guide-equation"><code>Valor com contribuições = 1.900 kWh × R$ 0,7122<br />Valor com contribuições ≈ R$ 1.353,14<br /><br />Valor sem contribuições = 1.900 kWh × R$ 0,6624<br />Valor sem contribuições = R$ 1.258,56<br /><br />Contribuições = R$ 1.353,14 - R$ 1.258,56<br />Contribuições ≈ R$ 94,58</code></div>
        <p>Esse valor é apenas ilustrativo. A fatura real pode apresentar outro resultado em razão da tarifa vigente, das alíquotas aplicadas, da base tributável e dos arredondamentos.</p>
        <p>No exemplo utilizado, o ICMS aparece zerado. Isso não deve ser generalizado para todas as unidades do Poder Público Estadual; a incidência deve ser confirmada conforme a legislação e as condições específicas da operação.</p>

        <h3 id="guide-v-cip">3. Contribuição de Iluminação Pública</h3>
        <p>A Contribuição de Iluminação Pública, ou CIP, é uma contribuição municipal destinada ao custeio da iluminação pública.</p>
        <p>Embora seja cobrada na fatura de energia elétrica, a CIP não corresponde diretamente à tarifa de energia nem aos créditos de geração distribuída. Seu cálculo depende da legislação do município e pode considerar fatores como:</p>
        <ul><li>consumo;</li><li>classe da unidade consumidora;</li><li>faixa de cobrança;</li><li>características definidas pela legislação municipal.</li></ul>
        <p>A CIP é diferente do adicional de bandeira tarifária. A bandeira tarifária é um componente relacionado às condições de geração de energia no período, enquanto a CIP é uma cobrança municipal.</p>

        <h3 id="guide-v-irpj">4. Imposto de Renda Retido na Fonte — IRPJ</h3>
        <p>O Imposto de Renda Retido na Fonte sobre a Pessoa Jurídica, identificado na fatura como IRPJ retido, é uma retenção que pode ser aplicada quando a legislação exigir.</p>
         <p>O valor retido não é acrescentado ao total da fatura. Ele é descontado do pagamento feito à concessionária e funciona como antecipação do imposto devido pela pessoa jurídica beneficiária do pagamento.</p>
        <div className="guide-equation"><code>Total antes da retenção: R$ 190,98<br />IRPJ retido:             -R$ 1,69<br />Total a pagar:            R$ 189,29</code></div>
         <p>A base específica utilizada para calcular a retenção nem sempre é apresentada separadamente no documento. Por isso, o valor deve ser interpretado conforme a fatura, a legislação aplicável e as orientações da concessionária e do órgão pagador.</p>
      </section>

      <section id="guide-vi" className="guide-section">
         <h2>VI. Em que consiste a conferência de faturas?</h2>
         <p>O principal objetivo da conferência é verificar se o desconto oferecido na tarifa da CEMIG SIM foi aplicado corretamente.</p>
        <p>Para isso, aplica-se o desconto informado na fatura sobre a tarifa de referência vigente para a unidade, obtida a partir da fonte oficial da ANEEL.</p>
        <div className="guide-equation"><code>Tarifa esperada com desconto = Tarifa de referência × (1 - desconto/100)</code></div>
        <p>O resultado é comparado com a tarifa faturada pela CEMIG SIM. No painel, a comparação considera uma tolerância de 5%:</p>
         <ul><li>Dentro da tolerância: conferência <strong>Regular</strong>;</li><li>Acima da tolerância: conferência <strong>Divergente</strong>;</li><li>Na ausência de dados necessários: <strong>Aguardando dados</strong>.</li></ul>
         <p>Quando houver divergência, ela deve ser sinalizada ao gestor central do contrato na SubLog antes da liberação do pagamento. O resumo mensal das unidades consumidoras do órgão pode ser consultado na <a href="/" onClick={(event) => routeLink(event, onOpenDashboard)}>Lista de Unidades Consumidoras - Resumo Mensal</a>.</p>
      </section>
    </article>
  </main>;
}

const emptyUnit: UnitPayload = {
  orgao: "",
  nome_unidade: "",
  cnpj: "",
  numero_instalacao: "",
  cidade: "",
  endereco: "",
  cep: "",
  concessionaria: "Cemig D",
  mod_tarifaria: "",
  fase: "",
};

function UnitRegistryPage() {
  const [units, setUnits] = useState<UnitRow[]>([]);
  const [form, setForm] = useState<UnitPayload>(emptyUnit);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function refresh() {
    setLoading(true);
    getUnits("", "").then((result) => setUnits(result.data))
      .catch(() => setError("Não foi possível carregar o cadastro de unidades."))
      .finally(() => setLoading(false));
  }

  useEffect(refresh, []);

  function change(field: keyof UnitPayload, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function edit(unit: UnitRow) {
    setEditingKey(unit.uc_key);
    setForm({
      orgao: unit.orgao,
      nome_unidade: unit.nome_unidade,
      cnpj: unit.cnpj ?? "",
      numero_instalacao: unit.numero,
      cidade: unit.cidade ?? "",
      endereco: unit.endereco ?? "",
      cep: unit.cep ?? "",
      concessionaria: unit.concessionaria,
      mod_tarifaria: unit.mod_tarifaria ?? "",
      fase: unit.fase ?? "",
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clearForm() {
    setEditingKey(null);
    setForm({ ...emptyUnit });
    setMessage("");
    setError("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      if (editingKey) await updateUnit(editingKey, form);
      else await createUnit(form);
      setMessage(editingKey ? "Unidade atualizada." : "Unidade cadastrada.");
      clearForm();
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar a unidade.");
    } finally {
      setSaving(false);
    }
  }

  return <main className="page-shell">
    <header className="page-header"><div><p className="eyebrow">CADASTRO ADMINISTRATIVO</p><h1>Cadastro de unidades</h1><p className="subtitle">Cadastro independente das unidades consumidoras. A concessionária está definida como CEMIG D.</p></div></header>
    {message && <p className="success-message">{message}</p>}{error && <p className="error-message">{error}</p>}
    <section className="table-panel registry-form-panel"><div className="table-heading"><div><h2>{editingKey ? "Alterar unidade" : "Nova unidade"}</h2><p>Preencha os dados cadastrais da instalação.</p></div></div>
      <form className="registry-form" onSubmit={submit}><div className="registry-form-grid">
        <label>Órgão<input required value={form.orgao} onChange={(event) => change("orgao", event.target.value)} /></label>
        <label>Nome da unidade<input value={form.nome_unidade} onChange={(event) => change("nome_unidade", event.target.value)} /></label>
        <label>CNPJ<input value={form.cnpj} onChange={(event) => change("cnpj", event.target.value)} /></label>
        <label>Número da instalação<input required value={form.numero_instalacao} onChange={(event) => change("numero_instalacao", event.target.value)} /></label>
        <label>Cidade<input value={form.cidade} onChange={(event) => change("cidade", event.target.value)} /></label>
        <label>Endereço<input value={form.endereco} onChange={(event) => change("endereco", event.target.value)} /></label>
        <label>CEP<input value={form.cep} onChange={(event) => change("cep", event.target.value)} /></label>
         <label>Concessionária<select value={form.concessionaria} onChange={(event) => change("concessionaria", event.target.value)}><option value="Cemig D">Cemig D</option><option value="Energisa Minas Rio">Energisa Minas Rio</option><option value="Energisa Sul Sudeste">Energisa Sul Sudeste</option></select></label>
        <label>Modalidade tarifária<input value={form.mod_tarifaria} onChange={(event) => change("mod_tarifaria", event.target.value)} placeholder="Ex.: Convencional B3" /></label>
        <label>Fase<input value={form.fase} onChange={(event) => change("fase", event.target.value)} placeholder="Ex.: Bifásico" /></label>
      </div><div className="form-actions"><button type="submit" disabled={saving}>{saving ? "Salvando..." : editingKey ? "Salvar alterações" : "Cadastrar unidade"}</button>{editingKey && <button type="button" className="secondary-button" onClick={clearForm}>Cancelar</button>}</div></form>
    </section>
    <section className="table-panel registry-list"><div className="table-heading"><div><h2>Unidades cadastradas</h2><p>{loading ? "Carregando..." : `${units.length} unidades cadastradas`}</p></div></div><div className="table-scroll"><table className="registry-table"><thead><tr><th>Órgão</th><th>Nome da unidade</th><th>CNPJ</th><th>Número da instalação</th><th>Cidade</th><th>Endereço</th><th>CEP</th><th>Concessionária</th><th>Modalidade tarifária</th><th>Fase</th><th>Ação</th></tr></thead><tbody>{units.map((unit) => <tr key={unit.uc_key}><td>{unit.orgao}</td><td>{unit.nome_unidade || "-"}</td><td className="mono">{unit.cnpj ?? "-"}</td><td className="mono">{unit.numero}</td><td>{unit.cidade ?? "-"}</td><td>{unit.endereco ?? "-"}</td><td>{unit.cep ?? "-"}</td><td>{unit.concessionaria}</td><td>{unit.mod_tarifaria ?? "-"}</td><td>{unit.fase ?? "-"}</td><td><button type="button" className="secondary-button small-button" onClick={() => edit(unit)}>Alterar</button></td></tr>)}</tbody></table>{!loading && units.length === 0 && <p className="empty">Nenhuma unidade cadastrada.</p>}</div></section>
  </main>;
}

type DashboardColumn = "orgao" | "ateste_status" | "nome_unidade" | "numero" | "cidade" | "endereco" | "concessionaria";
const dashboardColumns: DashboardColumn[] = ["orgao", "ateste_status", "nome_unidade", "numero", "cidade", "endereco", "concessionaria"];
const dashboardLabels: Record<DashboardColumn, string> = {
  orgao: "Órgão",
  ateste_status: "Conferência de faturas",
  nome_unidade: "Nome da unidade",
  numero: "Número da instalação",
  cidade: "Cidade",
  endereco: "Endereço",
  concessionaria: "Concessionária",
};

function dashboardIndicators(row: UnitRow) {
  const indicators: string[] = [];
  if (row.dif_tar_percentual !== null && row.dif_tar_percentual > 0.05) indicators.push("Desconto divergente");
  if ((row.energia_nao_compensada ?? 0) > 0) indicators.push("Energia não compensada");
  if (row.icms_indevido === "sim") indicators.push("ICMS indevido");
  if (row.ateste_status === "desconto divergente" && indicators.length === 0) indicators.push("Desconto divergente");
  if (indicators.length === 0) {
    indicators.push(row.ateste_status === "aguardando dados" || row.ateste_status === "aguardando fatura CEMIG SIM" ? "Aguardando dados" : "Regular");
  }
  return indicators;
}

function Dashboard({ onOpenHistory, onOpenRegistry, onOpenGuide, isAdmin }: { onOpenHistory: (ucKey: string) => void; onOpenRegistry: () => void; onOpenGuide: () => void; isAdmin: boolean }) {
  const [orgaos, setOrgaos] = useState<string[]>([]);
  const [ucs, setUcs] = useState<string[]>([]);
  const [competencias, setCompetencias] = useState<string[]>([]);
  const [orgao, setOrgao] = useState("");
  const [uc, setUc] = useState("");
  const [competencia, setCompetencia] = useState("");
  const [rows, setRows] = useState<UnitRow[]>([]);
  const [indicators, setIndicators] = useState<Indicators | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortColumn, setSortColumn] = useState<DashboardColumn>("orgao");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [columnSelections, setColumnSelections] = useState<Record<DashboardColumn, string>>({ orgao: "", ateste_status: "", nome_unidade: "", numero: "", cidade: "", endereco: "", concessionaria: "" });

  useEffect(() => {
    getFilters().then((data) => {
      setOrgaos(data.orgaos);
      setUcs(data.ucs);
      setCompetencias(data.competencias);
      setCompetencia(data.competencias[data.competencias.length - 1] ?? "");
    }).catch(() => setError("Não foi possível carregar os filtros."));
  }, []);

  useEffect(() => {
    setLoading(true);
    const inicio = competencia || undefined;
    Promise.all([getUnits(orgao, uc, inicio, inicio), getIndicators(orgao, uc, inicio, inicio)])
      .then(([units, summary]) => { setRows(units.data); setIndicators(summary); setError(""); })
      .catch(() => setError("Não foi possível carregar o resumo mensal das unidades."))
      .finally(() => setLoading(false));
  }, [orgao, uc, competencia]);

  const selectedMonth = competencia ? monthName(competencia) : "";
  function dashboardAteste(row: UnitRow) {
    const indicators = dashboardIndicators(row);
    return <span className="status-list">{indicators.map((indicator) => <span key={indicator} className={`status ${indicator === "Regular" ? "ok" : indicator === "Aguardando dados" ? "pending" : "bad"}`}>{indicator}</span>)}</span>;
  }
  function cellValue(row: UnitRow, column: DashboardColumn): string | number | null { if (column === "ateste_status") return dashboardIndicators(row).join(" | "); return row[column]; }
  const filteredRows = rows.filter((row) => dashboardColumns.every((column) => { const value = String(cellValue(row, column) ?? "").toLocaleLowerCase(); const selection = columnSelections[column].trim().toLocaleLowerCase(); return !selection || value.includes(selection); })).sort((left, right) => { const a = cellValue(left, sortColumn); const b = cellValue(right, sortColumn); if (a === b) return 0; if (a === null || a === undefined) return 1; if (b === null || b === undefined) return -1; const result = typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), "pt-BR", { numeric: true, sensitivity: "base" }); return sortDirection === "asc" ? result : -result; });
  function setSort(column: DashboardColumn) { if (column === sortColumn) setSortDirection((current) => current === "asc" ? "desc" : "asc"); else { setSortColumn(column); setSortDirection("asc"); } }
  function filterControl(column: DashboardColumn) { const options = column === "ateste_status" ? ["Regular", "Desconto divergente", "Energia não compensada", "ICMS indevido", "Aguardando dados"] : Array.from(new Set(rows.map((row) => String(cellValue(row, column) ?? "")).filter(Boolean))).sort(); return <select aria-label={`Selecionar ${dashboardLabels[column]}`} value={columnSelections[column]} onChange={(event) => setColumnSelections((current) => ({ ...current, [column]: event.target.value }))}><option value="">Todos</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select>; }
  function header(column: DashboardColumn) { const indicator = sortColumn === column ? (sortDirection === "asc" ? "↑" : "↓") : "↕"; return <th key={column} aria-sort={sortColumn === column ? (sortDirection === "asc" ? "ascending" : "descending") : "none"}><button type="button" className="sort-button" onClick={() => setSort(column)}>{dashboardLabels[column]} {columnSelections[column] && <Icon name="filter" />}<span className="sort-indicator">{indicator}</span></button>{filterControl(column)}</th>; }

  return (
    <main className="page-shell">
      <header className="page-header"><div>
        <p className="eyebrow">UNIDADES CONSUMIDORAS</p>
        <h1>Unidades Consumidoras - Resumo Mensal</h1>
        <p className="subtitle">Faturas de energia de unidades consumidoras do poder público estadual aderentes ao sistema de compensação de energia elétrica (SCEE).</p><a className="guide-link" href="/guia-fatura" onClick={(event) => { event.preventDefault(); onOpenGuide(); }}>Dúvidas frequentes sobre faturas de energia</a>
      </div><div className="page-actions">{isAdmin && <button type="button" className="secondary-button" onClick={onOpenRegistry}>Cadastro de unidades</button>}<div className="source-badge">CEMIG D + CEMIG SIM</div></div></header>

      <section className="filters" aria-label="Filtros">
        <label>Órgão<select value={orgao} onChange={(event) => setOrgao(event.target.value)}><option value="">Todos os órgãos</option>{orgaos.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label>Unidade consumidora<input list="ucs" value={uc} onChange={(event) => setUc(event.target.value)} placeholder="Digite ou selecione a UC" /><datalist id="ucs">{ucs.map((item) => <option key={item} value={item} />)}</datalist></label>
        <MonthFilter competencias={competencias} competencia={competencia} setCompetencia={setCompetencia} />
        <button type="button" onClick={() => { setOrgao(""); setUc(""); setCompetencia(competencias[competencias.length - 1] ?? ""); }}>Limpar filtros</button>
      </section>

      {error && <p className="error-message">{error}</p>}
      <section className="cards" aria-label="Indicadores">
        <article className="metric-card"><span>{selectedMonth ? `Total de unidades faturadas em ${selectedMonth}` : "Total de unidades cadastradas"}</span><strong>{indicators?.total_ucs ?? 0}</strong></article>
      </section>

      <section className="table-panel"><div className="table-heading"><div><h2>Unidades consumidoras</h2><p>{loading ? "Carregando..." : `${filteredRows.length} de ${rows.length} unidades exibidas`}</p></div><p className="table-hint">Clique nos cabeçalhos para ordenar e use os campos abaixo para filtrar.</p></div>
        <div className="table-scroll"><table className={`unit-table ${competencia ? "has-ateste" : ""}`}><thead><tr><th className="unit-action-column">Exibir histórico</th>{dashboardColumns.map((column) => column === "ateste_status" && !competencia ? null : header(column))}</tr></thead>
           <tbody>{filteredRows.map((row) => <tr key={row.uc_key} className={competencia && row.ateste_status === "desconto divergente" ? "attention-row" : ""}>
               <td className="unit-action-column"><button type="button" className="history-action-button" aria-label={`Exibir histórico da unidade ${row.numero}`} title="Exibir histórico" onClick={() => onOpenHistory(row.uc_key)}><Icon name="search" /></button></td>{dashboardColumns.map((column) => { if (column === "ateste_status" && !competencia) return null; if (column === "ateste_status") return <td key={column} className="unit-ateste-column">{dashboardAteste(row)}</td>; return <td key={column} className={`unit-${column.replace("nome_unidade", "name").replace("numero", "number").replace("cidade", "city").replace("endereco", "address").replace("concessionaria", "concessionaria")} ${column === "numero" ? "mono" : ""}`}>{(row[column] as string | null) || "-"}</td>; })}
           </tr>)}</tbody></table>{!loading && filteredRows.length === 0 && <p className="empty">Nenhuma unidade corresponde aos filtros.</p>}</div>
      </section>
    </main>
  );
}

type HistoryColumn = "competencia" | "ateste_status" | "energia_injetada" | "energia_compensavel" | "saldo_compensar" | "energia_compensada_fatura" | "energia_nao_compensada" | "saldo_compensar_gerado" | "tarifa_referencia" | "tarifa_calculada" | "tarifa_com_desconto";
const historyColumns: HistoryColumn[] = ["competencia", "ateste_status", "energia_injetada", "energia_compensavel", "saldo_compensar", "energia_compensada_fatura", "energia_nao_compensada", "saldo_compensar_gerado", "tarifa_referencia", "tarifa_calculada", "tarifa_com_desconto"];
const historyLabels: Record<HistoryColumn, string> = {
  competencia: "Ano/mês",
  ateste_status: "Conferência de faturas",
  energia_injetada: "Energia injetada",
  energia_compensavel: "Energia compensável",
  saldo_compensar: "Saldo acumulado no mês",
  energia_compensada_fatura: "Energia compensada",
  energia_nao_compensada: "Energia não compensada",
  saldo_compensar_gerado: "Saldo gerado no mês",
  tarifa_referencia: "Tarifa de referência (ANEEL)",
  tarifa_calculada: "Tarifa esperada com desconto",
  tarifa_com_desconto: "Tarifa faturada",
};

type DetailSource = "cemig-d" | "cemig-sim" | "both";
type DetailFormat = "text" | "number" | "kwh" | "currency" | "percent";

function detailPending(row: HistoryRow, source: DetailSource) {
  const dPending = row.cemig_d_status === "aguardando fatura CEMIG D";
  const simPending = row.sim_status === "aguardando fatura";
  if (source === "both" && dPending && simPending) return "aguardando fatura CEMIG D e CEMIG SIM";
  if ((source === "cemig-d" || source === "both") && dPending) return "aguardando fatura CEMIG D";
  if ((source === "cemig-sim" || source === "both") && simPending) return "aguardando fatura CEMIG SIM";
  return null;
}

function conferenceIndicators(row: HistoryRow) {
  const indicators: string[] = [];
  if (row.dif_tar_percentual !== null && row.dif_tar_percentual > 0.05) indicators.push("Desconto divergente");
  if ((row.energia_nao_compensada ?? 0) > 0) indicators.push("Energia não compensada");
  if (row.icms_indevido === "sim") indicators.push("ICMS indevido");
  if (row.ateste_status === "desconto divergente" && indicators.length === 0) indicators.push("Desconto divergente");
  if (indicators.length === 0) {
    indicators.push(!row.ateste_status || row.ateste_status === "aguardando dados" || row.ateste_status === "aguardando fatura CEMIG SIM" ? "Aguardando dados" : "Regular");
  }
  return indicators;
}

function formatDetailValue(value: number | string, format: DetailFormat) {
  if (format === "currency") return currency(value as number);
  if (format === "percent") return `${number(value as number)}%`;
  if (format === "kwh") return `${number(value as number)} kWh`;
  if (format === "number") return number(value as number);
  return value;
}

function tariffDivergent(row: HistoryRow) {
  return row.dif_tar_percentual !== null && row.dif_tar_percentual > 0.05;
}

function DetailField({
  row,
  label,
  value,
  source,
  format = "text",
  warning = false,
}: {
  row: HistoryRow;
  label: string;
  value: number | string | null;
  source?: DetailSource;
  format?: DetailFormat;
  warning?: boolean;
}) {
  const pending = source ? detailPending(row, source) : null;
  return <div className="detail-field"><span className="detail-label">{label}</span><strong className={warning && !pending ? "energy-insufficient" : undefined}>{pending ? <span className="status pending">{pending}</span> : value === null || value === "" ? "-" : formatDetailValue(value, format)}</strong></div>;
}

function DetailAteste({ row }: { row: HistoryRow }) {
  const pending = detailPending(row, "both");
  if (pending) return <div className="detail-field"><span className="detail-label">Conferência de faturas</span><strong><span className="status pending">Aguardando dados</span></strong></div>;
  const indicators = conferenceIndicators(row);
  return <div className="detail-field"><span className="detail-label">Conferência de faturas</span><strong className="status-list">{indicators.map((indicator) => <span key={indicator} className={`status ${indicator === "Regular" ? "ok" : indicator === "Aguardando dados" ? "pending" : "bad"}`}>{indicator}</span>)}</strong></div>;
}

function HistoryDetailModal({
  unit,
  row,
  onClose,
}: {
  unit: UnitDetails;
  row: HistoryRow;
  onClose: () => void;
}) {
  return <div className="detail-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-modal-title" onMouseDown={(event) => event.stopPropagation()}>
      <header className="detail-modal-header">
        <div>
          <p className="eyebrow">DETALHAMENTO DA FATURA</p>
          <h2 id="detail-modal-title">Unidade {unit.numero}{unit.nome_unidade ? ` · ${unit.nome_unidade}` : ""}</h2>
          <p className="detail-period">Ano/mês do faturamento: <strong>{row.competencia}</strong></p>
        </div>
        <button type="button" className="modal-close-button" aria-label="Fechar detalhamento" onClick={onClose}>×</button>
      </header>
      <div className="detail-modal-body">
        <section className="detail-section" aria-labelledby="detail-unit-heading">
          <h3 id="detail-unit-heading">Dados da unidade</h3>
          <div className="detail-grid">
            <DetailField row={row} label="Endereço da unidade" value={row.endereco} />
            <DetailField row={row} label="Modalidade tarifária" value={row.mod_tarifaria} source="cemig-d" />
          </div>
        </section>
        <section className="detail-section" aria-labelledby="detail-energy-heading">
          <h3 id="detail-energy-heading">Energia e tarifas</h3>
          <div className="detail-grid">
            <DetailField row={row} label="Energia consumida" value={row.consumo} source="cemig-d" format="kwh" />
            <DetailField row={row} label="Energia injetada" value={row.energia_injetada} source="cemig-sim" format="kwh" />
             <DetailField row={row} label="Energia compensada" value={row.energia_compensada_fatura} source="cemig-sim" format="kwh" warning={row.energia_insuficiente === true} />
             <DetailField row={row} label="Energia não compensada" value={row.energia_nao_compensada} source="both" format="kwh" warning={(row.energia_nao_compensada ?? 0) > 0} />
             <DetailField row={row} label="Tarifa de referência (ANEEL)" value={row.tarifa_referencia} source="cemig-d" format="currency" />
            <DetailField row={row} label="Bandeira vigente no mês" value={row.bandeira_padrao} source="cemig-d" />
            <DetailField row={row} label="Tarifa esperada com desconto" value={row.tarifa_calculada} source="both" format="currency" />
             <DetailField row={row} label="Tarifa faturada" value={row.tarifa_com_desconto} source="cemig-sim" format="currency" warning={tariffDivergent(row)} />
            <DetailAteste row={row} />
          </div>
        </section>
        <section className="detail-section" aria-labelledby="detail-tax-heading">
          <h3 id="detail-tax-heading">Tributos</h3>
          <div className="detail-grid">
             <DetailField row={row} label="PASEP (alíquota)" value={row.percentual_pasep} source="cemig-d" format="percent" />
             <DetailField row={row} label="PASEP (valor)" value={row.valor_pasep} source="cemig-d" format="currency" />
             <DetailField row={row} label="COFINS (alíquota)" value={row.percentual_cofins} source="cemig-d" format="percent" />
             <DetailField row={row} label="COFINS (valor)" value={row.valor_cofins} source="cemig-d" format="currency" />
             <DetailField row={row} label="ICMS (alíquota)" value={row.aliquota_icms} source="cemig-d" format="percent" warning={row.icms_indevido === "sim"} />
             <DetailField row={row} label="ICMS (valor)" value={row.valor_icms} source="cemig-d" format="currency" warning={row.icms_indevido === "sim"} />
          </div>
        </section>
        <section className="detail-section" aria-labelledby="detail-balance-heading">
          <h3 id="detail-balance-heading">Saldo de energia compensada</h3>
          <div className="detail-grid">
            <DetailField row={row} label="Saldo acumulado no mês" value={row.saldo_compensar} source="cemig-sim" format="kwh" />
            <DetailField row={row} label="Saldo gerado no mês" value={row.saldo_compensar_gerado} source="cemig-sim" format="kwh" />
          </div>
        </section>
      </div>
    </section>
  </div>;
}

function HistoryPage({ ucKey, onBack }: { ucKey?: string; onBack: () => void }) {
  const [orgaos, setOrgaos] = useState<string[]>([]);
  const [units, setUnits] = useState<UnitRow[]>([]);
  const [competencias, setCompetencias] = useState<string[]>([]);
  const [selectedOrgao, setSelectedOrgao] = useState("");
  const [selectedUc, setSelectedUc] = useState(ucKey ?? "");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [unit, setUnit] = useState<UnitDetails | null>(null);
  const [rows, setRows] = useState<HistoryRow[]>([]);
  const [detailRow, setDetailRow] = useState<HistoryRow | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [downloadingPdf, setDownloadingPdf] = useState<string | null>(null);
  const [sortColumn, setSortColumn] = useState<HistoryColumn>("competencia");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [columnSelections, setColumnSelections] = useState<Record<HistoryColumn, string>>({ competencia: "", ateste_status: "", energia_injetada: "", energia_compensavel: "", saldo_compensar: "", energia_compensada_fatura: "", energia_nao_compensada: "", saldo_compensar_gerado: "", tarifa_referencia: "", tarifa_calculada: "", tarifa_com_desconto: "" });

  useEffect(() => {
    if (!detailRow) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setDetailRow(null); };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", closeOnEscape); };
  }, [detailRow]);
  useEffect(() => { getFilters().then((data) => { setOrgaos(data.orgaos); setCompetencias(data.competencias); }).catch(() => setError("Não foi possível carregar os filtros.")); }, []);
  useEffect(() => { getUnits(selectedOrgao, "").then((result) => setUnits(result.data)).catch(() => setError("Não foi possível carregar as unidades.")); }, [selectedOrgao]);
  useEffect(() => {
    if (!selectedUc) { setUnit(null); setRows([]); setDetailRow(null); return; }
    setDetailRow(null);
    setLoading(true);
    getHistory(selectedUc, dataInicio, dataFim).then((result) => { setUnit(result.unit); setDraftName(result.unit.nome_unidade); setSelectedOrgao(result.unit.orgao); setRows(result.data); setError(""); }).catch(() => setError("Não foi possível carregar o histórico da unidade.")).finally(() => setLoading(false));
  }, [selectedUc, dataInicio, dataFim]);

  function cellValue(row: HistoryRow, column: HistoryColumn): string | number | null {
    if (column === "ateste_status") return conferenceIndicators(row).join(" | ");
    if (row.sim_status === "aguardando fatura" && ["energia_injetada", "saldo_compensar", "energia_compensada_fatura", "energia_nao_compensada", "saldo_compensar_gerado", "tarifa_referencia", "tarifa_calculada", "tarifa_com_desconto"].includes(column)) return "aguardando dados";
    if (column === "energia_compensavel" && row.cemig_d_status === "aguardando fatura CEMIG D") return "aguardando dados";
    return row[column];
  }
  const filteredRows = rows.filter((row) => historyColumns.every((column) => { const value = String(cellValue(row, column) ?? "").toLocaleLowerCase(); const selection = columnSelections[column].trim().toLocaleLowerCase(); return !selection || value.includes(selection); })).sort((left, right) => { const a = cellValue(left, sortColumn); const b = cellValue(right, sortColumn); if (a === b) return 0; if (a === null || a === undefined) return 1; if (b === null || b === undefined) return -1; const result = typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), "pt-BR", { numeric: true, sensitivity: "base" }); return sortDirection === "asc" ? result : -result; });
  function setSort(column: HistoryColumn) { if (column === sortColumn) setSortDirection((current) => current === "asc" ? "desc" : "asc"); else { setSortColumn(column); setSortDirection("asc"); } }
  function filterControl(column: HistoryColumn) { const noFilter = ["energia_injetada", "energia_compensavel", "saldo_compensar", "energia_compensada_fatura", "energia_nao_compensada", "saldo_compensar_gerado", "tarifa_referencia", "tarifa_calculada", "tarifa_com_desconto"].includes(column); if (noFilter) return null; const options = column === "ateste_status" ? ["Regular", "Desconto divergente", "Energia não compensada", "ICMS indevido", "Aguardando dados"] : Array.from(new Set(rows.map((row) => String(cellValue(row, column) ?? "")).filter(Boolean))).sort(); return <select aria-label={`Selecionar ${historyLabels[column]}`} value={columnSelections[column]} onChange={(event) => setColumnSelections((current) => ({ ...current, [column]: event.target.value }))}><option value="">Todos</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select>; }
  function header(column: HistoryColumn) { const indicator = sortColumn === column ? (sortDirection === "asc" ? "↑" : "↓") : "↕"; return <th key={column} aria-sort={sortColumn === column ? (sortDirection === "asc" ? "ascending" : "descending") : "none"}><button type="button" className="sort-button" onClick={() => setSort(column)}>{historyLabels[column]} {columnSelections[column] && <Icon name="filter" />}<span className="sort-indicator">{indicator}</span></button>{filterControl(column)}</th>; }
  function saveName() { setSavingName(true); updateUnitName(selectedUc, draftName).then((result) => { setUnit((current) => current ? { ...current, nome_unidade: result.nome_unidade } : current); setEditingName(false); setSaveMessage("Identificador salvo."); }).catch(() => setSaveMessage("Não foi possível salvar o identificador.")).finally(() => setSavingName(false)); }
  async function downloadPdf(row: HistoryRow) {
    setDownloadingPdf(row.competencia);
    setError("");
    try {
      const result = await downloadInvoicePdf(selectedUc, row.competencia);
      const url = URL.createObjectURL(result.blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = result.fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível baixar a fatura em PDF.");
    } finally {
      setDownloadingPdf(null);
    }
  }
  function renderSimValue(row: HistoryRow, value: number | null | undefined, format: "number" | "currency" = "number", warning = false) { return row.sim_status === "aguardando fatura" ? <span className="status pending">Aguardando dados</span> : <span className={warning ? "energy-insufficient" : ""}>{format === "currency" ? currency(value) : number(value)}</span>; }
  function renderEnergyValue(row: HistoryRow, value: number | null | undefined, source: "cemig-d" | "cemig-sim" | "both", insufficient = false) {
    if (source === "cemig-d" && row.cemig_d_status === "aguardando fatura CEMIG D") return <span className="status pending">Aguardando dados</span>;
    if (source === "cemig-sim" && row.sim_status === "aguardando fatura") return <span className="status pending">Aguardando dados</span>;
    if (source === "both" && (row.cemig_d_status === "aguardando fatura CEMIG D" || row.sim_status === "aguardando fatura")) return <span className="status pending">Aguardando dados</span>;
    if (value === null || value === undefined) return "-";
    return <span className={insufficient ? "energy-insufficient" : ""}>{number(value)} kWh</span>;
  }
  function renderAtesteStatus(row: HistoryRow) { return <span className="status-list">{conferenceIndicators(row).map((status) => <span key={status} className={`status ${status === "Regular" ? "ok" : status === "Aguardando dados" ? "pending" : "bad"}`}>{status}</span>)}</span>; }

  return <main className="page-shell">
     <button type="button" className="back-button" onClick={onBack}>← Voltar para unidades</button>
     <header className="history-header"><div><p className="eyebrow">HISTÓRICO DE FATURAS</p><h1>{unit ? `Unidade ${unit.numero}` : "Histórico de faturas"}</h1><p className="subtitle">Selecione o órgão e a unidade consumidora para consultar as competências.</p>{unit && <p className="history-header-detail">Modalidade tarifária: <strong>{unit.mod_tarifaria ?? "-"}</strong></p>}</div>{unit && <div className="unit-name-box"><span className="unit-meta-label">Nome da unidade</span>{editingName ? <div className="name-editor"><input autoFocus value={draftName} onChange={(event) => setDraftName(event.target.value)} placeholder="Ex.: número no batalhão ou nome da escola" maxLength={120} /><button type="button" onClick={saveName} disabled={savingName}>{savingName ? "Salvando..." : "Salvar"}</button><button type="button" className="secondary-button" onClick={() => { setDraftName(unit.nome_unidade); setEditingName(false); }}>Cancelar</button></div> : <div className="name-display"><strong className={unit.nome_unidade ? "" : "placeholder-text"}>{unit.nome_unidade || "Ex.: número no batalhão ou nome da escola"}</strong>{!DEMO_MODE && <button type="button" className="secondary-button small-button" onClick={() => setEditingName(true)}>Trocar identificador</button>}</div>}{saveMessage && <small className="save-message">{saveMessage}</small>}</div>}</header>
    <section className="filters" aria-label="Seleção do histórico"><label>Órgão<select value={selectedOrgao} onChange={(event) => { setSelectedOrgao(event.target.value); setSelectedUc(""); }}><option value="">Selecione o órgão</option>{orgaos.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label>Unidade consumidora<select value={selectedUc} onChange={(event) => setSelectedUc(event.target.value)}><option value="">Selecione a unidade</option>{units.map((item) => <option key={item.uc_key} value={item.uc_key}>{item.numero}</option>)}</select></label><PeriodFilters competencias={competencias} dataInicio={dataInicio} dataFim={dataFim} setDataInicio={setDataInicio} setDataFim={setDataFim} /></section>
    {error && <p className="error-message">{error}</p>}
      {unit && <><section className="unit-meta" aria-label="Dados da unidade"><div><span className="unit-meta-label">Número</span><strong className="mono">{unit.numero}</strong></div><div><span className="unit-meta-label">Concessionária</span><strong>{unit.concessionaria}</strong></div><div><span className="unit-meta-label">Classificação atual</span><strong>{unit.classificacao_atual ?? "-"}</strong><small>Competência {unit.competencia_atual ?? "-"}</small></div><div><span className="unit-meta-label">Custo de disponibilidade atual</span><strong>{unit.custo_disponibilidade_atual === null ? "-" : `${number(unit.custo_disponibilidade_atual)} kWh`}</strong><small>Competência {unit.competencia_atual ?? "-"}</small></div><div><span className="unit-meta-label">Endereço</span><strong>{unit.endereco ?? "-"}</strong></div><div><span className="unit-meta-label">Cidade / CEP</span><strong>{[unit.cidade, unit.cep].filter(Boolean).join(" · ") || "-"}</strong></div></section><section className="table-panel"><div className="table-heading"><div><h2>Faturas da unidade</h2><p>{loading ? "Carregando..." : `${filteredRows.length} de ${rows.length} competências exibidas`}</p></div><p className="table-hint">Clique nos cabeçalhos para ordenar. Use os campos abaixo para filtrar.</p></div><div className="table-scroll"><table className="history-table"><thead><tr><th className="detail-action-column">Mostrar detalhamento</th><th className="detail-action-column">Baixar fatura em PDF</th>{historyColumns.map(header)}</tr></thead><tbody>{filteredRows.map((row) => <tr key={row.competencia}><td className="detail-action-column"><button type="button" className="history-action-button" aria-label={`Mostrar detalhamento da fatura ${row.competencia}`} title="Mostrar detalhamento" onClick={() => setDetailRow(row)}><Icon name="search" /></button></td><td className="detail-action-column">{row.pdf_available ? <button type="button" className="history-action-button" aria-label={`Baixar fatura em PDF ${row.competencia}`} title="Baixar fatura em PDF" onClick={() => void downloadPdf(row)} disabled={downloadingPdf === row.competencia}><Icon name="download" /></button> : <span className="pdf-unavailable" title="PDF não disponível">-</span>}</td><td>{row.competencia}</td><td>{renderAtesteStatus(row)}</td><td>{renderEnergyValue(row, row.energia_injetada, "cemig-sim")}</td><td>{renderEnergyValue(row, row.energia_compensavel, "cemig-d")}</td><td>{renderEnergyValue(row, row.saldo_compensar, "cemig-sim")}</td><td>{renderEnergyValue(row, row.energia_compensada_fatura, "cemig-sim", row.energia_insuficiente === true)}</td><td>{renderEnergyValue(row, row.energia_nao_compensada, "both", (row.energia_nao_compensada ?? 0) > 0)}</td><td>{renderEnergyValue(row, row.saldo_compensar_gerado, "cemig-sim")}</td><td>{renderSimValue(row, row.tarifa_referencia, "currency")}</td><td>{renderSimValue(row, row.tarifa_calculada, "currency")}</td><td>{renderSimValue(row, row.tarifa_com_desconto, "currency", tariffDivergent(row))}</td></tr>)}</tbody></table>{filteredRows.length === 0 && <p className="empty">Nenhuma fatura corresponde aos filtros.</p>}</div></section></>}
      {detailRow && unit && <HistoryDetailModal unit={unit} row={detailRow} onClose={() => setDetailRow(null)} />}
  </main>;
}

function LoginPage({ onAuthenticated }: { onAuthenticated: (user: AuthUser) => void }) {
  const [orgaos, setOrgaos] = useState<string[]>([]);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [orgao, setOrgao] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getAuthOrgaos().then((result) => setOrgaos(result.orgaos)).catch(() => setError("Não foi possível carregar os órgãos."));
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await login(email, senha, orgao);
      setAuthToken(result.token);
      onAuthenticated(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível acessar o painel.");
    } finally {
      setLoading(false);
    }
  }

  return <main className="login-page">
    <section className="login-card" aria-labelledby="login-title">
      <div className="login-brand"><span>GD</span><div><p className="eyebrow">GERAÇÃO DISTRIBUÍDA</p><h1 id="login-title">Acessar painel</h1></div></div>
      <p className="login-subtitle">Informe seus dados para consultar as unidades e faturas.</p>
      {error && <p className="error-message">{error}</p>}
      <form className="login-form" onSubmit={submit}>
        <label><span className="login-label"><Icon name="email" />Email</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required /></label>
        <label><span className="login-label"><Icon name="lock" />Senha</span><input type="password" value={senha} onChange={(event) => setSenha(event.target.value)} autoComplete="current-password" required /></label>
        <label><span className="login-label"><Icon name="building" />Órgão <small>(obrigatório para usuário regular)</small></span><select value={orgao} onChange={(event) => setOrgao(event.target.value)}><option value="">Selecione o órgão</option>{orgaos.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <button type="submit" disabled={loading}>{loading ? "Acessando..." : "Acessar"}</button>
      </form>
      <span className="login-recovery">Recuperar senha</span>
    </section>
  </main>;
}

type UserForm = { email: string; senha: string; role: AuthUser["role"]; orgao: string };
const emptyUserForm: UserForm = { email: "", senha: "", role: "regular", orgao: "" };

function UsersPage({ currentUser }: { currentUser: AuthUser }) {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [orgaos, setOrgaos] = useState<string[]>([]);
  const [form, setForm] = useState<UserForm>(emptyUserForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function refresh() {
    setLoading(true);
    Promise.all([getManagedUsers(), getAuthOrgaos()]).then(([userResult, orgaoResult]) => {
      setUsers(userResult.data);
      setOrgaos(orgaoResult.orgaos);
      setError("");
    }).catch((err) => setError(err instanceof Error ? err.message : "Não foi possível carregar os usuários.")).finally(() => setLoading(false));
  }

  useEffect(refresh, []);

  function change(field: keyof UserForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function edit(user: ManagedUser) {
    setEditingId(user.id);
    setForm({ email: user.email, senha: "", role: user.role, orgao: user.orgao ?? "" });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clearForm() {
    setEditingId(null);
    setForm({ ...emptyUserForm });
    setMessage("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const orgao = form.role === "regular" ? form.orgao : null;
      const successMessage = editingId ? "Usuário atualizado." : "Usuário cadastrado.";
      if (editingId) {
        const payload: Partial<{ email: string; senha: string; role: AuthUser["role"]; orgao: string | null }> = { email: form.email, role: form.role, orgao };
        if (form.senha) payload.senha = form.senha;
        await updateManagedUser(editingId, payload);
      } else {
        await createManagedUser({ email: form.email, senha: form.senha, role: form.role, orgao });
      }
      clearForm();
      setMessage(successMessage);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar o usuário.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(user: ManagedUser) {
    if (user.id === currentUser.id) return;
    if (user.active && !window.confirm(`Desativar o acesso de ${user.email}?`)) return;
    setError("");
    try {
      if (user.active) await deactivateManagedUser(user.id);
      else await updateManagedUser(user.id, { active: true });
      setMessage(user.active ? "Usuário desativado." : "Usuário reativado.");
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível alterar o acesso do usuário.");
    }
  }

  return <main className="page-shell">
    <header className="page-header"><div><p className="eyebrow">ADMINISTRAÇÃO</p><h1>Usuários</h1><p className="subtitle">Cadastre, altere ou desative os acessos ao painel.</p></div></header>
    {message && <p className="success-message">{message}</p>}{error && <p className="error-message">{error}</p>}
    <section className="table-panel registry-form-panel"><div className="table-heading"><div><h2>{editingId ? "Alterar usuário" : "Novo usuário"}</h2><p>Usuários regulares ficam vinculados a um único órgão.</p></div></div>
      <form className="registry-form" onSubmit={submit}><div className="registry-form-grid">
        <label>Email<input type="email" required value={form.email} onChange={(event) => change("email", event.target.value)} /></label>
        <label>Senha<input type="password" required={!editingId} minLength={6} value={form.senha} onChange={(event) => change("senha", event.target.value)} placeholder={editingId ? "Deixe vazio para manter" : "Mínimo de 6 caracteres"} /></label>
        <label>Perfil<select value={form.role} onChange={(event) => { const role = event.target.value as AuthUser["role"]; setForm((current) => ({ ...current, role, orgao: role === "admin" ? "" : current.orgao })); }}><option value="regular">Usuário regular</option><option value="admin">Administrador</option></select></label>
        <label>Órgão<select required={form.role === "regular"} disabled={form.role === "admin"} value={form.orgao} onChange={(event) => change("orgao", event.target.value)}><option value="">{form.role === "admin" ? "Todos os órgãos" : "Selecione o órgão"}</option>{orgaos.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
      </div><div className="form-actions"><button type="submit" disabled={saving}>{saving ? "Salvando..." : editingId ? "Salvar alterações" : "Cadastrar usuário"}</button>{editingId && <button type="button" className="secondary-button" onClick={clearForm}>Cancelar</button>}</div></form>
    </section>
    <section className="table-panel registry-list"><div className="table-heading"><div><h2>Usuários cadastrados</h2><p>{loading ? "Carregando..." : `${users.length} usuários cadastrados`}</p></div></div><div className="table-scroll"><table className="registry-table users-table"><thead><tr><th>Email</th><th>Perfil</th><th>Órgão</th><th>Status</th><th>Ação</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}><td className="mono">{user.email}</td><td>{user.role === "admin" ? "Administrador" : "Usuário regular"}</td><td>{user.orgao ?? "Todos os órgãos"}</td><td><span className={`status ${user.active ? "ok" : "removed"}`}>{user.active ? "Ativo" : "Inativo"}</span></td><td><button type="button" className="secondary-button small-button" onClick={() => edit(user)}>Alterar</button>{user.id !== currentUser.id && <button type="button" className={user.active ? "danger-button small-button" : "secondary-button small-button"} onClick={() => toggleActive(user)}>{user.active ? "Desativar" : "Ativar"}</button>}</td></tr>)}</tbody></table>{!loading && users.length === 0 && <p className="empty">Nenhum usuário cadastrado.</p>}</div></section>
  </main>;
}

function ImportPage() {
  const [cemigD, setCemigD] = useState<File | null>(null);
  const [cemigSim, setCemigSim] = useState<File | null>(null);
  const [energisaMr, setEnergisaMr] = useState<File | null>(null);
  const [energisaSs, setEnergisaSs] = useState<File | null>(null);
  const [runs, setRuns] = useState<ImportRun[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [removingRunId, setRemovingRunId] = useState<number | null>(null);
  const refreshSequence = useRef(0);
  async function refresh() {
    const sequence = ++refreshSequence.current;
    try {
      const result = await getImports();
      if (sequence !== refreshSequence.current) return;
      setRuns(result.data);
      setError("");
    } catch {
      if (sequence === refreshSequence.current) setError("Não foi possível carregar o histórico de importações.");
    }
  }
  useEffect(() => { void refresh(); }, []);
  async function submit() { if (!cemigD && !cemigSim && !energisaMr && !energisaSs) { setError("Selecione pelo menos um arquivo de fatura."); return; } setLoading(true); setError(""); setMessage(""); try { const results = []; if (cemigD) results.push(await uploadInvoices("cemig-d", cemigD)); if (cemigSim) results.push(await uploadInvoices("cemig-sim", cemigSim)); if (energisaMr) results.push(await uploadInvoices("energisa-mr", energisaMr)); if (energisaSs) results.push(await uploadInvoices("energisa-ss", energisaSs)); setMessage(results.map((result) => `${result.distribuidora} ${result.competencia}: ${result.message}`).join(" | ")); setCemigD(null); setCemigSim(null); setEnergisaMr(null); setEnergisaSs(null); await refresh(); } catch (err) { setError(err instanceof Error ? err.message : "Não foi possível importar os arquivos."); } finally { setLoading(false); } }
  async function removeRun(run: ImportRun) {
    if (run.status === "removed") return;
    const confirmed = window.confirm(
      `Remover a carga ${run.distribuidora ?? ""} ${run.competencia ?? ""} (${run.file_name ?? "sem arquivo"})?`,
    );
    if (!confirmed) return;
    setRemovingRunId(run.id);
    setError("");
    setMessage("");
    try {
      const result = await deleteImport(run.id);
      setMessage(result.message);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível remover a carga.");
    } finally {
      setRemovingRunId(null);
    }
  }
  return <main className="page-shell"><header className="page-header"><div><p className="eyebrow">IMPORTAR FATURAS</p><h1>Carga mensal de faturas</h1><p className="subtitle">Envie um XML por concessionária e competência. Reenvios substituem a carga anterior.</p></div></header>
    {message && <p className="success-message">{message}</p>}{error && <p className="error-message">{error}</p>}
     <section className="upload-grid"><label className="upload-card"><span className="upload-icon"><Icon name="upload" /></span><strong>Fatura CEMIG D</strong><small>Consumo, órgão, UC e dados cadastrais</small><input type="file" accept=".xml,text/xml" onChange={(event) => setCemigD(event.target.files?.[0] ?? null)} />{cemigD && <em>{cemigD.name}</em>}</label><label className="upload-card"><span className="upload-icon"><Icon name="upload" /></span><strong>Fatura CEMIG SIM</strong><small>Compensação, tarifa e desconto contratado</small><input type="file" accept=".xml,text/xml" onChange={(event) => setCemigSim(event.target.files?.[0] ?? null)} />{cemigSim && <em>{cemigSim.name}</em>}</label><label className="upload-card"><span className="upload-icon"><Icon name="upload" /></span><strong>Fatura Energisa Minas Rio</strong><small>Planilha XLSX da área de concessão EMR</small><input type="file" accept=".xlsx,.xlsm" onChange={(event) => setEnergisaMr(event.target.files?.[0] ?? null)} />{energisaMr && <em>{energisaMr.name}</em>}</label><label className="upload-card"><span className="upload-icon"><Icon name="upload" /></span><strong>Fatura Energisa Sul Sudeste</strong><small>Planilha XLSX da área de concessão ESS</small><input type="file" accept=".xlsx,.xlsm" onChange={(event) => setEnergisaSs(event.target.files?.[0] ?? null)} />{energisaSs && <em>{energisaSs.name}</em>}</label></section>
    <button type="button" onClick={submit} disabled={loading}>{loading ? "Importando..." : "Importar faturas selecionadas"}</button>
       <section className="table-panel import-history"><div className="table-heading"><div><h2>Histórico de importações</h2><p>Arquivos processados e resultados de reconciliação</p></div></div><div className="table-scroll"><table><thead><tr><th>Data</th><th>Concessionária</th><th>Competência</th><th>Arquivo</th><th>Registros</th><th>Status</th><th>Mensagem</th><th>Ação</th></tr></thead><tbody>{runs.map((run) => <tr key={run.id}><td>{run.executed_at}</td><td>{run.distribuidora ?? "-"}</td><td>{run.competencia ?? "-"}</td><td className="mono">{run.file_name ?? "-"}</td><td>{run.rows_loaded}</td><td><span className={run.status === "success" ? "status ok" : run.status === "removed" ? "status removed" : "status bad"}>{run.status === "removed" ? "removida" : run.status}</span></td><td>{run.message}{run.reconciliation_errors.length > 0 && `: ${run.reconciliation_errors.join(", ")}`}</td><td><button type="button" className="danger-button small-button" onClick={() => removeRun(run)} disabled={run.status === "removed" || removingRunId === run.id}>{removingRunId === run.id ? "Removendo..." : run.status === "removed" ? "Removida" : "Remover"}</button></td></tr>)}</tbody></table>{runs.length === 0 && <p className="empty">Nenhuma importação realizada.</p>}</div></section>
  </main>;
}

function App() {
  const [route, setRoute] = useState<Route>(currentRoute);
  const [user, setUser] = useState<AuthUser | null>(DEMO_MODE ? DEMO_USER : null);
  const [authLoading, setAuthLoading] = useState(!DEMO_MODE);

  useEffect(() => {
    const handlePopState = () => setRoute(currentRoute());
    const handleHashChange = () => setRoute(currentRoute());
    const handleAuthExpired = () => { clearAuthToken(); setUser(null); setRoute({ kind: "home" }); };
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("auth-expired", handleAuthExpired);
    if (DEMO_MODE) {
      setRoute(currentRoute());
    } else if (!getAuthToken()) {
      setAuthLoading(false);
    } else {
      getCurrentUser().then((result) => setUser(result.user)).catch(() => { clearAuthToken(); setUser(null); }).finally(() => setAuthLoading(false));
    }
    return () => { window.removeEventListener("popstate", handlePopState); window.removeEventListener("hashchange", handleHashChange); window.removeEventListener("auth-expired", handleAuthExpired); };
  }, []);

  function navigate(next: Route) {
    const adminOnly = next.kind === "imports" || next.kind === "registry" || next.kind === "users";
    if (adminOnly && user?.role !== "admin") next = { kind: "home" };
    const path = next.kind === "home" ? "/" : next.kind === "imports" ? "/importar" : next.kind === "registry" ? "/cadastro-unidades" : next.kind === "users" ? "/usuarios" : next.kind === "tariffs" ? "/historico-tarifas-aneel" : next.kind === "guide" ? "/guia-fatura" : next.ucKey ? `/historico/${encodeURIComponent(next.ucKey)}` : "/historico";
    if (DEMO_MODE) window.location.hash = path === "/" ? "" : path;
    else window.history.pushState({}, "", path);
    setRoute(next);
  }

  async function handleLogout() {
    try { await logout(); } finally { clearAuthToken(); setUser(null); setRoute({ kind: "home" }); window.history.replaceState({}, "", "/"); }
  }

  if (authLoading) return <main className="auth-loading">Carregando...</main>;
  if (!user) return <LoginPage onAuthenticated={setUser} />;
  const visibleRoute = user.role === "regular" && (route.kind === "imports" || route.kind === "registry" || route.kind === "users") ? { kind: "home" as const } : route;
  return <div className="app-layout"><Sidebar route={visibleRoute} user={user} navigate={navigate} onLogout={handleLogout} /><div className="content-area">{DEMO_MODE && <div className="demo-banner" role="status">Modo demonstração: dados fictícios para avaliação de experiência. Cadastros, importações e alterações estão desabilitados.</div>}{visibleRoute.kind === "home" && <Dashboard isAdmin={user.role === "admin"} onOpenHistory={(ucKey) => navigate({ kind: "history", ucKey })} onOpenRegistry={() => navigate({ kind: "registry" })} onOpenGuide={() => navigate({ kind: "guide" })} />}{visibleRoute.kind === "registry" && <UnitRegistryPage />}{visibleRoute.kind === "tariffs" && <AneelTariffHistoryPage onOpenGuide={() => navigate({ kind: "guide" })} />}{visibleRoute.kind === "guide" && <GuidePage onOpenTariffs={() => navigate({ kind: "tariffs" })} onOpenDashboard={() => navigate({ kind: "home" })} />}{visibleRoute.kind === "imports" && <ImportPage />}{visibleRoute.kind === "users" && <UsersPage currentUser={user} />}{visibleRoute.kind === "history" && <HistoryPage key={visibleRoute.ucKey ?? "empty"} ucKey={visibleRoute.ucKey} onBack={() => navigate({ kind: "home" })} />}</div></div>;
}

export default App;
