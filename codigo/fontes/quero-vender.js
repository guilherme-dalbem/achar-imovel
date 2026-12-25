// Fonte: página pública "Quero vender meu imóvel". Não grava nada: monta a mensagem e o próprio dono envia pelo WhatsApp.
// Só existe com um corretor responsável, com CRECI, cadastrado em Ajustes.
import { CABECALHO } from "../leitor.js";

const cod = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const abre = (h) => { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h.replace(/^#/, "").replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)))); } catch { return null; } };

export const queroVender = {
  id: "pagina", nome: "Página “Quero vender”",
  endereco({ nome, responsavel }, raiz) {
    if (!responsavel?.nome || !responsavel?.creci || !responsavel?.zap) return null;
    return new URL("vender.html", raiz).href + "#" + cod({ n: nome, r: responsavel.nome, c: responsavel.creci, z: responsavel.zap });
  },
  mensagem(d, quando = new Date()) {
    const v = (x) => (x === "" || x == null ? "não informado" : x);
    return [CABECALHO, `Tipo: ${v(d.tipo)}`, `Cidade: ${v(d.cidade)}`, `Bairro: ${v(d.bairro)}`, `Quartos: ${v(d.quartos)}`, `Vagas: ${v(d.vagas)}`, `Área: ${d.area ? d.area + " m²" : "não informado"}`, `Preço: ${v(d.preco)}`,
      `Nome: ${v(d.nome)}`, `WhatsApp: ${v(d.telefone)}`, `Sou: ${v(d.sou)}`, `Autorizo guardar e me procurar: ${d.guardar ? "sim" : "não"}`, `Autorizo mostrar a clientes: ${d.mostrar ? "sim" : "não"}`,
      `Enviado em: ${quando.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}`].join("\n");
  },
};
