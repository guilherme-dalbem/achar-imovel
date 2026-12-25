// Lê o texto de um anúncio no próprio celular, sem IA paga e sem internet.
// Regra: só preenche o que está escrito. Cada campo guarda o trecho de onde saiu.
import { CIDADES, bairroBH, nomesDeBairro, regiaoDe, simples, cidadeDe } from "./lugares.js";

const NUM = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6 };
const N = "(\\d{1,2}|uma?|dois|duas|tres|quatro|cinco|seis)";
const num = (s) => NUM[s] ?? parseInt(s, 10);

export const ITENS = {
  piscina: ["Piscina", /piscinas?\b/],
  churrasqueira: ["Churrasqueira", /churrasqueira|(?:area|espaco) gourmet/],
  varanda: ["Varanda", /varandas?\b|sacadas?\b/],
  suite: ["Suíte", /\bsuites?\b/],
  elevador: ["Elevador", /elevador(?:es)?\b/],
  quintal: ["Quintal", /quintal|quintais/],
  areaPrivativa: ["Área privativa", /areas? privativas?\b/],
  servico: ["Área de serviço", /area de servico|lavanderia/],
  armariosCozinha: ["Armários na cozinha", /cozinha (?:toda |ja )?(?:planejada|montada|com armarios?)|armarios? (?:na|de|da) cozinha/],
  armariosQuarto: ["Armários no quarto", /armarios? (?:nos?|de|dos|em todos os) quartos?|guarda-?\s?roupas?|quartos? com armarios?/],
  planejados: ["Móveis planejados", /(?:moveis|armarios) (?:planejados|embutidos|projetados)|todo planejado/],
  ar: ["Ar-condicionado", /ar[ -]condicionado/],
  mobiliado: ["Mobiliado", /(?<!semi[ -]?)\bmobiliad[oa]\b|(?:com|toda a) mobilia/],
  academia: ["Academia", /\bacademia\b/],
  festas: ["Salão de festas", /sala[o]? de festas?/],
  portaria: ["Portaria", /portaria|porteiro/],
  seguranca: ["Segurança 24h", /seguranca (?:24|vinte)|vigilancia 24|vigia 24/],
  pet: ["Aceita pet", /aceita(?:mos)? (?:pet|animais|animal)|pet friendly|permitido animais/],
  condominioFechado: ["Condomínio fechado", /condominio fechado/],
  portao: ["Portão eletrônico", /portao eletronico/],
  murado: ["Área murada", /\bmurad[oa]\b/],
};

const SITES = [
  [/(^|\.)olx\.com\.br$/, "OLX", "olx"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me|fb\.watch)$/, "Facebook", "facebook"],
  [/(^|\.)zapimoveis\.com\.br$/, "ZAP", "link"],
  [/(^|\.)vivareal\.com\.br$/, "Viva Real", "link"],
  [/(^|\.)quintoandar\.com\.br$/, "QuintoAndar", "link"],
  [/(^|\.)chavesnamao\.com\.br$/, "Chaves na Mão", "link"],
  [/(^|\.)imovelweb\.com\.br$/, "Imovelweb", "link"],
  [/(^|\.)mercadolivre\.com\.br$/, "Mercado Livre", "link"],
  [/(^|\.)instagram\.com$/, "Instagram", "link"],
  [/(^|\.)netimoveis\.com$/, "Netimóveis", "link"],
];

export function lerLink(texto) {
  const m = String(texto).match(/https?:\/\/[^\s<>"'“”]+/i);
  if (!m) return null;
  let u;
  try { u = new URL(m[0].replace(/[).,;!?]+$/, "")); } catch { return null; }
  const host = u.hostname.replace(/^www\./, "");
  const [, site, fonte] = SITES.find(([re]) => re.test(host)) ?? [null, host, "link"];
  // Sem os códigos de rastreio, o mesmo anúncio vira sempre o mesmo endereço.
  const limpo = site === "Facebook" && !u.pathname.includes("/marketplace/item") && !u.pathname.startsWith("/share") ? u.href.split("#")[0] : u.origin + u.pathname.replace(/\/$/, "");
  const fim = decodeURIComponent(u.pathname).split("/").filter(Boolean).pop() ?? "";
  const titulo = /[a-z]{3,}-[a-z0-9]/i.test(fim) ? fim.replace(/\.html?$/, "").replace(/-?\d{6,}$/, "").replace(/-+/g, " ").trim() : "";
  // Com poucos anúncios, a OLX completa a lista com outras regiões. O começo do endereço mostra de onde é.
  const uf = site === "OLX" ? host.match(/^([a-z]{2})\.olx/)?.[1] : null, regiao = u.pathname.split("/")[1] ?? "";
  const longe = uf && uf !== "mg" ? "fica em outro estado" : uf && /^regiao-de-/.test(regiao) ? "fica em outra região de Minas" : null;
  return { link: limpo, site, fonte, titulo, lancamento: /\/lancamentos\//.test(u.pathname), longe };
}

const valor = (s) => {
  const t = s.replace(/\s/g, "");
  if (/^\d{1,3}([.,]\d{3})+([.,]\d{2})?$/.test(t)) return parseInt(t.replace(/[.,]\d{2}$/, (x) => (/[.,]\d{3}[.,]\d{2}$/.test(t) ? "" : x)).replace(/[.,]/g, ""), 10);
  return parseFloat(t.replace(/\.(?=\d{3})/g, "").replace(",", "."));
};

function dinheiros(n) {
  const re = /(r\s?[$s5]\s{0,2})?(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{2})?|\d+(?:[.,]\d{1,2})?)(\s?(?:mil(?:hao|hoes)?|mi|k)\b)?/g;
  const lista = [];
  for (const m of n.matchAll(re)) {
    const suf = (m[3] ?? "").trim();
    const solto = !m[1] && !suf;
    if (solto && !/^(?:\d{2,3}[.,]\d{3}|\d{1,3}(?:[.,]\d{3}){2,})([.,]\d{2})?$/.test(m[2])) continue;   // número sem R$ só vale se for "345.000"
    let v = valor(m[2]);
    if (suf === "mil" || suf === "k") v *= v < 10000 ? 1000 : 1; else if (suf) v *= 1e6;
    if (!Number.isFinite(v)) continue;
    const i = m.index, f = i + m[0].length;
    if (/^\s?(?:m2|m²|mts?|metros|km|anos|pessoas|unidades|reais por m)/.test(n.slice(f, f + 14))) continue;
    lista.push({ v, i, f, rs: !!m[1], antes: n.slice(Math.max(0, i - 34), i), depois: n.slice(f, f + 24) });
  }
  return lista;
}

const SO_ROTULO = /^\s*(?:valor (?:do |da )?|taxa (?:de )?)?(condominio|cond|iptu|preco|valor|venda)\.?(?: mensal| anual| de venda)?\s*:?\s*$/;
const rotulo = (d, ant) => {
  let a = ant ? d.antes.slice(Math.max(0, d.antes.length - (d.i - ant.f))) : d.antes;   // não passa por cima do valor anterior
  const linhas = a.split("\n");
  a = linhas.pop();
  if (!a.trim() && linhas.length) {                                                   // o nome do campo está sozinho na linha de cima
    const m = linhas.filter((x) => x.trim()).pop()?.match(SO_ROTULO);
    if (m) return /cond/.test(m[1]) ? "condominio" : m[1] === "iptu" ? "iptu" : "preco";
  }
  if (/(?<!sem )(?:condom[a-z]*|\bcond\b)[^\d\n;,]{0,22}$/.test(a) || /^ ?(?:de |do |por )?(?:condominio|cond\b)(?![^\d\n]{0,7}\d)/.test(d.depois)) return "condominio";
  if (/\biptu\b[^\d\n;,]{0,18}$/.test(a) || /^ ?(?:de |do )?iptu(?![^\d\n]{0,7}\d)/.test(d.depois)) return "iptu";
  if (/(?:entrada|sinal|parcela|prestac|mensa|aluguel|alugo|fgts|renda|taxa|subsidio|desconto|economi|avaliad|multa|reserva|pix|deposit|transfer)[^\d\n;.]{0,20}$/.test(a)
    || /^ ?(?:de |do )?(?:entrada|sinal|parcela|mensa|aluguel|por mes|\/ ?mes|ao mes|x de)/.test(d.depois)) return "outro";
  if (/(?:valor|preco|vend[aoe]|por|quero|peco|pedida|custa)[^a-z0-9]{0,6}(?:de |por |e |do imovel )?[^a-z0-9]{0,4}$/.test(a)) return "preco";
  return "";
};

// Print com duas colunas: "Quartos Banheiros" em cima e "2 1" embaixo. Casa cada nome com o seu valor.
// Se a conta não fecha, descarta as duas linhas: melhor faltar do que preencher errado.
const NOMES = /(?:vagas(?: na garagem| de garagem)?|quartos|banheiros|suites|area (?:util|construida|total|do terreno|privativa)|area|condominio|iptu|preco|valor)/g;
function colunas(t) {
  const l = t.split("\n"), r = [];
  for (let i = 0; i < l.length; i++) {
    const s = simples(l[i]).trim(), nomes = s.match(NOMES) ?? [];
    if (nomes.length >= 2 && !s.replace(NOMES, "").replace(/[\s|,:/-]/g, "")) {
      const vals = (l[i + 1] ?? "").match(/R\$\s?[\d.,]+|\d[\d.,]*\s?m\S?(?=\s|$)|\d[\d.,]*\+?/g) ?? [];
      const soValor = !(l[i + 1] ?? "").replace(/R\$|m[²2?]?|[\d.,+\s|]/g, "");
      if (vals.length === nomes.length && soValor) { nomes.forEach((n, k) => r.push(`${n[0].toUpperCase()}${n.slice(1)}: ${vals[k]}`)); i++; continue; }
      if (soValor && vals.length) { i++; continue; }
    }
    r.push(l[i]);
  }
  return r.join("\n");
}
const arruma = (t) => colunas(t.replace(/(\d)\s?m[?º°*'’"”](?=\s|$|[.,;)])/g, "$1 m²")).replace(/([^\n.:;!?])\n(?=[a-zà-ú(])/g, "$1 ");

// Duas leituras do mesmo print se completam: vale a primeira, e a segunda só preenche o que faltou.
export function completa(a, b) {
  if (!b) return a;
  const cheio = (c) => Object.fromEntries(Object.entries(c).filter(([, v]) => v != null)), tem = (r, t) => r.notas.some((x) => x.tipo === t);
  const campos = { ...cheio(b.campos), ...cheio(a.campos) }, itens = { ...b.itens, ...a.itens }, trechos = { ...b.trechos, ...a.trechos };
  if (tem(a, "vaga") && b.campos.vagas != null && !tem(b, "vaga")) { campos.vagas = b.campos.vagas; trechos.vagas = b.trechos.vagas; }   // número escrito vale mais que "tem garagem"
  const vale = { precoParcial: !campos.preco, semDDD: (campos.telefone ?? "").length < 10 && !!campos.telefone, vaga: (tem(a, "vaga") || a.campos.vagas == null) && (tem(b, "vaga") || b.campos.vagas == null), aluguel: tem(a, "aluguel") };
  const notas = [...a.notas, ...b.notas.filter((x) => !tem(a, x.tipo))].filter((x) => vale[x.tipo] ?? true);
  return { ...a, campos, itens, trechos, notas, link: a.link ?? b.link, reforco: [a.reforco, b.texto, b.reforco].filter(Boolean).join("\n") };
}

export function ler(entrada, { titulo = "" } = {}) {
  const bruto = String(entrada ?? "").replace(/\r/g, "").replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, "");
  const link = lerLink(bruto);
  const semLink = arruma(bruto.replace(/https?:\/\/\S+/gi, " ").replace(/\n\s*\n+/g, "\n").trim());
  // O endereço do anúncio costuma trazer o título. Só entra quando falta texto.
  const cabeca = [titulo, semLink.length < 40 ? link?.titulo : ""].filter(Boolean).join("\n");
  const texto = [cabeca, semLink].filter(Boolean).join("\n").normalize("NFC").replace(/\u00a0/g, " ").replace(/[ \t]+/g, " ").trim();
  let n = simples(texto).replace(/minha casa,? minha vida/g, (x) => "#".repeat(x.length)).replace(/m2\b/g, "m²").replace(/m² ?/g, (x) => x);
  if (n.length !== texto.length) n = simples(texto).replace(/minha casa,? minha vida/g, (x) => "#".repeat(x.length));
  const campos = {}, trechos = {}, itens = {}, notas = [];

  const corta = (i, f) => {
    let a = Math.max(0, i - 24), b = Math.min(texto.length, f + 24);
    while (a > 0 && a > i - 40 && /\S/.test(texto[a - 1])) a--;
    while (b < texto.length && b < f + 40 && /\S/.test(texto[b])) b++;
    a = Math.max(a, texto.lastIndexOf("\n", i - 1) + 1); const linha = texto.indexOf("\n", f); if (linha >= 0) b = Math.min(b, linha);   // só a linha de onde saiu
    return texto.slice(a, b).replace(/\s+/g, " ").trim();
  };
  const poe = (campo, v, i, f) => { if (campos[campo] == null && v != null && v !== "" && !Number.isNaN(v)) { campos[campo] = v; trechos[campo] = corta(i, f); } };
  const nega = (i) => /(?:\bsem|\bnao (?:tem|possui|ha|aceita|tera|oferece)|\bnenhuma?)\s+(?:[a-z]+\s+){0,2}$/.test(n.slice(Math.max(0, i - 34), i));

  // Página "Quero vender meu imóvel": campos prontos, um por linha.
  const pagina = lerPagina(texto, n);
  if (pagina) return { ...pagina, texto, link };

  // Tipo
  const tipos = [
    ["Cobertura", /\bcoberturas?\b(?! (?:da|de|do|na|no|para) (?:garagem|vaga|carro|telha))/], ["Apartamento", /\b(?:apartamentos?|aptos?|aptº|apts?|apes?|ap)\b\.?/], ["Apartamento", /\b(?:kitnets?|quitinetes?|lofts?|flats?|studios?)\b/],
    ["Lote", /\b(?:lotes?|terrenos?)\b/], ["Sítio ou chácara", /\b(?:sitios?|chacaras?|fazendas?|fazendinhas?)\b/], ["Comercial", /\b(?:salas? comercia(?:l|is)|lojas?|galpa[o]|galpoes|ponto comercial|predio comercial)\b/],
    ["Casa", /\b(?:casas?|sobrados?|barraca[o]|geminadas?)\b(?! (?:de maquinas|lotericas?|da moeda))/],
  ];
  const achados = tipos.map(([t, re]) => { const m = n.match(re); return m && { t, i: m.index, f: m.index + m[0].length }; }).filter(Boolean).sort((a, b) => a.i - b.i);
  if (achados[0]) poe("tipo", achados[0].t, achados[0].i, achados[0].f);

  // Preço, condomínio e IPTU
  const din = dinheiros(n).map((d, k, l) => ({ ...d, r: rotulo(d, l[k - 1]) }));
  for (const d of din) { if (d.r === "condominio" && d.v < 20000) poe("condominio", Math.round(d.v), d.i, d.f); if (d.r === "iptu" && d.v < 100000) poe("iptu", Math.round(d.v), d.i, d.f); }
  for (const [campo, re] of [["condominio", /\b(\d{2,4})(?:,\d{2})? (?:reais )?(?:de|do) cond(?:ominio)?\b/], ["iptu", /\b(\d{2,4})(?:,\d{2})? (?:reais )?(?:de|do) iptu\b/]]) { const m = n.match(re); if (m) poe(campo, +m[1], m.index, m.index + m[0].length); }
  const cand = din.filter((d) => (d.r === "" || d.r === "preco") && d.v >= 20000);
  let preco = cand.find((d) => d.r === "preco") ?? cand.find((d) => d.rs) ?? cand[0];
  if (preco) {
    const prox = cand.find((d) => d.i > preco.i && d.i - preco.f < 40 && d.v < preco.v && d.v >= preco.v * 0.55);   // "de R$ 420.000 por R$ 397.000"
    if (prox) preco = prox;
    poe("preco", Math.round(preco.v), preco.i, preco.f);
  } else {
    const baixo = din.find((d) => d.rs && d.v < 20000 && (d.r === "" || d.r === "preco"));
    if (baixo) notas.push({ tipo: "precoParcial", valor: Math.round(baixo.v), trecho: corta(baixo.i, baixo.f) });
  }

  // Área. "180 m" só vale depois de lote, terreno ou área.
  const areas = [];
  for (const m of n.matchAll(/(\d{1,3}\.\d{3}|\d{2,5})(?:[.,](\d{1,2}))?\s?(m²|m2|mts?²?2?\b|metros(?: quadrados)?\b|m\b)/g)) {
    const antes = n.slice(Math.max(0, m.index - 26), m.index), depois = n.slice(m.index + m[0].length, m.index + m[0].length + 26);
    if (/\ba\s?(?:cerca de |uns |apenas |so )?$/.test(antes) && /^\s?(?:do|da|de|dos|das)\b/.test(depois)) continue;   // "a 200 metros do metrô"
    if (m[3] === "m" && !/(?:lote|terreno|area|medindo|com)[^\d]{0,14}$/.test(antes)) continue;
    const v = parseFloat(m[1].replace(".", "") + (m[2] ? "." + m[2] : ""));
    const nome = (x) => (!x ? null : /constru/.test(x) ? "construida" : /util|uteis|privativ/.test(x) ? "util" : "terreno");
    const chaves = /constru|uteis|util|privativ|lote|terreno|area total/g;
    const k = nome(depois.match(/^ ?(?:de area |de )?(constru|uteis|util|privativ|lote|terreno)/)?.[1]) ?? nome([...antes.matchAll(chaves)].pop()?.[0]) ?? "solta";
    if (v >= 10 && v < 100000) areas.push({ v, k, i: m.index, f: m.index + m[0].length });
  }
  const quer = campos.tipo === "Casa" ? ["construida", "util", "solta"] : /Lote|Sítio/.test(campos.tipo ?? "") ? ["terreno", "solta"] : ["util", "construida", "solta", "terreno"];
  for (const k of quer) { const a = areas.find((x) => x.k === k); if (a) { poe("area", a.v, a.i, a.f); break; } }
  const terreno = areas.find((x) => x.k === "terreno");
  if (terreno && campos.area !== terreno.v) poe("terreno", terreno.v, terreno.i, terreno.f);

  // Quartos, suítes, banheiros e vagas
  const conta = (campo, palavra, max) => {
    const m = n.match(new RegExp(`(?<![\\d.,/])${N} ?(?:(?:bons|otimos|amplos|excelentes|boas|otimas|amplas) )?(?:${palavra})\\b`))
      ?? n.match(new RegExp(`^\\s*(?:${palavra})\\s*:?\\s*\\n?\\s*(\\d{1,2})\\s*$`, "m")) ?? n.match(new RegExp(`(?:${palavra}) *: *(\\d{1,2})\\b`));
    if (m && num(m[1]) <= max) poe(campo, num(m[1]), m.index, m.index + m[0].length);
  };
  conta("quartos", "quartos?|qtos?|qts?|q|dormitorios?|dorms?", 15);
  const quatro = n.match(/(?<![\d/])([1-5])\/4(?![\d/])/);
  if (quatro) poe("quartos", +quatro[1], quatro.index, quatro.index + 3);
  conta("suites", "suites?", 10);
  const su = n.match(ITENS.suite[1]);
  if (su && !nega(su.index)) poe("suites", 1, su.index, su.index + su[0].length);
  conta("banheiros", "banheiros?|banhos?|bhos?|wcs?", 12);
  const semVaga = n.match(/(?:sem|nao (?:tem|possui|ha)) (?:vagas?|garagem|estacionamento)/);
  if (semVaga) poe("vagas", 0, semVaga.index, semVaga.index + semVaga[0].length);
  conta("vagas", "vagas?(?: na garagem| de garagem)?|garagens", 20);
  const carros = n.match(new RegExp(`(?:garagem|vagas?|cabem?|espaco)[^\\d.\\n]{0,24}?${N} (?:carros?|veiculos?|automoveis)`));
  if (carros) poe("vagas", num(carros[1]), carros.index, carros.index + carros[0].length);
  const umaVaga = n.match(/\bvaga (?:de garagem|coberta|demarcada|livre|individual|privativa|para carro)|\bcom vaga\b|\bgarage(?:m|ns)\b/);
  if (umaVaga && !nega(umaVaga.index)) {
    if (campos.vagas == null) notas.push({ tipo: "vaga", trecho: corta(umaVaga.index, umaVaga.index + umaVaga[0].length) });
    poe("vagas", 1, umaVaga.index, umaVaga.index + umaVaga[0].length);
  }

  // Financiamento
  const naoFin = n.match(/nao (?:aceita(?:mos)?|aceito|pode|da pra|e possivel)\s?(?:ser )?financ\w*|nao financia\w*|sem financiamento|(?:somente|so|apenas) (?:a vista|dinheiro|em dinheiro)|pagamento (?:somente |so |apenas )?a vista/);
  const simFin = n.match(/(?:aceit[ao](?:mos)?|pode|possivel|apto (?:a|para)|liberado para|pronto para)(?: \w+){0,4}? (?:financ\w+|fgts)|financia(?:vel|mos)|(?:usa|usar|use) (?:o )?(?:seu )?fgts|100% financiado/);
  if (naoFin) poe("financia", false, naoFin.index, naoFin.index + naoFin[0].length);
  else if (simFin) poe("financia", true, simFin.index, simFin.index + simFin[0].length);

  // Itens. "Sem elevador" vira "não tem", e o que não aparece fica como não informado.
  for (const [k, [, re]] of Object.entries(ITENS)) { const m = n.match(re); if (m) { itens[k] = !nega(m.index); trechos["item_" + k] = corta(m.index, m.index + m[0].length); } }

  const longe = lugar(texto, n, poe, Math.min(90, cabeca.length || texto.split("\n")[0].length)); if (longe) notas.push({ tipo: "longe", trecho: longe });

  // Contato: só o que está publicado no texto.
  const fone = texto.match(/(?<![\d.,/-])(?:\+?55\s?)?(\(\s?0?[1-9]\d\s?\)|0?[1-9]\d(?=[\s.-]?9|[\s.-]{1,2}[2-5]\d{3}[\s.-]\d{4}))?[\s.-]{0,2}(9\s?\d{4}|[2-5]\d{3})[\s.-]?(\d{4})(?![\d,/])(?!\.\d)/);
  if (fone && (fone[1] || fone[2].replace(/\s/g, "").length === 5 || /(?:tel|fone|zap|whats|contato|lig(?:ar|ue)|cham(?:ar|e)|fal(?:ar|e)|cel)[^\d]{0,24}$/.test(n.slice(0, fone.index)))) {
    const ddd = (fone[1] ?? "").replace(/\D/g, "").replace(/^0/, "");
    poe("telefone", ddd + fone[2].replace(/\s/g, "") + fone[3], fone.index, fone.index + fone[0].length);
    if (!ddd) notas.push({ tipo: "semDDD" });
  }
  const NOME = "((?:[A-ZÀ-Ú][a-zà-ú]{1,14}|[A-ZÀ-Ú]{3,14})(?:\\s(?:d[aeo]s?\\s)?(?:[A-ZÀ-Ú][a-zà-ú]{1,14}|[A-ZÀ-Ú]{3,14}))?)";
  const nome = texto.match(new RegExp(`(?:[Ff]alar|[Tt]ratar|[Ff]ale|[Cc]hamar|[Cc]hame|[Ll]igar|[Ll]igue|[Cc]ontato|FALAR|TRATAR|CONTATO|CHAMAR)(?:\\s(?:direto|no\\s(?:zap|whats?(?:app)?)))?\\s?(?:com|COM|:|-)\\s?(?:[oaOA]\\s)?(?:[Pp]ropriet[áa]ri[oa]|[Dd]on[oa])?\\s?(?:[Ss]ra?\\.?\\s|[Dd]\\.\\s|[Ss]eu\\s|[Dd]ona\\s)?[:-]?\\s?${NOME}`))
    ?? texto.match(new RegExp(`(?:[Mm]eu nome é|[Mm]e chamo|[Aa]nunciante\\s?:|[Pp]ropriet[áa]ri[oa]\\s?:|[Nn]ome\\s?:)\\s?${NOME}`));
  if (nome && !/^(whats|zap|tel|fone|celular|email|corretor|imobili|propriet|dono|dona|voce|nos|chat|direto)/i.test(simples(nome[1]))) {
    const bonito = nome[1].split(" ").map((p) => (p === p.toUpperCase() ? p[0] + p.slice(1).toLowerCase() : p)).join(" ");
    const i = nome.index + nome[0].lastIndexOf(nome[1]);
    poe("nome", bonito, i, i + nome[1].length);
  }

  if (/\b(?:alugo|aluga-?se|para alugar|locacao|aluguel)\b/.test(n) && !/\b(?:vend[aoe]|a venda|vende-?se)\b/.test(n)) notas.push({ tipo: "aluguel" });
  return { campos, trechos, itens, notas, texto, link };
}

// Cidades de Minas fora da região: só servem para avisar que o anúncio é de longe.
const LONGE = ["Uberlândia", "Uberaba", "Juiz de Fora", "Montes Claros", "Ipatinga", "Governador Valadares", "Divinópolis", "Poços de Caldas", "Varginha", "Pouso Alegre", "Teófilo Otoni", "Barbacena", "Patos de Minas", "Conselheiro Lafaiete", "Coronel Fabriciano", "Timóteo", "Araguari", "Itajubá", "Lavras", "Muriaé", "Ituiutaba", "Viçosa", "Ouro Preto", "Diamantina", "Curvelo", "João Monlevade", "Três Corações", "Alfenas", "São João del Rei", "Caratinga", "Manhuaçu", "Ubá", "Cataguases", "Paracatu", "Unaí", "Araxá", "Formiga", "Sete Lagoas", "Itabira", "Pará de Minas", "Itaúna", "Conceição do Mato Dentro", "Pirapora", "Três Marias"]
  .filter((c) => !CIDADES.some((x) => x.nome === c)).map((nome) => ({ nome, s: simples(nome) }));
function deLonge(texto, n) {
  for (const { nome, s } of LONGE) {
    const m = n.match(new RegExp(`(?:(?<=(?:^|\\n)\\s*)|(?<=\\b(?:em|cidade de|cidade:) ))${s}(?=\\s?[,/–-]|\\s*(?:\\n|$))|\\b${s}(?=\\s?[-/,–]\\s?(?:mg|minas))`));
    if (m) return { nome, bairro: texto.slice(m.index + s.length).match(/^ ?, ?((?:[A-ZÀ-Ú][\wÀ-ú']*)(?: (?:[A-ZÀ-Ú][\wÀ-ú']*|d[aeo]s?)){0,4})/)?.[1] ?? null, i: m.index, f: m.index + s.length };
  }
  return null;
}

function lugar(texto, n, poe, fimTitulo) {
  const nomesCidade = CIDADES.map((c) => simples(c.nome)).sort((a, b) => b.length - a.length);
  const oficial = (c) => CIDADES.find((x) => simples(x.nome) === c).nome;
  const FIM = "(?=$|[^a-z0-9])";
  let cidade = null, ci = 0, cf = 0;
  for (const c of nomesCidade) {
    const uma = !c.includes(" ");
    const re = new RegExp(uma ? `(?:(?<=(?:^|\\n)\\s*)|(?<=\\b(?:em|cidade de|cidade:|municipio de) )|(?<=[-,/–|] ?))${c}${FIM}(?!\\s*\\d)|\\b${c}(?=\\s?[-/,–]\\s?(?:mg|minas))` : `\\b${c}${FIM}`);
    const m = n.match(re);
    if (m && (!cidade || m.index < ci)) { cidade = oficial(c); ci = m.index; cf = m.index + m[0].length; }
  }
  if (!cidade) { const m = n.match(/(?<!grande )\bbh\b/); if (m) { cidade = "Belo Horizonte"; ci = m.index; cf = ci + 2; } }
  const fora = cidade ? null : deLonge(texto, n);
  if (fora) { if (fora.bairro && !/^MG$/.test(fora.bairro)) poe("bairro", fora.bairro, fora.i, fora.f); return fora.nome; }

  // Bairro de BH: o nome precisa vir depois de "bairro", "no", "em"... ou estar no título.
  const regioes = new Set(["barreiro", "pampulha", "venda nova", "centro", "lagoa", "serra", "uniao", "vitoria"]);
  const acha = [];
  for (const b of nomesDeBairro) {
    const esc = b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    for (const m of n.matchAll(new RegExp(`(?<![a-z0-9])${esc}${FIM}`, "g"))) {
      const antes = n.slice(Math.max(0, m.index - 28), m.index), depois = n.slice(m.index + b.length, m.index + b.length + 22);
      if (acha.some((x) => m.index >= x.i && m.index < x.f)) continue;              // já coberto por um nome maior
      if (/(?:rua|av|avenida|r\.|av\.|alameda|praca|igreja|escola|colegio|hospital|shopping|padaria|supermercado|estacao|perto do|proximo a[o]?|ao lado d[oa]|edificio|ed\.|residencial|conjunto|construtora|chamar|falar com|tratar com)\s(?:d[aeo]s?\s)?$/.test(antes)) continue;
      const forte = /(?:bairro|bairro:|b\.|bairro d[oa]|regiao d[oa]|localizad[oa] n[oa])\s$/.test(antes), cidadeJunto = /^\s?[-,/–(|]\s?(?:belo horizonte|bh)\b/.test(depois) || /(?:belo horizonte|\bbh)(?:\s?[-/]\s?mg)?\s?[-,–|:/]\s?$/.test(antes);
      const liga = /(?:^|[^a-z])(?:no|na|nos|nas|em|do|da)\s$/.test(antes), noTitulo = m.index < fimTitulo;
      const maiuscula = /[A-ZÀ-Ú]/.test(texto[m.index]);
      const comum = regioes.has(b) || b.length < 6;
      if (!(forte || cidadeJunto || (liga && (!comum || noTitulo)) || (noTitulo && !comum) || (noTitulo && comum && maiuscula && /(?:[-–,|(]\s?|\s)$/.test(antes)))) continue;
      acha.push({ b, i: m.index, f: m.index + b.length, p: (forte ? 5 : 0) + (cidadeJunto ? 5 : 0) + (liga ? 2 : 0) + (noTitulo ? 2 : 0) - (regioes.has(b) ? 4 : 0) });
    }
  }
  acha.sort((a, b) => b.p - a.p || a.i - b.i);

  // Outras cidades: "bairro X" ou "Contagem, Cabral".
  const livre = texto.match(/[Bb](?:airro|AIRRO) ?:? +((?:[A-ZÀ-Ú0-9][\wÀ-ú']*|d[aeo]s?)(?: (?:[A-ZÀ-Ú0-9][\wÀ-ú']*|d[aeo]s?|II|III)){0,4})/);
  const colado = cidade && texto.slice(cf, cf + 46).match(/^ ?, ?((?:[A-ZÀ-Ú][\wÀ-ú']*)(?: (?:[A-ZÀ-Ú][\wÀ-ú']*|d[aeo]s?)){0,4})/);
  const antesDaCidade = cidade && texto.slice(Math.max(0, ci - 44), ci).match(/((?:[A-ZÀ-Ú][\wÀ-ú']*)(?: (?:[A-ZÀ-Ú][\wÀ-ú']*|d[aeo]s?)){0,3}) ?[-,–] ?$/);
  const serve = (s) => s && !/^(mg|minas|brasil|cep|regiao|centro sul)\b/.test(simples(s)) && !cidadeDe(s) && !/\b(quartos?|venda|casa|apartamento|lote|vaga|r\$)\b/.test(simples(s));

  if (cidade) poe("cidade", cidade, ci, cf);
  if ((!cidade || cidade === "Belo Horizonte") && acha[0]) {
    const x = acha[0];
    poe("bairro", bairroBH(x.b).nome, x.i, x.f);
    if (!cidade && x.p >= 2) poe("cidade", "Belo Horizonte", x.i, x.f);
    poe("regiao", bairroBH(x.b).regiao, x.i, x.f);
  } else {
    const op = [livre, colado, antesDaCidade].find((m) => m && serve(m[1]));
    if (op) { const i = texto.indexOf(op[1]); poe("bairro", op[1].trim(), i, i + op[1].length); }
  }
  void regiaoDe;
}

// Mensagem que a página "Quero vender meu imóvel" monta. Vem pronta, então não há o que adivinhar.
export const CABECALHO = "QUERO VENDER MEU IMÓVEL";
function lerPagina(texto, n) {
  if (!n.includes(simples(CABECALHO)) || !/\n\s*tipo:/.test(n)) return null;
  const pega = (r) => { const m = texto.match(new RegExp(`^\\s*${r}:\\s*(.+)$`, "mi")); const v = m?.[1].trim(); return !v || /^n[ãa]o informado$/i.test(v) ? null : v; };
  const inteiro = (r) => { const v = pega(r)?.replace(/\D/g, ""); return v ? parseInt(v, 10) : null; };
  const c = { tipo: pega("Tipo"), cidade: pega("Cidade"), bairro: pega("Bairro"), quartos: inteiro("Quartos"), vagas: inteiro("Vagas"), area: inteiro("Área"), preco: inteiro("Preço"), nome: pega("Nome"), telefone: pega("WhatsApp")?.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "") ?? null };
  c.regiao = c.cidade && c.bairro ? regiaoDe(c.cidade, c.bairro) : null;
  const campos = Object.fromEntries(Object.entries(c).filter(([, v]) => v != null));
  const sou = simples(pega("Sou") ?? "");
  const quando = pega("Enviado em");
  return {
    campos, itens: {}, notas: [], trechos: Object.fromEntries(Object.keys(campos).map((k) => [k, "Preenchido pelo proprietário"])),
    pagina: { sou: /don/.test(sou) ? "dono" : /corretor/.test(sou) ? "corretor" : sou ? "parente" : null, guardar: /^sim/i.test(pega("Autorizo guardar e me procurar") ?? ""), mostrar: /^sim/i.test(pega("Autorizo mostrar a clientes") ?? ""), quando },
  };
}
