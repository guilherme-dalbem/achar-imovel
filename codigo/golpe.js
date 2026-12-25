// Sinais de golpe no anúncio. O site nunca diz "seguro": diz o que achou e o que conferir antes de pagar.
// Base dos sinais: preço muito abaixo, dinheiro antes da visita, dono que não aparece, pressa e falta de documento
// (CRECI-ES, Serasa, O Povo, Chaves na Mão e NR Advogados; links no README).
import { simples } from "./lugares.js";

const ANTES = "(?:pix|deposito|transferencia|sinal|taxa|adiantamento|calcao|caucao|pagamento)";
const REGRAS = [
  [3, new RegExp(`${ANTES}[^.\\n]{0,50}(?:antes da visita|(?:para|pra|p/) (?:visitar|agendar|reservar|garantir|segurar|marcar)|(?:da|de|a) reserva)`), "Pede dinheiro antes da visita"],
  [3, new RegExp(`(?:reserv|garant|segur|agend)[a-z]*[^.\\n]{0,40}(?:com|mediante|por|via|fazendo)[^.\\n]{0,14}${ANTES}`), "Pede dinheiro para reservar"],
  [3, new RegExp(`(?:visita|chaves?|endereco|documentos?)[^.\\n]{0,40}(?:apos|depois d[oae]|mediante|so com)[^.\\n]{0,24}${ANTES}`), "Só mostra o imóvel depois do pagamento"],
  [3, /nao (?:coment|fal|dig|mencion)[a-z]*[^.\n]{0,40}(?:valor|preco|comissao|dono|propriet|morador|inquilin)|(?:diga|fale|fala) que (?:e|voce e|sou)[^.\n]{0,20}(?:primo|parente|amigo|funcionari|cunhad)/, "Pede para esconder algo do dono ou do morador"],
  [3, /(?:nao (?:da|tem como|e possivel|posso|consigo) (?:para )?(?:visitar|mostrar|fazer visita))|sem (?:possibilidade de )?visitas?\b|visita (?:somente|apenas|so) (?:online|virtual|por video)|chaves? (?:pelo|por|via) (?:correio|sedex)/, "Não deixa visitar o imóvel"],
  [2, /(?:estou|moro|resido|trabalho|vivo|to|estamos|moramos)[^.\n]{0,24}(?:no exterior|fora do (?:pais|brasil)|em (?:portugal|outro pais))/, "O dono diz que está fora do país"],
  [1, /\burgent(?:e|issimo)|so (?:ate )?hoje|ultim[oa] (?:dia|chance)|(?:varios|muitos|outros) (?:interessados|clientes interessados)|quem (?:chegar|pagar) primeiro|preciso vender (?:hoje|rapido|logo)|nao perca (?:tempo|essa)/, "Tem pressa para fechar"],
  [1, /\b(?:bit\.ly|tinyurl|encurtador|t\.me|telegram|cutt\.ly|linktr\.ee)\b|clique no link/, "Manda para um link ou aplicativo de fora"],
];
const DOCUMENTO = [
  [/contrato de gaveta|(?:so|somente|apenas) contrato|sem escritura|nao tem (?:escritura|registro)|sem registro|falta (?:a )?escritura|direitos? possessori|\bposse\b(?! imediata)/, "Sem escritura ou registro: quem compra pode não virar dono no cartório"],
  [/\bagio\b|repass[eo]\b|assumir (?:o )?financiamento|transfer[a-z]+ (?:o )?financiamento/, "É ágio ou repasse: o banco precisa aceitar a troca de dono"],
  [/\bleilao\b|imovel ocupado|ocupad[oa] por|desocupac/, "Imóvel de leilão ou ocupado"],
];

export const CHECAR = [
  "Visite o imóvel com o dono presente, antes de qualquer pagamento.",
  "Peça a matrícula atualizada no cartório de registro de imóveis e veja se o nome do dono é o mesmo do documento dele.",
  "Procure as fotos no Google Lens. Se aparecerem em outro anúncio, com outro telefone ou preço, desconfie.",
  "Não mande Pix, sinal nem documento para “reservar”.",
];

// comparacao: { n, mediana, dif } do preço por m². gemeo: outro imóvel guardado, igual e mais caro.
export function sinaisDeGolpe({ texto = "", campos = {}, notas = [], comparacao = null, gemeo = null, base = [] }) {
  const n = simples(texto), sinais = [...base];                // base: o que já foi achado no texto quando o anúncio foi lido
  const cita = (m) => { let f = m.index + m[0].length; while (/[\p{L}\d]/u.test(texto[f] ?? "") && /[\p{L}\d]/u.test(texto[f - 1])) f++; return texto.slice(m.index, f).replace(/\s+/g, " ").trim().slice(0, 80); };
  const poe = (peso, titulo, trecho = "", vivo = false) => { if (!sinais.some((s) => s.titulo === titulo)) sinais.push({ peso, titulo, trecho, ...(vivo && { vivo }) }); };
  for (const [peso, re, t] of REGRAS) { const m = n.match(re); if (m) poe(peso, t, cita(m)); }
  for (const [re, t] of DOCUMENTO) { const m = n.match(re); if (m) poe(1, t, cita(m)); }

  if (comparacao?.n >= 5) {
    const abaixo = Math.round(-comparacao.dif);
    if (abaixo >= 40) poe(3, `Preço ${abaixo}% abaixo dos parecidos do bairro`, "", true);
    else if (abaixo >= 25) poe(1, `Preço ${abaixo}% abaixo dos parecidos do bairro`, "", true);
  }
  if (gemeo) poe(2, "Parece cópia de outro anúncio, com outro telefone e mais barato", gemeo, true);
  const parcial = notas.find((x) => x.tipo === "precoParcial");
  if (parcial) poe(1, `O preço de R$ ${parcial.valor.toLocaleString("pt-BR")} parece ser só entrada ou parcela`, parcial.trecho);
  const ddd = (campos.telefone ?? "").length >= 10 ? campos.telefone.slice(0, 2) : null;
  if (ddd && !["31", "32", "33", "34", "35", "37", "38"].includes(ddd)) poe(1, `Telefone com DDD ${ddd}, de fora de Minas`);

  const soma = sinais.reduce((a, s) => a + s.peso, 0);
  return { nivel: soma >= 3 ? "alto" : soma ? "atencao" : "nenhum", sinais: sinais.sort((a, b) => b.peso - a.peso) };
}

// Preço mínimo da busca quando "Esconder possíveis golpes" está ligado e a pessoa não escolheu um mínimo.
export const pisoDaBusca = (ate) => (ate ? Math.max(30000, Math.floor((ate * 0.35) / 10000) * 10000) : 50000);
