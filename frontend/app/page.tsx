"use client";

import { useEffect, useMemo, useState } from "react";
import { CinematicIntro } from "./cinematic-intro";
import {
  Activity,
  ArrowDownToLine,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  BookOpenText,
  Check,
  ChevronRight,
  CircleHelp,
  ExternalLink,
  FileSpreadsheet,
  HeartCrack,
  MapPin,
  Search,
  Share2,
  Printer,
  Shield,
  TriangleAlert,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Row = {
  ano: number;
  homicidios: number;
  feminicidios: number;
  estado: string;
  uf: string;
  fonte: string;
  fonte_url: string;
  grupo_comparacao: string;
};
type MetricKey = "homicidios" | "feminicidios";
type DataArea = "MA" | "BR";
type PeriodView = "completa" | "comparavel";
type UFRow = { uf: string; estado: string; populacao_2025: number; homicidios_2024: number; homicidios_2025: number; taxa_homicidios_2024: number; taxa_homicidios_2025: number; feminicidios_2024: number; feminicidios_2025: number; taxa_feminicidios_2024: number; taxa_feminicidios_2025: number };

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8001";
const number = (value: number) => new Intl.NumberFormat("pt-BR").format(value);
const percent = (value: number) =>
  `${value > 0 ? "+" : ""}${value.toFixed(1).replace(".", ",")}%`;
const sourceLinks = [
  {
    label: "Anuário Brasileiro de Segurança Pública 2026 — dados nacionais 2024–2025 (FBSP)",
    href: "https://forumseguranca.org.br/wp-content/uploads/2026/07/anuario-2026.pdf",
  },
  {
    label: "Anuário Brasileiro de Segurança Pública 2025 — série nacional 2023 (FBSP)",
    href: "https://forumseguranca.org.br/wp-content/uploads/2025/07/anuario-2025.pdf",
  },
  {
    label: "Anuário Brasileiro de Segurança Pública 2024 — homicídios em 2023 (FBSP)",
    href: "https://forumseguranca.org.br/wp-content/uploads/2024/07/anuario-2024.pdf",
  },
  {
    label: "Feminicídios em 2023 — FBSP",
    href: "https://publicacoes.forumseguranca.org.br/bitstreams/eca3a94f-2981-488c-af29-572a73c8a9bf/download",
  },
  {
    label: "Dados parciais de feminicídio de janeiro a maio de 2026 — SSP-MA",
    href: "https://www.ssp.ma.gov.br/feminicidios-caem-333-no-maranhao-e-reforcam-avancos-das-politicas-de-protecao-as-mulheres/",
  },
];

function MetricCard({
  title,
  value,
  previous,
  latest,
  description,
  icon,
  accent,
}: {
  title: string;
  value: number;
  previous?: number;
  latest?: number;
  description: string;
  icon: React.ReactNode;
  accent: "forest" | "coral";
}) {
  const change =
    previous && latest ? ((latest - previous) / previous) * 100 : null;
  const isUp = change !== null && change > 0;

  return (
    <Card className="metric-card group relative overflow-hidden border-border/80 bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <CardContent className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.13em] text-muted-foreground">
              {title}
            </p>
            <p className="mt-4 text-4xl font-semibold tracking-[-0.055em] text-foreground sm:text-[2.8rem]">
              {number(value)}
            </p>
          </div>
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-2xl ${
              accent === "forest"
                ? "bg-[#fae8df] text-[#a33b2f]"
                : "bg-[#f6e1e5] text-[#86283a]"
            }`}
          >
            {icon}
          </span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        <div className="mt-5 flex items-center gap-2 border-t border-border/70 pt-4">
          {change !== null ? (
            <Badge
              variant="outline"
              className={`gap-1 border-0 px-2 py-1 font-medium ${
                isUp
                  ? "bg-[#f6e1e5] text-[#86283a]"
                  : "bg-[#fae8df] text-[#87571f]"
              }`}
            >
              {isUp ? (
                <ArrowUpRight className="size-3.5" />
              ) : (
                <ArrowDownRight className="size-3.5" />
              )}
              {percent(change)}
            </Badge>
          ) : null}
          <span className="text-xs text-muted-foreground">
            comparação com o ano anterior
          </span>
          <span className="ml-auto text-[11px] text-muted-foreground">
            série anual
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function AnnualChart({ rows, field, color }: { rows: Row[]; field: MetricKey; color: string }) {
  const data = rows.map((row) => ({ ...row, total: row[field] }));
  return (
    <div className="w-full">
      <div className="mb-1 flex items-center gap-2 text-[11px] text-muted-foreground"><span className="size-2 rounded-full" style={{ background: color }} />Ano mais recente em destaque</div>
      <div className="h-[250px] sm:h-[270px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart accessibilityLayer data={data} margin={{ top: 26, right: 16, bottom: 0, left: -8 }}>
          <CartesianGrid stroke="#eadfd8" strokeDasharray="3 5" vertical={false} />
          <XAxis dataKey="ano" axisLine={false} tickLine={false} tick={{ fill: "#59665e", fontSize: 12, fontWeight: 600 }} dy={10} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: "#8a938d", fontSize: 10 }} width={48} tickFormatter={number} />
          <Tooltip cursor={{ fill: "#f4ece6" }} formatter={(value) => [number(Number(value)), "vítimas"]} labelFormatter={(label) => `Ano ${label}`} contentStyle={{ border: "1px solid #e8ddd5", borderRadius: 12, boxShadow: "0 8px 28px rgba(25, 52, 40, .08)", fontSize: 12 }} />
          <Bar dataKey="total" radius={[9, 9, 3, 3]} maxBarSize={64} fill={color} isAnimationActive={false}>
            <LabelList dataKey="total" position="top" formatter={(value) => number(Number(value))} style={{ fill: "#42534a", fontSize: 11, fontWeight: 700 }} />
            {data.map((row, index) => <Cell key={row.ano} fill={color} fillOpacity={index === data.length - 1 ? 1 : 0.48} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function Home() {
  const [rows, setRows] = useState<Row[]>([]);
  const [brRows, setBrRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [metric, setMetric] = useState<MetricKey>("homicidios");
  const [dataArea, setDataArea] = useState<DataArea>("MA");
  const [periodView, setPeriodView] = useState<PeriodView>("completa");
  const [ufRows, setUfRows] = useState<UFRow[]>([]);
  const [selectedUF, setSelectedUF] = useState("MA");
  const [search, setSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("todos");
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    Promise.all([fetch(`${API}/api/series`), fetch(`${API}/api/brasil/series`), fetch(`${API}/api/estados/comparacao`)])
      .then(async ([maResponse, brResponse, ufResponse]) => {
        if (!maResponse.ok || !brResponse.ok || !ufResponse.ok) throw new Error("Falha ao consultar a API");
        const [maData, brData, ufData] = await Promise.all([maResponse.json(), brResponse.json(), ufResponse.json()]);
        setRows(maData.dados);
        setBrRows(brData.dados);
        setUfRows(ufData.dados);
      })
      .catch(() =>
        setError(
          "Não foi possível conectar à API. Confirme se o FastAPI está rodando em 127.0.0.1:8001.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  const latest = rows.at(-1);
  const previous = rows.at(-2);
  const metricMeta =
    metric === "homicidios"
      ? {
          title: "Homicídios",
          color: "#c14d35",
          description: "Ocorrências registradas por ano",
        }
      : {
          title: "Feminicídio",
          color: "#86283a",
          description: "Ocorrências registradas por ano",
        };

  const chartRows = useMemo(
    () => rows.filter((row) => periodView === "completa" || row.ano >= 2024).map((row) => ({ ...row, total: row[metric] })),
    [rows, metric, periodView],
  );
  const visibleBrazilRows = useMemo(
    () => brRows.filter((row) => periodView === "completa" || row.ano >= 2024),
    [brRows, periodView],
  );
  const allTableRows = dataArea === "MA" ? rows : brRows;
  const years = [...new Set(allTableRows.map((row) => row.ano))].sort((a,b) => b-a);
  const tableRows = allTableRows.filter((row) => (yearFilter === "todos" || row.ano === Number(yearFilter)) && `${row.ano} ${row.estado} ${row.fonte} ${row.grupo_comparacao}`.toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR")));
  const chosenUF = ufRows.find((row) => row.uf === selectedUF);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("area") === "BR") setDataArea("BR");
    if (params.get("indicador") === "feminicidios") setMetric("feminicidios");
    if (params.get("periodo") === "comparavel") setPeriodView("comparavel");
    if (params.get("ano")) setYearFilter(params.get("ano")!);
    if (params.get("busca")) setSearch(params.get("busca")!);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("area", dataArea); params.set("indicador", metric); params.set("periodo", periodView);
    if (yearFilter !== "todos") params.set("ano", yearFilter);
    if (search) params.set("busca", search);
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}${window.location.hash}`);
  }, [dataArea, metric, periodView, yearFilter, search]);
  const tableState = dataArea === "MA" ? "Maranhão" : "Brasil";

  function downloadCsv() {
    const header = "ano,uf,estado,homicidios,feminicidios,fonte,fonte_url,grupo_comparacao";
    const lines = tableRows.map((row) =>
      [
        row.ano,
        row.uf,
        row.estado,
        row.homicidios,
        row.feminicidios,
        `"${row.fonte.replaceAll('"', '""')}"`,
        row.fonte_url,
        row.grupo_comparacao,
      ].join(","),
    );
    const file = new Blob(["\uFEFF", header, "\n", lines.join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `violencia-${dataArea === "MA" ? "maranhao" : "brasil"}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function shareView() {
    await navigator.clipboard.writeText(window.location.href);
    setShareCopied(true); window.setTimeout(() => setShareCopied(false), 2200);
  }

  function printReport() { window.print(); }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a href="#painel" className="skip-link">Pular para os dados</a>
      <CinematicIntro />
      <div className="lg:grid lg:grid-cols-[246px_minmax(0,1fr)]">
      <aside className="sidebar sticky top-0 hidden h-svh w-[246px] flex-col bg-[#39242a] px-5 py-6 text-white lg:flex">
        <a href="#inicio" className="flex items-center gap-3 px-2">
          <span className="grid size-10 place-items-center rounded-2xl bg-white/10 text-white">
            <Shield className="size-5" strokeWidth={1.8} />
          </span>
          <span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-white/55">
              observatório
            </span>
            <span className="mt-0.5 block text-[11px] font-semibold tracking-wide">
              MAPA DA <span className="text-[#d8a36e]">VIOLÊNCIA</span>
            </span>
          </span>
        </a>

        <div className="mt-12 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
          Painel público
        </div>
        <nav className="mt-3 flex flex-col gap-1" aria-label="Navegação principal">
          <a className="nav-link nav-link-active" href="#inicio">
            <Activity className="size-4" /> Visão geral
          </a>
          <a className="nav-link" href="#brasil"><MapPin className="size-4" /> Brasil</a>
          <a className="nav-link" href="#serie">
            <BarChart3 className="size-4" /> Série histórica
          </a>
          <a className="nav-link" href="#dados">
            <FileSpreadsheet className="size-4" /> Dados por ano
          </a>
          <a className="nav-link" href="#metodologia">
            <BookOpenText className="size-4" /> Metodologia
          </a>
        </nav>

        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.06] p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-white/85">
            <MapPin className="size-3.5 text-[#f0a24b]" /> Maranhão, Brasil
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-white/50">
            Indicadores públicos para leitura e pesquisa.
          </p>
        <div role="status" aria-live="polite" className="mt-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-white/75">
            <span className={`size-1.5 rounded-full ${error ? "bg-[#f08a75]" : loading ? "bg-[#f0a24b]" : "bg-[#d9a37e]"}`} />
            {error ? "API indisponível" : loading ? "conectando API" : "API conectada"}
          </div>
        </div>
      </aside>

      <div>
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-border/80 bg-background/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
          <div className="flex items-center gap-3 lg:hidden">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Shield className="size-4" />
            </span>
            <span className="text-[11px] font-bold tracking-wide">MAPA DA VIOLÊNCIA</span>
          </div>
          <div className="hidden items-center gap-2 text-xs text-muted-foreground lg:flex">
            <span>Painel público</span>
            <ChevronRight className="size-3.5" />
            <span className="font-medium text-foreground">Visão geral</span>
          </div>
        </header>

        <nav className="flex gap-1 overflow-x-auto border-b border-border/70 bg-background px-4 py-2 lg:hidden" aria-label="Navegação da página">
          <a href="#inicio" className="shrink-0 rounded-lg bg-[#f5e7df] px-3 py-2 text-xs font-medium text-[#8b332f]">Visão geral</a>
          <a href="#brasil" className="shrink-0 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted">Brasil</a>
          <a href="#serie" className="shrink-0 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted">Série histórica</a>
          <a href="#dados" className="shrink-0 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted">Dados por ano</a>
          <a href="#metodologia" className="shrink-0 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted">Metodologia</a>
        </nav>

        <main id="inicio" className="mx-auto max-w-[1280px] px-5 pb-16 sm:px-8 lg:px-12">
          <section id="painel" className="pt-9 sm:pt-11">
            <div className="flex flex-wrap items-center justify-center gap-2 text-center">
              <Badge className="border-0 bg-[#f5e7df] text-[#8b332f] hover:bg-[#f5e7df]">
                SEGURANÇA PÚBLICA
              </Badge>
              <span className="text-xs text-muted-foreground">·</span>
              <span className="text-xs font-medium text-muted-foreground">Maranhão</span>
            </div>
            <div className="mt-4 flex flex-col items-center justify-center gap-5 text-center">
              <div className="w-full">
                <h1 className="mx-auto max-w-3xl text-3xl font-semibold tracking-[-0.045em] text-[#382326] sm:text-4xl lg:text-[2.75rem]">
                  Homicídios e feminicídios no <span className="text-[#b84b3a]">Brasil e Maranhão</span>
                </h1>
                <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-[15px]">
                  Consulte os registros anuais, compare os estados por taxa e veja de onde vem cada dado.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pb-1 text-xs text-muted-foreground">
                <MapPin className="size-4 text-primary" />
                <span>Recorte estadual · MA</span>
              </div>
            </div>
          </section>

          {loading ? (
            <Card className="mt-8 border-border/80">
              <CardContent className="flex items-center gap-3 p-6 text-sm text-muted-foreground">
                <span className="size-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
                Carregando os dados da API…
              </CardContent>
            </Card>
          ) : error ? (
            <Card className="mt-8 border-[#efd2cc] bg-[#fff8f6]">
              <CardContent className="flex items-start gap-3 p-5 text-sm text-[#9b4033]">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" /> {error}
              </CardContent>
            </Card>
          ) : (
            <>
              <section aria-label="Indicadores principais do Maranhão" className="mt-8">
                <div className="mb-3 flex items-center gap-2"><Badge className="border-0 bg-[#f5e7df] text-[#8b332f]">MARANHÃO</Badge><span className="text-xs text-muted-foreground">Indicadores estaduais · {latest?.ano}</span></div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <MetricCard
                  title="Homicídios"
                  value={latest?.homicidios || 0}
                  previous={previous?.homicidios}
                  latest={latest?.homicidios}
                  description={`Registros em ${latest?.ano ?? "—"}`}
                  icon={<Shield className="size-5" />}
                  accent="forest"
                />
                <MetricCard
                  title="Feminicídio"
                  value={latest?.feminicidios || 0}
                  previous={previous?.feminicidios}
                  latest={latest?.feminicidios}
                  description={`Registros em ${latest?.ano ?? "—"}`}
                  icon={<HeartCrack className="size-5" />}
                  accent="coral"
                />
                <Card className="metric-card border-[#efd9ce] bg-[#f8eee8] shadow-sm md:col-span-2 xl:col-span-1">
                  <CardContent className="flex h-full min-h-[170px] flex-col justify-between p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-[0.13em] text-[#86605a]">
                        Recorte territorial
                      </p>
                      <span className="grid size-11 place-items-center rounded-2xl bg-white/80 text-[#a9513c]">
                        <MapPin className="size-5" />
                      </span>
                    </div>
                    <div>
                      <p className="text-3xl font-semibold tracking-[-0.05em] text-[#762b33]">MA</p>
                      <p className="mt-1 text-sm text-[#705c57]">Maranhão · série estadual</p>
                    </div>
                    <p className="text-xs text-[#806f69]">Período disponível: {rows[0]?.ano ?? "—"}–{latest?.ano ?? "—"}</p>
                  </CardContent>
                </Card>
                </div>
              </section>

              <section id="comparacao" className="mt-12 scroll-mt-24">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><Badge className="border-0 bg-[#f5e7df] text-[#8b332f]">COMPARAÇÃO PADRONIZADA · FBSP</Badge><h2 className="mt-3 text-3xl font-medium tracking-[-0.04em] text-[#382326] sm:text-[2.1rem]">O contexto muda quando comparamos</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Esta seção usa somente a base do FBSP para comparar as UFs entre si, com taxas oficiais de 2025.</p></div><label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">Estado em destaque<select value={selectedUF} onChange={(event) => setSelectedUF(event.target.value)} className="h-10 rounded-xl border border-border bg-white px-3 text-sm text-foreground">{ufRows.filter((u) => u.uf !== "BR").map((u) => <option key={u.uf} value={u.uf}>{u.estado} ({u.uf})</option>)}</select></label></div>
                {chosenUF && <div className="grid gap-4 md:grid-cols-3"><Card className="border-border/80"><CardContent className="p-5"><p className="text-xs uppercase tracking-wider text-muted-foreground">Homicídios · FBSP · 2025</p><p className="mt-2 text-3xl font-semibold text-[#a33b2f]">{number(chosenUF.homicidios_2025)}</p><p className="mt-1 text-sm text-muted-foreground">{chosenUF.taxa_homicidios_2025.toLocaleString("pt-BR")} por 100 mil habitantes</p></CardContent></Card><Card className="border-border/80"><CardContent className="p-5"><p className="text-xs uppercase tracking-wider text-muted-foreground">Feminicídios · FBSP · 2025</p><p className="mt-2 text-3xl font-semibold text-[#86283a]">{number(chosenUF.feminicidios_2025)}</p><p className="mt-1 text-sm text-muted-foreground">{chosenUF.taxa_feminicidios_2025.toLocaleString("pt-BR")} por 100 mil mulheres</p></CardContent></Card><Card className="border-border/80"><CardContent className="p-5"><p className="text-xs uppercase tracking-wider text-muted-foreground">População estimada · IBGE · 2025</p><p className="mt-2 text-3xl font-semibold">{number(chosenUF.populacao_2025)}</p><p className="mt-1 text-sm text-muted-foreground">Denominador das taxas de homicídio</p></CardContent></Card></div>}
                <Card className="mt-4 border-border/80"><CardHeader><CardTitle className="text-base">Ranking de taxas de homicídio · 2025</CardTitle><CardDescription>FBSP · vítimas por 100 mil habitantes · escolha um estado acima ou no ranking</CardDescription></CardHeader><CardContent className="space-y-3">{[...ufRows].filter((u) => u.uf !== "BR").sort((a,b) => b.taxa_homicidios_2025-a.taxa_homicidios_2025).map((u,index) => <div key={u.uf} className="grid grid-cols-[34px_1fr_46px] items-center gap-3 text-sm"><span className="text-xs tabular-nums text-muted-foreground">{String(index+1).padStart(2,"0")}</span><button className="text-left" onClick={() => setSelectedUF(u.uf)}><div className="mb-1 flex justify-between gap-2"><span className={u.uf===selectedUF ? "font-bold text-primary" : "text-foreground"}>{u.estado}</span><span className="tabular-nums">{u.taxa_homicidios_2025.toLocaleString("pt-BR")}</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-[#c14d35]" style={{width:`${Math.max(3,u.taxa_homicidios_2025/35*100)}%`}} /></div></button><span className="text-xs font-semibold text-primary">{u.uf}</span></div>)}</CardContent><p className="px-6 pb-5 text-xs leading-5 text-muted-foreground">Fonte: FBSP, Anuário 2026 (Tabelas 03 e 21); população: IBGE 2025. Os totais de homicídios incluem feminicídios.</p></Card>
              </section>

              <section id="brasil" className="mt-12 scroll-mt-24" aria-label="Série nacional do Brasil">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div><Badge className="border-0 bg-[#f1e9e5] text-[#65434a]">BRASIL</Badge><h2 className="mt-3 text-3xl font-medium tracking-[-0.04em] text-[#382326] sm:text-[2.1rem]">Panorama nacional</h2><p className="mt-2 text-sm text-muted-foreground">Vítimas registradas por ano · fonte: FBSP</p></div>
                  <span className="text-xs text-muted-foreground">Dados de homicídio incluem feminicídios</span>
                </div>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-white px-5 py-4 shadow-[0_2px_12px_rgba(65,38,32,.035)]">
                  <div className="max-w-2xl text-xs leading-5 text-muted-foreground"><p>Para comparar anos com o mesmo critério, selecione 2024–2025.</p><p className="mt-1 text-[#8b5b3e]">2023 aparece como contexto e vem de uma edição anterior do Anuário FBSP; não entra na comparação direta.</p></div>
                  <div className="flex gap-2" role="group" aria-label="Período dos gráficos do Brasil">
                    <Button size="sm" variant={periodView === "completa" ? "default" : "outline"} aria-pressed={periodView === "completa"} onClick={() => setPeriodView("completa")}>Série completa</Button>
                    <Button size="sm" variant={periodView === "comparavel" ? "default" : "outline"} aria-pressed={periodView === "comparavel"} onClick={() => setPeriodView("comparavel")}>Comparar 2024–2025</Button>
                  </div>
                </div>
                <div className="grid gap-5 xl:grid-cols-2">
                  {[
                    { title: "Homicídios dolosos", field: "homicidios" as const, color: "#c14d35", unit: "vítimas" },
                    { title: "Feminicídios", field: "feminicidios" as const, color: "#86283a", unit: "vítimas" },
                  ].map((item) => (
                    <Card key={item.field} data-testid={`br-chart-${item.field}`} className="border-border/80 shadow-[0_4px_20px_rgba(65,38,32,.045)]">
                      <CardHeader className="px-5 pb-1 pt-6 sm:px-7"><CardTitle className="text-lg font-medium">{item.title} · Brasil</CardTitle><CardDescription>Contagem absoluta de vítimas · unidade: registros por ano</CardDescription></CardHeader>
                      <CardContent className="px-4 pb-4 pt-3 sm:px-6"><AnnualChart rows={visibleBrazilRows} field={item.field} color={item.color} /><p className="border-t border-border/70 pt-3 text-xs text-muted-foreground">Fonte: FBSP · edição indicada para cada ano na tabela abaixo. Homicídios dolosos incluem feminicídios.</p><p className="mt-3 rounded-xl bg-[#fbf5ef] p-3 text-sm leading-6 text-[#66534d]">Em {visibleBrazilRows.at(-1)?.ano ?? "—"}, foram registrados {number(visibleBrazilRows.at(-1)?.[item.field] ?? 0)} {item.title.toLowerCase()} no Brasil. Contagens não são taxas nem representam risco individual.</p></CardContent>
                    </Card>
                  ))}
                </div>
              </section>

              <section id="serie" className="mt-14 scroll-mt-24">
                <div className="mb-5"><Badge className="border-0 bg-[#f5e7df] text-[#8b332f]">MARANHÃO · RECORTE ESTADUAL</Badge><h2 className="mt-3 text-3xl font-medium tracking-[-0.04em] text-[#382326] sm:text-[2.1rem]">E no Maranhão?</h2><p className="mt-2 text-sm text-muted-foreground">Registros anuais no estado · fonte: FBSP · unidade: vítimas registradas.</p></div>
                <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(260px,0.75fr)]">
                <Card className="overflow-hidden border-border/80 shadow-sm">
                  <CardHeader className="flex flex-col gap-4 border-b border-border/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div>
                      <CardTitle className="text-base font-semibold tracking-tight">Homicídios e feminicídios</CardTitle>
                      <CardDescription className="mt-1">{chartRows[0]?.ano ?? "—"}–{chartRows.at(-1)?.ano ?? "—"} · {periodView === "completa" ? "série completa" : "comparação homogênea"} · contagens anuais</CardDescription>
                    </div>
                    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar período da série do Maranhão">
                      <Button size="sm" variant={periodView === "completa" ? "default" : "outline"} aria-pressed={periodView === "completa"} onClick={() => setPeriodView("completa")}>Série completa</Button>
                      <Button size="sm" variant={periodView === "comparavel" ? "default" : "outline"} aria-pressed={periodView === "comparavel"} onClick={() => setPeriodView("comparavel")}>Comparar 2024–2025</Button>
                    </div>
                    <div className="flex w-full rounded-xl bg-muted p-1 sm:w-auto" role="group" aria-label="Escolher indicador do gráfico">
                      <Button
                        variant={metric === "homicidios" ? "default" : "ghost"}
                        size="sm"
                        className={`h-8 flex-1 rounded-lg px-3 text-xs sm:flex-none ${metric === "homicidios" ? "bg-primary shadow-sm hover:bg-primary/90" : "text-muted-foreground"}`}
                        onClick={() => setMetric("homicidios")}
                      >
                        Homicídios
                      </Button>
                      <Button
                        variant={metric === "feminicidios" ? "default" : "ghost"}
                        size="sm"
                        className={`h-8 flex-1 rounded-lg px-3 text-xs sm:flex-none ${metric === "feminicidios" ? "bg-primary shadow-sm hover:bg-primary/90" : "text-muted-foreground"}`}
                        onClick={() => setMetric("feminicidios")}
                      >
                        Feminicídio
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="px-4 pb-5 pt-5 sm:px-6">
                    <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="size-2.5 rounded-sm" style={{ background: metricMeta.color }} />
                      {metricMeta.title}
                    </div>
                    <div data-testid="ma-chart" className="h-[260px] w-full sm:h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart accessibilityLayer data={chartRows} margin={{ top: 24, right: 18, bottom: 0, left: -8 }}>
                          <CartesianGrid stroke="#eadfd8" strokeDasharray="3 5" vertical={false} />
                          <XAxis
                            dataKey="ano"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#59665e", fontSize: 12, fontWeight: 600 }}
                            dy={12}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#8a938d", fontSize: 10 }}
                            width={48}
                            tickFormatter={number}
                          />
                          <Tooltip
                            cursor={{ fill: "#f4ece6" }}
                            formatter={(value) => [number(Number(value)), "ocorrências"]}
                            labelFormatter={(label) => `Ano ${label}`}
                            contentStyle={{
                              border: "1px solid #e8ddd5",
                              borderRadius: 12,
                              boxShadow: "0 8px 28px rgba(25, 52, 40, .08)",
                              fontSize: 12,
                            }}
                          />
                          <Bar dataKey="total" name={metricMeta.title} radius={[9, 9, 3, 3]} maxBarSize={76} isAnimationActive={false}>
                            <LabelList dataKey="total" position="top" formatter={(value) => number(Number(value))} style={{ fill: "#42534a", fontSize: 12, fontWeight: 700 }} />
                            {chartRows.map((row) => (
                              <Cell key={row.ano} fill={metricMeta.color} fillOpacity={row.ano === latest?.ano ? 1 : 0.55} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4 text-xs text-muted-foreground">
                      <span>Fonte: FBSP · 2023 é contexto de edição anterior; comparação direta em 2024–2025.</span>
                      <span>Contagem de vítimas · não é taxa</span>
                    </div>
                    <p className="mt-3 rounded-xl bg-[#fbf5ef] p-3 text-sm leading-6 text-[#66534d]">Leitura: {metricMeta.title} em {chartRows.at(-1)?.ano ?? "—"}: {number(chartRows.at(-1)?.[metric] ?? 0)} registros na série do Maranhão. Compare apenas anos do mesmo grupo metodológico.</p>
                  </CardContent>
                </Card>

                <Card className="border-border/80 shadow-sm">
                  <CardHeader className="px-5 pb-2 pt-5 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-base font-semibold tracking-tight">Variação anual</CardTitle>
                        <CardDescription className="mt-1">{latest?.ano ?? "—"} em relação a {previous?.ano ?? "—"}</CardDescription>
                      </div>
                      <span className="grid size-10 place-items-center rounded-xl bg-muted text-muted-foreground">
                        <Activity className="size-4" />
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="px-5 pb-5 pt-3 sm:px-6">
                    <div className="divide-y divide-border/70">
                      {[
                        {
                          label: "Homicídios",
                          before: previous?.homicidios,
                          after: latest?.homicidios,
                          color: "#c14d35",
                        },
                        {
                          label: "Feminicídio",
                          before: previous?.feminicidios,
                          after: latest?.feminicidios,
                          color: "#86283a",
                        },
                      ].map((item) => {
                        const change =
                          item.before && item.after
                            ? ((item.after - item.before) / item.before) * 100
                            : null;
                        return (
                          <div key={item.label} className="py-5 first:pt-3 last:pb-4">
                            <div className="flex items-center gap-2 text-sm font-medium">
                              <span className="size-2 rounded-full" style={{ background: item.color }} />
                              {item.label}
                            </div>
                            <div className="mt-3 flex items-end justify-between gap-2">
                              <span className="text-2xl font-semibold tracking-tight">
                                {change === null ? "—" : percent(change)}
                              </span>
                              <span className="pb-1 text-xs text-muted-foreground">
                                {number(item.before || 0)} <ChevronRight className="mx-1 inline size-3" /> {number(item.after || 0)}
                              </span>
                            </div>
                            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${Math.min(Math.max(Math.abs(change || 0) * 2, 8), 100)}%`,
                                  background: item.color,
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="rounded-xl bg-muted/80 p-3 text-xs leading-relaxed text-muted-foreground">
                      A variação compara os registros informados para os dois anos da amostra.
                    </div>
                  </CardContent>
                </Card>
                </div>
              </section>

              <section id="dados" className="mt-7">
                <Card className="border-border/80 shadow-sm">
                  <CardHeader className="flex flex-col gap-3 px-5 pb-4 pt-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="text-base font-semibold tracking-tight">Dados por ano</CardTitle>
                        <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">{tableRows.length} {tableRows.length === 1 ? "ano" : "anos"}</Badge>
                      </div>
                      <CardDescription className="mt-1">
                        {tableState} · {tableRows.length ? `${Math.min(...tableRows.map((row) => row.ano))}–${Math.max(...tableRows.map((row) => row.ano))}` : "sem registros"} · fonte e comparabilidade por ano
                      </CardDescription>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="relative"><span className="sr-only">Buscar nos dados</span><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar" className="h-9 w-32 rounded-lg border border-border bg-white pl-9 pr-2 text-xs sm:w-40"/></label>
                      <label className="sr-only" htmlFor="year-filter">Filtrar por ano</label><select id="year-filter" value={yearFilter} onChange={(event) => setYearFilter(event.target.value)} className="h-9 rounded-lg border border-border bg-white px-2 text-xs"><option value="todos">Todos os anos</option>{years.map((year) => <option key={year} value={year}>{year}</option>)}</select>
                      <div className="flex rounded-xl bg-muted p-1" role="group" aria-label="Área da tabela">
                        <Button size="sm" variant={dataArea === "MA" ? "default" : "ghost"} aria-pressed={dataArea === "MA"} onClick={() => setDataArea("MA")}>Maranhão</Button>
                        <Button size="sm" variant={dataArea === "BR" ? "default" : "ghost"} aria-pressed={dataArea === "BR"} onClick={() => setDataArea("BR")}>Brasil</Button>
                      </div>
                      <Button variant="outline" size="sm" className="gap-2 self-start sm:self-auto" onClick={downloadCsv} disabled={!tableRows.length}>
                        <ArrowDownToLine className="size-4" /> Exportar CSV
                      </Button>
                      <Button variant="outline" size="sm" className="gap-2" onClick={printReport}><Printer className="size-4"/>PDF</Button>
                      <Button variant="outline" size="sm" className="gap-2" onClick={shareView}><Share2 className="size-4"/>{shareCopied ? "Link copiado" : "Compartilhar"}</Button>
                    </div>
                  </CardHeader>
                  <CardContent className="px-0 pb-3">
                    <div className="space-y-3 px-4 pb-2 md:hidden">
                      {tableRows.map((row) => (
                        <article key={row.ano} className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm">
                          <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
                            <span className="text-lg font-semibold tracking-tight text-[#382326]">{row.ano}</span>
                            <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-medium text-muted-foreground">{row.grupo_comparacao}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-xl bg-[#fae8df] p-3">
                              <p className="text-[10px] font-semibold uppercase leading-4 tracking-[.08em] text-[#9b5140]">Homicídios</p>
                              <p className="mt-2 text-xl font-semibold tabular-nums tracking-tight text-[#a33b2f]">{number(row.homicidios)}</p>
                            </div>
                            <div className="rounded-xl bg-[#f6e1e5] p-3">
                              <p className="text-[10px] font-semibold uppercase leading-4 tracking-[.08em] text-[#86283a]">Feminicídio</p>
                              <p className="mt-2 text-xl font-semibold tabular-nums tracking-tight text-[#86283a]">{number(row.feminicidios)}</p>
                            </div>
                          </div>
                          <a href={row.fonte_url} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline">Fonte: {row.fonte} <ExternalLink className="size-3.5" /></a>
                        </article>
                      ))}
                    </div>
                    <div className="hidden overflow-x-auto md:block">
                      <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                        <caption className="sr-only">Contagem anual de homicídios e feminicídios em {tableState}</caption>
                        <thead>
                          <tr className="border-y border-border/70 bg-[#faf5f0] text-[10px] font-semibold uppercase tracking-[.12em] text-muted-foreground">
                            <th scope="col" className="w-[18%] px-6 py-4">Ano</th>
                            <th scope="col" className="px-6 py-4 text-right"><span className="inline-flex items-center gap-2"><span className="size-2 rounded-full bg-[#c14d35]" />Homicídios</span></th>
                            <th scope="col" className="px-6 py-4 text-right"><span className="inline-flex items-center gap-2"><span className="size-2 rounded-full bg-[#86283a]" />Feminicídio</span></th>
                            <th scope="col" className="w-[32%] px-6 py-4 text-right">Fonte e comparabilidade</th>
                          </tr>
                        </thead>
                        <tbody>
                          {tableRows.map((row, index) => (
                            <tr key={row.ano} className={`border-b border-border/60 transition-colors last:border-0 hover:bg-[#fff8f3] ${index % 2 ? "bg-[#fffdfa]" : "bg-white"}`}>
                              <th scope="row" className="px-6 py-5 text-left font-semibold text-[#382326]">{row.ano}</th>
                              <td className="px-6 py-5 text-right font-semibold tabular-nums text-[#a33b2f]">{number(row.homicidios)}</td>
                              <td className="px-6 py-5 text-right font-semibold tabular-nums text-[#86283a]">{number(row.feminicidios)}</td>
                              <td className="px-6 py-5 text-right text-xs text-muted-foreground"><a href={row.fonte_url} target="_blank" rel="noreferrer" className="underline decoration-border underline-offset-4 hover:text-primary">{row.fonte}</a><span className="mt-1 block text-[10px]">Série {row.grupo_comparacao}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </section>

              <section id="metodologia" className="mt-7 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
                <Card className="border-[#e9dcc9] bg-[#fbf8f2] shadow-sm">
                  <CardContent className="flex gap-4 p-5 sm:p-6">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f2eadc] text-[#9b7043]">
                      <CircleHelp className="size-5" />
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold">Como interpretar estes números</h2>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        Os dados de 2024 e 2025 vêm do mesmo Anuário do FBSP e formam a comparação direta. 2023 foi mantido para dar contexto, mas usa edição anterior e não deve ser lido como parte da mesma série comparável. As taxas por estado usam estimativas populacionais do IBGE para 2025. Na classificação do FBSP, feminicídios já estão incluídos nos homicídios dolosos — não some as duas categorias. Contagem absoluta e taxa são medidas diferentes.
                      </p>
                      <div className="mt-4 rounded-xl border border-[#e9dcc9] bg-white/80 p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-foreground">Prévia de feminicídios · jan–mai/2026</p>
                          <Badge variant="outline" className="border-0 bg-[#fae8df] text-[#a33b2f]">−33,3%</Badge>
                        </div>
                        <p className="mt-1.5 text-xs leading-5 text-muted-foreground">16 registros, ante 24 no mesmo período de 2025. Este recorte parcial fica separado da série anual.</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-border/80 shadow-sm">
                  <CardHeader className="px-5 pb-3 pt-5 sm:px-6">
                    <div className="flex items-center gap-2">
                      <BookOpenText className="size-4 text-primary" />
                      <CardTitle className="text-sm font-semibold">Fontes e documentação</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 px-5 pb-5 sm:px-6">
                    {sourceLinks.map((source) => (
                      <a
                        key={source.href}
                        href={source.href}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-3 rounded-xl border border-border/70 px-3.5 py-3 text-xs font-medium leading-5 text-foreground transition-colors hover:bg-muted/70"
                      >
                        <span>{source.label}</span>
                        <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" />
                      </a>
                    ))}
                    <a href={`${API}/docs`} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-1 pt-1 text-xs font-medium text-primary hover:underline">
                      <Check className="size-3.5" /> Consultar documentação da API
                    </a>
                  </CardContent>
                </Card>
              </section>
            </>
          )}

          <section id="guia" className="mt-10 grid gap-5 lg:grid-cols-2">
            <Card className="border-border/80"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><BookOpenText className="size-4 text-primary"/>Glossário rápido</CardTitle><CardDescription>Termos usados no painel</CardDescription></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2">{[["Homicídio doloso","Morte intencional classificada como homicídio; na série FBSP, inclui feminicídios."],["Feminicídio","Homicídio de mulher motivado por violência doméstica/familiar ou menosprezo/discriminação à condição de mulher."],["Taxa por 100 mil","Número de registros dividido pela população de referência e multiplicado por 100.000."],["Série comparável","Anos construídos com fonte e critérios compatíveis para permitir comparação direta."]].map(([term,desc])=><div key={term}><h3 className="text-sm font-semibold">{term}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{desc}</p></div>)}</CardContent></Card>
            <Card className="border-border/80"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Activity className="size-4 text-primary"/>Por que fiz este projeto?</CardTitle><CardDescription>Uma apresentação pessoal do trabalho</CardDescription></CardHeader><CardContent><p className="text-sm leading-6 text-muted-foreground">Escolhi trabalhar com este tema para entender como dados públicos podem ajudar a dimensionar a violência no Brasil e no Maranhão. Ao construir o painel, aprendi que um número sozinho não conta a história toda: é preciso olhar para a fonte, o período e o critério usado antes de comparar.</p><p className="mt-3 text-sm leading-6 text-muted-foreground">Também organizei uma forma de consultar os dados por região e ano, com gráficos, tabela e links para as publicações originais. O painel é um trabalho educativo; os números não descrevem casos individuais nem substituem as estatísticas oficiais.</p><ol className="mt-5 space-y-3 border-l border-border pl-4 text-xs text-muted-foreground"><li><strong className="text-foreground">2026 · dados anuais</strong><br/>Anuário FBSP com dados comparáveis de 2024–2025 e estimativas populacionais IBGE 2025.</li><li><strong className="text-foreground">2026 · recorte parcial</strong><br/>Dados SSP-MA de feminicídios de janeiro a maio ficam separados dos totais anuais.</li><li><strong className="text-foreground">2023 · contexto histórico</strong><br/>Mantido para referência, com edição e grupo de comparação indicados na tabela.</li></ol></CardContent></Card>
          </section>

          <footer className="mt-9 flex flex-col justify-between gap-3 border-t border-border/80 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center">
            <span className="font-semibold tracking-wide text-foreground">MAPA DA VIOLÊNCIA <span className="font-normal text-muted-foreground">· painel de dados públicos</span></span>
            <span>Atualizado conforme as fontes citadas · contagens anuais</span>
          </footer>
        </main>
      </div>
      </div>
    </div>
  );
}
