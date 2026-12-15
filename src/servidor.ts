// Servidor local (só 127.0.0.1:9210), stdlib do Node.
import { createServer, type Server } from "node:http";
import { NOS, VIAS, demo, rota, type Criterio } from "./cidade.ts";
import { paginaHtml } from "./pagina.ts";

export const PORTA = 9210;

function json(res: import("node:http").ServerResponse, status: number, corpo: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(corpo));
}

export function criarServidor(): Server {
  return createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    try {
      if (req.method === "GET" && url.pathname === "/") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(paginaHtml());
      } else if (req.method === "GET" && url.pathname === "/api/health") {
        json(res, 200, { ok: true, agente: "ara921", nome: "Cidades Inteligentes", porta: PORTA });
      } else if (req.method === "GET" && url.pathname === "/api/demo") {
        json(res, 200, { ...demo(), nota: "cidade fictícia de exemplo, dados sintéticos" });
      } else if (req.method === "GET" && url.pathname === "/api/cidade") {
        json(res, 200, { nos: NOS, vias: VIAS });
      } else if (req.method === "POST" && url.pathname === "/api/rota") {
        let corpo = "";
        req.on("data", (p) => {
          corpo += p;
          if (corpo.length > 16384) req.destroy();
        });
        req.on("end", () => {
          try {
            const dados = JSON.parse(corpo || "{}") as { de?: string; para?: string; criterio?: string };
            const criterio: Criterio = dados.criterio === "distancia" ? "distancia" : "tempo";
            const r = rota(String(dados.de ?? ""), String(dados.para ?? ""), criterio);
            const nomes = new Map(NOS.map((n) => [n.id, n.nome]));
            json(res, 200, { ...r, caminhoNomes: r.caminho.map((id) => nomes.get(id)) });
          } catch (e) {
            json(res, 400, { erro: e instanceof Error ? e.message : String(e) });
          }
        });
      } else {
        json(res, 404, { erro: "rota não encontrada" });
      }
    } catch (e) {
      json(res, 500, { erro: e instanceof Error ? e.message : String(e) });
    }
  });
}

export function servir(porta = PORTA): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 921 Cidades Inteligentes em http://127.0.0.1:${porta}/ (só localhost)`);
  });
  return servidor;
}
