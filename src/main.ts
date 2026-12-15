#!/usr/bin/env node
// ARA 921 — Cidades Inteligentes (CLI local, só stdlib do Node 22+).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { NOS, analisarCsvBairros, textoBairros, textoDemo, textoRota, rota, type Criterio } from "./cidade.ts";
import { graficoSvg } from "./grafico.ts";
import { servir } from "./servidor.ts";

export const VERSAO = "1.0.0";
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");

const AJUDA = `ARA 921 — Cidades Inteligentes ${VERSAO}
Mobilidade, serviços e vida urbana em dados — local e privado, sem rede.
Cidade e números de exemplo são fictícios/sintéticos e rotulados.

Uso:
  ara921 demo                          demonstração determinística (offline)
  ara921 rota <de> <para> [--criterio tempo|distancia]
                                       rota Dijkstra no grafo viário de exemplo
                                       bairros: ${NOS.map((n) => n.id).join(", ")}
  ara921 bairros [arquivo.csv]         indicadores por bairro (padrão: exemplo/bairros.csv)
  ara921 grafico [arquivo.svg]         gráfico SVG (padrão: stdout)
  ara921 serve                         interface web em http://127.0.0.1:9210/
  ara921 --version | --help
`;

export function main(argv: string[]): number {
  const [cmd, ...args] = argv;
  try {
    switch (cmd) {
      case undefined:
      case "--help":
      case "-h":
      case "help":
        process.stdout.write(AJUDA);
        return 0;
      case "--version":
      case "-V":
        console.log(`ara921 ${VERSAO}`);
        return 0;
      case "demo":
        process.stdout.write(textoDemo());
        return 0;
      case "rota": {
        const criterioIdx = args.indexOf("--criterio");
        const criterio: Criterio =
          criterioIdx >= 0 && args[criterioIdx + 1] === "distancia" ? "distancia" : "tempo";
        const [de, para] = args.filter(
          (a, i) => !a.startsWith("--") && (criterioIdx < 0 || i !== criterioIdx + 1),
        );
        if (!de || !para) throw new Error("uso: ara921 rota <de> <para> [--criterio tempo|distancia]");
        process.stdout.write(textoRota(rota(de, para, criterio)));
        return 0;
      }
      case "bairros": {
        const arquivo = args[0] ?? join(RAIZ, "exemplo", "bairros.csv");
        process.stdout.write(textoBairros(analisarCsvBairros(readFileSync(arquivo, "utf-8"))));
        return 0;
      }
      case "grafico": {
        const svg = graficoSvg();
        if (args[0]) {
          writeFileSync(args[0], svg);
          console.log(`gráfico escrito em ${args[0]}`);
        } else {
          process.stdout.write(svg);
        }
        return 0;
      }
      case "serve":
        servir();
        return 0;
      default:
        console.error(`comando desconhecido: ${cmd}\n\n${AJUDA}`);
        return 2;
    }
  } catch (e) {
    console.error(`erro: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.exitCode = main(process.argv.slice(2));
}
