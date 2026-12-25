// Quem anuncia: provável dono, provável corretor ou não identificado, sempre com o motivo.
// Um sinal de corretor vence qualquer sinal de dono. "É o dono" só depois que o usuário confirma na conversa.
import { simples } from "./lugares.js";

const CORR = "(?:corretor(?:es|a|as)?|imobiliarias?|intermediari[oa]s?|atravessador(?:es)?)";
const RECUSA = [
  new RegExp(`(?:nao (?:aceit\\w+|quero|atend\\w+|trabalh\\w+ com|precis\\w+ de|negoci\\w+ com)|dispens\\w+|sem|proibid[oa]|favor nao|nada de)\\s+(?:[a-z]+\\s+){0,4}?${CORR}(?:\\s*(?:,|/|e|ou|nem)\\s*(?:de\\s+)?${CORR})*`),
  new RegExp(`${CORR}[^.\\n]{0,30}(?:nao (?:insist\\w+|lig\\w+|perc\\w+|cham\\w+|entr\\w+|precis\\w+)|favor nao|nem lig\\w+|estao? dispensad\\w+)`),
];

const PADRAO = [
  [/\bref(?:erencia)?\s?[.:]\s?[a-z]{0,4}\s?-?\d|\bcod(?:igo)?\.?(?: do imovel)?\s?[:.]?\s?[a-z]{0,4}\s?-?\d{2,}/, "código do imóvel"],
  [/agende (?:ja |agora )?(?:a |sua |uma |a sua )?visita|agende ja\b/, "“agende sua visita”"],
  [/temos outr[oa]s? (?:opc|imove|unidad|casa|apartament)/, "“temos outras opções”"],
  [/noss[oa]s? (?:equipe|consultor|especialista|corret|time|site)/, "“nossa equipe”"],
  [/valor(?:es)? (?:sujeito|pode[m]? sofrer|podera)|sujeit[oa]s? a (?:alterac|disponibil)/, "“valores sujeitos a alteração”"],
  [/simul(?:e|acao)[^.\n]{0,20}(?:financ|credito)|analise de credito|fazemos (?:sua|a) simulac/, "simulação de financiamento"],
  [/#{10,}|\bmcmv\b|subsidio|100% financiad/, "Minha Casa Minha Vida ou 100% financiado"],
  [/ultimas unidades|unidades disponiveis|stand de vendas|plantao de vendas|\blancamento\b|construtora|incorporadora/, "texto de lançamento"],
];

const DONO = [
  /(?:vendo|vende-?se|estou vendendo|to vendendo|troco|vendo ou troco)\s+(?:o |a |este |esse )?(?:meu|minha|nosso|nossa)\s+[a-z]+/,
  /\bmeu (?:apartamento|apto|ape|ap|imovel|lote|terreno|sitio)\b/, /\bminha (?:casa|cobertura|chacara|kitnet)\b/,
  /sou (?:o |a )?(?:propriet[a-z]+|don[oa])\b/, /(?:direto|diretamente|direta|tratar|falar) com (?:o |a )?(?:propriet[a-z]+|don[oa])\b/, /(?:proprietari[oa]|particular) vende/, /unico don[oa]/,
];

export function quemAnuncia({ texto = "", link = null, mesmoContato = 1, direto = false, pagina = null }) {
  const n0 = simples(texto).replace(/minha casa,? minha vida/g, (x) => "#".repeat(x.length));
  const cita = (m) => "“" + texto.slice(m.index, m.index + m[0].length).replace(/\s+/g, " ").trim().slice(0, 60) + "”";
  let recusa = null, n = n0;
  for (const re of RECUSA) for (const m of n0.matchAll(new RegExp(re, "g"))) { recusa ??= cita(m); n = n.slice(0, m.index) + " ".repeat(m[0].length) + n.slice(m.index + m[0].length); }
  const volta = (tipo, motivo) => ({ tipo, motivo, recusa });

  if (pagina?.sou === "corretor") return volta("corretor", "Na página “Quero vender”, a pessoa marcou que é corretora.");
  if (/\bcreci\b/.test(n)) return volta("corretor", "Tem CRECI no texto.");
  if (link?.lancamento) return volta("corretor", "É lançamento de construtora.");
  const firma = texto.normalize("NFC").match(/((?:[A-ZÀ-Ú][\wÀ-ú&.]*\s){1,3})(?:Im[óo]veis|IM[ÓO]VEIS|Imobili[áa]ria)(?![\wÀ-ú])/);
  if (/imobiliari[ao]s?\b|imoveis ltda/.test(n) || (firma && !/^(vend|compr|outr|meus|dois|alug|temos|todos|os |fotos|anunc)/.test(simples(firma[1]))))
    return volta("corretor", `Fala em imobiliária${firma ? `: “${firma[0].trim()}”` : ""}.`);
  const c = n.match(/\bcorretor(?:a|es)?\b/);
  if (c) return volta("corretor", "Fala em corretor no texto.");
  if (mesmoContato >= 3) return volta("corretor", `O mesmo telefone aparece em ${mesmoContato} imóveis.`);
  const padrao = PADRAO.filter(([re]) => re.test(n)).map(([, t]) => t);
  if (padrao.length >= 2) return volta("corretor", `Texto com jeito de imobiliária: ${padrao.slice(0, 2).join(" e ")}.`);

  if (pagina?.sou === "dono") return volta("dono", "Veio da página “Quero vender” e a pessoa marcou que é a dona.");
  for (const re of DONO) { const m = n.match(re); if (m) return volta("dono", `Diz ${cita(m)}${direto ? ", e você estava no filtro de proprietário da OLX" : ""}.`); }
  if (direto) return volta("dono", "Você estava no filtro “Direto com o proprietário” da OLX.");
  if (pagina?.sou === "parente") return volta("duvida", "Na página “Quero vender”, a pessoa marcou que é parente ou procurador.");
  return volta("duvida", padrao.length ? `Só um sinal de corretor: ${padrao[0]}.` : "O texto não dá pista de quem anuncia.");
}

export const SELO = {
  dono: ["Provável proprietário", "dono", "cheio"],
  corretor: ["Provável corretor", "cracha", "cinza"],
  duvida: ["Não identificado", "duvida", "vazio"],
  dono_ok: ["É o dono", "ok", "cheio"],
  parente_ok: ["Parente ou procurador", "ok", "vazio"],
  corretor_ok: ["É corretor", "cracha", "cinza"],
};
export const seloDe = (im) => (im.contato?.papel ? im.contato.papel + "_ok" : im.quem?.tipo ?? "duvida");
export const pareceDono = (im) => ["dono", "dono_ok", "parente_ok"].includes(seloDe(im));
