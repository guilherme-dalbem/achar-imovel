// Peças das telas. Tudo que entra num h`...` é tratado como texto, nunca como HTML: anúncio colado não vira código.
class Html { constructor(s) { this.s = s; } toString() { return this.s; } }
const TROCA = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const poe = (v) => (v == null || v === false || v === true ? "" : Array.isArray(v) ? v.map(poe).join("") : v instanceof Html ? v.s : String(v).replace(/[&<>"']/g, (c) => TROCA[c]));
export const h = (t, ...v) => new Html(t.reduce((a, p, i) => a + p + (i < v.length ? poe(v[i]) : ""), ""));

const D = {
  volta: "M30 9L15 24l15 15", ok: "M9 25l10 10 20-22", mais: "M24 8v32M8 24h32", alerta: "M24 6L44 41H4zM24 19v10M24 35v.3",
  dono: "M5 23L24 7l19 16M10 20v21h28V20M28.2 24a4.2 4.2 0 11-8.4 0 4.2 4.2 0 018.4 0M16.500 36c.8-4.500 3.800-6.500 7.500-6.500s6.700 2 7.500 6.500",
  cracha: "M13 14h22a4 4 0 014 4v20a4 4 0 01-4 4H13a4 4 0 01-4-4V18a4 4 0 014-4zM19 14V7h10v7M28 25a4 4 0 11-8 0 4 4 0 018 0M16 36.500c1-3.800 4-5.500 8-5.500s7 1.700 8 5.500",
  duvida: "M42 24a18 18 0 11-36 0 18 18 0 0136 0M18.500 19c0-3.300 2.400-5.500 5.700-5.500s5.500 2.100 5.500 5c0 4.200-5.700 4.200-5.700 8.700M24 34.200v.3",
  relogio: "M42 24a18 18 0 11-36 0 18 18 0 0136 0M24 13v11l8 5", zap: "M8 40l2.800-9A17 17 0 1117 37.200zM17 21h14M17 27h9",
  copiar: "M19 15h18a4 4 0 014 4v18a4 4 0 01-4 4H19a4 4 0 01-4-4V19a4 4 0 014-4zM33 15v-4a4 4 0 00-4-4H11a4 4 0 00-4 4v18a4 4 0 004 4h4",
  imagem: "M10 9h28a4 4 0 014 4v22a4 4 0 01-4 4H10a4 4 0 01-4-4V13a4 4 0 014-4zM20.500 19a3.500 3.500 0 11-7 0 3.500 3.500 0 017 0M8 36l12-11 8 7 5-4 8 7",
  lupa: "M35 21a14 14 0 11-28 0 14 14 0 0128 0M31.500 31.500L42 42", casa: "M6 23L24 8l18 15M11 20v20h26V20", sair: "M28 8H10v32h18M20 24h22M34 16l8 8-8 8",
  achar: "M35 21a14 14 0 11-28 0 14 14 0 0128 0M31.500 31.500L42 42M14 21.500l7-6 7 6M16.500 20v6.500h9V20", pessoa: "M27 15a8 8 0 11-16 0 8 8 0 0116 0M5 41c1.500-9 7-13 14-13 3 0 5.600.7 7.800 2.200M30 36l5 5 9-11",
  pronto: "M5 24L24 8l19 16M10 21v20h28V21M17 30l5 5 9-10", gente: "M25 15a7 7 0 11-14 0 7 7 0 0114 0M4 40c1-9 6-13 14-13s13 4 14 13M31 9a7 7 0 010 13.500M35 28c5 1.500 8 5.500 9 12",
};
export const ico = (nome, tam = 28, esp = 3.6) => h`<svg aria-hidden="true" width="${tam}" height="${tam}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="${esp}" stroke-linecap="round" stroke-linejoin="round"><path d="${D[nome]}"/></svg>`;

export const topo = (titulo, volta = "inicio", nome = "Início", sub = "") => h`<header class="topo ${volta ? "" : "solto"}">${volta && h`<a class="volta" href="#${volta}">${ico("volta", 22, 5)}${nome}</a>`}<h1 tabindex="-1">${titulo}</h1>${sub && h`<p>${sub}</p>`}</header>`;
export const corpo = (...x) => h`<main class="corpo">${x}</main>`;
export const grupo = (...x) => h`<div class="grupo">${x}</div>`;
export const painel = (tipo, ...x) => h`<section class="painel ${tipo}">${x}</section>`;
export const bt = (texto, { para, acao, icone, tipo = "", fora, id, abre, envia } = {}) => {
  const dentro = h`${icone && ico(icone)}<span>${texto}</span>`;
  return fora ? h`<a class="bt ${tipo}" href="${fora}" target="_blank" rel="noopener noreferrer"${id && h` id="${id}"`}${abre && h` data-abre="${abre}"`}>${dentro}</a>` : para ? h`<a class="bt ${tipo}" href="#${para}">${dentro}</a>`
    : h`<button class="bt ${tipo}" type="${envia ? "submit" : "button"}"${acao && h` data-acao="${acao}"`}${id && h` id="${id}"`}>${dentro}</button>`;
};
export const elo = (texto, { para, acao, fora, abre, tipo = "" } = {}) => (fora ? h`<a class="link ${tipo}" href="${fora}" target="_blank" rel="noopener noreferrer"${abre && h` data-abre="${abre}"`}>${texto}</a>` : para ? h`<a class="link ${tipo}" href="#${para}">${texto}</a>` : h`<button type="button" class="link ${tipo}" data-acao="${acao}">${texto}</button>`);
export const selo = (texto, icone, tipo = "") => h`<span class="selo ${tipo}">${ico(icone, 22, 4)}${texto}</span>`;

export const campo = (nome, rotulo, valor = "", { tipo = "text", ajuda, dica, modo, mais, completa = "off" } = {}) => h`<div class="campo"><label for="c-${nome}">${rotulo}</label>
  <input id="c-${nome}" name="${nome}" type="${tipo}" value="${valor ?? ""}" placeholder="${dica ?? ""}" autocomplete="${completa}"${modo && h` inputmode="${modo}"`}${mais && h` ${mais}`}>${ajuda && h`<span class="ajuda">${ajuda}</span>`}</div>`;
export const dinheiro = (nome, rotulo, valor, op = {}) => campo(nome, rotulo, valor ? "R$ " + Number(valor).toLocaleString("pt-BR") : "", { modo: "numeric", dica: "não informado", ...op, mais: h`data-dinheiro` });
export const escolhe = (nome, rotulo, opcoes, atual) => h`<div class="campo"><label for="c-${nome}">${rotulo}</label><select id="c-${nome}" name="${nome}">${opcoes.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return h`<option value="${v}"${v === atual && h` selected`}>${t}</option>`; })}</select></div>`;
// Botões de escolha: um só (radio) ou vários (checkbox).
export const opcoes = (nome, rotulo, lista, atual, { varios = false } = {}) => h`<fieldset><legend>${rotulo}</legend><div class="chips">${lista.map((o) => {
  const [v, t] = Array.isArray(o) ? o : [o, o];
  const sim = varios ? (atual ?? []).includes(v) : String(atual ?? "") === String(v);
  return h`<label><input type="${varios ? "checkbox" : "radio"}" name="${nome}" value="${v}"${sim && h` checked`}><span>${t}</span></label>`; })}</div></fieldset>`;
export const caixa = (nome, texto, sim, pequeno = "") => h`<label class="caixa"><input type="checkbox" name="${nome}"${sim && h` checked`}><span>${texto}${pequeno && h`<small>${pequeno}</small>`}</span></label>`;

// "R$ 400.000" enquanto digita.
export function mascara(alvo) {
  if (!alvo.matches?.("[data-dinheiro]")) return;
  const n = alvo.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 9);
  alvo.value = n ? "R$ " + Number(n).toLocaleString("pt-BR") : "";
}
export const numero = (v) => { const n = String(v ?? "").replace(/\D/g, ""); return n ? parseInt(n, 10) : null; };
export const dia = (d) => new Date(d).toLocaleDateString("pt-BR");
