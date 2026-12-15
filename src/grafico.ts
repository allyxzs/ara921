// Gráfico SVG determinístico gerado pelo próprio código: área verde por
// habitante em cada bairro do CSV de exemplo (dados sintéticos rotulados).
import { demo, fmt } from "./cidade.ts";

export function graficoSvg(): string {
  const d = demo();
  const bs = [...d.bairros].sort((a, b) => b.verdePorHabitante - a.verdePorHabitante);
  const W = 820;
  const H = 460;
  const max = Math.max(...bs.map((b) => b.verdePorHabitante));
  const x0 = 150;
  const x1 = 720;
  const topo = 84;
  const passo = 40;
  const barras = bs
    .map((b, i) => {
      const y = topo + i * passo;
      const w = ((x1 - x0) * b.verdePorHabitante) / max;
      return [
        `<text x="${x0 - 12}" y="${y + 17}" text-anchor="end" font-size="15" fill="#2e3b2f">${b.bairro}</text>`,
        `<rect x="${x0}" y="${y}" width="${w.toFixed(1)}" height="24" rx="3" fill="#4c7a4f"/>`,
        `<text x="${(x0 + w + 10).toFixed(1)}" y="${y + 17}" font-size="15" fill="#2e3b2f">${fmt(b.verdePorHabitante, 1)} m²/hab</text>`,
      ].join("\n  ");
    })
    .join("\n  ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#f4efe2"/>
  <text x="40" y="44" font-family="Georgia, serif" font-size="24" fill="#243324">Área verde por habitante — cidade de exemplo</text>
  <text x="40" y="66" font-family="Georgia, serif" font-size="14" fill="#6b725f">ARA 921 Cidades Inteligentes · dados sintéticos de exemplo, sem medição real</text>
  ${barras}
  <text x="40" y="${H - 18}" font-family="Georgia, serif" font-size="13" fill="#6b725f">Fonte: exemplo/bairros.csv (fictício) · verde_m2 ÷ populacao</text>
</svg>
`;
}
