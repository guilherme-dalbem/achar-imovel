// node provas/regras.prova.mjs
import { ler } from "../codigo/leitor.js";
import { quemAnuncia } from "../codigo/anunciante.js";
import { sinaisDeGolpe, pisoDaBusca } from "../codigo/golpe.js";
import * as R from "../codigo/regras.js";
import { olx } from "../codigo/fontes/olx.js";
import { facebook } from "../codigo/fontes/facebook.js";
import { queroVender, abre } from "../codigo/fontes/quero-vender.js";
let ok = 0, ruins = 0;
const igual = (nome, tem, quer) => { const a = JSON.stringify(tem), b = JSON.stringify(quer); if (a === b) ok++; else { ruins++; console.log(`x ${nome}\n    tem  ${a}\n    quer ${b}`); } };
const quem = (texto, mais = {}) => quemAnuncia({ texto, ...mais });

// Quem anuncia
for (const [t, q, rec, m] of [
  ["Vendo meu apartamento no Tirol", "dono", false], ["Apartamento 2 quartos. CRECI 12345", "corretor", false], ["Vendo meu apartamento, CRECI-MG 9999", "corretor", false],
  ["Direto com o proprietário, sem corretor", "dono", true], ["Dispenso corretores e imobiliárias. 2 quartos", "duvida", true], ["Não aceito corretor", "duvida", true], ["Corretores favor não insistir. Vendo minha casa", "dono", true],
  ["Casa Boa Imóveis tem ótimas opções", "corretor", false], ["Silva Imóveis apresenta", "corretor", false], ["Apartamento ref. AP0123, agende sua visita", "corretor", false], ["Agende sua visita", "duvida", false],
  ["Apartamento 2 quartos no Diamante", "duvida", false], ["Minha Casa Minha Vida, unidades disponíveis", "corretor", false], ["Particular vende casa", "dono", false], ["Sou corretor", "corretor", false],
  ["Apartamento 2 quartos", "dono", false, { direto: true }], ["Apartamento 2 quartos", "corretor", false, { mesmoContato: 3 }], ["Apartamento", "corretor", false, { link: { lancamento: true } }],
  ["Vendo imóveis usados", "duvida", false], ["Não aceito troca nem carro, só corretor credenciado visita", "corretor", false],
]) { const r = quem(t, m); igual(`quem: ${t}`, [r.tipo, !!r.recusa], [q, rec]); if (!r.motivo) { ruins++; console.log("x sem motivo", t); } }

// Golpe
const g = (texto, mais = {}) => { const l = ler(texto); return sinaisDeGolpe({ texto: l.texto, campos: l.campos, notas: l.notas, ...mais }); };
for (const [t, n, m] of [
  ["Apartamento 2 quartos no Tirol R$ 240.000, aceito financiamento", "nenhum"], ["Faça um pix de R$ 500 para reservar a visita", "alto"], ["Moro no exterior e preciso vender hoje", "alto"], ["Moro em Portugal. Casa 3 quartos", "atencao"],
  ["Venda urgente, 2 quartos", "atencao"], ["Não é possível visitar, envio as chaves por correio", "alto"], ["Não comente o valor com o morador", "alto"], ["Contrato de gaveta, 2 quartos", "atencao"], ["Passo ágio, assumir financiamento", "atencao"],
  ["Apartamento R$ 799, 2 quartos", "atencao"], ["Casa, falar 11 90000-0007", "atencao"], ["Casa, falar 31 90000-0007", "nenhum"], ["Entrada de R$ 60.000 e o resto financiado. R$ 300.000", "nenhum"], ["Sinal de 10% e o restante no financiamento", "nenhum"],
  ["Apartamento bom", "alto", { comparacao: { n: 6, dif: -45 } }], ["Apartamento bom", "atencao", { comparacao: { n: 6, dif: -28 } }], ["Apartamento bom", "nenhum", { comparacao: { n: 4, dif: -60 } }], ["Venda urgente", "alto", { gemeo: "Apartamento" }],
  ["Agende sua visita, pagamento facilitado", "nenhum"], ["Garanto a documentação em dia", "nenhum"], ["Aceito Pix, transferência ou financiamento", "nenhum"], ["Posse imediata", "nenhum"],
]) igual(`golpe: ${t}`, g(t, m).nivel, n);
igual("piso", [pisoDaBusca(400000), pisoDaBusca(null), pisoDaBusca(60000)], [140000, 50000, 30000]);

// Compatibilidade: os mesmos números do plano
const im = (o) => ({ id: Math.random().toString(36), situacao: "novo", cidade: "Belo Horizonte", itens: {}, anuncios: [], criadoEm: new Date().toISOString(), quem: { tipo: "dono" }, ...o });
const A = im({ tipo: "Apartamento", bairro: "Milionários", regiao: "Barreiro", preco: 345000, area: 58, quartos: 2, vagas: 1, financia: true });
const B = im({ tipo: "Casa", bairro: "Tirol", regiao: "Barreiro", preco: 390000, area: 96, quartos: 3, vagas: 2, financia: true });
const E = im({ tipo: "Apartamento", bairro: "Diamante", regiao: "Barreiro", preco: 310000, area: 52, quartos: 2, vagas: 0 });
const F = im({ tipo: "Apartamento", bairro: "Santa Helena", regiao: "Barreiro", preco: 335000, area: 55, quartos: 2 });
const K = im({ tipo: "Apartamento", bairro: "Barreiro de Baixo", regiao: "Barreiro", preco: 365000, area: 60, quartos: 2, vagas: 1, situacao: "captado" });
const ana = { cidade: "Belo Horizonte", locais: ["Barreiro"], tipos: ["Apartamento"], precoMaximo: 400000, quartos: 2, indispensaveis: ["vaga"], pagamento: "financiamento" };
igual("notas", [A, B, E, F, K].map((x) => { const r = R.compat(x, ana); return [r.nota, r.resultado]; }), [[100, "recomendado"], [85, "recomendado"], [90, "nao"], [90, "confirmar"], [90, "recomendado"]]);
igual("frase cheia", R.compat(A, ana).frase, "Atende tudo: bairro, preço, tipo, quartos, financiamento e vaga.");
igual("frase com falta", R.compat(K, ana).frase, "Atende bairro, preço, tipo, quartos e vaga; falta saber se aceita financiamento.");
igual("5% acima", R.compat({ ...A, preco: 415000 }, ana).nota, 85); igual("6% acima", R.compat({ ...A, preco: 425000 }, ana).nota, 70);
igual("outra cidade", R.compat({ ...A, cidade: "Contagem", bairro: "Eldorado", regiao: null }, ana).nota, 70);
igual("outro bairro não é recomendado", [R.compat({ ...A, bairro: "Castelo", regiao: "Pampulha" }, ana).nota, R.compat({ ...A, bairro: "Castelo", regiao: "Pampulha" }, ana).resultado], [70, "abaixo"]);
igual("preço não informado pede confirmação", [R.compat({ ...A, preco: null }, ana).resultado, R.compat({ ...A, preco: null }, ana).frase], ["confirmar", "Atende bairro, tipo, quartos, financiamento e vaga; falta saber o preço."]);
igual("bairro não informado pede confirmação", R.compat({ ...A, bairro: null, regiao: null }, ana).resultado, "confirmar");
igual("golpe fica fora", R.compat({ ...A, golpe: { nivel: "alto" } }, ana).resultado, "golpe"); igual("recusa fica fora", R.compat({ ...A, recusa: true }, ana).resultado, "recusa");

// Preço por m²
const par = (m2, i) => im({ tipo: "Apartamento", bairro: "Milionários", regiao: "Barreiro", preco: Math.round(m2 * 58), area: 58, quartos: 2, contato: { telefone: "3190000" + i } });
igual("4 comparáveis", R.compara(A, [5650, 5900, 6100, 6180].map(par)).mediana ?? null, null);
igual("6 comparáveis", Math.round(R.compara(A, [5650, 5900, 6100, 6180, 6350, 6500].map(par)).mediana), 6140);

// Repetidos
const an = (link) => [{ fonte: "olx", link }];
igual("mesmo link", R.repetido({ ...A, id: "x", anuncios: an("L1") }, [{ ...A, anuncios: an("L1") }]).certeza, true);
igual("mesmo telefone", R.repetido({ ...A, id: "x", contato: { telefone: "31900000007" } }, [{ ...A, contato: { telefone: "900000007" }, preco: 350000 }]).certeza, false);
igual("falta a vaga num dos anúncios", R.repetido({ ...A, id: "x", vagas: null, contato: {} }, [A])?.certeza, false);
igual("vaga diferente não é o mesmo", R.repetido({ ...A, id: "x", vagas: (A.vagas ?? 0) + 1, contato: {} }, [A]), null);
igual("outro imóvel", R.repetido({ ...B, id: "x" }, [A]), null);
igual("cópia mais barata", !!R.gemeoMaisCaro({ ...A, id: "x", preco: 250000, contato: { telefone: "11900000008" } }, [{ ...A, contato: { telefone: "31900000007" } }]), true);

// Mensagem
igual("sem corretor", R.mensagem({ ...A, contato: { nome: "Marcos Lima" } }, { nome: "José", clientes: [{ resultado: "recomendado" }] }), "Olá, Marcos! Meu nome é José. Vi seu anúncio do apartamento de 2 quartos no bairro Milionários. Ainda está à venda?");
igual("com corretor e cliente", R.mensagem({ ...B, contato: {} }, { nome: "José", responsavel: { nome: "Marta Nunes", creci: "MG 00000" }, clientes: [{ resultado: "recomendado" }] }), "Olá! Meu nome é José e trabalho com Marta Nunes (CRECI MG 00000). Vi seu anúncio da casa de 3 quartos no bairro Tirol. Ainda está à venda? Temos uma pessoa procurando um imóvel assim. Se preferir não falar com corretor, é só me avisar.");
igual("sem cliente não cita", /Temos/.test(R.mensagem(A, { nome: "J", responsavel: { nome: "M", creci: "1" }, clientes: [{ resultado: "confirmar" }] })), false);
igual("zap", R.zap("31900000007", "Oi"), "https://wa.me/5531900000007?text=Oi");

// Endereços
const f = { cidade: "Belo Horizonte", local: "Barreiro", quartos: 2, ate: 400000, de: 140000, direto: true };
igual("olx exemplo", olx.endereco(f), "https://www.olx.com.br/imoveis/venda/estado-mg/belo-horizonte?q=barreiro&ps=140000&pe=400000&ros=2&roe=2&f=p&sf=1");
igual("olx cheio", olx.endereco({ ...f, tipo: "Cobertura", vagas: 1, banheiros: 2, areaDe: 50, areaAte: 120, iptuAte: 3000, itens: ["piscina", "piscinaPredio", "elevador"] }), "https://www.olx.com.br/imoveis/venda/apartamentos/cobertura/estado-mg/belo-horizonte?q=barreiro&ps=140000&pe=400000&ros=2&roe=2&bas=2&gsp=1&ss=50&se=120&ipe=3000&rfs=110&rcf=205&rcf=203&f=p&sf=1");
igual("olx lote", olx.endereco({ cidade: "São José da Lapa", tipo: "Lote", ate: 200000, quartos: 2 }), "https://www.olx.com.br/imoveis/terrenos/estado-mg/sao-jose-da-lapa?pe=200000&sf=1");
igual("olx região sem filtro", [olx.endereco({ cidade: "Belo Horizonte", local: "Oeste" }).includes("q="), olx.confira({ cidade: "Belo Horizonte", local: "Oeste" }).length], [false, 1]);
igual("facebook", facebook.endereco(f), "https://www.facebook.com/marketplace/category/propertyforsale?minPrice=140000&maxPrice=400000&latitude=-19.976&longitude=-44.025&radius=7&exact=false&sortBy=creation_time_descend&minBedrooms=2&maxBedrooms=2");
igual("facebook palavras", new URL(facebook.porPalavras({ ...f, tipo: "Casa", itens: ["piscina"] })).searchParams.get("query"), "casa à venda 2 quartos Barreiro piscina");
igual("facebook confira", facebook.confira({ ...f, vagas: 1, itens: ["piscinaPredio"] }), ["quem anuncia", "vaga", "piscina"]);

// Página do dono: o que sai é o que volta
const msg = queroVender.mensagem({ tipo: "Casa", cidade: "Contagem", bairro: "Eldorado", quartos: 3, vagas: "", area: 120, preco: "R$ 480.000", nome: "Rita", telefone: "(31) 90000-0003", sou: "dona ou dono", guardar: true, mostrar: false });
const volta = ler("Encaminhada\n" + msg);
igual("página ida e volta", [volta.campos.tipo, volta.campos.preco, volta.campos.vagas ?? null, volta.campos.area, volta.campos.telefone, volta.pagina.sou, volta.pagina.guardar, volta.pagina.mostrar], ["Casa", 480000, null, 120, "31900000003", "dono", true, false]);
igual("sem CRECI não tem página", queroVender.endereco({ nome: "J", responsavel: { nome: "M", zap: "31" } }, "https://x.y/"), null);
const e = queroVender.endereco({ nome: "José", responsavel: { nome: "Márcia", creci: "MG 1", zap: "31999" } }, "https://x.y/z/");
igual("endereço da página", [e.split("#")[0], abre(new URL(e).hash).r], ["https://x.y/z/vender.html", "Márcia"]);

// Filtro dos guardados
igual("filtro", [A, B, E, F, K].map((x) => R.passa(x, { cidade: "Belo Horizonte", local: "Barreiro", quartos: 2, ate: 400000, vagas: 1 })), [true, false, false, true, true]);
igual("suspeito escondido", R.visiveis([A, { ...A, golpe: { nivel: "alto" } }, { ...A, quem: { tipo: "corretor" } }]).length, 1);
igual("fora da busca", R.foraDaBusca({ ...B, preco: 450000 }, { ...f, vagas: 1 }), ["custa R$\u00a0450.000", "tem 3 quartos"]);
igual("título", R.tituloBusca(f), "2 quartos no Barreiro, até R$\u00a0400.000");
console.log(`${ok} ok, ${ruins} falhas`);
process.exit(ruins ? 1 : 0);
