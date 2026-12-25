// Cofre: tudo fica neste celular, embaralhado com a senha (AES-GCM, chave feita com PBKDF2).
// Sem a senha, ninguém lê. Não existe servidor, então também não existe "esqueci a senha": a saída é a cópia de segurança.
const NOME = "achar-imovel";
const VOLTAS = 600000;
const b64 = (b) => { let s = ""; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s); };
const un64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
let chave = null, sal = null, voltas = VOLTAS, memoria = null;

const le = () => { try { return localStorage.getItem(NOME) ?? memoria; } catch { return memoria; } };
const grava = (t) => { memoria = t; try { localStorage.setItem(NOME, t); return true; } catch { return false; } };

async function derivar(senha, s, v) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha.normalize("NFC")), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: s, iterations: v }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function decifra(pacote, k) {
  const p = JSON.parse(pacote);
  const claro = await crypto.subtle.decrypt({ name: "AES-GCM", iv: un64(p.iv) }, k, un64(p.dados));
  return JSON.parse(new TextDecoder().decode(claro));
}

// "Continuar conectado": a chave fica guardada sem poder ser copiada, por meia hora desde o último uso.
export const SESSAO = 30 * 60e3;
const banco = () => new Promise((ok, erro) => { const r = indexedDB.open(NOME, 1); r.onupgradeneeded = () => r.result.createObjectStore("sessao"); r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); });
const sessao = async (modo, fn) => { try { const b = await banco(); return await new Promise((ok, erro) => { const t = b.transaction("sessao", modo), r = fn(t.objectStore("sessao")); t.oncomplete = () => { b.close(); ok(r?.result); }; t.onerror = () => erro(t.error); }); } catch { return null; } };

export const cofre = {
  existe: () => !!le(),
  aberto: () => !!chave,
  async criar(senha, estado) {
    sal = crypto.getRandomValues(new Uint8Array(16)); voltas = VOLTAS;
    chave = await derivar(senha, sal, voltas);
    await cofre.renova();
    return cofre.salvar(estado);
  },
  async abrir(senha, pacote = le()) {
    const p = JSON.parse(pacote), s = un64(p.sal), k = await derivar(senha, s, p.voltas);
    const estado = await decifra(pacote, k);              // senha errada para aqui
    chave = k; sal = s; voltas = p.voltas;
    await cofre.renova();
    return estado;
  },
  async retomar() {
    const s = await sessao("readonly", (t) => t.get("chave"));
    if (!s || s.ate < Date.now() || !le()) { if (s) await cofre.fechar(); return null; }
    try { const p = JSON.parse(le()); const estado = await decifra(le(), s.chave); chave = s.chave; sal = un64(p.sal); voltas = p.voltas; await cofre.renova(); return estado; } catch { return null; }
  },
  renova: () => chave && sessao("readwrite", (t) => t.put({ chave, ate: Date.now() + SESSAO }, "chave")),
  async salvar(estado) {
    if (!chave) throw new Error("fechado");
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const dados = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, chave, new TextEncoder().encode(JSON.stringify(estado)));
    return grava(JSON.stringify({ app: NOME, v: 1, voltas, sal: b64(sal), iv: b64(iv), dados: b64(dados) }));
  },
  async fechar() { chave = null; await sessao("readwrite", (t) => t.delete("chave")); },
  copia: () => le(),                                       // a cópia de segurança já sai embaralhada
  valida: (t) => { try { const p = JSON.parse(t); return p.app === NOME && !!p.dados; } catch { return false; } },
  async restaurar(texto, senha) { const estado = await cofre.abrir(senha, texto); grava(texto); return estado; },
  async apagarTudo() { await cofre.fechar(); memoria = null; try { localStorage.removeItem(NOME); } catch { /* sem armazenamento */ } },
};

// Quem pediu para não ser procurado fica como código, sem o número.
export async function codigoDoTelefone(telefone, segredo) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(segredo + telefone.replace(/\D/g, "").slice(-8)));
  return b64(h).slice(0, 22);
}
