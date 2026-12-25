// node provas/leitor.prova.mjs
import { ler, lerLink } from "../codigo/leitor.js";
let ok = 0, ruins = 0;
const igual = (nome, tem, quer) => { const a = JSON.stringify(tem), b = JSON.stringify(quer); if (a === b) ok++; else { ruins++; console.log(`x ${nome}\n    tem  ${a}\n    quer ${b}`); } };
function prova(nome, texto, quer, itens = {}, op) {
  const r = ler(texto, op);
  for (const [k, v] of Object.entries(quer)) igual(`${nome}: ${k}`, r.campos[k] ?? null, v);
  for (const [k, v] of Object.entries(itens)) igual(`${nome}: item ${k}`, r.itens[k] ?? null, v);
  for (const [k, t] of Object.entries(r.trechos)) if (!t) { ruins++; console.log("x trecho vazio", nome, k); }
  return r;
}
prova("dono simples", "Vendo meu apartamento no Milionários, 2 quartos, 58 m², 1 vaga coberta. R$ 345.000. Condomínio R$ 280, IPTU R$ 900 por ano. Aceito financiamento. Falar com Marcos (31) 90000-0001",
  { tipo: "Apartamento", cidade: "Belo Horizonte", bairro: "Milionários", regiao: "Barreiro", preco: 345000, area: 58, quartos: 2, vagas: 1, condominio: 280, iptu: 900, financia: true, telefone: "31900000001", nome: "Marcos" });
prova("mil por extenso", "Casa no Tirol 390 mil, três quartos sendo uma suíte, garagem para 2 carros, quintal, sem elevador. Não aceita financiamento",
  { tipo: "Casa", bairro: "Tirol", preco: 390000, quartos: 3, suites: 1, vagas: 2, financia: false, telefone: null, area: null }, { quintal: true, elevador: false });
prova("print da OLX", "Apartamento 2 quartos à venda\nR$ 365.000\nCondomínio R$ 270\nIPTU R$ 120\nDetalhes do imóvel\nQuartos\n2\nBanheiros\n1\nVagas na garagem\n1\nÁrea útil\n56m²\nLocalização\nBelo Horizonte, Copacabana\nVaranda\nPiscina\nElevador",
  { tipo: "Apartamento", preco: 365000, condominio: 270, iptu: 120, quartos: 2, banheiros: 1, vagas: 1, area: 56, cidade: "Belo Horizonte", bairro: "Copacabana", regiao: "Venda Nova" }, { varanda: true, piscina: true, elevador: true, churrasqueira: null });
prova("preço riscado", "Apto Buritis\nR$ 420.000 R$ 397.000\n70 m2, 3 qts, 2 vagas, 2 banheiros", { tipo: "Apartamento", bairro: "Buritis", preco: 397000, area: 70, quartos: 3, vagas: 2, banheiros: 2 });
prova("entrada e parcela", "Apartamento Minha Casa Minha Vida. Entrada R$ 3.500 e parcelas de R$ 799. 2 quartos no Vista Alegre", { tipo: "Apartamento", preco: null, quartos: 2, bairro: "Vista Alegre" });
igual("nota de preço parcial", ler("Apartamento 2 quartos R$ 799").notas.map((x) => [x.tipo, x.valor]), [["precoParcial", 799]]);
prova("entrada de verdade", "Casa Lindéia R$ 320.000, entrada de R$ 60.000 e o resto financiado pela Caixa", { preco: 320000, bairro: "Lindéia", tipo: "Casa" });
prova("lote", "Lote de 360 m² em Betim, bairro Brasileia, plano, R$ 210.000,00", { tipo: "Lote", cidade: "Betim", bairro: "Brasileia", preco: 210000, area: 360, regiao: null });
prova("casa em lote", "Vendo casa em lote de 360 metros, 180 m² de área construída, 3 quartos, bairro Eldorado, Contagem - MG. Valor 480 mil", { tipo: "Casa", area: 180, terreno: 360, quartos: 3, bairro: "Eldorado", cidade: "Contagem", preco: 480000 });
prova("casa só com terreno", "Casa Santa Helena lote de 360 m², 2 quartos, 350.000", { tipo: "Casa", area: null, terreno: 360, bairro: "Santa Helena", preco: 350000 });
prova("2/4", "Apartamento 2/4 no Diamante, 210mil, sem vaga", { quartos: 2, bairro: "Diamante", preco: 210000, vagas: 0 });
prova("distância não é área", "Apto a 200 metros do metrô, 47m², 2 quartos, bairro Floramar", { area: 47, bairro: "Floramar", regiao: "Norte" });
prova("rua não é bairro", "Apartamento na Rua Padre Eustáquio, bairro Carlos Prates. 3 quartos", { bairro: "Carlos Prates", regiao: "Noroeste" });
prova("bairro e região", "Vendo casa independente, bairro Diamante, região do Barreiro, R$ 260.000", { bairro: "Diamante", regiao: "Barreiro" });
prova("bairro entre parênteses", "Belo Horizonte, Independência (Barreiro)\nApartamento 3° andar R$ 255.000", { cidade: "Belo Horizonte", bairro: "Independência", regiao: "Barreiro", preco: 255000 });
prova("só Barreiro", "Ótimo Ap 2 Quartos Barreiro / BH - Perto de Tudo\nR$ 255.000", { bairro: "Barreiro", regiao: "Barreiro", cidade: "Belo Horizonte", quartos: 2, tipo: "Apartamento" });
prova("Contagem, bairro colado", "Contagem, Cabral\nApartamento 2 quartos R$ 365.000", { cidade: "Contagem", bairro: "Cabral", regiao: null });
prova("milhão", "Cobertura no Sion por R$ 1,2 milhão, 4 quartos, 3 vagas", { tipo: "Cobertura", preco: 1200000, bairro: "Sion", quartos: 4, vagas: 3 });
prova("milhão com ponto", "Casa 1.350.000 Belvedere", { preco: 1350000, bairro: "Belvedere" });
prova("vaga descoberta não é cobertura", "Apartamento com cobertura na garagem, 2 quartos", { tipo: "Apartamento" });
prova("fixo com DDD", "Casa. Tratar com Sr. João tel 31 5000-0000", { telefone: "3150000000", nome: "João" });
prova("sem DDD", "Casa no Jatobá, ligar 90000-1234", { telefone: "900001234" });
prova("55 na frente", "Contato: +55 31 9 0000-0007", { telefone: "31900000007" });
prova("código não é telefone", "Apartamento código 1500000002 CEP 30640-000 ref 2024-1234", { telefone: null });
prova("semi mobiliado", "Apartamento semi mobiliado, cozinha planejada, 1 suíte, 2 quartos, academia e salão de festas, portaria 24h", { suites: 1, quartos: 2 }, { mobiliado: null, armariosCozinha: true, academia: true, festas: true, portaria: true });
prova("mobiliado", "Apartamento mobiliado com ar condicionado e varanda, aceita pet", {}, { mobiliado: true, ar: true, varanda: true, pet: true });
prova("não tem piscina", "Prédio não tem piscina, tem elevador", {}, { piscina: false, elevador: true });
prova("vaga sem número", "Apto Castelo com vaga de garagem, 85m² úteis, 3 quartos, R$ 540.000", { vagas: 1, area: 85, bairro: "Castelo", regiao: "Pampulha" });
prova("quartos antes da vaga", "2 quartos 1 vaga 50m²", { quartos: 2, vagas: 1, area: 50 });
prova("preço no meio", "Valor: 280.000 reais. Condomínio: 350. Casa geminada 3 quartos Céu Azul", { preco: 280000, tipo: "Casa", bairro: "Céu Azul", regiao: "Venda Nova", quartos: 3 });
prova("condomínio sem R$", "Apartamento R$ 230.000\nCondomínio\nR$ 400", { preco: 230000, condominio: 400 });
prova("sem condomínio", "Apartamento tipo 2 quartos sem condomínio, Diamante\nR$ 165.000 IPTU R$ 200", { condominio: null, preco: 165000, iptu: 200, bairro: "Diamante" });
prova("avaliado", "Casa avaliada em R$ 500.000, vendo por R$ 430.000 urgente", { preco: 430000 });
prova("OCR trocado", "Apartamento\nRS 345.000\n58 m2\n2 quartos", { preco: 345000, area: 58, quartos: 2 });
prova("nada", "Ótima oportunidade, me chame", { tipo: null, preco: null, bairro: null, cidade: null, telefone: null, nome: null });
prova("palavras soltas não viram bairro", "Casa com ótima serra ao fundo, união da família, vitória garantida. R$ 300.000", { bairro: null, cidade: null });
prova("nome na frente", "Apartamento à venda, favor chamar no zap: Wilson 31 90000-0021", { nome: "Wilson", telefone: "31900000021" });
prova("proprietário", "Proprietário: Helena Souza. Casa em Sabará", { nome: "Helena Souza", cidade: "Sabará" });
const l = lerLink("Olha esse https://mg.olx.com.br/belo-horizonte-e-regiao/imoveis/apartamento-2-quartos-no-tirol-com-vaga-de-garagem-1500000001?utm=x legal");
igual("link", [l.link, l.site, l.fonte, l.titulo, l.lancamento], ["https://mg.olx.com.br/belo-horizonte-e-regiao/imoveis/apartamento-2-quartos-no-tirol-com-vaga-de-garagem-1500000001", "OLX", "olx", "apartamento 2 quartos no tirol com vaga de garagem", false]);
igual("lançamento", lerLink("https://mg.olx.com.br/belo-horizonte-e-regiao/lancamentos/residencial-tal-1560000000").lancamento, true);
igual("facebook", [lerLink("https://www.facebook.com/marketplace/item/123456789/?ref=share").link, lerLink("https://www.facebook.com/share/1AbC/").site], ["https://www.facebook.com/marketplace/item/123456789", "Facebook"]);
prova("só o link", "https://mg.olx.com.br/belo-horizonte-e-regiao/imoveis/apartamento-2-quartos-no-tirol-com-vaga-de-garagem-1500000001", { tipo: "Apartamento", quartos: 2, vagas: 1, bairro: "Tirol", preco: null, telefone: null });
const pg = prova("página do dono", "QUERO VENDER MEU IMÓVEL\nTipo: Casa\nCidade: Belo Horizonte\nBairro: Tirol\nQuartos: 3\nVagas: 2\nÁrea: 96 m²\nPreço: R$ 390.000\nNome: Helena\nWhatsApp: (31) 90000-0002\nSou: dona ou dono\nAutorizo guardar e me procurar: sim\nAutorizo mostrar a clientes: não\nEnviado em: 25/12/2026 09:30",
  { tipo: "Casa", bairro: "Tirol", regiao: "Barreiro", preco: 390000, area: 96, quartos: 3, telefone: "31900000002", nome: "Helena" });
igual("autorizações", [pg.pagina.sou, pg.pagina.guardar, pg.pagina.mostrar], ["dono", true, false]);
// Frases do jeito que aparecem em anúncios de verdade
prova("280 de condomínio", "Apto no Betânia, 2 quartos, 48m2, 280 de condomínio, 90 de iptu, R$ 260 mil", { preco: 260000, condominio: 280, iptu: 90, area: 48, bairro: "Betânia", regiao: "Oeste" });
prova("tudo minúsculo", "vendo casa no jardim leblon 3 quartos 2 banheiros garagem coberta 320 mil aceito carro no negócio", { tipo: "Casa", bairro: "Jardim Leblon", regiao: "Venda Nova", quartos: 3, banheiros: 2, vagas: 1, preco: 320000 });
prova("maiúsculas", "VENDO APARTAMENTO NO BAIRRO SERRANO 2 QUARTOS COM ELEVADOR R$ 310.000 TRATAR COM CARLOS 31 90000-0022", { tipo: "Apartamento", bairro: "Serrano", preco: 310000, nome: "Carlos", telefone: "31900000022", quartos: 2 }, { elevador: true });
prova("troca", "Vendo ou troco casa em Ribeirão das Neves, 2 quartos, 125.000 aceito proposta", { cidade: "Ribeirão das Neves", preco: 125000, tipo: "Casa", bairro: null });
prova("lagoa santa", "Casa em Lagoa Santa, condomínio fechado, piscina, 4 quartos, 250m² construídos em terreno de 1.000 m², R$ 1.450.000,00", { cidade: "Lagoa Santa", area: 250, terreno: 1000, preco: 1450000, quartos: 4, condominio: null }, { condominioFechado: true, piscina: true });
prova("kitnet", "Kitnet no Centro de BH, 28m², R$ 160.000", { tipo: "Apartamento", cidade: "Belo Horizonte", area: 28, preco: 160000 });
prova("com ágio", "Passo ágio de apartamento no Jardim Vitória. Ágio R$ 45.000 mais parcelas de R$ 890", { bairro: "Jardim Vitória" });
prova("ano não é preço", "Prédio de 2015, reformado em 2023, 2 quartos, bairro Estoril", { preco: null, bairro: "Estoril" });
// Anúncio de longe: a OLX completa a lista com outras cidades
const lg = (t) => ler(t).notas.find((x) => x.tipo === "longe")?.trecho ?? null;
igual("longe: Uberlândia", [lg("Casa nova\nR$ 510.000\nUberlândia, Pampulha\n3 quartos"), ler("Casa nova\nR$ 510.000\nUberlândia, Pampulha\n3 quartos").campos.cidade ?? null, ler("Casa nova\nR$ 510.000\nUberlândia, Pampulha\n3 quartos").campos.bairro], ["Uberlândia", null, "Pampulha"]);
igual("longe: Ipatinga", lg("casa com 3 quartos em ipatinga R$ 360.000\nIpatinga, Centro"), "Ipatinga");
igual("longe: Juiz de Fora - MG", lg("Casa 3 quartos no Santa Terezinha, Juiz de Fora - MG, R$ 540.000"), "Juiz de Fora");
igual("rua não é cidade", lg("Apartamento no Barro Preto, Belo Horizonte. Rua Juiz de Fora, 800. R$ 300.000"), null);
igual("rua sem cidade escrita", lg("Apartamento 2 quartos no bairro Barro Preto. Rua Uberaba, 120. R$ 300.000"), null);
igual("nome de pessoa não é cidade", lg("Apartamento 2 quartos\nR$ 300.000\nMariana\nNa OLX desde 2019"), null);
igual("link de outra região", lerLink("https://mg.olx.com.br/regiao-de-uberlandia-e-uberaba/imoveis/casa-nova-1500000003").longe, "fica em outra região de Minas");
igual("link de outro estado", lerLink("https://sp.olx.com.br/sao-paulo-e-regiao/imoveis/casa-1470000000").longe, "fica em outro estado");
igual("link de BH", lerLink("https://mg.olx.com.br/belo-horizonte-e-regiao/imoveis/casa-1470000000").longe, null);

console.log(`${ok} ok, ${ruins} falhas`);
process.exit(ruins ? 1 : 0);
