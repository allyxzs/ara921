import assert from "node:assert/strict";
import { test } from "node:test";
import { criarServidor } from "../src/servidor.ts";

test("servidor responde health, página, demo e POST /api/rota", async () => {
  const servidor = criarServidor();
  await new Promise<void>((r) => servidor.listen(0, "127.0.0.1", r));
  const porta = (servidor.address() as { port: number }).port;
  const base = `http://127.0.0.1:${porta}`;
  try {
    const health = await (await fetch(`${base}/api/health`)).json() as any;
    assert.equal(health.ok, true);
    assert.equal(health.agente, "ara921");
    assert.equal(health.porta, 9210);

    const pagina = await (await fetch(`${base}/`)).text();
    assert.match(pagina, /Cidades Inteligentes/);
    assert.match(pagina, /exemplo fictício/);

    const demo = await (await fetch(`${base}/api/demo`)).json() as any;
    assert.equal(demo.totalPopulacao, 201000);

    const rota = await (await fetch(`${base}/api/rota`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ de: "porto", para: "universidade", criterio: "tempo" }),
    })).json() as any;
    assert.deepEqual(rota.caminho, ["porto", "jardim", "alto", "universidade"]);

    const erro = await fetch(`${base}/api/rota`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ de: "porto", para: "narnia" }),
    });
    assert.equal(erro.status, 400);
  } finally {
    servidor.close();
  }
});
