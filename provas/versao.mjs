// Dá um nome novo à versão guardada no celular quando algum arquivo muda. Rode antes de publicar: node provas/versao.mjs
// Com "--confere", só avisa se esqueceu.
import fs from "node:fs"; import { createHash } from "node:crypto"; import path from "node:path"; import { fileURLToPath } from "node:url";
const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), arq = path.join(raiz, "sw.js");
const sw = fs.readFileSync(arq, "utf8");
const lista = new Function(`${sw.match(/const BASE = [\s\S]*?;\n/)[0]} return BASE;`)().filter((f) => f !== "./");
const soma = (l, extra = "") => { const h = createHash("sha256"); for (const f of l) h.update(f).update(fs.readFileSync(path.join(raiz, f))); return h.update(extra).digest("hex").slice(0, 10); };
const semNome = sw.replace(/const VERSAO = .*\n/, "");
const linha = `const VERSAO = "achar-${soma(lista, semNome)}", LEITURA = "leitura-${soma(fs.readdirSync(path.join(raiz, "ocr")).sort().map((f) => "ocr/" + f))}";`;

// Todo arquivo que o site carrega precisa estar na lista, senão ele não abre sem internet.
const usados = new Set(), ve = (f) => { if (usados.has(f)) return; usados.add(f); for (const m of fs.readFileSync(path.join(raiz, f), "utf8").matchAll(/from "(\.{1,2}\/[^"]+)"/g)) ve(path.posix.join(path.posix.dirname(f), m[1])); };
ve("codigo/app.js");
const falta = [...usados].filter((f) => !lista.includes(f));
if (falta.length) { console.error("Falta na lista BASE do sw.js:", falta.join(", ")); process.exit(1); }

const certo = sw.includes(linha);
if (process.argv.includes("--confere")) { console.log(certo ? "versão em dia" : "a versão está velha: rode node provas/versao.mjs"); process.exit(certo ? 0 : 1); }
if (!certo) fs.writeFileSync(arq, sw.replace(/const VERSAO = .*/, linha));
console.log(certo ? "nada mudou" : linha);
