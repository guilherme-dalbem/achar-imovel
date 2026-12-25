// Página pública do proprietário. Não grava nem envia nada sozinha: monta a mensagem e abre o WhatsApp.
import { h, topo, corpo, campo, dinheiro, opcoes, escolhe, caixa, bt, ico, painel, mascara, numero } from "./pecas.js";
import { CIDADES } from "./lugares.js";
import { queroVender, abre } from "./fontes/quero-vender.js";
import { zap } from "./regras.js";

const tela = document.getElementById("app"), q = abre(location.hash);
const nomes = q && [...new Set([q.r, q.n].filter(Boolean))].join(" e ");

function formulario() {
  tela.innerHTML = h`${topo("Quero vender meu imóvel", null, "", h`Corretor responsável: <b>${q.r}</b>, <span class="junto">CRECI ${q.c}</span>`)}${corpo(h`<form class="grupo" style="gap:22px" id="f">
  ${opcoes("tipo", "Tipo", ["Apartamento", "Casa", "Cobertura", "Lote"], "Apartamento")}${escolhe("cidade", "Cidade", CIDADES.map((c) => c.nome), "Belo Horizonte")}${campo("bairro", "Bairro", "", { mais: h`required` })}
  <div class="dupla">${campo("quartos", "Quartos", "", { modo: "numeric" })}${campo("vagas", "Vagas", "", { modo: "numeric" })}${campo("area", "Área (m²)", "", { modo: "numeric" })}${dinheiro("preco", "Preço", null, { dica: "R$" })}</div>
  ${campo("nome", "Seu nome", "", { mais: h`required`, completa: "name" })}${campo("telefone", "Seu WhatsApp", "", { tipo: "tel", dica: "(31) 9", mais: h`required`, completa: "tel-national" })}
  ${opcoes("sou", "Você é", ["Dono ou dona", "Parente ou procurador", "Corretor"], "Dono ou dona")}
  ${caixa("guardar", `Autorizo ${nomes} a guardar estes dados e me procurar para falar da venda.`, false, "Obrigatório.")}${caixa("mostrar", "Autorizo mostrar os dados e as fotos do imóvel a clientes interessados.", false, "Opcional.")}
  <p class="erro" role="alert" hidden></p>${bt("Enviar pelo WhatsApp", { icone: "zap", envia: true })}</form>`,
  h`<p class="pequeno">O WhatsApp abre com a mensagem pronta. Depois de enviar, mande as fotos na mesma conversa.</p>
  <details><summary><span>Como usamos seus dados</span></summary><div class="dentro" style="gap:12px"><p>Quem recebe: ${nomes}, no WhatsApp. Esta página não guarda nada e não usa outros serviços.</p><p>Para quê: falar com você sobre a venda deste imóvel. Mostrar a clientes só acontece se você autorizar.</p><p>Por quanto tempo: até você pedir para apagar, ou 6 meses sem conversa.</p><p>Seus direitos pela LGPD: ver, corrigir, apagar e retirar a autorização quando quiser. É só pedir na mesma conversa.</p></div></details>`)}`;
}
function pronto(link, texto) {
  tela.innerHTML = h`${topo("Falta enviar", null)}${corpo(h`<p>Toque no botão e aperte enviar no WhatsApp. Depois mande as fotos na mesma conversa.</p>`, bt("Abrir o WhatsApp", { fora: link, icone: "zap" }), painel("", h`<h2>Sua mensagem</h2><p style="white-space:pre-line">${texto}</p>`), h`<p class="pequeno">Para corrigir ou apagar seus dados, peça na conversa.</p>`, h`<button type="button" class="link" id="muda">Mudar alguma coisa</button>`)}`;
  document.getElementById("muda").onclick = () => { const d = guardado; formulario(); for (const [k, v] of d) for (const e of document.querySelectorAll(`[name="${k}"]`)) if (e.type === "radio") e.checked = e.value === v; else if (e.type === "checkbox") e.checked = true; else e.value = v; };
  scrollTo(0, 0);
}
let guardado = [];

if (!q?.r || !q?.c || !q?.z) tela.innerHTML = h`${topo("Link incompleto", null)}${corpo(h`<p>Peça de novo o link para quem mandou.</p>`, ico("casa", 64, 3.4))}`;
else {
  formulario();
  document.addEventListener("input", (ev) => mascara(ev.target));
  document.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target), e = ev.target.querySelector(".erro"), fone = f.get("telefone").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
    const falta = !f.has("guardar") ? "Para enviar, marque a primeira autorização." : fone.length < 10 ? "Confira o WhatsApp com DDD." : "";
    if (falta) { e.textContent = falta; e.hidden = false; return; }
    guardado = [...f];
    const texto = queroVender.mensagem({ tipo: f.get("tipo"), cidade: f.get("cidade"), bairro: f.get("bairro").trim(), quartos: numero(f.get("quartos")), vagas: numero(f.get("vagas")), area: numero(f.get("area")), preco: f.get("preco"), nome: f.get("nome").trim(), telefone: `(${fone.slice(0, 2)}) ${fone.slice(2, -4)}-${fone.slice(-4)}`, sou: f.get("sou"), guardar: true, mostrar: f.has("mostrar") });
    pronto(zap(q.z, texto), texto);
  });
}
