// Fonte: OLX. Só monta o endereço da busca com os filtros. Quem abre e lê os anúncios é a pessoa:
// os termos da OLX (cláusula 9.2) não deixam um programa copiar os anúncios sem autorização.
// Parâmetros conferidos na própria OLX em 25/12/2026.
import { slug, simples, REGIOES } from "../lugares.js";

const IMOVEL = { academia: 100, ar: 102, servico: 103, armariosCozinha: 104, armariosQuarto: 105, suite: 106, churrasqueira: 107, mobiliado: 109, piscina: 110, varanda: 115 };
const PREDIO = { academiaPredio: 200, murado: 201, condominioFechado: 202, elevador: 203, pet: 204, piscinaPredio: 205, portao: 206, portaria: 207, festasPredio: 208, seguranca: 209 };
const CAMINHO = { Apartamento: "venda/apartamentos", Casa: "venda/casas", Cobertura: "venda/apartamentos/cobertura", Lote: "terrenos" };

// Só estas três regiões aparecem no endereço dos anúncios, como em "Tirol (Barreiro)".
export const REGIOES_NA_OLX = ["Barreiro", "Venda Nova", "Pampulha"];
const regiaoSemFiltro = (f) => f.local && simples(f.cidade) === "belo horizonte" && Object.keys(REGIOES).includes(f.local) && !REGIOES_NA_OLX.includes(f.local);

export const olx = {
  id: "olx", nome: "OLX", site: "OLX",
  endereco(f) {
    const p = new URLSearchParams();
    const lote = f.tipo === "Lote";
    if (f.local && !regiaoSemFiltro(f)) p.append("q", f.local.toLowerCase());
    if (f.de) p.append("ps", f.de);
    if (f.ate) p.append("pe", f.ate);
    if (f.quartos && !lote) { p.append("ros", f.quartos); p.append("roe", f.quartos); }
    if (f.banheiros && !lote) p.append("bas", f.banheiros);
    if (f.vagas && !lote) p.append("gsp", f.vagas);
    if (f.areaDe) p.append("ss", f.areaDe);
    if (f.areaAte) p.append("se", f.areaAte);
    if (f.iptuAte) p.append("ipe", f.iptuAte);
    if (!lote) for (const k of f.itens ?? []) { if (IMOVEL[k]) p.append("rfs", IMOVEL[k]); if (PREDIO[k]) p.append("rcf", PREDIO[k]); }
    if (f.direto) p.append("f", "p");
    p.append("sf", "1");                                   // mais recentes primeiro
    return `https://www.olx.com.br/imoveis/${CAMINHO[f.tipo] ?? "venda"}/estado-mg/${slug(f.cidade)}?${p}`;
  },
  // O que a pessoa precisa conferir no anúncio, porque o endereço não leva.
  confira(f) { return regiaoSemFiltro(f) ? [`região ${f.local}: a OLX não separa, escolha um bairro para afinar`] : []; },
};
