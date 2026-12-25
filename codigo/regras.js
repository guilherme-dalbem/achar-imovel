// Contas do site: compatibilidade, preço por m², repetidos, filtro dos guardados e mensagem.
import { simples, bairroBH, REGIOES } from "./lugares.js";
import { ITENS } from "./leitor.js";
import { pareceDono } from "./anunciante.js";

export const MINIMO = 75;             // nota a partir da qual o site avisa
export const brl = (v) => (v == null ? "não informado" : "R$\u00a0" + Math.round(v).toLocaleString("pt-BR"));
export const TIPOS = ["Apartamento", "Casa", "Cobertura", "Lote", "Sítio ou chácara", "Comercial"];
export const PAGAMENTOS = { avista: "À vista", financiamento: "Financiamento", fgts: "Financiamento com FGTS" };
export const nomeItem = (k) => (k === "vaga" ? "vaga" : ITENS[k][0].toLowerCase());
const junta = (l) => (l.length > 1 ? l.slice(0, -1).join(", ") + " e " + l.at(-1) : l[0] ?? "");

export function nomeImovel(im, { cidade = true } = {}) {
  const t = im.tipo ?? "Imóvel";
  if (im.bairro) return `${t} no bairro ${im.bairro}${cidade && im.cidade && im.cidade !== "Belo Horizonte" ? ", " + im.cidade : ""}`;
  return im.cidade ? `${t} em ${im.cidade}` : t;
}
const pl = (v, um, mais) => `${v} ${v === 1 ? um : mais}`;
export const resumo = (im) => [
  im.area ? `${String(im.area).replace(".", ",")} m²` : im.terreno ? `terreno de ${im.terreno} m²` : "área não informada",
  im.tipo === "Lote" ? null : im.quartos == null ? "quartos não informados" : pl(im.quartos, "quarto", "quartos"),
  im.tipo === "Lote" ? null : im.vagas == null ? "vaga não informada" : im.vagas === 0 ? "sem vaga" : pl(im.vagas, "vaga", "vagas"),
].filter(Boolean).join(", ");

const mesmo = (a, b) => a && b && simples(a) === simples(b);
export const noLugar = (im, cidade, local) => (!cidade || mesmo(im.cidade, cidade)) && (!local || mesmo(im.bairro, local) || mesmo(im.regiao, local));
const tem = (im, k) => (k === "vaga" ? (im.vagas == null ? null : im.vagas > 0) : k === "suite" && im.suites ? true : im.itens?.[k] ?? null);

export function compat(im, cl) {
  let nota = 0, incerto = 0; const atende = [], falta = [], saber = [];
  // Bairro ou região 30, preço 30, tipo 15, quartos 15, pagamento 10. O que não se sabe vale 0 e entra em "incerto".
  const conta = (pontos, v, sim, nao, pergunta) => { if (v == null) { incerto += pontos; saber.push(pergunta); } else if (v) { nota += pontos; if (sim) atende.push(sim); } else falta.push(nao); };
  const quero = cl.locais?.length;
  const lugar = quero ? (cl.locais.some((l) => noLugar(im, cl.cidade, l)) ? true : !im.bairro && (!im.cidade || mesmo(im.cidade, cl.cidade)) ? null : false) : im.cidade ? mesmo(im.cidade, cl.cidade) : null;
  conta(30, lugar, quero ? "bairro" : "cidade", im.cidade && !mesmo(im.cidade, cl.cidade) ? "fica em outra cidade" : "fica em outro bairro", quero ? "o bairro" : "a cidade");
  if (im.preco > cl.precoMaximo && im.preco <= cl.precoMaximo * 1.05) { nota += 15; falta.push("passa um pouco do preço máximo"); }
  else conta(30, im.preco == null ? null : im.preco <= cl.precoMaximo, "preço", "passa do preço máximo", "o preço");
  conta(15, !cl.tipos?.length ? true : im.tipo ? cl.tipos.includes(im.tipo) || (im.tipo === "Cobertura" && cl.tipos.includes("Apartamento")) : null, "tipo", `é ${im.tipo?.toLowerCase()}, e o pedido é ${junta((cl.tipos ?? []).map((t) => t.toLowerCase()))}`, "o tipo");
  conta(15, !cl.quartos ? true : im.quartos == null ? null : im.quartos >= cl.quartos, cl.quartos ? "quartos" : "", `tem ${pl(im.quartos, "quarto", "quartos")}, e o pedido é ${cl.quartos}`, "quantos quartos tem");
  conta(10, cl.pagamento === "avista" ? true : im.financia ?? null, cl.pagamento === "avista" ? "pagamento" : "financiamento", "não aceita financiamento", "se aceita financiamento");

  // O indispensável é trava, não soma pontos.
  let resultado = nota >= MINIMO ? "recomendado" : nota + incerto >= MINIMO ? "confirmar" : "abaixo";
  for (const k of cl.indispensaveis ?? []) {
    const v = tem(im, k);
    if (v == null) { saber.push(`se tem ${nomeItem(k)}`); if (resultado === "recomendado") resultado = "confirmar"; }
    else if (!v) { falta.push(`não tem ${nomeItem(k)}`); resultado = "nao"; }
    else atende.push(nomeItem(k));
  }
  if (im.recusa) resultado = "recusa";
  else if (im.golpe?.nivel === "alto") resultado = "golpe";
  const partes = [atende.length ? `Atende ${junta(atende)}` : "", falta.length ? junta(falta) : "", saber.length ? `falta saber ${junta(saber)}` : ""].filter(Boolean);
  if (!falta.length && !saber.length) partes[0] = `Atende tudo: ${junta(atende)}`;
  const frase = partes.join("; ") + ".";
  return { nota, resultado, frase: frase[0].toUpperCase() + frase.slice(1) };
}

const VIVOS = ["novo", "contatei", "visita", "captado"];
export const vivo = (im) => VIVOS.includes(im.situacao);
export function combinam(im, clientes) {
  return clientes.map((cl) => ({ cl, ...compat(im, cl) })).filter((x) => x.resultado === "recomendado" || x.resultado === "confirmar").sort((a, b) => b.nota - a.nota);
}

// Preço por m²: mediana dos parecidos (mesmo bairro e tipo, área até 30% diferente, até 1 quarto a mais ou a menos, 12 meses).
export function compara(im, todos, agora = Date.now()) {
  if (!im.preco || !im.area || !im.bairro) return { n: 0, falta: true };
  const base = todos.filter((o) => o.id !== im.id && o.preco && o.area && mesmo(o.bairro, im.bairro) && mesmo(o.cidade, im.cidade) && o.tipo === im.tipo && o.golpe?.nivel !== "alto"
    && Math.abs(o.area - im.area) <= im.area * 0.3 && (im.quartos == null || o.quartos == null || Math.abs(o.quartos - im.quartos) <= 1)
    && agora - new Date(o.criadoEm).getTime() < 366 * 864e5).map((o) => o.preco / o.area).sort((a, b) => a - b);
  const m2 = im.preco / im.area, n = base.length;
  if (n < 5) return { n, m2 };
  const mediana = n % 2 ? base[(n - 1) / 2] : (base[n / 2 - 1] + base[n / 2]) / 2;
  return { n, m2, mediana, dif: ((m2 - mediana) / mediana) * 100 };
}

// Mesmo link: é o mesmo anúncio. Telefone igual ou medidas iguais no mesmo bairro: pergunta antes de juntar.
export const bate = (a, b) => a == null || b == null || a === b;   // o que falta num dos anúncios não separa os dois
export function repetido(im, todos) {
  const links = (im.anuncios ?? []).map((a) => a.link).filter(Boolean);
  const outros = todos.filter((o) => o.id !== im.id);
  const igual = outros.find((o) => o.anuncios.some((a) => a.link && links.includes(a.link)));
  if (igual) return { im: igual, certeza: true };
  const parece = outros.find((o) => {
    if (!mesmo(o.bairro, im.bairro) || (o.tipo && im.tipo && o.tipo !== im.tipo)) return false;
    const fone = o.contato?.telefone && o.contato.telefone.slice(-8) === im.contato?.telefone?.slice(-8);
    const medidas = o.area && im.area && Math.abs(o.area - im.area) <= 2 && bate(o.quartos, im.quartos) && bate(o.vagas, im.vagas);
    const preco = o.preco && im.preco && Math.abs(o.preco - im.preco) <= im.preco * 0.05;
    const soLink = [[o, im], [im, o]].some(([x, y]) => x.preco == null && x.area == null && !x.contato?.telefone && x.anuncios?.some((l) => l.link) && !y.anuncios?.some((l) => l.link))
      && Math.abs(new Date(o.criadoEm) - new Date(im.criadoEm ?? Date.now())) < 864e5 && o.quartos != null && o.quartos === im.quartos;
    return soLink || (fone && (medidas || preco || !im.area)) || (medidas && preco && !(o.contato?.telefone && im.contato?.telefone && !fone));
  });
  return parece ? { im: parece, certeza: false } : null;
}
// Mesmo imóvel, outro telefone e bem mais barato: jeito de anúncio copiado.
export function gemeoMaisCaro(im, todos) {
  const o = todos.find((o) => o.id !== im.id && im.bairro && mesmo(o.bairro, im.bairro) && o.tipo === im.tipo && o.area && im.area && Math.abs(o.area - im.area) <= 1 && o.quartos === im.quartos
    && o.preco && im.preco && im.preco <= o.preco * 0.85 && o.contato?.telefone && im.contato?.telefone && o.contato.telefone.slice(-8) !== im.contato.telefone.slice(-8));
  return o ? `${nomeImovel(o)}, ${brl(o.preco)}` : null;
}
export const mesmoContato = (telefone, todos, fora) => (telefone ? todos.filter((o) => o.id !== fora && o.contato?.telefone?.slice(-8) === telefone.slice(-8)).length + 1 : 1);

// Filtro da busca aplicado ao que já está guardado. O que o anúncio não informa não elimina.
export function passa(im, f) {
  const ok = (v, teste) => v == null || teste(v);
  if (!vivo(im) || !noLugar(im, f.cidade, f.local)) return false;
  if (f.tipo && im.tipo && im.tipo !== f.tipo && !(f.tipo === "Apartamento" && im.tipo === "Cobertura")) return false;
  if (f.quartos && !ok(im.quartos, (v) => (f.quartos >= 5 ? v >= 5 : v === f.quartos))) return false;
  if (f.ate && !ok(im.preco, (v) => v <= f.ate)) return false;
  if (f.de && !ok(im.preco, (v) => v >= f.de)) return false;
  if (f.vagas && !ok(im.vagas, (v) => v >= f.vagas)) return false;
  if (f.banheiros && !ok(im.banheiros, (v) => v >= f.banheiros)) return false;
  if (f.areaDe && !ok(im.area, (v) => v >= f.areaDe)) return false;
  if (f.areaAte && !ok(im.area, (v) => v <= f.areaAte)) return false;
  if (f.iptuAte && !ok(im.iptu, (v) => v <= f.iptuAte)) return false;
  return (f.itens ?? []).every((k) => tem(im, ITEM_DO_FILTRO[k] ?? k) !== false);
}
export const ITEM_DO_FILTRO = { piscinaPredio: "piscina", academiaPredio: "academia", festasPredio: "festas" };
// Por que um anúncio lido foge da última busca.
export function foraDaBusca(im, f) {
  if (!f) return [];
  const r = [];
  if (f.cidade && im.cidade && !mesmo(f.cidade, im.cidade)) r.push(`fica em ${im.cidade}`);
  else if (f.local && im.bairro && !noLugar(im, f.cidade, f.local)) r.push(`fica no bairro ${im.bairro}`);
  if (f.ate && im.preco > f.ate) r.push(`custa ${brl(im.preco)}`);
  if (f.quartos && im.quartos != null && (f.quartos >= 5 ? im.quartos < 5 : im.quartos !== f.quartos)) r.push(`tem ${pl(im.quartos, "quarto", "quartos")}`);
  if (f.tipo && im.tipo && !passa({ ...im, situacao: "novo", cidade: f.cidade, bairro: f.local, preco: null, quartos: null, vagas: null, banheiros: null, area: null, iptu: null, itens: {} }, f)) r.push(`é ${im.tipo.toLowerCase()}`);
  if (f.vagas && im.vagas != null && im.vagas < f.vagas) r.push(im.vagas ? `tem ${pl(im.vagas, "vaga", "vagas")}` : "não tem vaga");
  return r;
}
export const visiveis = (lista, { todos = false, suspeitos = false } = {}) => lista.filter((im) => (todos || pareceDono(im)) && (suspeitos || im.golpe?.nivel !== "alto"));

export const ondeFica = (local) => ({ Barreiro: "no Barreiro", Pampulha: "na Pampulha", "Venda Nova": "em Venda Nova" })[local] ?? (local in REGIOES ? `na região ${local}` : `no bairro ${local}`);
export function tituloBusca(f) {
  const q = f.quartos ? (f.quartos >= 5 ? "5 quartos ou mais" : pl(f.quartos, "quarto", "quartos")) : "";
  const t = f.tipo ?? (q ? "" : "Imóveis");
  const onde = f.local ? ondeFica(f.local) : `em ${f.cidade}`;
  return [[t, q].filter(Boolean).join(" de "), onde].filter(Boolean).join(" ") + (f.ate ? `, até ${brl(f.ate)}` : "");
}

// WhatsApp. Sem corretor responsável, só pergunta se ainda está à venda. Cliente só entra se existir um cadastrado que combina.
export function mensagem(im, { nome = "", responsavel = null, clientes = [] }) {
  const oi = im.contato?.nome ? `Olá, ${im.contato.nome.split(" ")[0]}!` : "Olá!";
  const que = { Apartamento: "do apartamento", Casa: "da casa", Cobertura: "da cobertura", Lote: "do lote" }[im.tipo] ?? "do imóvel";
  const imv = `${que}${im.quartos && im.tipo !== "Lote" ? ` de ${pl(im.quartos, "quarto", "quartos")}` : ""}${im.bairro ? ` no bairro ${im.bairro}` : im.cidade ? ` em ${im.cidade}` : ""}`;
  const eu = nome ? `Meu nome é ${nome}${responsavel ? ` e trabalho com ${responsavel.nome} (CRECI ${responsavel.creci})` : ""}. ` : "";
  const cliente = responsavel && clientes.some((c) => c.resultado === "recomendado") ? " Temos uma pessoa procurando um imóvel assim." : "";
  const saida = responsavel ? " Se preferir não falar com corretor, é só me avisar." : "";
  return `${oi} ${eu}Vi seu anúncio ${imv}. Ainda está à venda?${cliente}${saida}`;
}
export const zap = (telefone, texto) => { const t = telefone.replace(/\D/g, ""); return `https://wa.me/55${t.length < 10 ? "31" + t : t}?text=${encodeURIComponent(texto)}`; };
export function foneBonito(t) {
  if (!t) return "não informado";
  const d = t.length >= 10 ? `(${t.slice(0, 2)}) ` : "", r = t.length >= 10 ? t.slice(2) : t;
  return d + r.slice(0, -4) + "-" + r.slice(-4);
}
export const foneTela = (t) => foneBonito(t).replace(/ /g, "\u00a0").replace("-", "\u2011");   // não quebra no meio da linha
export { bairroBH };
