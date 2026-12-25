// Cidades, regiões e bairros. Bairros de BH: lista da Prefeitura (edital BH nas Telas 2026, anexo III).
// Coordenadas aproximadas: servem só para o raio da busca no Facebook.

export const CIDADES = [
{ "nome": "Belo Horizonte", "lat": -19.92, "lng": -43.94, "raio": 15},
{ "nome": "Baldim", "lat": -19.288, "lng": -43.957, "raio": 10},
{ "nome": "Betim", "lat": -19.967, "lng": -44.2, "raio": 12},
{ "nome": "Brumadinho", "lat": -20.143, "lng": -44.2, "raio": 15},
{ "nome": "Caeté", "lat": -19.88, "lng": -43.67, "raio": 12},
{ "nome": "Capim Branco", "lat": -19.549, "lng": -44.13, "raio": 8},
{ "nome": "Confins", "lat": -19.629, "lng": -43.993, "raio": 6},
{ "nome": "Contagem", "lat": -19.932, "lng": -44.054, "raio": 10},
{ "nome": "Esmeraldas", "lat": -19.763, "lng": -44.314, "raio": 15},
{ "nome": "Florestal", "lat": -19.889, "lng": -44.432, "raio": 8},
{ "nome": "Ibirité", "lat": -20.022, "lng": -44.059, "raio": 7},
{ "nome": "Igarapé", "lat": -20.07, "lng": -44.302, "raio": 8},
{ "nome": "Itaguara", "lat": -20.392, "lng": -44.488, "raio": 10},
{ "nome": "Itatiaiuçu", "lat": -20.197, "lng": -44.421, "raio": 10},
{ "nome": "Jaboticatubas", "lat": -19.514, "lng": -43.745, "raio": 15},
{ "nome": "Juatuba", "lat": -19.952, "lng": -44.343, "raio": 8},
{ "nome": "Lagoa Santa", "lat": -19.627, "lng": -43.89, "raio": 10},
{ "nome": "Mário Campos", "lat": -20.058, "lng": -44.188, "raio": 6},
{ "nome": "Mateus Leme", "lat": -19.986, "lng": -44.428, "raio": 10},
{ "nome": "Matozinhos", "lat": -19.558, "lng": -44.081, "raio": 8},
{ "nome": "Nova Lima", "lat": -19.986, "lng": -43.847, "raio": 12},
{ "nome": "Nova União", "lat": -19.69, "lng": -43.583, "raio": 8},
{ "nome": "Pedro Leopoldo", "lat": -19.618, "lng": -44.043, "raio": 10},
{ "nome": "Raposos", "lat": -19.967, "lng": -43.804, "raio": 6},
{ "nome": "Ribeirão das Neves", "lat": -19.767, "lng": -44.087, "raio": 10},
{ "nome": "Rio Acima", "lat": -20.088, "lng": -43.788, "raio": 8},
{ "nome": "Rio Manso", "lat": -20.266, "lng": -44.307, "raio": 10},
{ "nome": "Sabará", "lat": -19.886, "lng": -43.807, "raio": 10},
{ "nome": "Santa Luzia", "lat": -19.77, "lng": -43.851, "raio": 10},
{ "nome": "São Joaquim de Bicas", "lat": -20.049, "lng": -44.274, "raio": 7},
{ "nome": "São José da Lapa", "lat": -19.697, "lng": -43.959, "raio": 6},
{ "nome": "Sarzedo", "lat": -20.037, "lng": -44.144, "raio": 6},
{ "nome": "Taquaraçu de Minas", "lat": -19.665, "lng": -43.688, "raio": 8},
{ "nome": "Vespasiano", "lat": -19.692, "lng": -43.923, "raio": 7}
];

export const REGIOES = {"Barreiro": {"lat": -19.976, "lng": -44.025, "raio": 7}, "Oeste": {"lat": -19.951, "lng": -43.975, "raio": 5}, "Noroeste": {"lat": -19.905, "lng": -43.97, "raio": 5}, "Pampulha": {"lat": -19.855, "lng": -43.975, "raio": 6}, "Venda Nova": {"lat": -19.813, "lng": -43.965, "raio": 5}, "Centro-Sul": {"lat": -19.94, "lng": -43.935, "raio": 5}, "Leste": {"lat": -19.915, "lng": -43.905, "raio": 5}, "Nordeste": {"lat": -19.88, "lng": -43.91, "raio": 5}, "Norte": {"lat": -19.835, "lng": -43.925, "raio": 5}};

export const BAIRROS_BH = {
  "Barreiro": "Ademar Maldonado; Alta Tensão; Alto das Antenas; Araguaia; Bairro Novo das Indústrias; Bairro das Indústrias; Barreiro; Barreiro de Baixo; Barreiro de Cima; Bernadete; Bonsucesso; Brasil Industrial; CDI Jatobá; Cardoso; Castanheira; Conjunto Bonsucesso; Conjunto Jatobá; Corumbiara; Diamante; Distrito Industrial do Jatobá; Ernesto do Nascimento; Esperança; Flávio Marques Lisboa; Flávio de Oliveira; Independência; Itaipu; Jardim do Vale; Jatobá; João Paulo II; Lindéia; Mangueiras; Marieta; Marilândia; Milionários; Mineirão; Miramar; Novo Santa Cecília; Olaria; Petrópolis; Pilar; Pongelupe; Regina; Santa Cecília; Santa Helena; Santa Margarida; Santa Rita; Serra do Curral; Solar do Barreiro; São João; Teixeira Dias; Tirol; Túnel de Ibirité; Urucuia; Vale do Jatobá; Vila Batik; Vila Cemig; Vila Copasa; Vila Ecológica; Vila Formosa; Vila Independência; Vila Mangueiras; Vila Nova dos Milionários; Vila Petrópolis; Vila Pilar; Vila Pinho; Vila Tirol; Vila Átila de Paiva; Vitória da Conquista; Águas Claras; Átila de Paiva".split("; "),
  "Oeste": "Alpes; Alto Barroca; Ambrosina; Barroca; Barão Homem de Melo; Betânia; Buritis; Cabana do Pai Tomás; Calafate; Camargos; Chácara Leonina; Cinquentenário; Custodinha; Estoril; Estrela do Oriente; Gameleira; Grajaú; Guaratã; Gutierrez; Havaí; Imbaúbas; Jardim América; Jardinópolis; Leonina; Madre Gertrudes; Marajó; Maravilha; Nova Cintra; Nova Gameleira; Nova Granada; Nova Suíssa; Olhos d'Água; Palmeiras; Pantanal; Parque São José; Prado; Salgado Filho; Santa Maria; Santa Sofia; Sport Club; São Jorge; Ventosa; Vila Antena; Vila Betânia; Vila Calafate; Vila Havaí; Vila Madre Gertrudes; Vila Nova Gameleira; Vila Nova Paraíso; Vila Oeste; Vila Vista Alegre; Vila da Amizade; Virgínia; Vista Alegre".split("; "),
  "Noroeste": "Alto Caiçaras; Alto dos Pinheiros; Aparecida; Aparecida Sétima Seção; Bom Jesus; Bonfim; Caiçara; Caiçara-Adelaide; Caiçaras; Califórnia; Carlos Prates; Conjunto Califórnia; Conjunto Jardim Filadélfia; Conjunto Novo Dom Bosco; Coqueiros; Coração Eucarístico; Delta; Dom Bosco; Dom Cabral; Ermelinda; Glória; Jardim Montanhês; João Pinheiro; Lagoinha; Lorena; Marmiteiros; Minas Brasil; Monsenhor Messias; Nova Cachoeirinha; Nova Esperança; Novo Glória; Padre Eustáquio; Pedreira Prado Lopes; Pindorama; Santo André; Senhor dos Passos; Sumaré; São Cristóvão; São Francisco das Chagas; São Salvador; Vila Califórnia; Vila Coqueiral; Vila Maloca; Vila Nova Cachoeirinha; Vila PUC; Vila Sumaré; Vila Trinta e Um de Março; Vila das Oliveiras; Álvaro Camargos".split("; "),
  "Pampulha": "Aeroporto; Aeroporto Pampulha; Alípio de Melo; Bandeirantes; Bispo de Maura; Braúnas; Campus UFMG; Castelo; Confisco; Conjunto Celso Machado; Conjunto Lagoa; Conjunto São Francisco de Assis; Dona Clara; Engenho Nogueira; Garças; Inconfidência; Indaiá; Itapoã; Itatiaia; Jaraguá; Jardim Alvorada; Jardim Atlântico; Jardim São José; Lagoa da Pampulha; Liberdade; Manacás; Nova Pampulha; Novo Ouro Preto; Ouro Preto; Paquetá; Santa Amélia; Santa Branca; Santa Rosa; Santa Terezinha; Serrano; Suzana; São Francisco; São José; São Luíz; Trevo; Universitário; Urca; Vila Aeroporto Jaraguá; Vila Antena Montanhês; Vila Engenho Nogueira; Vila Jardim Alvorada; Vila Jardim Montanhês; Vila Jardim São José; Vila Paquetá; Vila Real; Vila Rica; Vila Santa Rosa; Vila Santo Antônio; Vila Suzana; Vila São Francisco; Xangri-Lá".split("; "),
  "Venda Nova": "Apolônia; Canaã; Candelária; Cenáculo; Conjunto Minascaixa; Conjunto Serra Verde; Copacabana; Céu Azul; Europa; Flamengo; Jardim Leblon; Jardim dos Comerciários; Lagoa; Lagoinha Leblon; Laranjeiras; Letícia; Mantiqueira; Maria Helena; Minascaixa; Nova América; Parque São Pedro; Piratininga; Rio Branco; Santa Mônica; Serra Verde; São Damião; São João Batista; Unidas; Universo; Venda Nova; Vila Canto do Sabiá; Vila Copacabana; Vila Jardim Leblon; Vila Mantiqueira; Vila Nossa Senhora Aparecida; Vila Santa Mônica; Vila Satélite; Vila Sesc; Vila São João Batista; Vila dos Anjos; Várzea da Palma".split("; "),
  "Centro-Sul": "Acaba Mundo; Anchieta; Barro Preto; Belvedere; Boa Viagem; Carmo; Centro; Cidade Jardim; Comiteco; Conjunto Santa Maria; Coração de Jesus; Cruzeiro; Estrela; Fazendinha; Floresta; Funcionários; Lourdes; Luxemburgo; Mala e Cuia; Mangabeiras; Marçola; Monte São José; Nossa Senhora da Aparecida; Nossa Senhora da Conceição; Nossa Senhora de Fátima; Nossa Senhora do Rosário; Novo São Lucas; Pindura Saia; Santa Efigênia; Santa Isabel; Santa Lúcia; Santa Rita de Cássia; Santana do Cafezal; Santo Agostinho; Santo Antônio; Savassi; Serra; Sion; São Bento; São Lucas; São Pedro; Vila Bandeirantes; Vila Barragem Santa Lúcia; Vila Fumec; Vila Novo São Lucas; Vila Paris; Ápia".split("; "),
  "Leste": "Alto Vera Cruz; Baleia; Belém; Boa Vista; Caetano Furquim; Camponesa; Casa Branca; Cidade Jardim Taquaril; Conjunto Taquaril; Cônego Pinheiro; Esplanada; Granja de Freitas; Horto; Horto Florestal; Jonas Veiga; João Alfredo; Mariano de Abreu; Nova Vista; Paraíso; Pirineus; Pompéia; Sagrada Família; Santa Inês; Santa Tereza; Saudade; São Geraldo; São Vicente; Taquaril; Vera Cruz; Vila Boa Vista; Vila Dias; Vila Nossa Senhora do Rosário; Vila Paraíso; Vila São Geraldo; Vila São Rafael; Vila União; Vila Vera Cruz".split("; "),
  "Nordeste": "Acaiaca; Andiroba; Antônio Ribeiro de Abreu; Beira-Linha; Bela Vitória; Belmonte; Boa Esperança; Cachoeirinha; Canadá; Capitão Eduardo; Cidade Nova; Colégio Batista; Concórdia; Conjunto Capitão Eduardo; Conjunto Paulo VI; Dom Joaquim; Dom Silvério; Eymard; Fernão Dias; Goiânia; Graça; Grotinha; Guanabara; Ipiranga; Ipê; Jardim Vitória; Maria Goretti; Maria Virgínia; Mirtes; Morro dos Macacos; Nazaré; Nova Floresta; Ouro Minas; Palmares; Paulo VI; Penha; Pirajá; Pousada Santo Antônio; Renascença; Ribeiro de Abreu; Santa Cruz; Silveira; São Benedito; São Gabriel; São Marcos; São Paulo; São Sebastião; Tiradentes; Três Marias; União; Vila Esplanada; Vila Inestan; Vila Ipiranga; Vila Maria; Vila Ouro Minas; Vila São Dimas; Vila São Gabriel; Vila São Paulo; Vila da Luz; Vila da Paz; Vila de Sá; Vila do Pombal; Vista do Sol; Vitória".split("; "),
  "Norte": "Aarão Reis; Bacurau; Biquinhas; Boa União; Campo Alegre; Conjunto Floramar; Conjunto Providência; Etelvina Carneiro; Floramar; Frei Leopoldo; Granja Werneck; Guarani; Heliópolis; Jaqueline; Jardim Felicidade; Jardim Guanabara; Juliana; Lajedo; Madri; Maria Teresa; Mariquinhas; Minaslândia; Mirante; Monte Azul; Novo Aarão Reis; Novo Tupi; Planalto; Primeiro de Maio; Providência; Satélite; Solimões; São Bernardo; São Gonçalo; São Tomáz; Tupi; Vila Aeroporto; Vila Clóris; Vila Minaslândia; Vila Nova; Vila Primeiro de Maio; Xodó-Marize; Zilah Spósito".split("; ")
};

// Mesmo tamanho do texto original: a posição de uma palavra é a mesma nos dois.
export const simples = (s) => String(s ?? "").normalize("NFC").replace(/[\u00c0-\u024f]/g, (c) => c.normalize("NFD")[0]).toLowerCase();

const POR_NOME = new Map();
for (const [regiao, lista] of Object.entries(BAIRROS_BH)) for (const b of lista) if (!POR_NOME.has(simples(b))) POR_NOME.set(simples(b), { nome: b, regiao });
for (const [apelido, nome] of [["nova suica", "Nova Suíssa"], ["sao luis", "São Luíz"], ["santa teresa", "Santa Tereza"], ["joao paulo segundo", "João Paulo II"], ["conjunto ademar maldonado", "Ademar Maldonado"], ["lindeia regina", "Lindéia"]])
  if (POR_NOME.has(simples(nome))) POR_NOME.set(apelido, POR_NOME.get(simples(nome)));

export const bairroBH = (nome) => POR_NOME.get(simples(nome).trim()) ?? null;
export const nomesDeBairro = [...POR_NOME.keys()].sort((a, b) => b.length - a.length);
export const regiaoDe = (cidade, bairro) => (simples(cidade) === "belo horizonte" ? bairroBH(bairro)?.regiao ?? null : null);
export const cidadeDe = (nome) => CIDADES.find((c) => simples(c.nome) === simples(nome).trim()) ?? null;
export const slug = (s) => simples(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Sugestões para o campo "Bairro ou região".
export function sugestoes(cidade, digitado, regioes = Object.keys(REGIOES)) {
  const q = simples(digitado).trim();
  if (simples(cidade) !== "belo horizonte" || !q) return [];
  const tudo = [...regioes.map((nome) => ({ nome, detalhe: "região" })), ...[...new Set([...POR_NOME.values()])].filter((b) => !regioes.includes(b.nome)).map((b) => ({ nome: b.nome, detalhe: b.regiao }))];
  const nota = (n) => { const s = simples(n); return s.startsWith(q) ? 0 : s.includes(" " + q) ? 1 : s.includes(q) ? 2 : 9; };
  return tudo.map((x) => ({ ...x, n: nota(x.nome) })).filter((x) => x.n < 9).sort((a, b) => a.n - b.n || (b.detalhe === "região") - (a.detalhe === "região") || a.nome.length - b.nome.length || a.nome.localeCompare(b.nome, "pt-BR")).slice(0, 6);
}
