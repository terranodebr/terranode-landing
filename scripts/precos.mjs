// Refreshes src/data/precos.json, the copy of the pricing API that a build falls back on
// when the API doesn't answer (never on a deploy: see src/lib/precos-api.ts).
//
//   npm run precos

import { writeFileSync } from "node:fs";

const url = process.env.PRECOS_URL || "https://api.terranode.com.br/api/v1/pricing";
const resposta = await fetch(url, { headers: { accept: "application/json" } });
if (!resposta.ok) throw new Error(`${url}: HTTP ${resposta.status}`);
const catalogo = await resposta.json();
writeFileSync(new URL("../src/data/precos.json", import.meta.url), JSON.stringify(catalogo, null, 2) + "\n");
console.log(`src/data/precos.json: ${catalogo.plans.map((p) => p.name).join(", ")}`);
