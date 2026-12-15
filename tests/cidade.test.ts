import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { BAIRROS_EXEMPLO_CSV, analisarCsvBairros, demo, rota, tempoViaMin, VIAS } from "../src/cidade.ts";
import { graficoSvg } from "../src/grafico.ts";

test("tempo da via soma deslocamento e espera de semáforo", () => {
  const v = VIAS.find((x) => x.de === "centro" && x.para === "estacao")!;
  assert.ok(Math.abs(tempoViaMin(v) - (4.2 + 2.0)) < 1e-9);
});

test("Dijkstra por tempo prefere o contorno rápido Porto→Universidade", () => {
  const r = rota("porto", "universidade", "tempo");
  assert.deepEqual(r.caminho, ["porto", "jardim", "alto", "universidade"]);
  assert.ok(Math.abs(r.km - 12.6) < 1e-9);
  assert.ok(Math.abs(r.minutos - 15.68) < 0.01);
  assert.equal(r.semaforos, 2);
});

test("Dijkstra por distância prefere o caminho curto e lento", () => {
  const r = rota("porto", "universidade", "distancia");
  assert.deepEqual(r.caminho, ["porto", "estacao", "centro", "universidade"]);
  assert.ok(Math.abs(r.km - 8.3) < 1e-9);
  assert.equal(r.semaforos, 11);
});

test("rota para o mesmo bairro é zero e bairro inválido falha", () => {
  const r = rota("centro", "centro");
  assert.equal(r.km, 0);
  assert.throws(() => rota("centro", "narnia"), /desconhecido/);
});

test("indicadores do CSV de exemplo batem com o cálculo manual", () => {
  const bs = analisarCsvBairros(BAIRROS_EXEMPLO_CSV);
  assert.equal(bs.length, 8);
  const parque = bs.find((b) => b.bairro === "Parque")!;
  assert.ok(Math.abs(parque.verdePorHabitante - 920000 / 15000) < 1e-9);
  const centro = bs.find((b) => b.bairro === "Centro")!;
  assert.equal(centro.densidadeHabKm2, 13125);
});

test("exemplo/bairros.csv é idêntico ao CSV embutido da demo", () => {
  const arquivo = readFileSync(new URL("../exemplo/bairros.csv", import.meta.url), "utf-8");
  assert.equal(arquivo, BAIRROS_EXEMPLO_CSV);
});

test("CSV com cabeçalho errado é rejeitado", () => {
  assert.throws(() => analisarCsvBairros("a,b\n1,2\n"), /cabeçalho/);
});

test("demo é determinística e o gráfico é byte a byte estável", () => {
  assert.deepEqual(demo(), demo());
  assert.equal(graficoSvg(), graficoSvg());
  assert.match(graficoSvg(), /61,3 m²\/hab/);
});
