# ARA 921 — Cidades Inteligentes

![Demonstração do ARA 921](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo do ARA 921: planta de cidade com rota tracejada e semáforo">

> Mobilidade, serviços e vida urbana em dados — na sua mesa de urbanismo, sem sair da máquina.

Ferramenta **local e privada** da família ARA: um grafo viário de exemplo com
rotas por **Dijkstra** (menor tempo ou menor distância) e **indicadores por
bairro** calculados de um CSV local (densidade, paradas de ônibus, ciclovias,
área verde, viagens). TypeScript só com a stdlib do Node 22+, zero
dependências, sem rede, sem nuvem, sem CDN.

> **Honestidade de dados:** a cidade da demo é **fictícia** e os números de
> `exemplo/bairros.csv` são **sintéticos**, rotulados como exemplo na UI e
> aqui. Não há trânsito ao vivo, sensores nem medição real — o tempo de rota
> é um modelo declarado: `km ÷ velocidade da via + 0,4 min por semáforo`.
> Traga seu próprio CSV para analisar dados de verdade.

## O que a demo mostra (valores conferidos)

```
$ ./bin/ara921 demo
Rota Porto → Universidade por TEMPO (Dijkstra, espera de 0,4 min/semaforo):
  Porto → Jardim → Alto → Universidade
  12,6 km · 15,7 min · 2 semáforos
Rota Porto → Universidade por DISTÂNCIA:
  Porto → Estação → Centro → Universidade
  8,3 km · 17,9 min · 11 semáforos
Cidade de exemplo: 201.000 habitantes · 43,3 km de ciclovias
Bairro mais denso: Centro (13.125 hab/km²)
Mais verde por habitante: Parque (61,3 m²/hab)
```

O contraste é a lição: o caminho **mais curto** (8,3 km pelo Centro) é o
**mais lento** (17,9 min, 11 semáforos); o contorno por Jardim e Alto anda
12,6 km e chega em 15,7 min.

![Planta da cidade de exemplo com a rota traçada](assets/print.png)

![Área verde por habitante por bairro](assets/grafico.svg)

## Como rodar

Requer Node ≥ 22.18 (type stripping nativo; sem build, sem `npm install`).

```sh
./bin/ara921 demo                                   # demonstração determinística
./bin/ara921 rota porto universidade                # menor tempo
./bin/ara921 rota porto universidade --criterio distancia
./bin/ara921 bairros                                # indicadores de exemplo/bairros.csv
./bin/ara921 bairros meu-arquivo.csv                # seu CSV, mesmo formato
./bin/ara921 grafico assets/grafico.svg             # regenera o gráfico
./bin/ara921 serve                                  # http://127.0.0.1:9210/
```

Bairros do grafo de exemplo: `centro`, `estacao`, `mercado`, `porto`,
`jardim`, `universidade`, `parque`, `alto`.

### Formato do CSV de bairros

```csv
bairro,populacao,area_km2,paradas_onibus,ciclovia_km,verde_m2,viagens_onibus_dia
Centro,42000,3.2,96,4.8,210000,38500
```

Indicadores calculados: densidade (hab/km²), paradas por 10 mil habitantes,
ciclovia por km², verde m²/habitante e viagens de ônibus/habitante/dia.

## Interface web

`./bin/ara921 serve` abre a **planta de urbanismo** em
<http://127.0.0.1:9210/> (só localhost): papel quadriculado sobre a mesa,
quarteirões, vias, semáforos piscando e a rota tracejada em vermelho ao
escolher origem, destino e critério. A tabela de indicadores vem do CSV de
exemplo rotulado.

### API JSON local

| Rota | Descrição |
| --- | --- |
| `GET /api/health` | `{ok, agente, nome, porta}` |
| `GET /api/demo` | demo completa (rotas + indicadores) |
| `GET /api/cidade` | nós e vias do grafo de exemplo |
| `POST /api/rota` | `{"de":"porto","para":"universidade","criterio":"tempo"}` |

## Testes

```sh
make test    # node --test tests/*.test.ts
make check   # testes + gráfico byte a byte + demo
```

Os testes cobrem o Dijkstra nos dois critérios, os indicadores, a igualdade
entre `exemplo/bairros.csv` e o CSV embutido, a CLI e o servidor
(health, página, demo e `POST /api/rota`).

## Privacidade

Tudo roda na sua máquina: o servidor escuta só em `127.0.0.1:9210`, nenhum
dado é enviado para fora e não há dependências externas para baixar.

## Licença

MIT — veja [LICENSE](LICENSE). Copyright (c) 2026 allyxzs.
