// Fonte: Facebook Marketplace. Só monta o endereço, como na OLX. O Facebook pede login e não separa dono de corretor.
import { CIDADES, REGIOES, regiaoDe } from "../lugares.js";
import { ITENS } from "../leitor.js";
import { ITEM_DO_FILTRO } from "../regras.js";

const centro = (f) => REGIOES[f.local] ?? REGIOES[regiaoDe(f.cidade, f.local)] ?? CIDADES.find((c) => c.nome === f.cidade) ?? CIDADES[0];
function lugarEPreco(f) {
  const c = centro(f), p = new URLSearchParams();
  if (f.de) p.append("minPrice", f.de);
  if (f.ate) p.append("maxPrice", f.ate);
  p.append("latitude", c.lat); p.append("longitude", c.lng); p.append("radius", c.raio);
  p.append("exact", "false"); p.append("sortBy", "creation_time_descend");
  return p;
}
const PALAVRA = { Apartamento: "apartamento", Casa: "casa", Cobertura: "cobertura", Lote: "lote" };

export const facebook = {
  id: "facebook", nome: "Facebook", site: "Facebook",
  endereco(f) {
    const p = lugarEPreco(f);
    if (f.tipo !== "Lote") {
      if (f.quartos) { p.append("minBedrooms", f.quartos); if (f.quartos < 5) p.append("maxBedrooms", f.quartos); }
      if (f.banheiros) p.append("minBathrooms", f.banheiros);
    }
    if (f.areaDe) p.append("minAreaSize", f.areaDe);
    if (f.areaAte) p.append("maxAreaSize", f.areaAte);
    return `https://www.facebook.com/marketplace/category/propertyforsale?${p}`;
  },
  // Plano B: as palavras vão no campo de busca do Marketplace.
  porPalavras(f) {
    const itens = [...new Set((f.itens ?? []).map((k) => ITEM_DO_FILTRO[k] ?? k))].slice(0, 1).map((k) => ITENS[k]?.[0].toLowerCase());
    const q = [PALAVRA[f.tipo] ?? "imóvel", "à venda", f.quartos && f.tipo !== "Lote" ? `${f.quartos} quartos` : "", f.local, f.local ? "" : f.cidade, ...itens].filter(Boolean).join(" ");
    const p = lugarEPreco(f); p.set("query", q);
    return `https://www.facebook.com/marketplace/search/?${p}`;
  },
  confira(f) {
    const r = ["quem anuncia"];
    if (f.tipo) r.push("tipo");
    if (f.vagas) r.push("vaga");
    if (f.iptuAte) r.push("IPTU");
    for (const k of f.itens ?? []) r.push(ITENS[ITEM_DO_FILTRO[k] ?? k]?.[0].toLowerCase());
    return [...new Set(r)];
  },
};
