// Deixa o site abrir sem internet e recebe o que vem pelo Compartilhar do Android.
// As duas versões saem do conteúdo dos arquivos: rode "node provas/versao.mjs" antes de publicar qualquer mudança.
const VERSAO = "achar-b6f71710ef", LEITURA = "leitura-9d3ca22ffa";
const BASE = ["./", "index.html", "estilo.css", "manifest.webmanifest", "letra/figtree.woff2", "icones/icone-192.png",
  ...["app", "telas", "pecas", "dados", "regras", "leitor", "lugares", "anunciante", "golpe", "cofre", "exemplos", "fontes/olx", "fontes/facebook", "fontes/chrome", "fontes/colado", "fontes/print", "fontes/quero-vender"].map((f) => `codigo/${f}.js`)];

self.addEventListener("install", (e) => e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(BASE.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => ![VERSAO, LEITURA, "recebido"].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim())));

// O anúncio compartilhado não vai para a internet: fica aqui até o site ler e apagar.
async function recebe(pedido) {
  const f = await pedido.formData(), prints = f.getAll("prints").filter((x) => x?.size), c = await caches.open("recebido");
  await Promise.all((await c.keys()).map((k) => c.delete(k)));
  await Promise.all(prints.map((p, i) => c.put(`print-${i}`, new Response(p))));
  await c.put("texto", new Response(JSON.stringify({ titulo: f.get("titulo") ?? "", texto: [f.get("texto"), f.get("endereco")].filter(Boolean).join("\n"), prints: prints.length })));
  return Response.redirect("./#recebido", 303);
}

// Os arquivos do site saem todos da mesma versão guardada, para nunca misturar peça velha com peça nova.
// A leitura de print (arquivos grandes) é baixada uma vez, quando for usada.
async function busca(pedido) {
  const leitura = new URL(pedido.url).pathname.includes("/ocr/"), c = await caches.open(leitura ? LEITURA : VERSAO), tem = await c.match(pedido, { ignoreSearch: true });
  if (tem) return tem;
  try {
    const r = await fetch(pedido);
    if (leitura && r.ok) c.put(pedido, r.clone());
    return r;
  } catch (erro) {
    if (pedido.mode === "navigate") return (await c.match("index.html")) ?? Response.error();
    throw erro;
  }
}
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (e.request.method === "POST" && u.pathname.endsWith("/compartilhar")) e.respondWith(recebe(e.request));
  else if (e.request.method === "GET") e.respondWith(busca(e.request));
});
