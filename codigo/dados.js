// Mudanças nos dados guardados: guardar, juntar, recalcular e apagar.
import { quemAnuncia } from "./anunciante.js";
import { sinaisDeGolpe } from "./golpe.js";
import { compara, gemeoMaisCaro, mesmoContato, brl, vivo } from "./regras.js";
import { regiaoDe } from "./lugares.js";

export const agora = () => new Date().toISOString();
export const codigo = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
export const estadoNovo = (nome = "") => ({ versao: 1, segredo: codigo("s") + codigo(""), ajustes: { nome, responsavel: null, ultimaCopia: null, criadoEm: agora() }, imoveis: [], clientes: [], busca: null, aberta: null, rascunho: null, naoProcurar: [], exclusoes: [] });
export const reais = (e) => e.imoveis.filter((x) => !x.soComparar);
export const temExemplo = (e) => e.imoveis.some((x) => x.exemplo) || e.clientes.some((x) => x.exemplo);
export const anota = (im, tipo, texto) => { im.historico.push({ quando: agora(), tipo, texto }); im.mexidoEm = agora(); };

// O que depende dos outros imóveis: telefone repetido, preço fora da curva e anúncio copiado.
export function avalia(im, e) {
  const l = reais(e), n = mesmoContato(im.contato?.telefone, l, im.id);
  im.quem = im.quemTexto.tipo !== "corretor" && n >= 3 ? { tipo: "corretor", motivo: `O mesmo telefone aparece em ${n} imóveis.` } : im.quemTexto;
  im.golpe = sinaisDeGolpe({ base: im.golpeTexto, comparacao: compara(im, e.imoveis), gemeo: gemeoMaisCaro(im, l) });
  return im;
}
export function recalcula(e) {
  const l = reais(e);
  for (const im of l) im.golpe = sinaisDeGolpe({ base: im.golpeTexto });
  for (const im of l) avalia(im, e);
  return e;
}

const CAMPOS = ["tipo", "cidade", "bairro", "preco", "area", "terreno", "quartos", "suites", "banheiros", "vagas", "condominio", "iptu", "financia"];
// v: valores conferidos na tela. r: o que foi lido do anúncio.
export function montar(v, r) {
  const texto = [r.texto, r.reforco].filter(Boolean).join("\n");
  const q = quemAnuncia({ texto, link: r.link, direto: r.direto && v.site === "OLX", pagina: r.pagina });
  const g = sinaisDeGolpe({ texto, campos: { telefone: v.telefone }, notas: v.preco ? r.notas.filter((x) => x.tipo !== "precoParcial") : r.notas });
  const t = agora(), im = { id: codigo("i"), situacao: "novo", itens: v.itens, contato: { nome: v.nome, telefone: v.telefone, papel: null, confirmadoEm: null }, quemTexto: { tipo: q.tipo, motivo: q.motivo }, recusa: q.recusa, golpeTexto: g.sinais,
    anuncios: [{ fonte: r.origem.fonte, site: v.site ?? r.origem.site, link: r.link?.link ?? null, vistoEm: t, como: r.origem.como, preco: v.preco }], historico: [{ quando: t, tipo: "situacao", texto: "Guardado" }], criadoEm: t, mexidoEm: t };
  for (const c of CAMPOS) im[c] = v[c] ?? null;
  im.regiao = regiaoDe(im.cidade, im.bairro);
  if (r.pagina) im.consentimentos = { guardar: r.pagina.guardar ? r.pagina.quando ?? t : null, mostrar: r.pagina.mostrar ? r.pagina.quando ?? t : null };
  return im;
}
export function corrigir(im, v) {
  for (const c of CAMPOS) im[c] = v[c] ?? null;
  im.itens = v.itens; im.regiao = regiaoDe(im.cidade, im.bairro);
  im.contato.nome = v.nome; im.contato.telefone = v.telefone;
  if (im.preco) im.golpeTexto = im.golpeTexto.filter((s) => !/entrada ou parcela/.test(s.titulo));
  im.mexidoEm = agora();
}
// Junta um anúncio novo no imóvel que já existe.
export function juntar(velho, novo) {
  const a = novo.anuncios[0], igual = velho.anuncios.find((x) => x.link && x.link === a.link);
  if (igual) Object.assign(igual, { vistoEm: a.vistoEm, preco: a.preco ?? igual.preco }); else velho.anuncios.unshift(a);
  if (novo.preco && velho.preco && novo.preco !== velho.preco) { anota(velho, "anotacao", `Preço mudou de ${brl(velho.preco)} para ${brl(novo.preco)}`); velho.preco = novo.preco; }
  for (const c of CAMPOS) velho[c] ??= novo[c];
  velho.itens = { ...novo.itens, ...velho.itens };
  velho.contato.nome ??= novo.contato.nome; velho.contato.telefone ??= novo.contato.telefone; velho.recusa ??= novo.recusa;
  for (const s of novo.golpeTexto) if (!velho.golpeTexto.some((x) => x.titulo === s.titulo)) velho.golpeTexto.push(s);
  if (velho.quemTexto.tipo === "duvida" || novo.quemTexto.tipo === "corretor") velho.quemTexto = novo.quemTexto;
  velho.mexidoEm = agora();
  return velho;
}

// Apagar uma pessoa: nome, telefone, links e conversas somem. Ficam bairro, tipo, área e preço, para comparar valores.
export const semPessoa = (im) => ({ id: im.id, soComparar: true, ...(im.exemplo && { exemplo: true }), tipo: im.tipo, cidade: im.cidade, regiao: im.regiao, bairro: im.bairro, preco: im.preco, area: im.area, quartos: im.quartos, itens: {}, anuncios: [], historico: [], contato: {}, situacao: "perdido", quem: { tipo: "duvida", motivo: "" }, quemTexto: { tipo: "duvida", motivo: "" }, golpeTexto: [], criadoEm: im.criadoEm });
export function apagarImoveis(e, ids, por) {
  let n = 0;
  e.imoveis = e.imoveis.map((im) => (ids.includes(im.id) && !im.soComparar ? (n++, semPessoa(im)) : im)).filter((im) => !im.soComparar || (im.preco && im.area && im.bairro && im.golpe?.nivel !== "alto"));
  if (n) e.exclusoes.push({ quando: agora(), por, quantos: n });
  return n;
}
// Contato parado há 6 meses some sozinho.
export function limpeza(e, quando = Date.now()) {
  const velhos = reais(e).filter((im) => !im.exemplo && im.situacao !== "captado" && im.situacao !== "visita" && quando - new Date(im.mexidoEm).getTime() > 183 * 864e5).map((im) => im.id);
  return velhos.length ? apagarImoveis(e, velhos, "prazo") : 0;
}
export const retornos = (e, ate) => reais(e).filter((im) => vivo(im) && im.retorno && new Date(im.retorno.quando) <= ate).sort((a, b) => a.retorno.quando.localeCompare(b.retorno.quando));
export const fimDoDia = () => { const d = new Date(); d.setHours(23, 59, 59, 999); return d; };
