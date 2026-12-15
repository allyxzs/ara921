// ARA 921 — Cidades Inteligentes: núcleo local e determinístico.
// Grafo viário de uma cidade fictícia de exemplo + indicadores por bairro
// lidos de CSV. Sem rede, sem dados ao vivo: os números de exemplo são
// sintéticos e rotulados como tal na UI e no README.

export interface No {
  id: string;
  nome: string;
  x: number; // coordenadas da planta (0..100)
  y: number;
}

export interface Via {
  de: string;
  para: string;
  km: number;
  velocidadeKmh: number;
  semaforos: number;
}

export const NOS: No[] = [
  { id: "centro", nome: "Centro", x: 50, y: 52 },
  { id: "estacao", nome: "Estação", x: 34, y: 68 },
  { id: "mercado", nome: "Mercado", x: 63, y: 66 },
  { id: "porto", nome: "Porto", x: 18, y: 84 },
  { id: "jardim", nome: "Jardim", x: 30, y: 30 },
  { id: "universidade", nome: "Universidade", x: 68, y: 26 },
  { id: "parque", nome: "Parque", x: 84, y: 48 },
  { id: "alto", nome: "Alto", x: 50, y: 12 },
];

export const VIAS: Via[] = [
  { de: "centro", para: "estacao", km: 2.1, velocidadeKmh: 30, semaforos: 5 },
  { de: "centro", para: "mercado", km: 1.8, velocidadeKmh: 30, semaforos: 4 },
  { de: "centro", para: "jardim", km: 3.0, velocidadeKmh: 40, semaforos: 3 },
  { de: "centro", para: "universidade", km: 3.6, velocidadeKmh: 40, semaforos: 4 },
  { de: "centro", para: "parque", km: 4.2, velocidadeKmh: 50, semaforos: 2 },
  { de: "centro", para: "alto", km: 4.8, velocidadeKmh: 40, semaforos: 3 },
  { de: "estacao", para: "porto", km: 2.6, velocidadeKmh: 40, semaforos: 2 },
  { de: "estacao", para: "jardim", km: 4.4, velocidadeKmh: 50, semaforos: 1 },
  { de: "mercado", para: "parque", km: 2.9, velocidadeKmh: 40, semaforos: 3 },
  { de: "mercado", para: "universidade", km: 4.6, velocidadeKmh: 50, semaforos: 2 },
  { de: "jardim", para: "alto", km: 3.2, velocidadeKmh: 40, semaforos: 1 },
  { de: "universidade", para: "alto", km: 3.4, velocidadeKmh: 50, semaforos: 1 },
  { de: "universidade", para: "parque", km: 3.1, velocidadeKmh: 40, semaforos: 2 },
  { de: "porto", para: "jardim", km: 6.0, velocidadeKmh: 60, semaforos: 0 },
];

/** Espera média declarada por semáforo, em minutos (premissa do modelo). */
export const ESPERA_SEMAFORO_MIN = 0.4;

export function tempoViaMin(v: Via): number {
  return (v.km / v.velocidadeKmh) * 60 + v.semaforos * ESPERA_SEMAFORO_MIN;
}

export type Criterio = "tempo" | "distancia";

export interface Rota {
  de: string;
  para: string;
  criterio: Criterio;
  caminho: string[];
  km: number;
  minutos: number;
  semaforos: number;
}

function nomeNo(id: string): string {
  const no = NOS.find((n) => n.id === id);
  if (!no) throw new Error(`bairro desconhecido: ${id} (válidos: ${NOS.map((n) => n.id).join(", ")})`);
  return no.nome;
}

/** Dijkstra sobre o grafo viário (vias nos dois sentidos). */
export function rota(de: string, para: string, criterio: Criterio = "tempo"): Rota {
  nomeNo(de);
  nomeNo(para);
  const peso = (v: Via) => (criterio === "tempo" ? tempoViaMin(v) : v.km);
  const dist = new Map<string, number>(NOS.map((n) => [n.id, Infinity]));
  const anterior = new Map<string, { no: string; via: Via }>();
  const visitados = new Set<string>();
  dist.set(de, 0);
  while (visitados.size < NOS.length) {
    let atual: string | null = null;
    let melhor = Infinity;
    for (const [id, d] of dist) {
      if (!visitados.has(id) && d < melhor) {
        melhor = d;
        atual = id;
      }
    }
    if (atual === null) break;
    visitados.add(atual);
    if (atual === para) break;
    for (const v of VIAS) {
      const vizinho = v.de === atual ? v.para : v.para === atual ? v.de : null;
      if (!vizinho || visitados.has(vizinho)) continue;
      const nd = melhor + peso(v);
      if (nd < (dist.get(vizinho) ?? Infinity)) {
        dist.set(vizinho, nd);
        anterior.set(vizinho, { no: atual, via: v });
      }
    }
  }
  if (!Number.isFinite(dist.get(para))) throw new Error(`sem rota de ${de} para ${para}`);
  const caminho: string[] = [para];
  let km = 0;
  let minutos = 0;
  let semaforos = 0;
  let cursor = para;
  while (cursor !== de) {
    const passo = anterior.get(cursor);
    if (!passo) throw new Error(`sem rota de ${de} para ${para}`);
    km += passo.via.km;
    minutos += tempoViaMin(passo.via);
    semaforos += passo.via.semaforos;
    cursor = passo.no;
    caminho.unshift(cursor);
  }
  return { de, para, criterio, caminho, km, minutos, semaforos };
}

export interface BairroCsv {
  bairro: string;
  populacao: number;
  areaKm2: number;
  paradasOnibus: number;
  cicloviaKm: number;
  verdeM2: number;
  viagensOnibusDia: number;
}

export interface Indicadores extends BairroCsv {
  densidadeHabKm2: number;
  paradasPor10k: number;
  cicloviaPorKm2: number;
  verdePorHabitante: number;
  viagensPorHabitante: number;
}

export function analisarCsvBairros(texto: string): Indicadores[] {
  const linhas = texto.trim().split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#"));
  if (linhas.length < 2) throw new Error("CSV de bairros vazio ou só com cabeçalho");
  const cab = linhas[0].split(",").map((c) => c.trim());
  const esperado = ["bairro", "populacao", "area_km2", "paradas_onibus", "ciclovia_km", "verde_m2", "viagens_onibus_dia"];
  if (cab.join(",") !== esperado.join(",")) {
    throw new Error(`cabeçalho esperado: ${esperado.join(",")}`);
  }
  return linhas.slice(1).map((linha, i) => {
    const c = linha.split(",").map((v) => v.trim());
    if (c.length !== 7) throw new Error(`linha ${i + 2}: esperadas 7 colunas`);
    const nums = c.slice(1).map(Number);
    if (nums.some((n) => !Number.isFinite(n) || n < 0) || nums[0] === 0 || nums[1] === 0) {
      throw new Error(`linha ${i + 2}: valores numéricos inválidos`);
    }
    const [populacao, areaKm2, paradasOnibus, cicloviaKm, verdeM2, viagensOnibusDia] = nums;
    return {
      bairro: c[0],
      populacao,
      areaKm2,
      paradasOnibus,
      cicloviaKm,
      verdeM2,
      viagensOnibusDia,
      densidadeHabKm2: populacao / areaKm2,
      paradasPor10k: (paradasOnibus / populacao) * 10000,
      cicloviaPorKm2: cicloviaKm / areaKm2,
      verdePorHabitante: verdeM2 / populacao,
      viagensPorHabitante: viagensOnibusDia / populacao,
    };
  });
}

/** CSV de exemplo (cidade fictícia, dados sintéticos) — igual a exemplo/bairros.csv. */
export const BAIRROS_EXEMPLO_CSV = `bairro,populacao,area_km2,paradas_onibus,ciclovia_km,verde_m2,viagens_onibus_dia
Centro,42000,3.2,96,4.8,210000,38500
Estação,28000,2.6,64,2.1,98000,24100
Mercado,35000,3.9,72,3.4,154000,26800
Porto,19000,4.5,38,5.9,265000,9200
Jardim,24000,5.1,45,7.2,480000,11300
Universidade,21000,3.4,58,6.5,310000,19700
Parque,15000,6.8,29,9.6,920000,5400
Alto,17000,4.2,33,3.8,390000,7100
`;

export interface Demo {
  rotaTempo: Rota;
  rotaDistancia: Rota;
  bairros: Indicadores[];
  maisVerde: Indicadores;
  maisDenso: Indicadores;
  totalPopulacao: number;
  totalCicloviaKm: number;
}

export function demo(): Demo {
  const bairros = analisarCsvBairros(BAIRROS_EXEMPLO_CSV);
  return {
    rotaTempo: rota("porto", "universidade", "tempo"),
    rotaDistancia: rota("porto", "universidade", "distancia"),
    bairros,
    maisVerde: [...bairros].sort((a, b) => b.verdePorHabitante - a.verdePorHabitante)[0],
    maisDenso: [...bairros].sort((a, b) => b.densidadeHabKm2 - a.densidadeHabKm2)[0],
    totalPopulacao: bairros.reduce((s, b) => s + b.populacao, 0),
    totalCicloviaKm: bairros.reduce((s, b) => s + b.cicloviaKm, 0),
  };
}

export const fmt = (n: number, casas = 2) =>
  n.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });

export function textoDemo(): string {
  const d = demo();
  const nomes = (r: Rota) => r.caminho.map((id) => nomeNo(id)).join(" → ");
  const linhas = [
    "ARA 921 — Cidades Inteligentes (demo determinística, cidade fictícia de exemplo)",
    "Dados sintéticos rotulados: nenhuma medição real, nenhum dado ao vivo.",
    "",
    `Rota Porto → Universidade por TEMPO (Dijkstra, espera de ${fmt(ESPERA_SEMAFORO_MIN, 1)} min/semaforo):`,
    `  ${nomes(d.rotaTempo)}`,
    `  ${fmt(d.rotaTempo.km, 1)} km · ${fmt(d.rotaTempo.minutos, 1)} min · ${d.rotaTempo.semaforos} semáforos`,
    `Rota Porto → Universidade por DISTÂNCIA:`,
    `  ${nomes(d.rotaDistancia)}`,
    `  ${fmt(d.rotaDistancia.km, 1)} km · ${fmt(d.rotaDistancia.minutos, 1)} min · ${d.rotaDistancia.semaforos} semáforos`,
    "",
    `Cidade de exemplo: ${d.totalPopulacao.toLocaleString("pt-BR")} habitantes · ${fmt(d.totalCicloviaKm, 1)} km de ciclovias`,
    `Bairro mais denso: ${d.maisDenso.bairro} (${fmt(d.maisDenso.densidadeHabKm2, 0)} hab/km²)`,
    `Mais verde por habitante: ${d.maisVerde.bairro} (${fmt(d.maisVerde.verdePorHabitante, 1)} m²/hab)`,
    "",
    "Indicadores por bairro (verde m²/hab · paradas/10 mil hab · viagens/hab/dia):",
    ...d.bairros.map(
      (b) =>
        `  ${b.bairro.padEnd(13)} ${fmt(b.verdePorHabitante, 1).padStart(6)} · ${fmt(b.paradasPor10k, 1).padStart(5)} · ${fmt(b.viagensPorHabitante)}`,
    ),
  ];
  return linhas.join("\n") + "\n";
}

export function textoRota(r: Rota): string {
  return (
    `${nomeNo(r.de)} → ${nomeNo(r.para)} (critério: ${r.criterio})\n` +
    `  ${r.caminho.map((id) => nomeNo(id)).join(" → ")}\n` +
    `  ${fmt(r.km, 1)} km · ${fmt(r.minutos, 1)} min estimados · ${r.semaforos} semáforos\n` +
    `  (modelo local: velocidade da via + ${fmt(ESPERA_SEMAFORO_MIN, 1)} min por semáforo; sem trânsito ao vivo)\n`
  );
}

export function textoBairros(bs: Indicadores[]): string {
  const linhas = [
    "Indicadores por bairro (CSV local; confira a origem dos seus dados)",
    "bairro        pop.    dens./km²  paradas/10k  ciclovia/km²  verde m²/hab  viagens/hab",
    ...bs.map(
      (b) =>
        `${b.bairro.padEnd(13)} ${String(b.populacao).padStart(6)}  ${fmt(b.densidadeHabKm2, 0).padStart(9)}  ` +
        `${fmt(b.paradasPor10k, 1).padStart(11)}  ${fmt(b.cicloviaPorKm2).padStart(12)}  ` +
        `${fmt(b.verdePorHabitante, 1).padStart(12)}  ${fmt(b.viagensPorHabitante).padStart(11)}`,
    ),
  ];
  return linhas.join("\n") + "\n";
}
