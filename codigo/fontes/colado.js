// Fonte: link ou texto colado, ou recebido pelo Compartilhar do Android. Lido no próprio celular.
import { ler, completa } from "../leitor.js";
export const colado = {
  id: "colado", nome: "Link ou texto colado",
  ler: (texto, titulo) => ler(texto, { titulo }),
  lerPrint: ([a, b], junto = "") => completa(ler(junto ? junto + "\n" + a : a), b ? ler(b) : null),
  daFonte: (lido) => (lido.pagina ? { fonte: "pagina", site: "Página “Quero vender”", como: "" } : lido.link ? { fonte: lido.link.fonte, site: lido.link.site, como: "link" } : { fonte: "texto", site: "Texto colado", como: "" }),
};
