# BRIEFING v3 — Apresentação Comercial SNI Brasil

> **Empresa:** SNI Brasil (nossa empresa).
> **Identidade visual:** 100% Apple (fontes, cores, animações, elementos, efeito liquid glass).
> **Base de conteúdo:** `assets/referencias/COPIA APRESENTAÇÃO XANDÃO.pdf` (Canva, 28 slides). Serve só como **roteiro/conteúdo**. O visual do PDF **não** será usado.
> **Como usar:** responda os itens **❓**. Se não souber, escreva **"Claude decide"**.

---

## 1. O que já está definido ✅

| Item | Definição |
|---|---|
| Empresa | **SNI Brasil** |
| Apresentador | Alexandre Coelho |
| Formato | **Site HTML/CSS/JS estático**, hospedado via **cPanel** (sem servidor, sem banco de dados) |
| Identidade visual | **Réplica da linguagem Apple**: tipografia, cores, animações, elementos, ritmo |
| Fonte | **Família SF** (arquivos enviados por você em `assets/fontes/`) |
| Tema do conteúdo | Investir no litoral de Santa Catarina (Itapema/): valorização, migração, segurança, infraestrutura, famosos investindo |

---

## 2. SNI Brasil — informações da empresa ❓

- **❓ O que a SNI Brasil faz (2–3 linhas):** A SNI Brasil é uma construtora e incorporadora que desenvolve empreendimentos imobiliários, desde a concepção e planejamento até a construção e entrega dos imóveis. Atua principalmente no litoral de Santa Catarina, criando empreendimentos residenciais com foco em qualidade, inovação e valorização.
- **❓ Qual o papel da SNI Brasil nessa venda?** (imobiliária própria, consultoria, parceira de construtoras, intermediação para quem mora fora…) A SNI também atua na comercialização dos seus próprios empreendimentos, conectando os imóveis aos clientes por meio de sua estrutura comercial e de uma ampla rede de corretores e imobiliárias parceiras.
Para investidores que moram fora do Brasil, a SNI pode atuar como um ponto de apoio durante todo o processo: apresenta os empreendimentos, orienta sobre as oportunidades, facilita a comunicação e conecta o investidor à estrutura comercial e aos profissionais envolvidos na negociação — trazendo mais segurança e praticidade para quem está investindo à distância.
Em resumo: a SNI não é apenas quem constrói o imóvel; ela também participa da jornada comercial, aproximando empreendimento, corretor e investidor, inclusive clientes que estão no exterior.
- **❓ Público:** continua sendo **brasileiros que moram fora** (dólar/euro → imóvel no Brasil)? [x] Sim [ ] Não → ___
- **❓ Frase principal da capa:** mantém "Transforme seus dólares em patrimônio no Brasil"? [x] Sim [ ] Outra: ___
- **❓ Números da SNI Brasil** (os do PDF, "+R$ 100 mi em VGV" e "+22 países", eram de outra empresa): adicionado na pasta /referencias (apresentação comercial e apresentação jailson versão leve)
  - ___
  - ___
- **❓ Quem aparece além do Alexandre?** (nome, cargo, foto) Apenas o Alexandre Coelho
- **❓ Contatos para o final** (WhatsApp, site, Instagram, link do QR code): Adicionado na pasta /referencias/contatos
- **❓ Logo da SNI Brasil:** existe? [x] Sim → `assets/logo/` (SVG ou PNG transparente) [ ] Não → Claude cria um wordmark simples no estilo Apple (só texto com a fonte SF)

---

## 3. Identidade visual Apple

**Definido:**
- **Fonte:** família SF, carregada dos seus arquivos (`@font-face`, convertida para `.woff2` para carregar rápido)
  - SF Pro Display → títulos grandes
  - SF Pro Text → textos
  - SF Mono / SF Pro Rounded → só se for enviada e fizer sentido
- **Cores (padrão apple.com):**

  | Função | Cor |
  |---|---|
  | Fundo escuro | `#000000` |
  | Fundo claro | `#F5F5F7` / `#FFFFFF` |
  | Texto principal | `#1D1D1F` (claro) / `#F5F5F7` (escuro) |
  | Texto secundário | `#6E6E73` / `#86868B` |
  | Destaque / links / botões | `#0071E3` (azul Apple) |
  | Títulos de impacto | gradientes estilo "Pro" (ex.: laranja→rosa, azul→roxo) em palavras-chave | (obs: em efeitos, se precisar, adicione o efeito do acionamento da SIRI, com aqueles gradientes bem "pro" que a SIRI (2026) possui.

- **Elementos:** cards com cantos bem arredondados, vidro fosco ("Liquid Glass"), muito espaço vazio, uma ideia por tela, fotos e vídeos em tela cheia, números gigantes.
- **Ícones:** estilo SF Symbols (traço fino e arredondado).

**❓ Decida:**
- **❓ Referência principal** (marque uma ou mais):
  - [ ] **Página de produto do apple.com** (ex.: iPhone Pro): rola com animações, texto gigante, vídeo que avança com o scroll
  - [ ] **Keynote da Apple**: slide por slide, fundo preto, uma frase por tela
  - [ ] **Interface do iOS/macOS**: widgets, notificações, cards de vidro (OBS: Terá gráfico, utilize os gráficos fieis da Apple, animações, efeitos)
- **❓ Tema:** [ ] Escuro (estilo Pro/keynote) [ ] Claro (estilo apple.com padrão) [X] Alternando por seção *(recomendado)*
- **❓ Cor de destaque:** [x] Azul Apple `#0071E3` [ ] Cor da SNI Brasil: `#______`
- **❓ Páginas da Apple que você mais gosta** (2–3 links, opcional): ___

---

## 4. Roteiro — conteúdo tirado do PDF

Legenda: ✅ mantém · ✏️ muda · ❌ sai (riscado em vermelho no PDF)

| # | Slide | Status | Observação | (OBS: Preencha e utilize conforme precisar, tudo está na pasta /referencias)
|---|---|---|---|
| 1 | Capa: bandeiras 🇺🇸🇧🇷🇪🇺 + título | ✏️ | Vira capa SN Brasil, estilo Apple |
| 2 | Aérea de Itapema | ✏️ | Trocar pelo **vídeo de Itapema com o Xandão** |
| 3 | Quem somos | ✏️ | **SNI Brasil** + ❓ linha do tempo (a da "apresentação do Jailson" vale para a SNI Brasil?) |
| 4 | Números + depoimentos em celulares | ❓ | Os depoimentos são de clientes da SNI Brasil? |
| 5 | Valorização 2020→2025 (Itapema +114%, BC +105%…) | ✅ | Gráfico animado |
| 6 | Migração: SC lidera (+354.350) | ✅ | Gráfico animado | (não usar NADA DA LIDERA. Lidera é nosso concorrente!)
| 7 | Airbnb: 1º Itapema, 2º Vila Velha, 3º BC | ✅ | |
| 8 | SC é o estado mais seguro (2025) | ✅ | |
| 9 | Empreendimento + gráfico de valorização | ✏️ | Anotado **"Por Sol"(?)** | (gráficos adicionado na pasta /referencias/gráficos)
| 10 | Idem | ✏️ | Anotado **"Grand Vivara"(?)** | (gráficos adicionado na pasta /referencias/gráficos)
| 11 | Idem | ✏️ | Anotado **"Colinas"** | (gráficos adicionado na pasta /referencias/gráficos)
| 12 | Sunshine apto 1203: 370k → 859k (+100%) | ✏️ | Anotado **"Mares de Itapema"(?)** | (gráficos adicionado na pasta /referencias/gráficos)
| 13 | Post do Facebook 2020 | ❌ | |
| 14 | Hard Rock Cafe | ✅ | |
| 15 | Molhe do Rio dos Oliveiras | ✅ | |
| 16 | Marina Canto da Praia | ✅ | |
| 17 | Balneário Camboriú: alargamento da faixa de areia | ✅ | |
| 18 | Campo de golfe iluminado | ❌ | |
| 19 | Garden Open Mall | ✅ | |
| 20 | VivaPark Porto Belo | ❌ | |
| 21 | Notícias em celulares | ❓ | Tem marcas vermelhas em cima dos celulares. Mantém ou tira? | (tira apenas que estão marcados com um X)
| 22 | Notícias em celulares (2ª tela) | ❓ | O último está riscado. Os outros ficam? | 
| 23 | Mapa Itapema → Porto Belo com pontos de interesse | ✅ | Vira mapa interativo | 
| 24 | Print do Google Earth | ❌ | |
| 25 | Famosos que investem em SC | ✅ | |
| 26 | Neymar | ✅ | |
| 27 | Rafael Nadal | ✅ | |
| 28 | Obrigado + CTA | ✏️ | Anotado **"QR code"** e **"nosso Xandão / SNI"(?)** | 

**❓ Confirme:** os nomes lidos na letra à mão (Pôr Sol, Grand Vivara, Colinas de Itapema, Mares de Itapema) e o que significa "nosso Xandão / SNI". (Ultimo slide ta escrito: insta xandão | sni brasil)

---

## 5. Navegação e dinamismo ❓

- **❓ Como vai ser usada?**
  - [ ] O Xandão apresenta ao vivo, slide por slide (Sim, será uma apresentação ao vivo na palestra nos Estados Unidos)
  - [ ] O cliente recebe o link e navega sozinho, rolando a página (Será compartilhável, mas também ele irá apresentar na hora, em um projetor, acessando o link do site)
  - [ ] Os dois *(recomendado: rola como site e também tem modo apresentação com as setas)*
- **❓ Vai ser aberta no celular?** [x] Sim [ ] Não (aberta no celular para compartilhamento para o clientes, e também aberto em computador para apresentar)
- **❓ Idioma:** [ ] Só português [x] Português + inglês (por enquanto vamos fazer somente em Portugues, futuramente uma versão inglês também)
- Já planejado (risque o que não quiser):
  - Números contando · gráficos que se desenham ao rolar
  - Mapa interativo · linha do tempo
  - Vídeos que tocam sozinhos, sem som, ao aparecer na tela (vídeo pausado, só rodar o vídeo quando apertar no botão "play")
  - Depoimentos dentro de mockups de iPhone (iPhone 18)
  - Textos que surgem palavra por palavra (estilo apple.com) (efeitos sutis, com blur, interativo, etc. Abusar bastante da biblioteca instalada do "GSAP", "motion.dev", "animejs.com", "threejs.org/" (utilizar as que mais condizem com a identidade apple) (skills do GitHub instalados)
- **❓ Algum recurso extra?** (ex.: calculadora "quanto seus dólares compram aqui hoje") (Ter a opção de fazer a conversão do Brasil para o dólar atul (Hoje, dia 28/09/2026, dólar custa 5,21 reais)

---

## 6. Arquivos que faltam 📁

| Arquivo | Pasta |
|---|---|
| **Fontes SF** (.otf/.ttf) | `assets/fontes/` | Já colocado na pasta
| Logo SN Brasil (se existir) | `assets/logo/` | Já colocado na pasta
| **Vídeo de Itapema com o Xandão** | `assets/videos/` | --- já gravar ---
| Outros vídeos (depoimentos etc.) | `assets/videos/` | Extrair os vídeos já no link do Canva (Já conectado via "conectores" do Claude)
| Foto do Xandão em alta (fundo recortado, se tiver) | `assets/fotos/` | Já colocado na pasta /fotos
| Dados de cada empreendimento: nome, foto, preço por ano, projeção | `assets/textos/` | (nas apresentação em referencias)
| Fotos dos empreendimentos em alta | `assets/fotos/` | (nas apresençãoes em referencias)
| Linha do tempo / histórico da SN Brasil | `assets/textos/` | (nas apresençãoes em referencias)

> Vídeos: o PDF não tem os vídeos dentro. Baixe pelo Canva em **Envios → Vídeos → ⋯ → Baixar** (qualidade original). Ou faça login no Canva pelo navegador do app que eu baixo. (Conectado o Claude com o Canva)

---

## 7. Hospedagem (cPanel) ❓

- **❓ Domínio/endereço:** ___ (Será configurado depois)
- **❓ Acesso:** [ ] Aberto [ ] Com senha (dá para fazer pelo cPanel) (Será configurado depois)
- **❓ Vídeos:** [x] No próprio site [ ] YouTube/Vimeo não listado [ ] Claude decide 
- A entrega vai ser **uma pasta pronta** para subir no Gerenciador de Arquivos do cPanel. (ou, como o Claude preferir, subir no GitHub, para subir na Vercel para o cliente explorar, e a versão final será subida no Cpanel via GitHub)

---

## 8. Cuidados ⚠️

- **Fonte SF:** a licença da Apple só permite usar a SF em projetos para plataformas Apple. Hospedar a fonte num site público vai contra essa licença. A decisão é sua. Deixo configurado para trocar pela **Inter** com uma linha, se um dia precisar. (Vamos usar a da Apple mesmo)
- **Marca Apple:** não vou usar o logo da Apple nem nomes de produtos dela. Só a linguagem visual.
- **Fotos de famosos e prints de notícias:** têm direitos de terceiros. **❓ Uso manchete + link da fonte em vez da foto oficial?** [ ] Sim [x] Manter as fotos

---

## 9. Próximos passos

1. Você responde os **❓** e sobe as fontes, os vídeos e os arquivos da seção 6.
2. Eu monto **3 telas-amostra** (capa, valorização com números animados, um empreendimento) → você aprova o estilo.
3. Monto o site completo e testo no navegador e no celular.
4. Rodada de ajustes → pasta final pronta para o cPanel.

----
Observações gerais:
Subi os gráficos (em .png) do Por do Sol, Grand Vivare, Colinas de Itapema na pasta /graficos. Extraia as informações e faça os gráficos conforme combinado no .md

