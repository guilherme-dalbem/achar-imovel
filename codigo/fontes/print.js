// Fonte: print do anúncio. A leitura da imagem (Tesseract) roda no celular: a imagem não sai do aparelho e não é guardada.
const base = new URL("../../ocr/", import.meta.url);
const PRAZO = 9e4;   // tempo máximo sem nenhum avanço (celular lento, internet ruim): depois disso avisa em vez de ficar parado
let motor = null, avisa = () => {}, falhou = () => {}, andou = () => {};

// A biblioteca nem sempre devolve o erro do leitor de imagem: sem isto a tela ficaria em "Lendo" para sempre.
function comPrazo(tarefa) {
  let t;
  const limite = new Promise((_, nao) => { falhou = nao; andou = () => { clearTimeout(t); t = setTimeout(() => nao(new Error("demorou demais")), PRAZO); }; andou(); });
  return Promise.race([tarefa, limite]).finally(() => { andou = () => {}; clearTimeout(t); });
}

async function liga() {
  if (motor) return motor;
  const [{ default: T }, { default: por }] = await Promise.all([import(new URL("tesseract.esm.min.js", base)), import(new URL("por.js", base))]);
  andou();
  const dados = Uint8Array.from(atob(por), (c) => c.charCodeAt(0));
  motor = await T.createWorker([{ code: "por", data: dados }], 1, {
    workerPath: new URL("worker.min.js", base).href, corePath: new URL("tesseract-core-simd-lstm.wasm.js", base).href,
    workerBlobURL: false, cacheMethod: "none", logger: (m) => { andou(); if (m.status === "recognizing text") avisa(m.progress); }, errorHandler: (e) => falhou(new Error(String(e?.message ?? e))),
  });
  return motor;
}

// Print grande demais fica lento sem ler melhor; pequeno demais lê mal.
async function prepara(arquivo) {
  const img = await createImageBitmap(arquivo);
  const larg = Math.min(1200, Math.max(900, img.width)), alt = Math.round((img.height * larg) / img.width);
  const c = document.createElement("canvas"); c.width = larg; c.height = alt;
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, larg, alt); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, larg, alt);
  img.close?.();
  return c;
}

export const print = {
  id: "print", nome: "Print",
  async ler(arquivos, progresso) { try { return await comPrazo(this.leTudo(arquivos, progresso)); } catch (e) { motor?.terminate().catch(() => {}); motor = null; throw e; } },
  async leTudo(arquivos, progresso = () => {}) {
    // Dois modos de leitura: o 3 acha o preço grande e a ordem do texto; o 6 acha os números soltos em colunas.
    const textos = [[], []], MODOS = ["3", "6"];
    progresso(0);
    const m = await liga();
    for (let i = 0; i < arquivos.length; i++) {
      const imagem = await prepara(arquivos[i]);
      for (let k = 0; k < 2; k++) {
        avisa = (p) => progresso((i + (k + p) / 2) / arquivos.length);
        await m.setParameters({ tessedit_pageseg_mode: MODOS[k] });
        textos[k].push(limpa((await m.recognize(imagem)).data.text));
      }
    }
    return textos.map((t) => t.join("\n"));
  },
  async desliga() { await motor?.terminate(); motor = null; },
};

// Tira a barra do celular (hora, bateria) e linhas que são só sujeira da leitura.
export const limpa = (t) => t.split("\n").map((l) => l.replace(/[|¦]/g, " ").replace(/\s{2,}/g, " ").trim())
  .filter((l, i) => l && !(i < 3 && /^\W*\d{1,2}:\d{2}\b/.test(l)) && (l.match(/[\p{L}\d]/gu)?.length ?? 0) >= Math.max(1, l.length * 0.4)).join("\n");
