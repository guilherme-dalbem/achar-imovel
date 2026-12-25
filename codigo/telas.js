// As telas. Cada função devolve o HTML de uma tela a partir dos dados.
import { h, ico, topo, corpo, grupo, painel, bt, elo, selo, campo, dinheiro, escolhe, opcoes, caixa, dia } from "./pecas.js";
import { CIDADES } from "./lugares.js";
import { ITENS } from "./leitor.js";
import { SELO, seloDe, pareceDono } from "./anunciante.js";
import { CHECAR, pisoDaBusca } from "./golpe.js";
import { brl, nomeImovel, resumo, compat, combinam, compara, passa, visiveis, vivo, foraDaBusca, tituloBusca, ondeFica, mensagem, zap, foneBonito, foneTela, repetido, PAGAMENTOS, nomeItem, TIPOS } from "./regras.js";
import { reais, temExemplo, retornos, fimDoDia } from "./dados.js";
import { olx } from "./fontes/olx.js";
import { noChrome } from "./fontes/chrome.js";
import { facebook } from "./fontes/facebook.js";
import { queroVender } from "./fontes/quero-vender.js";

export const SITUACOES = { novo: "Novo", contatei: "Contatei", visita: "Visita", captado: "Captado", vendido: "Vendido", perdido: "Perdido" };
const NBSP = "\u00a0";
const plural = (n, um, mais) => `${n} ${n === 1 ? um : mais}`;
const maiuscula = (s) => s[0].toUpperCase() + s.slice(1);

// ---------- entrada ----------
export const criarSenha = () => h`<main class="corpo" style="padding-top:34px">${ico("casa", 64, 3.4)}<div class="grupo"><h1 tabindex="-1">Achar Imóvel</h1><p>Crie uma senha. Ela protege os contatos guardados neste celular.</p></div>
  <form class="grupo" style="gap:22px" data-envia="criarSenha">${campo("senha", "Senha", "", { tipo: "password", modo: "numeric", ajuda: "6 números ou mais.", completa: "new-password", mais: h`minlength="6" required` })}
  ${campo("senha2", "Repita a senha", "", { tipo: "password", modo: "numeric", completa: "new-password", mais: h`minlength="6" required` })}<p class="erro" role="alert" hidden></p>${bt("Criar senha", { envia: true })}</form>
  <p class="pequeno">Guarde bem: não existe “esqueci a senha”. Se perder, só dá para voltar com a cópia de segurança e a senha dela.</p>${elo("Tenho uma cópia de segurança", { para: "restaurar" })}</main>`;
export const entrar = () => h`<main class="corpo" style="padding-top:34px">${ico("casa", 64, 3.4)}<h1 tabindex="-1">Entrar</h1>
  <form class="grupo" style="gap:22px" data-envia="entrar">${campo("senha", "Senha", "", { tipo: "password", modo: "numeric", completa: "current-password", mais: h`required` })}<p class="erro" role="alert" hidden></p>${bt("Entrar", { envia: true })}</form>
  ${elo("Voltar uma cópia de segurança", { para: "restaurar" })}${elo("Esqueci a senha", { para: "esqueci" })}</main>`;
export const esqueci = () => h`${topo("Esqueci a senha", "entrar", "Voltar")}${corpo(h`<p>Os dados ficam só neste celular e só abrem com a senha. Ninguém consegue recuperar.</p><p>Se você tem uma cópia de segurança e lembra a senha dela, use “Voltar uma cópia”. Se não, o jeito é apagar tudo e começar de novo.</p>`, bt("Voltar uma cópia", { para: "restaurar" }), bt("Apagar tudo e começar de novo", { acao: "apagarTudo", tipo: "perigo" }))}`;
export const restaurar = (a) => h`${topo("Voltar uma cópia", a.e ? "copia" : a.temCofre ? "entrar" : "inicio", "Voltar")}${corpo(h`<form class="grupo" style="gap:22px" data-envia="restaurar"><div class="campo"><label for="c-arquivo">Arquivo da cópia</label><input id="c-arquivo" type="file" name="arquivo" required></div>
  ${campo("senha", "Senha da cópia", "", { tipo: "password", modo: "numeric", mais: h`required` })}<p class="erro" role="alert" hidden></p>${a.temCofre && h`<p>O que está neste celular agora será trocado pelo que está na cópia.</p>`}${bt("Voltar esta cópia", { envia: true })}</form>`)}`;
export const comecar = () => h`${topo("Tudo pronto", null)}${corpo(h`<form class="grupo" style="gap:22px" data-envia="comecar">${campo("nome", "Seu nome", "", { ajuda: "Aparece na mensagem de WhatsApp.", completa: "name" })}
  ${bt("Começar vazio", { envia: true })}<button class="bt borda" type="submit" name="exemplo" value="1">Ver com exemplos</button></form>`, h`<p class="pequeno">Os exemplos são fictícios. Dá para apagar todos de uma vez em Ajustes.</p>`)}`;

// ---------- início ----------
export function inicio(a) {
  const e = a.e, hoje = retornos(e, fimDoDia()), ativos = e.clientes, novos = reais(e).filter((im) => vivo(im) && im.situacao !== "captado" && combinam(im, ativos).some((x) => x.resultado === "recomendado")).length;
  const hora = new Date().getHours(), oi = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";
  const dias = e.ajustes.ultimaCopia ? Math.floor((Date.now() - new Date(e.ajustes.ultimaCopia)) / 864e5) : null;
  const pedeCopia = !a.previa && reais(e).filter((x) => !x.exemplo).length >= 3 && (dias == null || dias > 30);
  const item = (para, icone, nome, sub, forte) => h`<a href="#${para}" class="${forte ? "forte" : ""}">${ico(icone, 46, 3.4)}<span><b>${nome}</b>${sub}</span></a>`;
  return h`<main class="corpo" style="gap:18px;padding-top:20px"><div class="lado"><h1 tabindex="-1">${oi}${e.ajustes.nome ? h`, <span class="junto">${e.ajustes.nome.split(" ")[0]}</span>` : ""}</h1><a href="#ajustes" style="font-weight:700;padding:10px 0">Ajustes</a></div>
  <nav class="menu" aria-label="Menu">${item("achar", "achar", "Achar imóvel", "Direto com o dono", true)}${item("buscar", "pessoa", "Buscar para cliente", novos ? plural(novos, "imóvel combina", "imóveis combinam") : "Veja o que combina com cada um", true)}
  ${item("imoveis", "pronto", "Meus imóveis", hoje.length ? plural(hoje.length, "retorno para hoje", "retornos para hoje") : plural(reais(e).filter(vivo).length, "imóvel guardado", "imóveis guardados"))}${item("clientes", "gente", "Meus clientes", ativos.length ? plural(ativos.length, "cliente procurando", "clientes procurando") : "Cadastre quem quer comprar")}</nav>
  ${a.rasc && (a.rasc.link || Object.values(a.rasc.campos).some((v) => v != null && v !== "")) && painel("aviso", h`<h2>Falta salvar um anúncio</h2><p>${nomeImovel(a.rasc.previo)}</p>`, bt("Continuar", { para: "conferir", tipo: "borda" }))}
  ${a.instalar && painel("", h`<h2>Instale no celular</h2><p>Assim você manda um anúncio da OLX direto para cá, pelo Compartilhar.</p>`, bt("Instalar", { acao: "instalar" }))}
  ${pedeCopia && painel("aviso", h`<h2>${ico("alerta")}Guarde uma cópia</h2><p>${dias == null ? "Você ainda não tem cópia de segurança." : `A última cópia tem ${dias} dias.`} Se o celular quebrar, os contatos se perdem.</p>`, bt("Fazer a cópia", { para: "copia", tipo: "borda" }))}</main>`;
}

// ---------- 1. achar imóvel ----------
const fixo = (b) => h`<div class="fixo">${b}</div>`;          // o botão principal fica sempre à vista nos formulários compridos
const NO_IMOVEL = ["piscina", "churrasqueira", "varanda", "suite", "servico", "armariosCozinha", "armariosQuarto", "ar", "mobiliado"];
const NO_PREDIO = [["elevador", "Elevador"], ["pet", "Aceita pet"], ["condominioFechado", "Condomínio fechado"], ["portaria", "Portaria"], ["seguranca", "Segurança 24h"], ["portao", "Portão eletrônico"], ["piscinaPredio", "Piscina"], ["academiaPredio", "Academia"], ["festasPredio", "Salão de festas"]];
export const FILTRO_VAZIO = { cidade: "Belo Horizonte", local: "", tipo: null, quartos: null, ate: null, de: null, vagas: null, banheiros: null, areaDe: null, areaAte: null, iptuAte: null, itens: [], direto: true, semGolpe: true };
export function achar(a) {
  const f = a.filtro, ate5 = [["", "Tanto faz"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5+"]];
  const extras = [f.de, f.vagas, f.banheiros, f.areaDe, f.areaAte, f.iptuAte].filter(Boolean).length + (f.itens?.length ?? 0);
  return h`${topo("Achar imóvel", "inicio", "Início", "Anúncios na OLX e no Facebook.")}${corpo(h`<form class="grupo" style="gap:24px" data-envia="buscar">
  ${escolhe("cidade", "Cidade", CIDADES.map((c) => c.nome), f.cidade)}
  ${lugares("local", "Bairro ou região", f.local, "Todos")}
  ${opcoes("tipo", "Tipo", [["", "Qualquer"], "Apartamento", "Casa", "Cobertura", "Lote"], f.tipo ?? "")}
  ${opcoes("quartos", "Quartos", ate5, f.quartos ?? "")}
  ${dinheiro("ate", "Preço até", f.ate, { dica: "Sem limite" })}
  <div class="grupo" style="gap:4px">${caixa("direto", "Só direto com o dono", f.direto, "Na OLX. O Facebook não tem esse filtro.")}${caixa("semGolpe", "Esconder possíveis golpes", f.semGolpe, "Tira preços baixos demais e os guardados suspeitos.")}</div>
  <details${extras ? h` open` : ""}><summary><span>Mais filtros${extras ? h`<span class="conta">${extras}</span>` : ""}</span></summary><div class="dentro">
    ${dinheiro("de", "Preço a partir de", f.de, { dica: "Sem mínimo" })}${opcoes("vagas", "Vagas", ate5, f.vagas ?? "")}${opcoes("banheiros", "Banheiros", ate5, f.banheiros ?? "")}
    <div class="dupla">${campo("areaDe", "Área de (m²)", f.areaDe, { modo: "numeric" })}${campo("areaAte", "Área até (m²)", f.areaAte, { modo: "numeric" })}</div>${dinheiro("iptuAte", "IPTU até", f.iptuAte, { dica: "Sem limite" })}
    ${opcoes("itens", "No imóvel", NO_IMOVEL.map((k) => [k, ITENS[k][0]]), f.itens, { varios: true })}${opcoes("itens", "No prédio ou condomínio", NO_PREDIO, f.itens, { varios: true })}</div></details>
  ${fixo(bt("Buscar anúncios", { icone: "lupa", envia: true }))}</form>`, h`<div class="grupo" style="gap:0">${elo("Já tenho o anúncio", { para: "adicionar" })}${extras || f.local ? elo("Limpar filtros", { acao: "limparFiltros" }) : ""}</div>`)}`;
}
export const lugares = (nome, rotulo, valor, dica = "") => h`<div class="campo" data-lugares="${nome}"><label for="c-${nome}">${rotulo}</label><input id="c-${nome}" name="${nome}" type="text" value="${valor ?? ""}" placeholder="${dica}" autocomplete="off" autocapitalize="words"><div class="sugestoes" aria-label="Sugestões"></div></div>`;

export const comPiso = (f) => (f.semGolpe && !f.de && f.tipo !== "Lote" ? { ...f, de: pisoDaBusca(f.ate), piso: true } : f);
const peloChrome = (a, url, abre) => (a.android && !a.previa ? h`<a class="link" href="${noChrome(url)}" data-abre="${abre}">Sem os filtros? Use o Chrome</a>` : "");
export function anuncios(a) {
  const f = comPiso(a.filtro), todos = a.arg === "todos", lista = reais(a.e).filter((im) => passa(im, { ...a.filtro }));
  const mostra = visiveis(lista, { todos: todos || !f.direto, suspeitos: !f.semGolpe }), golpes = lista.filter((im) => im.golpe?.nivel === "alto").length, outros = lista.length - golpes - visiveis(lista).length;
  const confere = facebook.confira(f), sobre = olx.confira(f);
  return h`${topo(tituloBusca(f), "achar", "Mudar filtros")}${corpo(
    painel("", h`<h2>OLX</h2><p>${f.direto ? "Só anúncios “Direto com o proprietário”, os mais novos primeiro." : "De donos e de corretores, os mais novos primeiro."}</p>${sobre.length ? h`<p class="pequeno">Atenção: ${sobre.join("; ")}.</p>` : ""}<p class="pequeno">Se aparecer “Expandimos a região da sua busca”, o que vem depois é de outras cidades.${f.itens?.length ? " Veio pouca coisa? Tire alguns filtros: nem todo dono marca tudo no anúncio." : ""}</p>`, bt("Ver na OLX", { fora: olx.endereco(f), abre: "olx" }), peloChrome(a, olx.endereco(f), "olx")),
    painel("", h`<h2>Facebook</h2><p>Anúncios do Marketplace perto ${(f.local ? ondeFica(f.local) : `em ${f.cidade}`).replace(/^no /, "do ").replace(/^na /, "da ").replace(/^em /, "de ")}. Confira no anúncio: ${confere.join(", ")}.</p>`, bt("Ver no Facebook", { fora: facebook.endereco(f), abre: "facebook" }),
      h`<div class="grupo" style="gap:0">${peloChrome(a, facebook.endereco(f), "facebook")}${elo("Buscar por palavras", { fora: facebook.porPalavras(f), abre: "facebook" })}</div>`),
    f.piso && h`<p>Escondendo preços abaixo de ${brl(f.de)}: costumam ser golpe ou só o valor da entrada. <button type="button" class="link esquerda" data-acao="semPiso">Mostrar todos os preços</button></p>`,
    grupo(h`<h2>Gostou de um?</h2><ol class="passos">${a.previa ? h`<li><b>1</b><span>Copie o texto do anúncio ou tire um print. O link sozinho não traz preço nem telefone.</span></li><li><b>2</b><span>Toque no botão abaixo e cole.</span></li>` : h`<li><b>1</b><span>No anúncio, toque em Compartilhar e escolha Achar Imóvel.</span></li><li><b>2</b><span>O link não traz preço nem telefone. Tire um print do anúncio e compartilhe também: o site junta os dois.</span></li>`}<li><b>3</b><span>Confira a ficha e salve. O site avisa se parecer golpe.</span></li></ol>`, a.android && !a.instalado && !a.previa ? h`<p class="pequeno">O Achar Imóvel só aparece no Compartilhar depois de instalado. No menu do Chrome (três pontinhos), toque em “Instalar” ou “Adicionar à tela inicial”.</p>` : "", bt("Colar link, texto ou print", { para: "adicionar", tipo: "borda" })),
    h`<div class="grupo" style="gap:2px"><h2>${mostra.length ? plural(mostra.length, "já guardado", "já guardados") : "Nenhum guardado com estes filtros"}</h2>${!todos && f.direto && outros > 0 ? h`<a class="link esquerda" href="#anuncios-todos">Ver também ${plural(outros, "de outro anunciante", "de outros anunciantes")}</a>` : todos ? h`<a class="link esquerda" href="#anuncios">Só provável proprietário</a>` : ""}${f.semGolpe && golpes ? h`<p class="pequeno">${plural(golpes, "escondido por possível golpe", "escondidos por possível golpe")}. <a href="#suspeitos">Ver</a></p>` : ""}</div>`,
    mostra.map((im) => cartao(im)))}`;
}
export const suspeitos = (a) => { const l = reais(a.e).filter((im) => vivo(im) && im.golpe?.nivel === "alto"); return h`${topo("Possíveis golpes", "anuncios", "Anúncios", "Guardados que ficam escondidos das buscas.")}${corpo(l.length ? l.map((im) => cartao(im)) : h`<p>Nenhum guardado suspeito.</p>`)}`; };

const seloQuem = (im) => { const q = seloDe(im), [t, i, c] = SELO[q]; return im.golpe?.nivel === "alto" && q === "dono" ? selo("Diz que é o dono", "duvida", "vazio") : selo(t, i, c); };
const seloGolpe = (im) => (im.golpe?.nivel === "alto" ? selo("Possível golpe", "alerta", "perigo") : im.golpe?.nivel === "atencao" ? selo("Atenção", "alerta", "atencao") : "");
export const deOnde = (im) => im.anuncios.map((x) => `${x.site}${x.como === "print" && x.site !== "Print" ? ", print" : ""} de ${dia(x.vistoEm)}`).join(" · ");
export const cartao = (im, r) => h`<a class="cartao" href="#ficha-${im.id}">${r ? h`<span class="cabeca"><span class="nome">${nomeImovel(im)}</span><span class="nota ${r.resultado === "recomendado" ? "" : "fraca"}">${r.nota}%</span></span>` : h`<span class="nome">${nomeImovel(im)}</span>`}<span class="preco">${im.preco ? brl(im.preco) : "Preço não informado"}</span><span>${resumo(im)}</span>${r && h`<span><b>${r.frase}</b></span>`}${seloGolpe(im)}${seloQuem(im)}${im.recusa && selo("Não aceita corretor", "alerta", "perigo")}${im.situacao !== "novo" && selo(SITUACOES[im.situacao], "ok", "escuro")}<span class="fonte">${deOnde(im)}${im.exemplo ? " · exemplo" : ""}</span></a>`;

// ---------- adicionar ----------
export const adicionar = (a) => h`${topo("Guardar anúncio", "anuncios", "Anúncios")}${corpo(a.rasc && !a.rasc.aMao && painel("", h`<p>Você começou ${a.rasc.previo.tipo || a.rasc.previo.bairro ? h`<b>${nomeImovel(a.rasc.previo)}</b>` : "um anúncio"}. Print ou texto do mesmo anúncio completa a ficha.</p>`, elo("Voltar para a ficha", { para: "conferir", tipo: "esquerda" })), h`<form class="grupo" style="gap:22px" data-envia="ler"><div class="campo"><label for="c-texto">Cole o link ou o texto do anúncio</label><textarea id="c-texto" name="texto" rows="5">${a.colado ?? ""}</textarea></div>
  <div class="campo"><label class="bt borda" for="c-prints" style="position:relative">${ico("imagem")}<span id="nome-prints">Escolher print</span><input id="c-prints" type="file" name="prints" accept="image/*" multiple style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer"></label><span class="ajuda">Pode escolher mais de um print do mesmo anúncio.</span></div><p class="erro" role="alert" hidden></p>${bt("Ler anúncio", { envia: true })}</form>`,
  h`<p class="pequeno">A leitura acontece neste celular. O print não é enviado nem guardado.</p>`, elo("Preencher à mão", { acao: "aMao" }), temExemplo(a.e) && elo("Experimentar com um anúncio inventado", { acao: "anuncioTeste" }))}`;
export const lendo = () => h`${topo("Lendo o anúncio", null)}${corpo(h`<div class="barra" role="progressbar" aria-label="Leitura"><i id="barra"></i></div><p id="barra-texto">Preparando a leitura. Na primeira vez demora um pouco mais.</p>`)}`;

const golpePainel = (g, titulo) => g?.nivel && g.nivel !== "nenhum" ? painel(g.nivel === "alto" ? "alerta" : "aviso", h`<h2>${ico("alerta")}${titulo ?? (g.nivel === "alto" ? "Possível golpe" : "Atenção")}</h2><ul class="sinais">${g.sinais.map((s) => h`<li>${s.titulo}${s.trecho ? h`: <q>${s.trecho}</q>` : ""}.</li>`)}</ul>${g.nivel === "alto" ? h`<p><b>Não pague nada antes de visitar e ver a matrícula do imóvel.</b></p>` : ""}`) : "";
const cuidados = (aberto) => h`<details${aberto ? h` open` : ""}><summary><span>O que conferir antes de pagar</span></summary><div class="dentro"><ul class="sinais">${CHECAR.map((c) => h`<li>${c}</li>`)}</ul></div></details>`;

export function formImovel(v, { trechos = {}, site = null, botao = "Salvar imóvel", envia = "salvarImovel" } = {}) {
  const diz = (k) => (trechos[k] ? `No anúncio: “${trechos[k]}”` : undefined), tem = Object.keys(ITENS).filter((k) => v.itens?.[k]), nao = Object.keys(ITENS).filter((k) => v.itens?.[k] === false);
  return h`<form class="grupo" style="gap:22px" data-envia="${envia}">
  ${opcoes("tipo", "Tipo", [["", "Não informado"], ...TIPOS], v.tipo ?? "")}
  ${dinheiro("preco", "Preço", v.preco, { ajuda: diz("preco") })}
  ${escolhe("cidade", "Cidade", [["", "Não informada"], ...CIDADES.map((c) => c.nome)], v.cidade ?? "")}${lugares("bairro", "Bairro", v.bairro, "não informado")}${diz("bairro") ? h`<span class="ajuda" style="margin-top:-14px;font-size:17px;color:var(--cinza)">${diz("bairro")}</span>` : ""}
  <div class="dupla">${campo("quartos", "Quartos", v.quartos, { modo: "numeric", dica: "—" })}${campo("vagas", "Vagas", v.vagas, { modo: "numeric", dica: "—" })}${campo("area", "Área (m²)", v.area && String(v.area).replace(".", ","), { modo: "decimal", dica: "—" })}${campo("banheiros", "Banheiros", v.banheiros, { modo: "numeric", dica: "—" })}${dinheiro("condominio", "Condomínio", v.condominio, { dica: "—" })}${dinheiro("iptu", "IPTU", v.iptu, { dica: "—" })}</div>
  ${opcoes("financia", "Aceita financiamento", [["", "Não informado"], ["sim", "Sim"], ["nao", "Não"]], v.financia === true ? "sim" : v.financia === false ? "nao" : "")}
  ${tem.length ? opcoes("itens", "Tem", tem.map((k) => [k, ITENS[k][0]]), tem, { varios: true }) : ""}
  <details><summary><span>${tem.length ? "Marcar mais itens" : "Marcar piscina, varanda e outros"}</span></summary><div class="dentro">${opcoes("itens", "Também tem", Object.keys(ITENS).filter((k) => !tem.includes(k)).map((k) => [k, ITENS[k][0]]), [], { varios: true })}${nao.length ? h`<p>O anúncio diz que não tem: ${nao.map((k) => ITENS[k][0].toLowerCase()).join(", ")}.</p>` : ""}</div></details>
  ${campo("telefone", "Telefone do anúncio", v.telefone ? foneBonito(v.telefone) : "", { tipo: "tel", dica: "não informado", ajuda: diz("telefone") ?? "Só o que está publicado no anúncio." })}
  ${campo("nome", "Nome de quem anuncia", v.nome, { dica: "não informado", ajuda: diz("nome") })}
  ${site != null ? escolhe("site", "Onde você viu", [...new Set([site, "OLX", "Facebook", "ZAP", "Viva Real", "Placa ou indicação", "Outro site"])], site) : ""}
  <p class="erro" role="alert" hidden></p>${fixo(bt(botao, { envia: true }))}</form>`;
}

export function conferir(a) {
  const r = a.rasc;
  if (!r) return adicionar(a);
  const v = { ...r.campos, itens: r.itens }, im = r.previo, rep = r.separado ? null : repetido(im, reais(a.e)), nota = (t) => r.notas.find((x) => x.tipo === t), longe = nota("longe") ? `fica em ${nota("longe").trecho}` : !v.cidade ? r.link?.longe : null, fora = r.pagina ? [] : [longe, ...foraDaBusca(im, a.e.busca)].filter(Boolean);
    return h`${topo(r.aMao ? "Novo imóvel" : "Confira a ficha", "adicionar", "Guardar anúncio", r.aMao ? "" : r.veioDePrint ? "Li do print. Confira principalmente os números." : "Corrija o que estiver errado.")}${corpo(
    golpePainel(im.golpe),
    r.juntou && painel("", h`<p>${r.juntou === "link" ? "Juntei com o link que você mandou antes." : "Juntei com o que você mandou antes."}</p>`, elo("É outro anúncio", { acao: "soNovo", tipo: "esquerda" })),
    r.link && !r.veioDePrint && !r.juntou && (v.preco == null || !v.telefone) && painel("", h`<p><b>O link não traz preço nem telefone.</b> ${a.previa ? "Tire um print do anúncio e junte aqui." : "Tire um print do anúncio e compartilhe com o Achar Imóvel: o site junta os dois."}</p>`, bt("Juntar um print", { para: "adicionar", tipo: "borda" })),
    rep && painel("aviso", h`<h2>${ico("copiar")}Você já guardou este?</h2><p>${rep.certeza ? "É o mesmo link de" : "Parece ser"} ${nomePreco(rep.im)}.</p>`, bt("Juntar com o guardado", { acao: "juntar", tipo: "borda" }), !rep.certeza && elo("É outro imóvel", { acao: "separado" })),
    nota("aluguel") && painel("aviso", h`<p><b>Parece anúncio de aluguel</b>, não de venda.</p>`),
    fora.length ? painel("aviso", h`<p><b>Foge da sua busca:</b> ${fora.join(", ")}.</p>`) : "",
    !r.aMao && h`<section class="grupo">${seloQuem(im)}<p>${im.quem.motivo}</p>${im.recusa ? h`${selo("Não aceita corretor", "alerta", "perigo")}<p>O anúncio diz <q>${im.recusa.replace(/[“”]/g, "")}</q>. O site não vai sugerir mensagem.</p>` : ""}</section>`,
    nota("vaga") && h`<p class="pequeno">O anúncio fala em garagem, sem dizer quantas vagas. Marquei 1.</p>`, nota("semDDD") && h`<p class="pequeno">O telefone está sem DDD no anúncio.</p>`,
    r.pagina && h`<p>Enviado pela página “Quero vender”. Autorizou ser procurado: ${r.pagina.guardar ? "sim" : "não"}. Autorizou mostrar a clientes: ${r.pagina.mostrar ? "sim" : "não"}.</p>`,
    formImovel(v, { trechos: r.pagina ? {} : r.trechos, site: r.pagina ? null : r.origem.site }), elo("Descartar", { acao: "descartar", tipo: "perigo" }))}`;
}
const nomePreco = (im) => `${nomeImovel(im)}, ${im.preco ? brl(im.preco) : "preço não informado"}`;
export function salvo(a, im) {
  const c = combinam(im, a.e.clientes);
  return h`${topo(a.juntei ? "Juntei os anúncios" : "Imóvel salvo", null, "", nomePreco(im))}${corpo(golpePainel(im.golpe),
    c.length ? grupo(h`<h2>Combina com ${plural(c.length, "cliente", "clientes")}</h2>`, c.map((x) => h`<a class="cartao" href="#resultado-${x.cl.id}"><span class="cabeca"><span class="nome">${x.cl.nome}</span><span class="nota ${x.resultado === "recomendado" ? "" : "fraca"}">${x.nota}%</span></span><span>${x.frase}</span></a>`)) : h`<p>${im.golpe?.nivel === "alto" ? "Por isso o site não indica este imóvel a nenhum cliente." : a.e.clientes.length ? "Nenhum cliente combina com este imóvel agora." : "Quando você cadastrar clientes, o site avisa quem combina."}</p>`,
    podeEscrever(im) && bt("Escrever WhatsApp", { para: `mensagem-${im.id}`, icone: "zap" }), bt("Buscar mais", { para: "anuncios", tipo: "borda" }), h`<div class="grupo" style="gap:0">${elo("Ver a ficha", { para: `ficha-${im.id}` })}${elo("Voltar ao início", { para: "inicio" })}</div>`)}`;
}

// ---------- ficha ----------
const podeEscrever = (im) => !im.recusa && im.golpe?.nivel !== "alto" && vivo(im);
function porMetro(im, e) {
  const c = compara(im, e.imoveis);
  if (c.falta) return "";
  const m = `${brl(c.m2)} por m²`;
  if (!c.mediana) return h`<section class="grupo" style="gap:4px"><h2>Preço por m²</h2><p>${m}. Comparação: <b>dados insuficientes</b> (${c.n} de 5 parecidos no bairro).</p></section>`;
  const d = Math.round(c.dif);
  return h`<section class="grupo" style="gap:4px"><h2>Preço por m²</h2><p>${m}, ${d === 0 ? "igual aos" : h`<b>${Math.abs(d)}% ${d < 0 ? "abaixo" : "acima"}</b> dos`} ${c.n} parecidos do bairro (${brl(c.mediana)}). São preços pedidos, não de venda.</p></section>`;
}
export function ficha(a, im) {
  const e = a.e, c = vivo(im) ? combinam(im, e.clientes) : [], itens = Object.keys(ITENS).filter((k) => im.itens?.[k]), nao = Object.keys(ITENS).filter((k) => im.itens?.[k] === false), sim = (v, t = (x) => x) => (v == null ? h`<span class="falta">não informado</span>` : t(v));
  const linha = (t, v) => h`<dt>${t}</dt><dd>${v}</dd>`, link = im.anuncios.find((x) => x.link)?.link, resp = e.ajustes.responsavel;
  const passo = { novo: [["contatei", "Já falei com ele"]], contatei: [["visita", "Marquei visita"], ["perdido", "Perdi"]], visita: [["captado", "Passar para Captado"], ["perdido", "Perdi"]], captado: [["vendido", "Vendido"], ["perdido", "Perdi"]], vendido: [["novo", "Reabrir"]], perdido: [["novo", "Reabrir"]] }[im.situacao];
  return h`${topo(nomeImovel(im), a.veioDe ?? "imoveis", a.veioDe === "anuncios" ? "Anúncios" : a.veioDe?.startsWith("resultado") ? "Cliente" : "Meus imóveis")}${corpo(
    h`<div class="grupo"><span class="preco grande">${im.preco ? brl(im.preco) : "Preço não informado"}</span><p>${resumo(im)}</p>${seloQuem(im)}<p>${im.contato?.papel ? `Confirmado na conversa em ${dia(im.contato.confirmadoEm)}.` : im.quem.motivo}</p>${im.recusa ? h`${selo("Não aceita corretor", "alerta", "perigo")}<p>O anúncio diz <q>${im.recusa.replace(/[“”]/g, "")}</q>. Por isso o site não sugere mensagem.</p>` : ""}</div>`,
    golpePainel(im.golpe),
    im.situacao === "novo" && podeEscrever(im) && bt("Escrever WhatsApp", { para: `mensagem-${im.id}`, icone: "zap" }),
    ["contatei", "visita", "captado"].includes(im.situacao) && bt("Anotar conversa", { para: `contato-${im.id}` }),
    im.retorno && vivo(im) && painel("", h`<h2>Retorno: ${quando(im.retorno.quando)}</h2><p>${im.retorno.motivo || "Falar de novo."}</p>`, elo("Pôr na agenda do Google", { fora: agenda(im) }), elo("Já fiz", { acao: "retornoFeito" })),
    c.length ? grupo(h`<h2>Combina com</h2>`, h`<ul class="linhas">${c.map((x) => h`<li><a href="#resultado-${x.cl.id}" style="font-weight:700">${x.cl.nome}</a>, <b>${x.nota}%</b>${x.resultado === "confirmar" ? " (falta confirmar)" : ""}<br>${x.frase}</li>`)}</ul>`) : "",
    porMetro(im, e),
    h`<section class="grupo"><h2>Detalhes</h2><dl class="dados">${linha("Bairro", sim(im.bairro))}${im.regiao ? linha("Região", im.regiao) : ""}${linha("Cidade", sim(im.cidade))}${im.terreno ? linha("Terreno", `${im.terreno} m²`) : ""}${im.tipo !== "Lote" ? h`${linha("Banheiros", sim(im.banheiros))}${linha("Suítes", sim(im.suites))}${linha("Condomínio", sim(im.condominio, brl))}` : ""}${linha("IPTU", sim(im.iptu, brl))}${linha("Financiamento", sim(im.financia, (v) => (v ? "aceita" : "não aceita")))}${linha("Contato", h`${im.contato?.nome ? h`${im.contato.nome}<br>` : ""}${sim(im.contato?.telefone, foneTela)}`)}</dl>${itens.length ? h`<p>Tem ${itens.map((k) => ITENS[k][0].toLowerCase()).join(", ")}.</p>` : ""}${nao.length ? h`<p>Não tem ${nao.map((k) => ITENS[k][0].toLowerCase()).join(", ")}.</p>` : ""}
      <p class="fonte">Visto em: ${deOnde(im)}</p>${link ? elo("Abrir o anúncio", { fora: link, tipo: "esquerda" }) : ""}</section>`,
    h`<section class="grupo"><h2>Situação: ${SITUACOES[im.situacao]}</h2>${im.motivoPerda ? h`<p>${im.motivoPerda}</p>` : ""}${im.autorizacao ? h`<p>Autorização até ${dia(im.autorizacao.valeAte + "T12:00")}${im.autorizacao.exclusiva ? ", com exclusividade" : ""}.</p>` : ""}
      ${passo.map(([s, t], i) => (s === "captado" ? bt(t, { para: `captado-${im.id}`, tipo: "borda" }) : s === "perdido" ? elo(t, { para: `perdi-${im.id}` }) : h`<button type="button" class="${i || im.situacao === "novo" ? "link" : "bt borda"}" data-acao="situacao" data-valor="${s}">${t}</button>`))}</section>`,
    h`<section class="grupo"><h2>Anotações</h2><ul class="linhas">${[...im.historico].reverse().map((x) => h`<li><span class="fonte">${dia(x.quando)}</span><br>${x.texto}</li>`)}</ul><form class="grupo" data-envia="anotar"><div class="campo"><label for="c-nota">Nova anotação</label><textarea id="c-nota" name="nota" rows="2" style="min-height:84px" required></textarea></div>${bt("Anotar", { envia: true, tipo: "borda" })}</form></section>`,
    h`<div>${cuidados(im.golpe?.nivel === "alto")}</div>`,
    im.golpe?.nivel === "alto" && vivo(im) && !im.recusa ? elo("Escrever mesmo assim", { para: `mensagem-${im.id}` }) : "",
    h`<div class="grupo" style="gap:0">${elo("Corrigir a ficha", { para: `corrigir-${im.id}` })}${elo("Apagar", { para: `apagar-${im.id}`, tipo: "perigo" })}</div>`)}`;
}
export const quando = (iso) => { const d = new Date(iso), hoje = new Date(), n = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date(hoje).setHours(0, 0, 0, 0)) / 864e5), hr = `${d.getHours()}h${d.getMinutes() ? String(d.getMinutes()).padStart(2, "0") : ""}`; return `${n < 0 ? `atrasado desde ${dia(d)}` : n === 0 ? "hoje" : n === 1 ? "amanhã" : `${["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][d.getDay()]}, ${dia(d)}`}${n < 0 ? "" : `, às ${hr}`}`; };
const agenda = (im) => { const z = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, ""), i = new Date(im.retorno.quando), f = new Date(+i + 18e5); return "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: `Retorno: ${nomeImovel(im)}`, dates: `${z(i)}/${z(f)}`, details: im.retorno.motivo || "" }); };

export function escrever(a, im) {
  const j = a.e.ajustes, c = combinam(im, a.e.clientes), t = mensagem(im, { nome: j.nome, responsavel: j.responsavel, clientes: im.consentimentos && !im.consentimentos.mostrar ? [] : c }), fone = im.contato?.telefone;
  return h`${topo(im.contato?.nome ? `Mensagem para ${im.contato.nome}` : "Mensagem", `ficha-${im.id}`, "Ficha")}${corpo(im.recusa ? h`${painel("alerta", h`<h2>${ico("alerta")}Não aceita corretor</h2><p>O anúncio pede para não ser procurado por corretor. O site não sugere mensagem.</p>`)}` : h`${golpePainel(im.golpe)}
    <div class="campo"><label for="c-msg">Confira e mude o que quiser</label><textarea id="c-msg" rows="8" data-zap="${fone ?? ""}">${t}</textarea></div>
    ${fone ? bt("Abrir no WhatsApp", { fora: zap(fone, t), icone: "zap", id: "abre-zap" }) : h`<p>O anúncio não mostra telefone. Copie o texto e cole no chat do anúncio.</p>`}${bt("Copiar texto", { acao: "copiarMsg", icone: "copiar", tipo: fone ? "borda" : "" })}
    ${fone && fone.length < 10 ? h`<p class="pequeno">Usei o DDD 31, que não está no anúncio.</p>` : ""}<p class="pequeno">O site nunca envia sozinho. Quem aperta enviar é você, no WhatsApp.</p>
    ${painel("", h`<p>${j.responsavel ? h`Cita ${j.responsavel.nome} porque só quem tem CRECI pode intermediar a venda.` : h`Sem um corretor com CRECI em <a href="#ajustes">Ajustes</a>, o texto só pergunta se o imóvel ainda está à venda.`}${j.responsavel && c.some((x) => x.resultado === "recomendado") ? " Fala de uma pessoa procurando porque há cliente cadastrado que combina. O nome não aparece." : ""}</p>`)}
    ${im.situacao === "novo" && elo("Já falei. Anotar a conversa", { para: `contato-${im.id}` })}`)}`;
}
const PRAZOS = [["1", "Amanhã"], ["3", "Em 3 dias"], ["7", "Em 1 semana"], ["data", "Escolher dia"], ["", "Não precisa"]];
export const contato = (a, im) => h`${topo("Como foi o contato?", `ficha-${im.id}`, "Ficha", nomeImovel(im))}${corpo(h`<form class="grupo" style="gap:24px" data-envia="contato">
  ${opcoes("papel", "Com quem você falou?", [["dono", "Dono ou dona"], ["parente", "Parente ou procurador"], ["corretor", "Corretor"], ["", "Ninguém respondeu"]], im.contato?.papel ?? "-")}
  ${opcoes("outro", "Já está com outro corretor?", [["nao", "Não"], ["sim", "Sim"], ["exclusivo", "Sim, com exclusividade"]], im.contato?.outroCorretor ?? "")}
  ${opcoes("prazo", "Quando falar de novo?", PRAZOS, "3")}<div class="dupla data" id="escolhe-dia" hidden>${campo("data", "Dia", "", { tipo: "date" })}${campo("hora", "Hora", "10:00", { tipo: "time" })}</div>
  <div class="campo"><label for="c-nota">Anotação</label><textarea id="c-nota" name="nota" rows="3" placeholder="O que ele disse?"></textarea></div>${bt("Salvar", { envia: true })}</form>`, elo("Pediu para não ser procurado", { para: `apagar-${im.id}`, tipo: "perigo" }))}`;
export const perdi = (a, im) => h`${topo("Por que perdeu?", `ficha-${im.id}`, "Ficha", nomeImovel(im))}${corpo(h`<form class="grupo" style="gap:22px" data-envia="perdi">${opcoes("motivo", "Motivo", ["Já foi vendido", "Dono desistiu", "Está com outro corretor", "Preço não fecha", "Era golpe", "Outro"], "Já foi vendido")}${bt("Salvar como Perdido", { envia: true })}</form>`)}`;
export function captado(a, im) {
  const r = a.e.ajustes.responsavel, hoje = new Date(), iso = (d) => d.toLocaleDateString("sv-SE"), ate = new Date(hoje); ate.setDate(ate.getDate() + 90);
  return h`${topo("Passar para Captado", `ficha-${im.id}`, "Ficha", nomeImovel(im))}${corpo(!r ? h`${painel("aviso", h`<h2>${ico("alerta")}Falta um corretor com CRECI</h2><p>Oferecer e intermediar a venda é só para quem tem CRECI. Cadastre em Ajustes o corretor responsável que assina a autorização.</p>`)}${bt("Cadastrar corretor", { para: "corretor" })}`
    : h`<p>O dono precisa assinar a autorização de venda com ${r.nome} (CRECI ${r.creci}).</p><form class="grupo" style="gap:22px" data-envia="captado">${campo("assinada", "Assinada em", iso(hoje), { tipo: "date", mais: h`required` })}${campo("vale", "Vale até", iso(ate), { tipo: "date", mais: h`required` })}${caixa("exclusiva", "Com exclusividade", false)}${caixa("confirmo", "A autorização está assinada", false)}<p class="erro" role="alert" hidden></p>${bt("Salvar como Captado", { envia: true })}</form>`)}`;
}
export const corrigir = (a, im) => h`${topo("Corrigir a ficha", `ficha-${im.id}`, "Ficha")}${corpo(formImovel({ ...im, nome: im.contato?.nome, telefone: im.contato?.telefone }, { botao: "Salvar mudanças", envia: "corrigirImovel" }))}`;

// ---------- 2 e 4. clientes ----------
export const pedido = (cl) => `${cl.tipos.length ? cl.tipos.join(" ou ") : "Qualquer tipo"}${cl.quartos ? `, ${plural(cl.quartos, "quarto", "quartos")} ou mais` : ""}, até ${brl(cl.precoMaximo)}`;
const onde = (cl) => (cl.locais.length ? `${cl.locais.join(", ")} (${cl.cidade})` : cl.cidade);
export function buscar(a) {
  const l = a.e.clientes;
  return h`${topo("Buscar para cliente", "inicio", "Início", l.length ? "Para quem é a busca?" : "")}${corpo(l.length ? l.map((cl) => { const n = reais(a.e).filter((im) => vivo(im) && compat(im, cl).resultado === "recomendado").length; return h`<a class="cartao" href="#resultado-${cl.id}"><span class="nome">${cl.nome}</span><span>${pedido(cl)}</span><span>${onde(cl)}</span><b>${n ? plural(n, "imóvel combina", "imóveis combinam") : "Nada combina ainda"}</b></a>`; }) : h`<p>Cadastre quem quer comprar. O site cruza com os imóveis guardados.</p>`, bt("Cadastrar cliente", { para: "cliente", icone: "mais", tipo: l.length ? "borda" : "" }))}`;
}
export function resultado(a, cl) {
  const l = reais(a.e).filter(vivo).map((im) => ({ im, ...compat(im, cl) })).sort((x, y) => y.nota - x.nota), de = (f) => l.filter(f);
  const sim = de((x) => x.resultado === "recomendado"), capt = sim.filter((x) => x.im.situacao === "captado"), outros = sim.filter((x) => x.im.situacao !== "captado"), falta = de((x) => x.resultado === "confirmar"), nao = de((x) => x.resultado === "nao" && x.nota >= 75), golpe = de((x) => x.resultado === "golpe" && x.nota >= 75).length;
  const c = (x) => cartao(x.im, x), sec = (t, xs) => xs.length > 0 && h`<section class="grupo" style="gap:14px"><h2>${t}</h2>${xs.map(c)}</section>`;
  return h`${topo(`Imóveis para ${cl.nome}`, "buscar", "Buscar para cliente")}${corpo(h`<div class="grupo" style="gap:4px"><p>${pedido(cl)}</p><p>${onde(cl)}</p>${cl.indispensaveis.length ? h`<p><b>Não pode faltar:</b> ${cl.indispensaveis.map(nomeItem).join(", ")}</p>` : ""}<p>Paga: ${PAGAMENTOS[cl.pagamento].toLowerCase()}</p></div>`,
    h`<div class="grupo">${(cl.locais.length ? cl.locais : [""]).map((l2) => h`<button class="bt" type="button" data-acao="buscarDoCliente" data-valor="${l2}">${ico("lupa")}<span>${cl.locais.length > 1 ? `Buscar ${ondeFica(l2)}` : "Buscar mais"}</span></button>`)}</div>`,
    sec("Já captados", capt), sec(capt.length ? "Outros guardados" : "Combinam", outros), sec("Falta confirmar", falta), !sim.length && !falta.length && h`<p>Nenhum imóvel guardado combina ainda.</p>`,
    nao.length ? h`<section class="grupo"><h2>Não recomendados</h2><ul class="linhas">${nao.map((x) => h`<li><a href="#ficha-${x.im.id}">${nomeImovel(x.im)}</a><br>${x.frase}</li>`)}</ul></section>` : "", golpe ? h`<p class="pequeno">${plural(golpe, "imóvel ficou de fora por possível golpe", "imóveis ficaram de fora por possível golpe")}. <a href="#suspeitos">Ver</a></p>` : "", elo("Editar cliente", { para: `cliente-${cl.id}` }))}`;
}
export const clientes = (a) => h`${topo("Meus clientes")}${corpo(bt("Cadastrar cliente", { para: "cliente", icone: "mais" }), a.e.clientes.length ? a.e.clientes.map((cl) => h`<a class="cartao" href="#cliente-${cl.id}"><span class="nome">${cl.nome}</span><span>${pedido(cl)}</span><span>${onde(cl)}</span>${cl.exemplo ? h`<span class="fonte">exemplo</span>` : ""}</a>`) : h`<p>Nenhum cliente cadastrado.</p>`)}`;
const INDISPENSAVEIS = ["vaga", "elevador", "quintal", "suite", "varanda", "piscina", "churrasqueira", "servico", "pet", "condominioFechado", "portaria"];
export const cliente = (a, cl) => h`${topo(cl ? "Ficha do cliente" : "Novo cliente", "clientes", "Meus clientes")}${corpo(h`<form class="grupo" style="gap:24px" data-envia="salvarCliente">
  ${campo("nome", "Nome", cl?.nome, { mais: h`required`, completa: "off" })}${campo("telefone", "WhatsApp", cl?.telefone ? foneBonito(cl.telefone) : "", { tipo: "tel", dica: "(31) 9" })}
  ${escolhe("cidade", "Cidade", CIDADES.map((c) => c.nome), cl?.cidade ?? "Belo Horizonte")}<div class="grupo" data-varios>${lugares("bairroNovo", "Bairros ou regiões", "", "Digite para escolher")}<div class="marcados" id="locais">${(cl?.locais ?? []).map(marcado)}</div></div>
  ${opcoes("tipos", "Tipo", ["Apartamento", "Casa", "Cobertura", "Lote"], cl?.tipos ?? ["Apartamento"], { varios: true })}${dinheiro("precoMaximo", "Preço máximo", cl?.precoMaximo, { dica: "R$", mais: h`required` })}
  ${opcoes("quartos", "Quartos, no mínimo", [["", "Tanto faz"], "1", "2", "3", "4"], cl?.quartos ?? "")}${opcoes("indispensaveis", "Não pode faltar", INDISPENSAVEIS.map((k) => [k, maiuscula(nomeItem(k))]), cl?.indispensaveis, { varios: true })}
  ${opcoes("pagamento", "Como vai pagar", Object.entries(PAGAMENTOS), cl?.pagamento ?? "financiamento")}${caixa("avisei", "Avisei que guardo estes dados", !!cl?.avisadoEm, "A pessoa pode pedir para apagar quando quiser.")}<p class="erro" role="alert" hidden></p>${fixo(bt("Salvar cliente", { envia: true }))}</form>`, cl && elo("Apagar cliente", { acao: "apagarCliente", tipo: "perigo" }))}`;
export const marcado = (l) => h`<button type="button" data-acao="tiraLocal" data-valor="${l}">${l}<span aria-hidden="true">×</span><span class="oculto">Tirar</span><input type="hidden" name="locais" value="${l}"></button>`;

// ---------- 3. meus imóveis ----------
export function imoveis(a) {
  const s = SITUACOES[a.arg] ? a.arg : null, l = reais(a.e), n = (k) => l.filter((im) => im.situacao === k).length, hoje = retornos(a.e, fimDoDia()), dep = retornos(a.e, new Date(8e15)).filter((im) => !hoje.includes(im));
  const r = (im) => h`<a class="cartao" href="#ficha-${im.id}"><b>${maiuscula(quando(im.retorno.quando))}</b><span class="nome">${nomeImovel(im)}</span><span>${im.retorno.motivo}</span><span class="fonte">Situação: ${SITUACOES[im.situacao]}</span></a>`;
  const mostra = l.filter((im) => im.situacao === (s ?? "novo")).sort((x, y) => (x.golpe?.nivel === "alto") - (y.golpe?.nivel === "alto") || y.criadoEm.localeCompare(x.criadoEm));
  return h`${topo("Meus imóveis")}${corpo(h`<nav class="abas" aria-label="Situação">${Object.entries(SITUACOES).map(([k, t]) => h`<a href="#imoveis-${k}"${s === k && h` aria-current="true"`}><b>${n(k)}</b>${t}</a>`)}</nav>`,
    !s && hoje.length ? h`<section class="grupo" style="gap:14px"><h2>Retorno para hoje</h2>${hoje.map(r)}</section>` : "", !s && dep.length ? h`<section class="grupo" style="gap:14px"><h2>Depois</h2>${dep.map(r)}</section>` : "",
    h`<section class="grupo" style="gap:14px"><h2>${s ? SITUACOES[s] : "Novos, ainda sem contato"}</h2>${mostra.length ? mostra.map((im) => cartao(im)) : h`<p>Nenhum imóvel aqui.</p>`}</section>`, bt("Achar imóvel", { para: "achar", tipo: "borda", icone: "lupa" }))}`;
}

// ---------- ajustes ----------
export function ajustes(a) {
  const j = a.e.ajustes, r = j.responsavel;
  return h`${topo("Ajustes")}${corpo(h`<form class="grupo" data-envia="nome">${campo("nome", "Seu nome", j.nome, { ajuda: "Aparece na mensagem de WhatsApp.", completa: "name" })}${bt("Salvar nome", { envia: true, tipo: "borda" })}</form>`,
    h`<section class="grupo"><h2>Corretor responsável</h2><p>${r ? h`${r.nome}, CRECI ${r.creci}` : "Nenhum. Sem um corretor com CRECI, o site ajuda a achar e organizar, mas não a oferecer a venda."}</p>${bt(r ? "Mudar" : "Cadastrar corretor", { para: "corretor", tipo: "borda" })}</section>`,
    h`<section class="grupo"><h2>Página “Quero vender meu imóvel”</h2>${r?.zap ? h`<p>Mande o link para donos. As respostas chegam no WhatsApp ${foneTela(r.zap)}.</p>${a.previa ? h`<p><b>Nesta versão de teste o link não abre.</b> Funciona no site publicado.</p>` : h`${bt("Compartilhar o link", { acao: "linkVender" })}${elo("Ver a página", { fora: queroVender.endereco({ nome: j.nome, responsavel: r }, a.raiz) })}`}` : h`<p>Abre quando houver um corretor responsável com CRECI e WhatsApp.</p>`}</section>`,
    h`<section class="grupo"><h2>Cópia de segurança</h2><p>Os dados ficam só neste celular. ${j.ultimaCopia ? `Última cópia em ${dia(j.ultimaCopia)}.` : "Ainda sem cópia."}</p>${bt("Fazer ou voltar uma cópia", { para: "copia", tipo: "borda" })}</section>`,
    h`<section class="grupo"><h2>Seus dados e os dos outros</h2><p>Nada vai para servidor nenhum. Contato de dono parado há 6 meses some sozinho. Cliente fica até você apagar.</p>${elo("Apagar os dados de alguém", { para: "apagar", tipo: "esquerda" })}${elo("Trocar a senha", { para: "trocarSenha", tipo: "esquerda" })}${temExemplo(a.e) ? elo("Apagar os exemplos", { acao: "apagarExemplos", tipo: "esquerda" }) : elo("Carregar exemplos fictícios", { acao: "carregarExemplos", tipo: "esquerda" })}${elo("Apagar tudo", { para: "apagarTudo", tipo: "esquerda perigo" })}</section>`, bt("Sair", { acao: "sair", icone: "sair", tipo: "borda" }))}`;
}
export const corretor = (a) => { const r = a.e.ajustes.responsavel; return h`${topo("Corretor responsável", "ajustes", "Ajustes", "Quem tem CRECI e assume a venda com o dono.")}${corpo(h`<form class="grupo" style="gap:22px" data-envia="corretor">${campo("nome", "Nome", r?.nome, { mais: h`required` })}${campo("creci", "CRECI", r?.creci, { dica: "MG 12345", mais: h`required` })}${campo("zap", "WhatsApp que recebe os pedidos", r?.zap ? foneBonito(r.zap) : "", { tipo: "tel", ajuda: "Usado na página “Quero vender”. Pode ser o seu." })}<p class="erro" role="alert" hidden></p>${bt("Salvar", { envia: true })}</form>`, h`<p class="pequeno">Confirme com o CRECI-MG até onde você pode ajudar sem registro. Este site não substitui orientação jurídica.</p>`, r && elo("Tirar o corretor", { acao: "tirarCorretor", tipo: "perigo" }))}`; };
export const copia = (a) => h`${topo("Cópia de segurança", "ajustes", "Ajustes")}${corpo(h`<p>O arquivo sai protegido pela sua senha. Guarde no seu Google Drive ou mande para você mesmo no WhatsApp. Não mande para outra pessoa.</p>`, a.previa ? painel("aviso", h`<p>Nesta versão de teste, o arquivo não pode ser baixado. Funciona no site publicado.</p>`) : bt("Fazer cópia agora", { acao: "fazerCopia" }), h`<p>Trocou de celular? Abra o site no novo e volte a cópia.</p>`, bt("Voltar uma cópia", { para: "restaurar", tipo: "borda" }))}`;
export const trocarSenha = () => h`${topo("Trocar a senha", "ajustes", "Ajustes")}${corpo(h`<form class="grupo" style="gap:22px" data-envia="trocarSenha">${campo("atual", "Senha atual", "", { tipo: "password", modo: "numeric", mais: h`required` })}${campo("senha", "Senha nova", "", { tipo: "password", modo: "numeric", ajuda: "6 números ou mais.", mais: h`minlength="6" required` })}${campo("senha2", "Repita a senha nova", "", { tipo: "password", modo: "numeric", mais: h`minlength="6" required` })}<p class="erro" role="alert" hidden></p>${bt("Trocar", { envia: true })}</form><p class="pequeno">As cópias antigas continuam abrindo só com a senha antiga.</p>`)}`;
export const apagarTudo = () => h`${topo("Apagar tudo", "ajustes", "Ajustes")}${corpo(h`<p>Some tudo deste celular: imóveis, clientes, anotações e a senha. Não dá para desfazer.</p>`, bt("Apagar tudo", { acao: "apagarTudo", tipo: "perigo" }), bt("Cancelar", { para: "ajustes", tipo: "borda" }))}`;
export function apagar(a, im) {
  const q = (a.procura ?? "").trim(), acha = im ? [im] : q.length > 2 ? reais(a.e).filter((x) => casa(x, q)) : [], cl = !im && q.length > 2 ? a.e.clientes.filter((c) => casa({ contato: c }, q)) : [];
  return h`${topo(im ? "Apagar este contato" : "Apagar os dados de alguém", im ? `ficha-${im.id}` : "ajustes", im ? "Ficha" : "Ajustes")}${corpo(!im && h`<form class="grupo" data-envia="procurar">${campo("q", "Nome ou telefone", q)}${bt("Procurar", { envia: true, tipo: "borda" })}</form>`,
    acha.length || cl.length ? h`<ul class="linhas">${acha.map((x) => h`<li><b>${x.contato?.nome ?? "Sem nome"}</b>, ${foneTela(x.contato?.telefone)}<br>${nomeImovel(x)}</li>`)}${cl.map((x) => h`<li><b>${x.nome}</b>, ${foneTela(x.telefone)}<br>Cliente</li>`)}</ul>
    <p>Somem nome, telefone, link, conversas e anotações. Ficam só bairro, tipo, área e preço, sem dizer de quem.</p><form class="grupo" data-envia="apagarPessoa">${acha.map((x) => h`<input type="hidden" name="im" value="${x.id}">`)}${cl.map((x) => h`<input type="hidden" name="cl" value="${x.id}">`)}${acha.some((x) => x.contato?.telefone) ? caixa("nunca", "Pediu para não ser procurado", false, "O site avisa se este telefone aparecer de novo.") : ""}${h`<button class="bt perigo" type="submit">Apagar</button>`}</form>` : q.length > 2 ? h`<p>Não achei ninguém com “${q}”.</p>` : "")}`;
}
const casa = (x, q) => { const s = (t) => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), d = q.replace(/\D/g, ""); return s(x.contato?.nome).includes(s(q)) || (d.length > 3 && (x.contato?.telefone ?? "").includes(d)); };
export const naoAchei = () => h`${topo("Não achei esta tela")}${corpo(h`<p>O imóvel ou cliente pode ter sido apagado.</p>`, bt("Voltar ao início", { para: "inicio" }))}`;
export { pareceDono, NBSP };
