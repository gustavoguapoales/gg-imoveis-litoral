# GG Imóveis Litoral: memória do projeto

Site e painel do corretor **Gustavo Guapo Alves** (gustavo.guapo70@gmail.com), CRECI-SP 323268-F, Instagram @guapo.negociosimobiliarios,
WhatsApp (13) 99777-1730. Atende Santos, São Vicente, Praia Grande, Guarujá, Bertioga, Mongaguá e Itanhaém.

## Como trabalhar com o Gustavo
- **No início de toda sessão:** levar clientes e proprietários pendentes para as planilhas (ver "Planilhas" abaixo) e avisar quantos entraram.
- Falar **sempre em português**, de forma simples: ele não é técnico.
- Ele quer que **eu faça tudo** (Cloudflare, GitHub, publicação) e só aprove o resultado.
- **Nada pode gerar mensalidade:** manter tudo no plano gratuito e avisar antes de qualquer custo.
- Créditos do Higgsfield são do Gustavo: pedir aprovação antes de gastar.
- Nunca colocar senhas, chaves ou dados de proprietários no código ou no GitHub.

## Onde está cada coisa
- **Site:** https://ggimoveislitoral.com (o www redireciona). Código: github.com/gustavoguapoales/gg-imoveis-litoral.
- **Publicação:** push na branch `main` → Cloudflare Workers Builds
  (build `npx opennextjs-cloudflare build`, deploy `npx opennextjs-cloudflare deploy`). Leva ~2–4 min.
  Da sessão na nuvem **não dá** para rodar `wrangler deploy` (o proxy quebra o upload de arquivos); usar o push.
- **Stack:** Next.js 16 + Tailwind + OpenNext no Cloudflare Workers.
- **Banco D1** `gg-imoveis`: tabela `imoveis` (colunas `publico` e `privado` em JSON, `status`), `fotos`, `acessos`, `tentativas`, `clientes`, `proprietarios`, `visitas`.
  Status que aparecem no site: `Disponível` e `Reservado` (`src/data/privado-demo.ts` → `NO_SITE`).
  Imóvel novo nasce `Rascunho` até clicar em "Publicar no site". Endereço (slug) = título + cidade + Ref; muda junto com o título só enquanto é Rascunho;
  endereços antigos ficam na tabela `redirecionamentos` (redireciona 308).
  **Ref** = 3 letras da cidade + 4 dígitos, numeração por cidade (`src/lib/referencia.ts`): SAN Santos, SAO São Vicente,
  PRA Praia Grande, GUA Guarujá, BER Bertioga, MON Mongaguá, ITA Itanhaém. Rascunho que muda de cidade ganha Ref nova ao salvar
  (o proprietário antigo fica "Ref mudou para..." na planilha). Refs antigas `GG-0000` ainda valem nas chaves de fotos do R2.
- **Fotos** enviadas pelo painel: R2 `gg-imoveis-fotos`, servidas em `/midia/...`. Trava de 8 GB.
- **Painel** `/painel`: login por senha (hash em segredo `PAINEL_SENHA_HASH`, sessão `SESSAO_CHAVE`; segredos do Worker),
  bloqueio após 5 erros, aviso por e-mail a cada login (binding `EMAIL`, remetente painel@ggimoveislitoral.com).
  **Esqueci/Trocar senha** (16/12/2026): `/painel/nova-senha/` → link por e-mail (30 min, uso único, máx. 3/hora, tabela `senha_tokens`);
  a senha nova fica só como hash em `config.senha_hash` (vale no lugar do segredo) e `config.sessoes_desde` desconecta logins antigos.
- **E-mail:** contato@ggimoveislitoral.com encaminha para o Gmail (Email Routing). SPF, DKIM e DMARC configurados.
- **Google:** `SITE.indexar = true` desde 16/11/2026 (exemplos fora do site).
- **Planilhas (Google Drive, pasta "GG Imóveis Litoral"):**
  "Clientes GG Imóveis" `1QVdFU7IFNaDK6OwcOaUpagA3KC7iWiqm0mHRckiokZE` (aba `Clientes`, colunas A–O) e
  "Proprietários GG Imóveis" `13tanY-Wfm-LWV1PNmodfOssQ7g4s7zR-ybcctI9RRb0` (aba `Proprietários`, A–S, 1 linha por Ref).
  O site grava no D1 (`clientes` e `proprietarios`, `sincronizado=0`; cliente também gera e-mail na hora);
  para levar às planilhas: rodar `node scripts/planilhas/sincronizar.mjs pendentes` numa sessão, gravar
  pelo conector Google Sheets e depois `... marcar <arquivo>` (falta automação: tarefa agendada sem conector não funciona).
- **Visitas e leads** (`/painel/visitas`): tabela `visitas` (anônima, sem IP), gravada por `src/components/Rastreador.tsx` → `/api/visita`;
  origem em `src/lib/origem.ts` (links com `?origem=qr-...` ou `utm_*`); cidade vem do `cf` da Cloudflare; `clientes.sessao` liga lead à visita.
  Robôs e navegadores headless são ignorados (para testar com Playwright, use um userAgent normal).
- **Bertioga** adicionada em 16/12/2026 (fotos `bertioga-pier`, `bertioga-forte` do Commons, créditos em `creditos.ts`).
- **Páginas novas (16/12/2026):** cidades em `/santos/`, `/sao-vicente/`... (`src/app/[cidade]`, textos em `src/data/paginas-cidades.ts`),
  `/drone/` (sem preço/prazo inventado), `/simulador/` (Price e SAC; `?ref=` puxa o valor do imóvel), `/avise-me/`.
- **Mapa** (Leaflet + OpenStreetMap, grátis): no painel o Gustavo toca no mapa (`priv.localizacao`, PRIVADO); ao salvar, o servidor
  sorteia uma vez um centro deslocado 300 m–1 km (`pub.regiao`, 3 casas decimais) e o site desenha círculo de raio 1,785 km (~10 km²).
  Sem ponto marcado = imóvel não aparece no mapa. Página inicial (`#mapa`, link "Mapa" no menu no lugar de "Avaliação") mostra
  todas as cidades com a quantidade de imóveis no site + os círculos; `/avaliacao/` continua existindo (rodapé).
- **Anunciar pelo site** (`/api/anunciar`): cria imóvel com status `Aguardando avaliação` (não aparece no site; aviso por e-mail e faixa laranja no painel).
- **Avise-me** (tabelas `alertas`, `alertas_avisos`): ao imóvel ENTRAR no site (de não publicado para Disponível/Reservado) `src/lib/alertas.ts`
  manda e-mail ao Gustavo com quem combina e links de WhatsApp prontos; aviso ao cliente é manual em `/painel/avisos`
  (o binding EMAIL só entrega para o e-mail do Gustavo; enviar para clientes teria custo). Cancelar: `/avise-me/cancelar/?t=TOKEN` (POST).
  Limite anti-abuso por IP na tabela `envios_site`.
- **Assistente do site:** `src/lib/chatbot.ts` (lógica) e `src/lib/chatbot-dados.ts` (respostas). Sem IA paga.
  Sem botão flutuante próprio (só o do WhatsApp flutua): abre pelo link do rodapé (`BotaoAssistente`).
- **Confiança (17/12/2026):** dados do Gustavo em `src/data/gustavo.ts` (`foto: null` até ele mandar foto real em /public/gustavo/;
  `DEPOIMENTOS: []` = seção escondida; só depoimento real e autorizado). Seção na home (#sobre) e página `/sobre/`.
- **Fotos ilustrativas:** `pub.fotosIlustrativas` (lista de URLs, botão "IA" em cada foto no painel). Selo "Imagem ilustrativa" em cima da foto;
  ao salvar, a capa vira sempre a 1ª foto real (`validar.ts`). Itanhaém: reais = fotos 4:3 do celular + drone; o resto marcado como ilustrativa.
- **Venda e locação no mesmo imóvel** (16/12/2026): finalidade `venda` + `pub.precoAluguel` (aluguel mensal; vazio = só venda).
  Helpers em `src/lib/site.ts` (`vendaELocacao`, `atendeFinalidade`, `precoPara`): aparece nos filtros de venda E de aluguel, card "Venda e aluguel",
  página com os dois preços; Avise-me de aluguel também casa; planilha mostra "Venda e locação".
- **Aluguel = PACOTE** (16/12/2026): o valor de aluguel (`preco` em aluguel e `precoAluguel`) já inclui condomínio e IPTU; o site escreve "Pacote do aluguel (condomínio e IPTU incluídos)" e não soma nada.
- **Tipos "Galpão" e "Terreno"** (16/12/2026): em `tipos`; `ehComercial()` (Sala comercial, Galpão, Terreno) esconde dormitórios/suítes; Terreno mostra "Área do terreno".
- **Campos novos no anúncio:** `iptu`, `andar`, `aceitaFinanciamento` (sim/nao). Vazio = não aparece. Nunca preencher sem o Gustavo informar.
  "Frente mar" nunca é deduzido; distância 0 = não informada. Lazer em casa de rua aparece como "Área de lazer do imóvel".
- **Marca d'água** (16/12/2026): logo pequeno no canto inferior direito + "ggimoveislitoral.com" clarinho no meio, GRAVADOS na foto.
  Fotos novas: `reduzirFoto()` em `src/lib/foto.ts` (painel e /anunciar). Fotos antigas: `scripts/fotos/marca-dagua.py` (mesmo desenho);
  as 124 fotos existentes ganharam chave nova `<uuid>-gg.jpg` (a CDN guardava as antigas; a chave da API não pode limpar cache).
  **Originais sem marca** guardados no R2 em `originais/<chave antiga>` (não são servidos: `CHAVE_FOTO_RE` só aceita `imoveis/`).
  As chaves antigas foram sobrescritas com a versão com marca (podem ser apagadas depois). Fotos das cidades (Wikimedia) NÃO levam marca: não são do Gustavo.
- **Trava de versão:** painel e /anunciar mandam `marca=gg-1` (`MARCA_VERSAO`); `/api/painel/fotos` e `/api/anunciar` recusam (409, "recarregue a página") sem ela, para aba antiga não subir foto sem marca. (SAN0002 subiu sem marca por aba antiga em 16/12; corrigido com o script.)
- **Colar foto no painel** (16/12/2026): Ctrl+V com a ficha aberta (listener `paste` no documento), botão "Colar foto" (`navigator.clipboard.read`) e arrastar arquivos para "+ Fotos". Passa por `reduzirFoto` (marca d'água).
- **Miniaturas:** R2 `miniaturas/<chave>` (640 px), servidas em `/midia/<chave>?m=1` (cai na original se faltar). O painel envia junto.
- **Fotos das cidades:** padronizadas 3:2 (≤1600 px) + versão `-800.jpg` para cards. Originais em backup só na sessão.
- **Página de drone com vídeos reais** (18/12/2026): abertura em loop = vídeo 2 (praia, prédios e serra), 31 s com o fim fundido ao começo (`drone/abertura-v2.mp4`, 4,4 MB, capa `abertura-v2.jpg`);
  9 exemplos em 3 grupos (lista em `src/data/drone-videos.ts`, componentes `src/components/VideosDrone.tsx`; o vídeo só baixa ao tocar).
  Arquivos no R2 em `drone/<nome>-v1.mp4|webp` (720p H.264 CRF 29, sem som, logo gravado no canto; ~42 MB no total), servidos por `/midia/drone/...`
  com suporte a Range. Os originais do Gustavo são 720p (vieram da galeria); se ele mandar 1080p, subir como `-v2` e trocar na lista.
  Drive: ambiente libera drive.google.com e drive.usercontent.google.com (baixa arquivo compartilhado por link; o conector só baixa até 10 MB).
- **Compartilhamento:** `src/lib/meta.ts` → `og()` com foto real em todas as páginas.

## Ferramentas desta sessão na nuvem
- Ambiente `gg-imoveis-litoral`: rede liberada para o site, a Cloudflare e a Higgsfield.
- Chave da API da Cloudflare salva no ambiente (o proxy injeta em `api.cloudflare.com`).
  Para usar o wrangler: `CLOUDFLARE_API_TOKEN=proxy-injected CLOUDFLARE_ACCOUNT_ID=363d95ee221ba1749a593fcbe9239f94`.
- `fetch` do Node precisa de `NODE_USE_ENV_PROXY=1`.
- Zona: `3871ff3b7936d14cfff6ce6d2ff4662e` · Trigger de build: `ed02e092-c446-4350-8053-c3349d17a927`.

## Tarefas comuns
- **Ver imóveis:** `npx wrangler d1 execute gg-imoveis --remote --json --command "SELECT ref,status FROM imoveis"`.
- **Divulgação de um imóvel** (post, story, reel, legenda): `NODE_USE_ENV_PROXY=1 node scripts/divulgacao/gerar.mjs ITA0001`
  (saída em `previa/divulgacao/`, fora do git).
- **Testar local:** `npx opennextjs-cloudflare build && npx wrangler dev` (com `.dev.vars` de teste; não versionado).
- Mudanças no banco: nova migração em `migrations/` + `npx wrangler d1 migrations apply gg-imoveis --remote`.

## Fotos das cidades (reais)
- `public/cidades/*.jpg`: fotos reais do Wikimedia Commons (licenças CC BY/BY-SA/domínio público) + `mongagua-vista-mar` (foto do Gustavo).
  Créditos obrigatórios em `src/data/creditos.ts` → página `/creditos` (link no rodapé). Vídeo de abertura `public/videos/abertura.mp4`
  montado com essas fotos (ffmpeg, 1600x900). Rede do ambiente libera commons.wikimedia.org e upload.wikimedia.org
  (miniaturas: trocar thumb.wikimedia.org por upload.wikimedia.org, larguras padrão 330/1920, User-Agent com contato; tem limite 429).

## Álbuns de fotos guardados (para reaproveitar em outras captações)
- Ficam no R2 `gg-imoveis-fotos` em `albuns/<nome>/NN.jpg` (não aparecem no site; baixar com
  `npx wrangler r2 object get gg-imoveis-fotos/albuns/<nome>/01.jpg --file x.jpg --remote`).
- `mongagua-ap-unidade` (16 fotos do apto 2 dorm. de Mongaguá, já na ordem do anúncio MON0001) e
  `mongagua-ap-condominio` (8 fotos: fachada, hall, salão de festas, garagens, varanda, lavanderia, cozinha).
  `mongagua-ap47-unidade` (16 fotos do AP 47, vista mar, MON0002), `mongagua-ap45-unidade` (16 fotos do AP 45, MON0003). Condomínio usado em MON0001, 0002 e 0003.
- Para usar em outro imóvel: enviar CÓPIAS com chave nova `imoveis/<REF>/<uuid>.jpg` + linha na tabela `fotos`
  (nunca reaproveitar a mesma URL /midia de outro imóvel: excluir a foto no painel apaga o arquivo do R2).

## Vídeos com IA (Higgsfield, conta nova do Gustavo, plano Iniciante)
- Fluxo combinado: 1) gerar as IMAGENS primeiro (nano_banana_2_1, ~1,5 crédito) e mostrar ao Gustavo;
  2) só depois de ele aprovar, animar as escolhidas (seedance_2_0_mini 5 s 720p sem áudio, ~5 créditos);
  3) montar no ffmpeg com logo, legendas, aviso "imagem ilustrativa" e preço (modelo: `previa/divulgacao/4-casas-evolucao-ia.mp4`).
- Pedir aprovação do gasto antes; teste custa 20–30 créditos. Casas do pai dele são TÉRREAS.
- Enviar imagem ao Higgsfield: upload.higgsfield.ai é bloqueado; hospedar temporariamente no R2 em
  `imoveis/GG-9999/<nome>.jpg` (servido em /midia/...), usar media_import_url e apagar depois. Resultados baixam de d8j0ntlcm91z4.cloudfront.net.

## Situação (atualizar ao final de cada sessão)
- Site e painel reais no ar. Os 15 exemplos fictícios foram **excluídos** em 17/11/2026. Imóveis (16/12/2026, refs novas): ITA0001 e ITA0002 (casas Direita/Esquerda, Itanhaém; o rascunho ITA0003 foi excluído em 16/12/2026), MON0001/0002/0003 (aptos AP 44/47/45, Mongaguá; eram GG-0202, 0207, 0206, 0203, 0204, 0205), SAN0001 (galpão 2.100 m², Paquetá, venda e locação) e SAN0002 (apto mobiliado, Aparecida, venda e locação).
- Anúncio com fotos de IA: marcar "Algumas fotos são ilustrativas" no painel (`pub.ilustrativas`) → aviso na galeria e na descrição.
- Captações do pai do Gustavo (construtor), casas TÉRREAS com piscina e área gourmet com churrasqueira:
  projeto de **2 casas, R$ 450 mil cada** (fase final de obra; fotos reais + IA em `previa/divulgacao/2-casas-450mil/`) e
  projeto de **4 casas, R$ 550 mil cada** (na fundação; drone + IA em `previa/divulgacao/4-casas-550mil/`). Faltam bairro, cidade e metragens.
- Pendências: completar o Perfil da Empresa no Google (ver lista);
  trocar a senha do painel, porque ela foi digitada no chat.

## Lista de melhorias até o fim de 2026 (combinado em 15/12/2026; marcar [x] ao concluir)
O Gustavo vai completando aos poucos. Lembrar dele no início das sessões do que falta.
- [x] Google Search Console (verificado em 16/12/2026 por registro TXT na Cloudflare; Gustavo envia o sitemap.xml)
- [x] Perfil da Empresa no Google / Maps (criado e verificado em 16/12/2026, categoria "Agente imobiliário", sem endereço visível, área de atendimento nas 7 cidades; site com `?origem=google-perfil`). Nome e logo ok. Link de avaliação `GUSTAVO.avaliarGoogle` (botão "Avalie no Google" no rodapé e na seção Sobre). FALTA: horário real, capa, descrição, serviços, Instagram (precisa URL completa)
- [x] Páginas por cidade (Santos, São Vicente, Praia Grande, Guarujá, Mongaguá, Itanhaém) (16/12/2026)
- [ ] Seção "Sobre o Gustavo" (falta foto profissional + 3–4 dados: tempo de atuação, cidades que conhece etc.)
- [ ] Depoimentos de clientes (2–3, com autorização)
- [ ] Vídeo de drone próprio na abertura do site (página /drone/ já tem vídeos reais desde 18/12/2026; falta a abertura da home e versões 1080p)
- [x] Simulador de financiamento (16/12/2026)
- [x] Mapa na busca (localização aproximada, sem endereço) (16/12/2026). FALTA o Gustavo marcar no painel o ponto dos imóveis atuais
- [x] "Avise-me de novos imóveis" (cliente deixa WhatsApp + o que procura) (16/12/2026)
- [x] Títulos diferentes para os 3 aptos de Mongaguá (MON0001/0002/0003) (16/12/2026)
- [ ] Trocar a senha do painel (já existe "Esqueci minha senha"/"Trocar senha" no painel; falta o Gustavo usar)
- [ ] Planilhas automáticas (precisa configuração no Google junto com o Gustavo)
- [x] (opcional) "Anunciar imóvel" criar rascunho "Aguardando avaliação" no painel, com fotos (16/12/2026)

- Ideias combinadas: qualificação de clientes antes do WhatsApp, planilhas por cliente (Google Sheets),
  lembretes da faculdade (Google Agenda e Classroom pelo Gmail).
