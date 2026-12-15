// UI-objeto: planta de cidade sobre mesa de urbanismo — papel quadriculado,
// quarteirões desenhados à régua, vias como traços de nanquim e semáforos
// piscando nos cruzamentos. Sem CDN, sem fonte externa.
import { NOS, VIAS, demo, fmt } from "./cidade.ts";

export function paginaHtml(): string {
  const d = demo();
  const pos = new Map(NOS.map((n) => [n.id, n]));
  const viasSvg = VIAS.map((v) => {
    const a = pos.get(v.de)!;
    const b = pos.get(v.para)!;
    return `<line x1="${a.x * 8}" y1="${a.y * 5}" x2="${b.x * 8}" y2="${b.y * 5}" class="via"/>`;
  }).join("");
  const semaforos = VIAS.map((v, i) => {
    const a = pos.get(v.de)!;
    const b = pos.get(v.para)!;
    const mx = ((a.x + b.x) / 2) * 8;
    const my = ((a.y + b.y) / 2) * 5;
    return `<g class="semaforo" style="animation-delay:${(i % 3) * 0.7}s"><rect x="${mx - 5}" y="${my - 13}" width="10" height="26" rx="3"/><circle cx="${mx}" cy="${my - 7}" r="3" class="luz vermelha"/><circle cx="${mx}" cy="${my}" r="3" class="luz amarela"/><circle cx="${mx}" cy="${my + 7}" r="3" class="luz verde"/></g>`;
  }).join("");
  const nosSvg = NOS.map(
    (n) =>
      `<g class="no" data-id="${n.id}"><circle cx="${n.x * 8}" cy="${n.y * 5}" r="11"/><text x="${n.x * 8}" y="${n.y * 5 + 30}">${n.nome}</text></g>`,
  ).join("");
  const opcoes = NOS.map((n) => `<option value="${n.id}">${n.nome}</option>`).join("");
  const linhas = d.bairros
    .map(
      (b) =>
        `<tr><td>${b.bairro}</td><td>${b.populacao.toLocaleString("pt-BR")}</td><td>${fmt(b.densidadeHabKm2, 0)}</td><td>${fmt(b.paradasPor10k, 1)}</td><td>${fmt(b.verdePorHabitante, 1)}</td><td>${fmt(b.viagensPorHabitante)}</td></tr>`,
    )
    .join("");
  const posJson = JSON.stringify(Object.fromEntries(NOS.map((n) => [n.id, [n.x * 8, n.y * 5]])));
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 921 — Cidades Inteligentes</title>
<style>
  * { box-sizing: border-box; }
  body { margin:0; font-family: Georgia, "Times New Roman", serif; color:#2b3324;
    background: repeating-linear-gradient(90deg,#7a5a38 0 90px,#6e5132 90px 180px); padding:26px 16px 40px; }
  .mesa { max-width:980px; margin:0 auto; }
  .planta { background:
      linear-gradient(#c9d4c0 1px, transparent 1px),
      linear-gradient(90deg,#c9d4c0 1px, transparent 1px),
      #f2eedc;
    background-size:26px 26px; border:3px solid #4a4436; outline:10px solid #efe6c8;
    box-shadow:0 18px 40px rgba(0,0,0,.45); padding:22px 26px 26px; transform:rotate(-.3deg); }
  .carimbo { float:right; border:2px solid #8a3b2e; color:#8a3b2e; padding:4px 10px;
    transform:rotate(4deg); font-variant:small-caps; letter-spacing:.12em; font-size:13px; }
  h1 { margin:0; font-size:34px; letter-spacing:.02em; }
  .sub { margin:4px 0 14px; color:#5c6650; font-style:italic; }
  svg.mapa { width:100%; height:auto; background:rgba(255,255,250,.35); border:1.5px solid #8b927c; }
  .via { stroke:#57503e; stroke-width:5; stroke-linecap:round; opacity:.75; }
  #rota-linha { fill:none; stroke:#b13a2a; stroke-width:6; stroke-linecap:round; stroke-linejoin:round; stroke-dasharray:2 10; }
  .no circle { fill:#f7f2dd; stroke:#3c4a34; stroke-width:2.5; }
  .no text { text-anchor:middle; font-size:17px; fill:#2b3324; font-family:Georgia,serif; }
  .semaforo rect { fill:#2e2a22; }
  .luz { opacity:.25; } .vermelha{fill:#d64533}.amarela{fill:#e8b93c}.verde{fill:#3f9e4d}
  .semaforo .verde { animation:piscar 2.1s infinite; }
  @keyframes piscar { 0%,55%{opacity:1} 60%,100%{opacity:.25} }
  .painel { display:flex; flex-wrap:wrap; gap:12px; align-items:end; margin:16px 0 6px;
    border-top:1.5px dashed #8b927c; padding-top:14px; }
  label { font-variant:small-caps; letter-spacing:.08em; font-size:13px; display:grid; gap:4px; }
  select, button { font:inherit; padding:7px 10px; background:#fffdf2; border:1.5px solid #4a4436; }
  button { background:#3c4a34; color:#f2eedc; cursor:pointer; font-variant:small-caps; letter-spacing:.08em; }
  button:hover { background:#4c7a4f; }
  #resultado { font-size:18px; min-height:26px; margin:8px 0 0; }
  table { width:100%; border-collapse:collapse; margin-top:18px; font-size:15px; }
  caption { text-align:left; font-variant:small-caps; letter-spacing:.1em; padding-bottom:6px; }
  th, td { border-bottom:1px solid #b9bfa4; padding:6px 8px; text-align:right; }
  th:first-child, td:first-child { text-align:left; }
  .nota { color:#6b725f; font-size:13.5px; margin-top:14px; }
</style>
</head>
<body>
<div class="mesa"><div class="planta">
  <div class="carimbo">exemplo fictício</div>
  <h1>ARA 921 · Cidades Inteligentes</h1>
  <p class="sub">Planta de urbanismo local: rotas por Dijkstra no grafo viário e indicadores por bairro.
  Cidade e números de exemplo, sintéticos — sem dados ao vivo, sem rede.</p>
  <svg class="mapa" viewBox="0 0 800 500" role="img" aria-label="Planta da cidade de exemplo com vias e semáforos">
    ${viasSvg}
    <polyline id="rota-linha" points=""/>
    ${semaforos}
    ${nosSvg}
  </svg>
  <div class="painel">
    <label>Origem <select id="de">${opcoes}</select></label>
    <label>Destino <select id="para">${opcoes}</select></label>
    <label>Critério <select id="criterio"><option value="tempo">menor tempo</option><option value="distancia">menor distância</option></select></label>
    <button id="tracar" type="button">Traçar rota</button>
  </div>
  <p id="resultado">Demo: Porto → Universidade por tempo = ${fmt(d.rotaTempo.km, 1)} km em ${fmt(d.rotaTempo.minutos, 1)} min (${d.rotaTempo.semaforos} semáforos).</p>
  <table>
    <caption>Indicadores por bairro — exemplo/bairros.csv (fictício)</caption>
    <tr><th>Bairro</th><th>População</th><th>Densidade hab/km²</th><th>Paradas/10 mil</th><th>Verde m²/hab</th><th>Viagens ônibus/hab/dia</th></tr>
    ${linhas}
  </table>
  <p class="nota">Modelo de tempo declarado: km ÷ velocidade da via + 0,4 min por semáforo. Nada sai desta máquina (127.0.0.1:9210).</p>
</div></div>
<script>
  const pos = ${posJson};
  document.getElementById("de").value = "porto";
  document.getElementById("para").value = "universidade";
  async function tracar() {
    const corpo = { de: document.getElementById("de").value,
      para: document.getElementById("para").value,
      criterio: document.getElementById("criterio").value };
    const r = await fetch("/api/rota", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(corpo) });
    const dados = await r.json();
    const saida = document.getElementById("resultado");
    if (!r.ok) { saida.textContent = "Erro: " + (dados.erro || r.status); return; }
    document.getElementById("rota-linha").setAttribute("points",
      dados.caminho.map(id => pos[id].join(",")).join(" "));
    saida.textContent = dados.caminhoNomes.join(" → ") + " · " +
      dados.km.toFixed(1).replace(".", ",") + " km · " +
      dados.minutos.toFixed(1).replace(".", ",") + " min estimados · " + dados.semaforos + " semáforos";
  }
  document.getElementById("tracar").addEventListener("click", tracar);
  tracar();
</script>
</body>
</html>
`;
}
