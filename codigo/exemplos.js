// Dados fictícios para testar o site. Nenhum imóvel, pessoa ou telefone daqui existe.
import { regiaoDe } from "./lugares.js";

export function exemplos(agora = new Date()) {
  const dias = (n, h = 10) => { const d = new Date(agora); d.setDate(d.getDate() + n); d.setHours(h, 0, 0, 0); return d.toISOString(); };
  const D = (motivo) => ({ tipo: "dono", motivo }), C = (motivo) => ({ tipo: "corretor", motivo }), N = (motivo) => ({ tipo: "duvida", motivo });
  let k = 0;
  const im = (o) => {
    const { visto = -2, site = "OLX", fonte = "olx", fone, nome, historico = [], ...r } = o;
    return { id: "ex" + ++k, exemplo: true, cidade: "Belo Horizonte", situacao: "novo", itens: {}, golpeTexto: [], recusa: null, financia: null, vagas: null,
      ...r, quemTexto: r.quem, regiao: regiaoDe(r.cidade ?? "Belo Horizonte", r.bairro), contato: { nome: nome ?? null, telefone: fone ?? null, papel: r.papel ?? null, confirmadoEm: r.papel ? dias(visto + 1) : null },
      anuncios: [{ fonte, site, link: null, vistoEm: dias(visto), como: fonte === "texto" ? "" : "print", preco: r.preco }], historico: [{ quando: dias(visto), tipo: "situacao", texto: "Guardado" }, ...historico], criadoEm: dias(visto), mexidoEm: dias(visto) };
  };
  const parecido = (m2, area) => ({ ...im({ tipo: "Apartamento", bairro: "Milionários", preco: Math.round((m2 * area) / 1000) * 1000, area, quartos: 2, quem: N("") }), soComparar: true });
  return {
    imoveis: [
      im({ tipo: "Apartamento", bairro: "Milionários", preco: 345000, area: 58, quartos: 2, banheiros: 1, vagas: 1, condominio: 280, iptu: 900, financia: true, itens: { varanda: true, elevador: true, portaria: true }, quem: D("Diz “vendo meu apartamento”."), nome: "Marcos", fone: "31900000001" }),
      im({ tipo: "Casa", bairro: "Tirol", preco: 390000, area: 96, quartos: 3, suites: 1, banheiros: 2, vagas: 2, financia: true, itens: { quintal: true, churrasqueira: true, suite: true }, situacao: "visita", visto: -8, papel: "dono", quem: D("Diz “direto com a proprietária”."), nome: "Helena", fone: "31900000002",
        retorno: { quando: dias(0, 10), motivo: "Perguntar o que decidiu depois da visita" }, historico: [{ quando: dias(-6), tipo: "contato", texto: "Falei com a dona. Aceita receber visita." }, { quando: dias(-3), tipo: "situacao", texto: "Visita" }] }),
      im({ tipo: "Casa", bairro: "Eldorado", cidade: "Contagem", preco: 480000, area: 120, quartos: 3, banheiros: 2, vagas: 2, itens: { quintal: true, piscina: true }, visto: -5, quem: N("O texto não dá pista de quem anuncia."), site: "Facebook", fonte: "facebook", fone: "31900000003" }),
      im({ tipo: "Apartamento", bairro: "Castelo", preco: 540000, area: 85, quartos: 3, suites: 1, banheiros: 2, vagas: 2, financia: true, itens: { elevador: true, piscina: true, suite: true }, visto: -5, quem: D("Veio do filtro “Direto com o proprietário” da OLX."), nome: "Rita", fone: "31900000004" }),
      im({ tipo: "Apartamento", bairro: "Diamante", preco: 310000, area: 52, quartos: 2, banheiros: 1, vagas: 0, itens: { elevador: false }, visto: -7, quem: C("Tem CRECI no texto."), site: "ZAP", fonte: "link" }),
      im({ tipo: "Apartamento", bairro: "Santa Helena", preco: 335000, area: 55, quartos: 2, banheiros: 1, visto: -7, quem: N("O texto não dá pista de quem anuncia."), site: "Texto colado", fonte: "texto" }),
      im({ tipo: "Casa", bairro: "Teixeira Dias", preco: 298000, area: 70, quartos: 2, banheiros: 1, vagas: 1, itens: { quintal: true }, recusa: "“Dispenso corretores”", quem: D("Veio do filtro “Direto com o proprietário” da OLX."), fone: "31900000005" }),
      im({ tipo: "Apartamento", bairro: "Padre Eustáquio", preco: 430000, area: 62, quartos: 2, banheiros: 1, vagas: 1, financia: true, itens: { elevador: false }, situacao: "contatei", visto: -10, quem: D("Diz “vendo meu apartamento”."), fone: "31900000006", retorno: { quando: dias(7, 14), motivo: "Pediu para ligar na semana que vem" } }),
      im({ tipo: "Apartamento", bairro: "Barreiro de Baixo", preco: 365000, area: 60, quartos: 2, banheiros: 1, vagas: 1, itens: { elevador: true }, visto: -1, quem: D("Diz “meu apartamento”."), nome: "Paulo", fone: "31900000007" }),
      im({ tipo: "Lote", bairro: "Brasileia", cidade: "Betim", preco: 210000, area: 360, quartos: null, situacao: "perdido", visto: -15, motivoPerda: "Vendeu para outra pessoa", quem: D("Diz “meu lote”."), site: "Texto colado", fonte: "texto" }),
      im({ tipo: "Apartamento", bairro: "Diamante", preco: 125000, area: 54, quartos: 2, banheiros: 1, vagas: 1, visto: -1, site: "Facebook", fonte: "facebook", quem: D("Diz “meu apartamento”."), fone: "11900000008",
        golpeTexto: [{ peso: 3, titulo: "Pede dinheiro antes da visita", trecho: "faça um Pix para reservar" }, { peso: 2, titulo: "O dono diz que está fora do país", trecho: "moro no exterior" }, { peso: 1, titulo: "Tem pressa para fechar", trecho: "preciso vender hoje" }, { peso: 1, titulo: "Telefone com DDD 11, de fora de Minas", trecho: "" }] }),
      ...[[5650, 55], [5900, 60], [6100, 58], [6180, 52], [6350, 62], [6500, 57]].map(([m, a]) => parecido(m, a)),
    ],
    clientes: [
      { id: "ec1", exemplo: true, nome: "Ana Ribeiro", telefone: "31900000011", cidade: "Belo Horizonte", locais: ["Barreiro"], tipos: ["Apartamento"], precoMaximo: 400000, quartos: 2, indispensaveis: ["vaga"], pagamento: "financiamento", criadoEm: dias(-12), avisadoEm: dias(-12) },
      { id: "ec2", exemplo: true, nome: "Carlos e Júlia", telefone: "31900000012", cidade: "Contagem", locais: ["Eldorado"], tipos: ["Casa"], precoMaximo: 500000, quartos: 3, indispensaveis: ["quintal"], pagamento: "financiamento", criadoEm: dias(-9), avisadoEm: dias(-9) },
      { id: "ec3", exemplo: true, nome: "Lúcia Prado", telefone: "31900000013", cidade: "Belo Horizonte", locais: ["Castelo", "Ouro Preto"], tipos: ["Apartamento"], precoMaximo: 560000, quartos: 2, indispensaveis: ["elevador"], pagamento: "avista", criadoEm: dias(-4), avisadoEm: dias(-4) },
    ],
  };
}

// Anúncio inventado para experimentar a leitura.
export const ANUNCIO_TESTE = `Vendo meu apartamento no Tirol, Belo Horizonte
R$ 298.000
2 quartos com armários, 1 banheiro, 55 m², 1 vaga coberta, varanda, prédio com elevador e piscina.
Condomínio R$ 260. Aceito financiamento.
Falar com Sônia (31) 90000-0009`;
