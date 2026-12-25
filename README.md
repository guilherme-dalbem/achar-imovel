# Achar Imóvel

Site para celular que ajuda a achar anúncios de imóveis direto com o dono em Belo Horizonte e região metropolitana, conferir se parecem golpe e acompanhar a conversa. Não tem custo: não usa servidor, banco de dados nem inteligência artificial paga.

## Como funciona

1. **Achar imóvel**: a pessoa escolhe os filtros e o site abre a busca pronta na OLX (já em “Direto com o proprietário”) e no Facebook Marketplace.
2. **Guardar anúncio**: ela manda o link, o texto ou o print. O site lê no próprio celular, preenche a ficha e ela confere antes de salvar.
3. **Alerta de golpe**: cada anúncio lido passa pelos sinais abaixo.
4. **Clientes**: o site cruza os imóveis guardados com quem quer comprar, de 0 a 100%, e explica em uma frase.

O site não copia anúncios sozinho e não envia mensagem sozinho.

## O que cada fonte aceita

| Fonte | Como entra | Limite |
| --- | --- | --- |
| OLX | Link com os filtros | Com poucos resultados, a OLX completa a lista com outras cidades (“Expandimos a região da sua busca”); o site avisa. Os [termos da OLX](https://ajuda.olx.com.br/public/OLX_Termos_e_Condicoes_de_Uso_Dez2024_435ab62058.pdf) (cláusula 9.2) não deixam um programa copiar os anúncios. Os filtros do link foram conferidos na OLX em 25/12/2026. |
| Facebook | Link com os filtros | Pede login e não separa dono de corretor. Os filtros do link seguem o padrão usado por outras ferramentas e **não foram conferidos com login**. |
| Link, texto ou print | Colado ou pelo Compartilhar do Android | O link sozinho não traz preço nem telefone. Compartilhar só funciona com o site publicado e instalado. |
| Página “Quero vender” (`vender.html`) | O dono preenche e envia pelo WhatsApp | Só abre com um corretor responsável, com CRECI, cadastrado em Ajustes. |

Cada fonte está em um arquivo da pasta `codigo/fontes`. Se a OLX ou o Facebook mudarem o endereço, só esse arquivo muda.

## Sinais de golpe

Cada sinal tem um peso (`codigo/golpe.js`). Soma 3 ou mais: “Possível golpe”. Soma 1 ou 2: “Atenção”. O site nunca diz que um anúncio é seguro.

- **Peso 3**: pede dinheiro antes da visita, não deixa visitar, pede para esconder algo do dono, preço 40% ou mais abaixo dos parecidos do bairro (com 5 ou mais para comparar).
- **Peso 2**: o dono diz que está fora do país; parece cópia de outro anúncio, mais barata e com outro telefone.
- **Peso 1**: pressa, link de fora, preço de 25% a 40% abaixo, preço que parece só entrada, falta de escritura, ágio, leilão, telefone de fora de Minas.

Os sinais vieram destas páginas; os pesos são escolha deste projeto: [CRECI-ES](https://crecies.gov.br/especialista-em-direito-digital-da-dicas-para-identificar-anuncios-de-imoveis-falsos-na-internet), [Serasa](https://www.serasa.com.br/premium/blog/golpe-aluguel/), [O Povo](https://opovo.com.br/trends/?p=4403), [Chaves na Mão](https://www.chavesnamao.com.br/blog/mercado-imobiliario/como-evitar-golpes-imobiliarios/), [NR Advogados](https://nradvocacia.com.br/?p=18904).

## Dados e senha

- O site fecha sozinho depois de 30 minutos sem uso.
- Tudo fica no celular de quem usa, embaralhado com a senha (AES-GCM, chave por PBKDF2 com 600 mil voltas). O código é público; os dados nunca vão para o GitHub.
- Não existe “esqueci a senha”. A saída é a **cópia de segurança**, em Ajustes. A cópia abre com a senha que valia no dia em que foi feita.
- Uma senha de 6 números protege de curiosos. Quem conseguir o arquivo da cópia e tiver conhecimento técnico pode testar todas as combinações. Por isso, guarde a cópia em lugar só seu e, se quiser mais proteção, use uma senha mais longa.
- Limpar os dados do navegador apaga tudo.
- Contato de dono parado há 6 meses some sozinho. “Apagar os dados de alguém” tira nome, telefone, link e conversas, e pode lembrar que a pessoa não quer ser procurada, sem guardar o número.

## CRECI

Oferecer e intermediar a venda é atividade de corretor registrado. Sem um corretor responsável em Ajustes, a mensagem de WhatsApp só pergunta se o imóvel ainda está à venda, e “Captado” e “Quero vender” ficam fechados. Este site não substitui orientação do CRECI-MG nem de advogado.

## Publicar de graça no GitHub Pages

1. Crie um repositório público e envie esta pasta.
2. Em Settings > Pages, escolha “Deploy from a branch”, `main` e `/ (root)`.
3. Abra o endereço no Chrome do celular e instale (menu do Chrome > Instalar aplicativo). É a instalação que faz o Achar Imóvel aparecer no Compartilhar.

**Mudou algum arquivo?** Rode `node provas/versao.mjs` antes de enviar. Sem isso, o celular continua com a versão antiga.

## Provas

```
node provas/leitor.prova.mjs    # leitura de anúncios
node provas/regras.prova.mjs    # quem anuncia, golpe, notas, repetidos, mensagens
node provas/versao.mjs --confere
```

## Peças de fora

- [Tesseract.js](https://github.com/naptha/tesseract.js) 7, para ler prints (licença Apache 2.0, em `ocr/LICENCA-tesseract.txt`). O arquivo `ocr/worker.min.js` tem uma mudança, descrita na primeira linha.
- Letra [Figtree](https://github.com/erikdkennedy/figtree) (licença OFL, em `letra/LICENCA-figtree.txt`).
- Lista de bairros de Belo Horizonte por região: [Prefeitura de BH](https://prefeitura.pbh.gov.br/sites/default/files/estrutura-de-governo/cultura/edital-bh-nas-telas-2026-fundo-anexo-iii.pdf).
