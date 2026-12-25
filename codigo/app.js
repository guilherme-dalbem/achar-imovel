// Início do site: abre o cofre, troca de tela e trata os toques.
import { h, mascara, numero } from "./pecas.js";
import { cofre, codigoDoTelefone, SESSAO } from "./cofre.js";
import { sugestoes, REGIOES, simples } from "./lugares.js";
import { ITENS } from "./leitor.js";
import * as T from "./telas.js";
import * as D from "./dados.js";
import { repetido, zap, nomeImovel, bate } from "./regras.js";
import { completa } from "./leitor.js";
import { REGIOES_NA_OLX } from "./fontes/olx.js";
import { colado } from "./fontes/colado.js";
import { print } from "./fontes/print.js";
import { queroVender } from "./fontes/quero-vender.js";
import { exemplos, ANUNCIO_TESTE } from "./exemplos.js";

const caixaDaTela = document.getElementById("app"), recado = document.getElementById("recado");
const a = { e: null, filtro: { ...T.FILTRO_VAZIO }, rasc: null, arg: "", colado: "", previa: document.documentElement.hasAttribute("data-previa"), android: /android/i.test(navigator.userAgent), instalar: false, raiz: new URL("./", location.href).href.split("#")[0], instalado: matchMedia("(display-mode: standalone)").matches };
const im = (id) => a.e?.imoveis.find((x) => x.id === id && !x.soComparar), cl = (id) => a.e?.clientes.find((x) => x.id === id);

const ROTAS = {
  inicio: () => T.inicio(a), achar: () => T.achar(a), anuncios: () => T.anuncios(a), suspeitos: () => T.suspeitos(a), adicionar: () => T.adicionar(a), lendo: () => T.lendo(a), conferir: () => T.conferir(a),
  salvo: (id) => im(id) && T.salvo(a, im(id)), ficha: (id) => im(id) && T.ficha(a, im(id)), mensagem: (id) => im(id) && T.escrever(a, im(id)), contato: (id) => im(id) && T.contato(a, im(id)), perdi: (id) => im(id) && T.perdi(a, im(id)), captado: (id) => im(id) && T.captado(a, im(id)), corrigir: (id) => im(id) && T.corrigir(a, im(id)),
  imoveis: () => T.imoveis(a), buscar: () => T.buscar(a), resultado: (id) => cl(id) && T.resultado(a, cl(id)), clientes: () => T.clientes(a), cliente: (id) => (id ? cl(id) && T.cliente(a, cl(id)) : T.cliente(a)),
  ajustes: () => T.ajustes(a), corretor: () => T.corretor(a), copia: () => T.copia(a), trocarSenha: () => T.trocarSenha(a), apagar: (id) => (id ? im(id) && T.apagar(a, im(id)) : T.apagar(a)), apagarTudo: () => T.apagarTudo(a), restaurar: () => T.restaurar(a), comecar: () => T.comecar(a),
};
const partes = () => { const t = decodeURIComponent(location.hash.slice(1)) || "inicio", i = t.indexOf("-"); return i < 0 ? [t, ""] : [t.slice(0, i), t.slice(i + 1)]; };
const vai = (r) => { if (location.hash === "#" + r) mostra(); else location.hash = r; };
const troca = (r) => { history.replaceState(null, "", "#" + r); mostra(); };        // sem voltar para a tela anterior
let onde = "";

function mostra() {
  let [rota, arg] = partes(), html;
  a.arg = arg; a.temCofre = cofre.existe();
  if (!a.e) html = rota === "restaurar" ? T.restaurar(a) : rota === "esqueci" && a.temCofre ? T.esqueci() : a.temCofre ? T.entrar() : T.criarSenha();
  else {
    if (["anuncios", "imoveis", "resultado", "suspeitos", "inicio", "buscar"].includes(rota)) a.veioDe = rota === "anuncios" ? "anuncios" : rota === "resultado" ? `resultado-${arg}` : "imoveis";
    html = ROTAS[rota]?.(arg) || T.naoAchei();
    cofre.renova();
  }
  const nova = rota + arg + !!a.e;
  caixaDaTela.innerHTML = `${a.e && D.temExemplo(a.e) ? '<div class="faixa">Exemplo com dados fictícios</div>' : ""}${html}`;
  const t = caixaDaTela.querySelector("h1");
  document.title = t && rota !== "inicio" ? `${t.textContent} · Achar Imóvel` : "Achar Imóvel";
  if (nova !== onde) { scrollTo(0, 0); if (onde) t?.focus({ preventScroll: true }); }
  onde = nova;
  if (rota === "contato") prazoMudou();
}
let some;
const diz = (texto) => { recado.textContent = texto; recado.classList.add("vale"); clearTimeout(some); some = setTimeout(() => recado.classList.remove("vale"), 3200); };
async function salva(texto) {
  D.recalcula(a.e);
  const ok = await cofre.salvar(a.e);
  if (!ok) diz("Este navegador não deixou guardar. Os dados somem ao fechar."); else if (texto !== null) diz(texto ?? "Salvo");
}

// ---------- ler anúncios ----------
const TRES_HORAS = 3 * 36e5;
const origemRecente = () => (a.e.aberta && Date.now() - a.e.aberta.quando < TRES_HORAS ? a.e.aberta : null);
// O rascunho fica guardado (com senha) porque o Android recarrega o site a cada Compartilhar e quando falta memória.
function poeRascunho(r) { a.rasc = r; const { previo, ...guarda } = r ?? {}; a.e.rascunho = r ? { ...guarda, quando: Date.now() } : null; }
const avaliaRascunho = (r) => { r.previo = D.avalia(D.montar({ ...r.campos, itens: r.itens, site: r.origem.site, telefone: r.campos.telefone ?? null, nome: r.campos.nome ?? null }, r), a.e); return r; };
// Primeiro o link, depois o print (ou o contrário): se nada briga, é o mesmo anúncio e um completa o outro.
function juntaComRascunho(novo) {
  const v = a.e.rascunho, s = (x) => (typeof x === "string" ? simples(x) : x);
  if (!v || Date.now() - v.quando > TRES_HORAS || v.aMao || v.pagina || novo.pagina || (v.link && novo.link && v.link.link !== novo.link.link)) return novo;
  const CONTA = ["tipo", "cidade", "bairro", "quartos", "vagas", "area", "preco", "telefone"], x = v.campos, y = novo.campos;
  if (CONTA.some((c) => !bate(s(x[c]) || null, s(y[c]) || null))) return novo;
  const iguais = CONTA.filter((c) => c !== "cidade" && x[c] && y[c]).length, igualLink = !!v.link && v.link.link === novo.link?.link;
  if (!igualLink && !v.link === !novo.link && iguais < 3) return novo;   // dois prints soltos precisam ter mais coisa em comum
  return { ...completa(novo, { ...v, quando: undefined }), juntou: v.link && !novo.link ? "link" : "print", sozinho: novo };
}
function preparaRascunho(lido, extra = {}) {
  const rec = origemRecente(), origem = colado.daFonte(lido);
  if (extra.veioDePrint && !lido.link && !lido.pagina) Object.assign(origem, { fonte: rec?.fonte ?? "print", site: rec?.site ?? "Print", como: "print" });
  else if (origem.fonte === "texto" && rec) Object.assign(origem, { fonte: rec.fonte, site: rec.site });
  poeRascunho(avaliaRascunho({ ...lido, ...extra, origem, direto: !!rec?.direto })); a.juntei = false;
  return a.rasc;
}
async function lerEntrada(texto, arquivos, titulo = "") {
  if (arquivos.length) {
    troca("lendo");
    try {
      const partesLidas = await print.ler(arquivos, (p) => { const b = document.getElementById("barra"), t = document.getElementById("barra-texto"); if (b) b.style.width = `${Math.max(4, Math.round(p * 100))}%`; if (t && p > 0) t.textContent = `Lendo o print: ${Math.round(p * 100)}%`; });
      if (!partesLidas[0].trim() && !texto.trim()) throw new Error("vazio");
      preparaRascunho(juntaComRascunho(colado.lerPrint(partesLidas, [titulo, texto].filter(Boolean).join("\n"))), { veioDePrint: true });
    } catch (erro) { console.warn("print", erro); a.colado = texto; troca("adicionar"); diz("Não consegui ler o print. Cole o texto ou preencha à mão."); return; }
  } else preparaRascunho(juntaComRascunho(colado.ler(texto, titulo)));
  await bloqueados(); await cofre.salvar(a.e);
  a.colado = ""; troca("conferir");
}
async function bloqueados() { const f = a.rasc.campos.telefone; if (f && a.e.naoProcurar.includes(await codigoDoTelefone(f, a.e.segredo))) { a.rasc.previo.recusa = "Pediu para não ser procurado"; a.rasc.bloqueado = true; } }

// O que chega pelo Compartilhar do Android fica guardado pelo sw.js até ser lido aqui.
async function recebido() {
  if (!("caches" in window)) return false;
  try {
    const c = await caches.open("recebido"), t = await c.match("texto");
    if (!t) return false;
    const { titulo, texto, prints } = await t.json(), arq = [];
    for (let i = 0; i < prints; i++) { const r = await c.match(`print-${i}`); if (r) arq.push(await r.blob()); }
    await caches.delete("recebido");
    await lerEntrada(texto, arq, titulo);
    return true;
  } catch { return false; }
}

// ---------- formulários ----------
const erro = (form, texto) => { const e = form.querySelector(".erro"); if (e) { e.textContent = texto; e.hidden = false; e.scrollIntoView({ block: "center" }); } else diz(texto); };
const fone = (v) => { const d = String(v ?? "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "").replace(/^0/, ""); return d.length >= 8 ? d : null; };
const decimal = (v) => { const n = parseFloat(String(v ?? "").replace(/\./g, "").replace(",", ".")); return Number.isFinite(n) ? n : null; };
const deFiltro = (f) => ({ cidade: f.get("cidade"), local: f.get("local").trim(), tipo: f.get("tipo") || null, quartos: numero(f.get("quartos")), ate: numero(f.get("ate")), de: numero(f.get("de")), vagas: numero(f.get("vagas")), banheiros: numero(f.get("banheiros")), areaDe: numero(f.get("areaDe")), areaAte: numero(f.get("areaAte")), iptuAte: numero(f.get("iptuAte")), itens: [...new Set(f.getAll("itens"))], direto: f.has("direto"), semGolpe: f.has("semGolpe") });
function deImovel(f, antes = {}) {
  const itens = { ...Object.fromEntries(Object.entries(antes).filter(([, v]) => v === false)), ...Object.fromEntries(f.getAll("itens").map((k) => [k, true])) };
  return { tipo: f.get("tipo") || null, preco: numero(f.get("preco")), cidade: f.get("cidade") || null, bairro: f.get("bairro").trim() || null, quartos: numero(f.get("quartos")), vagas: numero(f.get("vagas")), area: decimal(f.get("area")), banheiros: numero(f.get("banheiros")), condominio: numero(f.get("condominio")), iptu: numero(f.get("iptu")),
    financia: { sim: true, nao: false }[f.get("financia")] ?? null, itens, telefone: fone(f.get("telefone")), nome: f.get("nome").trim() || null, site: f.get("site") };
}
const doId = () => im(partes()[1]);

const ENVIA = {
  async criarSenha(f, form) {
    if (f.get("senha").length < 6) return erro(form, "Use 6 números ou mais.");
    if (f.get("senha") !== f.get("senha2")) return erro(form, "As duas senhas estão diferentes.");
    a.e = D.estadoNovo(); await cofre.criar(f.get("senha"), a.e); navigator.storage?.persist?.().catch(() => {}); troca("comecar");
  },
  async entrar(f, form) { try { a.e = await cofre.abrir(f.get("senha")); await entrou(); } catch { form.reset(); erro(form, "Senha errada. Tente de novo."); } },
  async restaurar(f, form) {
    const t = await f.get("arquivo").text();
    if (!cofre.valida(t)) return erro(form, "Este arquivo não é uma cópia do Achar Imóvel.");
    try { a.e = await cofre.restaurar(t, f.get("senha")); diz("Cópia de volta"); await entrou("inicio"); } catch { erro(form, "Senha errada para esta cópia."); }
  },
  async comecar(f) { a.e.ajustes.nome = f.get("nome").trim(); if (f.has("exemplo")) poeExemplos(); await salva(null); if (!(await recebido())) troca("inicio"); },
  async buscar(f) { a.filtro = deFiltro(f); a.e.busca = { ...a.filtro }; await cofre.salvar(a.e); vai("anuncios"); },
  async ler(f, form) {
    const texto = f.get("texto").trim(), arq = f.getAll("prints").filter((x) => x.size);
    if (!texto && !arq.length) return erro(form, "Cole o link, o texto ou escolha um print.");
    await lerEntrada(texto, arq);
  },
  async salvarImovel(f) {
    const r = a.rasc, v = deImovel(f, r.itens), novo = D.montar({ ...v, site: v.site ?? r.origem.site }, r);
    novo.suites = v.suites ?? r.campos.suites ?? null; novo.terreno = r.campos.terreno ?? null;
    if (r.bloqueado) novo.recusa = "Pediu para não ser procurado";
    const rep = r.separado ? null : repetido(novo, D.reais(a.e));
    if (rep?.certeza) { a.juntei = true; D.juntar(rep.im, novo); poeRascunho(null); await salva(null); return troca(`salvo-${rep.im.id}`); }
    a.e.imoveis.push(novo); poeRascunho(null); await salva(null); troca(`salvo-${novo.id}`);
  },
  async corrigirImovel(f) { const x = doId(), v = deImovel(f, x.itens); D.corrigir(x, { ...v, suites: x.suites, terreno: x.terreno }); await salva(); troca(`ficha-${x.id}`); },
  async anotar(f) { const t = f.get("nota").trim(); if (!t) return; D.anota(doId(), "anotacao", t); await salva("Anotado"); mostra(); },
  async contato(f) {
    const x = doId(), papel = f.get("papel"), outro = f.get("outro"), prazo = f.get("prazo"), nota = f.get("nota").trim();
    if (prazo === "data" && !f.get("data")) return diz("Escolha o dia do retorno.");
    const QUEM = { dono: "Falei com o dono", parente: "Falei com parente ou procurador", corretor: "Quem atende é corretor", "": "Ninguém respondeu" };
    if (papel) Object.assign(x.contato, { papel, confirmadoEm: D.agora() });
    if (outro) x.contato.outroCorretor = outro;
    if (x.situacao === "novo") x.situacao = "contatei";
    x.retorno = null;
    if (prazo) {
      const d = new Date();
      if (prazo === "data") { const [y, m, dd] = f.get("data").split("-"), [hh, mm] = (f.get("hora") || "10:00").split(":"); d.setFullYear(+y, m - 1, +dd); d.setHours(+hh, +mm, 0, 0); } else { d.setDate(d.getDate() + +prazo); d.setHours(10, 0, 0, 0); }
      x.retorno = { quando: d.toISOString(), motivo: nota.slice(0, 120) };
    }
    D.anota(x, "contato", [QUEM[papel ?? ""] ?? "Contato", outro === "sim" ? "já tem outro corretor" : outro === "exclusivo" ? "tem corretor com exclusividade" : "", nota].filter(Boolean).join(". "));
    await salva(); troca(`ficha-${x.id}`);
  },
  async perdi(f) { const x = doId(); x.situacao = "perdido"; x.motivoPerda = f.get("motivo"); x.retorno = null; if (x.motivoPerda === "Era golpe" && !x.golpeTexto.some((s) => s.titulo === "Você marcou como golpe")) x.golpeTexto.push({ peso: 3, titulo: "Você marcou como golpe", trecho: "" }); D.anota(x, "situacao", `Perdido: ${x.motivoPerda}`); await salva(); troca(`ficha-${x.id}`); },
  async captado(f, form) {
    const x = doId();
    if (!f.has("confirmo")) return erro(form, "Marque que a autorização está assinada.");
    if (f.get("vale") <= f.get("assinada")) return erro(form, "A data final precisa ser depois da assinatura.");
    x.autorizacao = { assinadaEm: f.get("assinada"), valeAte: f.get("vale"), exclusiva: f.has("exclusiva"), responsavel: a.e.ajustes.responsavel.nome, creci: a.e.ajustes.responsavel.creci };
    x.situacao = "captado"; D.anota(x, "situacao", "Captado"); await salva("Captado"); troca(`ficha-${x.id}`);
  },
  async salvarCliente(f, form) {
    const id = partes()[1], v = { nome: f.get("nome").trim(), telefone: fone(f.get("telefone")), cidade: f.get("cidade"), locais: f.getAll("locais"), tipos: f.getAll("tipos"), precoMaximo: numero(f.get("precoMaximo")), quartos: numero(f.get("quartos")), indispensaveis: f.getAll("indispensaveis"), pagamento: f.get("pagamento") };
    const solto = f.get("bairroNovo").trim(); if (solto && !v.locais.includes(solto)) v.locais.push(solto);
    if (!v.precoMaximo) return erro(form, "Diga o preço máximo.");
    const x = cl(id) ?? { id: D.codigo("c"), criadoEm: D.agora() };
    Object.assign(x, v, { avisadoEm: f.has("avisei") ? x.avisadoEm ?? D.agora() : null });
    if (!cl(id)) a.e.clientes.push(x);
    await salva("Cliente salvo"); troca(`resultado-${x.id}`);
  },
  async nome(f) { a.e.ajustes.nome = f.get("nome").trim(); await salva(); mostra(); },
  async corretor(f, form) { const n = f.get("nome").trim(), c = f.get("creci").trim(); if (!/\d{3,}/.test(c)) return erro(form, "O CRECI precisa ter o número."); a.e.ajustes.responsavel = { nome: n, creci: c.replace(/^creci[\s-]*/i, ""), zap: fone(f.get("zap")) }; await salva(); troca("ajustes"); },
  async trocarSenha(f, form) {
    if (f.get("senha").length < 6) return erro(form, "Use 6 números ou mais.");
    if (f.get("senha") !== f.get("senha2")) return erro(form, "As duas senhas novas estão diferentes.");
    try { await cofre.abrir(f.get("atual")); } catch { return erro(form, "A senha atual está errada."); }
    await cofre.criar(f.get("senha"), a.e); diz("Senha trocada"); troca("ajustes");
  },
  procurar(f) { a.procura = f.get("q"); mostra(); },
  async apagarPessoa(f) {
    const ids = f.getAll("im"), cs = f.getAll("cl");
    if (f.has("nunca")) for (const id of ids) { const t = im(id)?.contato?.telefone; if (t) { const c = await codigoDoTelefone(t, a.e.segredo); if (!a.e.naoProcurar.includes(c)) a.e.naoProcurar.push(c); } }
    D.apagarImoveis(a.e, ids, "pedido"); a.e.clientes = a.e.clientes.filter((x) => !cs.includes(x.id));
    a.procura = ""; await salva("Apagado"); troca(partes()[1] ? "imoveis" : "ajustes");
  },
};
function poeExemplos() { const x = exemplos(); a.e.imoveis.push(...x.imoveis); a.e.clientes.push(...x.clientes); }

// ---------- toques ----------
const copiaTexto = async (t) => { try { await navigator.clipboard.writeText(t); return true; } catch { const c = document.createElement("textarea"); c.value = t; c.style.cssText = "position:fixed;opacity:0"; document.body.append(c); c.select(); const ok = document.execCommand("copy"); c.remove(); return ok; } };
let convite = null;
const ACAO = {
  limparFiltros() { a.filtro = { ...T.FILTRO_VAZIO }; mostra(); },
  semPiso() { a.filtro = { ...a.filtro, semGolpe: false }; mostra(); },
  aMao() { preparaRascunho(colado.ler(""), { aMao: true }); poeRascunho({ ...a.rasc, origem: { fonte: "manual", site: "Placa ou indicação", como: "" } }); vai("conferir"); },
  anuncioTeste() { document.getElementById("c-texto").value = ANUNCIO_TESTE; document.getElementById("c-texto").focus(); },
  async descartar() { poeRascunho(null); await cofre.salvar(a.e); diz("Descartado"); troca("adicionar"); },
  separado() { a.rasc.separado = true; poeRascunho(a.rasc); mostra(); },
  async soNovo() { const { origem, veioDePrint, sozinho } = a.rasc; preparaRascunho(sozinho, { veioDePrint }); if (sozinho.link) a.rasc.origem = origem; await cofre.salvar(a.e); mostra(); },
  async juntar() { const rep = repetido(a.rasc.previo, D.reais(a.e)); if (!rep) return; a.juntei = true; D.juntar(rep.im, avaliaRascunho(a.rasc).previo); poeRascunho(null); await salva(null); troca(`salvo-${rep.im.id}`); },
  async situacao(b) { const x = doId(), s = b.dataset.valor; x.situacao = s; if (s === "novo") x.motivoPerda = null; if (s === "vendido") x.retorno = null; D.anota(x, "situacao", T.SITUACOES[s]); await salva(); if (s === "contatei") vai(`contato-${x.id}`); else mostra(); },
  async retornoFeito() { const x = doId(); D.anota(x, "contato", `Retorno feito${x.retorno.motivo ? `: ${x.retorno.motivo}` : ""}`); x.retorno = null; await salva(); vai(`contato-${x.id}`); },
  async copiarMsg() { diz((await copiaTexto(document.getElementById("c-msg").value)) ? "Texto copiado" : "Não deu para copiar. Segure o dedo no texto."); },
  async buscarDoCliente(b) { const x = cl(partes()[1]); a.filtro = { ...T.FILTRO_VAZIO, cidade: x.cidade, local: b.dataset.valor, tipo: x.tipos.length === 1 ? x.tipos[0] : null, ate: x.precoMaximo, quartos: x.quartos, vagas: null, itens: [] }; a.e.busca = { ...a.filtro }; await cofre.salvar(a.e); vai("anuncios"); },
  tiraLocal(b) { b.remove(); },
  async apagarCliente(b) { if (b.dataset.certeza) { a.e.clientes = a.e.clientes.filter((x) => x.id !== partes()[1]); a.e.exclusoes.push({ quando: D.agora(), por: "pedido", quantos: 1 }); await salva("Cliente apagado"); return troca("clientes"); } b.dataset.certeza = 1; b.textContent = "Toque de novo para apagar"; },
  async apagarExemplos() { a.e.imoveis = a.e.imoveis.filter((x) => !x.exemplo); a.e.clientes = a.e.clientes.filter((x) => !x.exemplo); await salva("Exemplos apagados"); mostra(); },
  async carregarExemplos() { poeExemplos(); await salva("Exemplos carregados"); mostra(); },
  async apagarTudo(b) {
    if (!b.dataset.certeza) { b.dataset.certeza = 1; b.textContent = "Toque de novo para apagar tudo"; return; }
    await cofre.apagarTudo(); await globalThis.caches?.delete("recebido").catch(() => {}); a.e = null; a.filtro = { ...T.FILTRO_VAZIO }; diz("Tudo apagado"); troca("inicio");
  },
  async sair() { await tranca(); troca("inicio"); },
  async tirarCorretor() { a.e.ajustes.responsavel = null; await salva(); troca("ajustes"); },
  async linkVender() { const l = queroVender.endereco({ nome: a.e.ajustes.nome, responsavel: a.e.ajustes.responsavel }, a.raiz); if (navigator.share && !a.previa) { try { await navigator.share({ title: "Quero vender meu imóvel", url: l }); return; } catch (e) { if (e.name === "AbortError") return; } } diz((await copiaTexto(l)) ? "Link copiado" : l); },
  async fazerCopia() {
    a.e.ajustes.ultimaCopia = D.agora(); await cofre.salvar(a.e);
    const nome = `achar-imovel-${new Date().toLocaleDateString("sv-SE")}.txt`, arq = new File([cofre.copia()], nome, { type: "text/plain" });
    if (navigator.canShare?.({ files: [arq] })) { try { await navigator.share({ files: [arq], title: nome }); return diz("Cópia feita"); } catch (e) { if (e.name === "AbortError") return; } }
    const l = document.createElement("a"); l.href = URL.createObjectURL(arq); l.download = nome; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 5e3); diz("Cópia baixada");
  },
  async instalar() { if (!convite) return; convite.prompt(); await convite.userChoice; convite = null; a.instalar = false; mostra(); },
};

function prazoMudou() { const d = document.getElementById("escolhe-dia"); if (d) d.hidden = document.querySelector("input[name=prazo]:checked")?.value !== "data"; }
function sugere(alvo) {
  const cx = alvo.closest("[data-lugares]"); if (!cx) return;
  const cidade = cx.closest("form").querySelector("[name=cidade]")?.value, lista = cx.querySelector(".sugestoes");
  const regioes = cx.dataset.lugares === "local" ? REGIOES_NA_OLX : cx.dataset.lugares === "bairro" ? [] : Object.keys(REGIOES);
  lista.innerHTML = sugestoes(cidade, alvo.value, regioes).map((s) => h`<button type="button" data-lugar="${s.nome}"><span>${s.nome}</span><small>${s.detalhe}</small></button>`).join("");
}

document.addEventListener("submit", async (ev) => {
  const form = ev.target.closest("[data-envia]"); if (!form) return;
  ev.preventDefault();
  if (form.dataset.ocupado) return;
  const botao = ev.submitter ?? form.querySelector("[type=submit]"), dados = new FormData(form);
  if (ev.submitter?.name) dados.set(ev.submitter.name, ev.submitter.value);
  form.dataset.ocupado = 1; if (botao) botao.disabled = true;
  try { await ENVIA[form.dataset.envia](dados, form); } finally { delete form.dataset.ocupado; if (botao) botao.disabled = false; }
});
document.addEventListener("click", (ev) => {
  const l = ev.target.closest("[data-lugar]");
  if (l) {
    const cx = l.closest("[data-lugares]"), campo = cx.querySelector("input"), varios = cx.closest("[data-varios]");
    if (varios) { const m = varios.querySelector(".marcados"); if (![...m.querySelectorAll("input")].some((i) => i.value === l.dataset.lugar)) m.insertAdjacentHTML("beforeend", T.marcado(l.dataset.lugar)); campo.value = ""; } else campo.value = l.dataset.lugar;
    cx.querySelector(".sugestoes").innerHTML = ""; if (!varios) campo.blur();
    return;
  }
  const abre = ev.target.closest("[data-abre]")?.dataset.abre;
  if (abre) { a.e.aberta = { quando: Date.now(), fonte: abre, site: abre === "olx" ? "OLX" : "Facebook", direto: abre === "olx" && a.filtro.direto }; cofre.salvar(a.e); }
  const b = ev.target.closest("[data-acao]");
  if (b) ACAO[b.dataset.acao]?.(b);
});
document.addEventListener("input", (ev) => {
  mascara(ev.target); sugere(ev.target);
  if (ev.target.id === "c-msg") { const z = document.getElementById("abre-zap"); if (z) z.href = zap(ev.target.dataset.zap, ev.target.value); }
});
// O que ele digita na conferência não se perde se o Android recarregar o site.
let espera;
function guardaDigitado(form) {
  if (!a.rasc) return;
  const { itens, site, ...campos } = deImovel(new FormData(form), a.rasc.itens);
  Object.assign(a.rasc, { campos: { ...a.rasc.campos, ...campos }, itens }); if (site) a.rasc.origem.site = site;
  poeRascunho(a.rasc); clearTimeout(espera); espera = setTimeout(() => a.e && cofre.salvar(a.e), 500);
}
document.addEventListener("change", (ev) => {
  const ficha = ev.target.closest("[data-envia=salvarImovel]"); if (ficha) guardaDigitado(ficha);
  if (ev.target.name === "prazo") prazoMudou();
  if (ev.target.name === "cidade") { const s = ev.target.closest("form")?.querySelector("[data-lugares] input"); if (s && ev.target.closest("[data-envia=buscar]")) s.value = ""; }
  if (ev.target.id === "c-prints") document.getElementById("nome-prints").textContent = ev.target.files.length ? `${ev.target.files.length} ${ev.target.files.length === 1 ? "print escolhido" : "prints escolhidos"}` : "Escolher print";
});
addEventListener("hashchange", mostra);
addEventListener("beforeinstallprompt", (ev) => { ev.preventDefault(); convite = ev; a.instalar = true; if (a.e && partes()[0] === "inicio") mostra(); });
addEventListener("appinstalled", () => { a.instalar = false; diz("Instalado. Agora ele aparece no Compartilhar."); if (a.e) mostra(); });

// Fecha sozinho depois de meia hora sem uso, mesmo com o site aberto. Quem volta entra com a senha e continua na mesma tela.
let mexeu = Date.now();
async function tranca() { clearTimeout(espera); await cofre.salvar(a.e); await cofre.fechar(); a.e = null; a.rasc = null; }
const olhaHora = async () => { if (a.e && Date.now() - mexeu > SESSAO) { await tranca(); mostra(); } };
for (const t of ["pointerdown", "keydown"]) addEventListener(t, () => { if (a.e && Date.now() - mexeu > 60e3 && Date.now() - mexeu < SESSAO) cofre.renova(); if (Date.now() - mexeu < SESSAO || !a.e) mexeu = Date.now(); }, true);
setInterval(olhaHora, 30e3);
document.addEventListener("visibilitychange", () => { if (!document.hidden) olhaHora(); });

async function entrou(para) {
  mexeu = Date.now();
  const n = D.limpeza(a.e); D.recalcula(a.e);
  if (n) await cofre.salvar(a.e);
  if (a.e.busca) a.filtro = { ...T.FILTRO_VAZIO, ...a.e.busca };
  if (a.e.rascunho) { if (Date.now() - a.e.rascunho.quando < TRES_HORAS) { a.rasc = avaliaRascunho({ ...a.e.rascunho }); await bloqueados(); } else { a.e.rascunho = null; await cofre.salvar(a.e); } }
  if (await recebido()) return;
  if (para || ["entrar", "esqueci", "restaurar", "recebido", "comecar"].includes(partes()[0])) troca(para ?? "inicio"); else mostra();
}
(async () => {
  if (!globalThis.crypto?.subtle) { caixaDaTela.innerHTML = '<main class="corpo"><h1>Abra pelo endereço com https</h1><p>A senha só protege os dados em endereço seguro.</p></main>'; return; }
  if ("serviceWorker" in navigator && !a.previa) navigator.serviceWorker.register("sw.js").catch(() => {});
  if (a.android && a.previa) a.android = false;
  const e = await cofre.retomar();
  if (e) { a.e = e; await entrou(); } else mostra();
})();
export { a, nomeImovel, ITENS };
