# Validação da Jornada Bíblica

## Cobertura automatizada
 
- full.mjs completou as 321 etapas pela interface em Chromium com viewport móvel e movimento reduzido, desde uma sessão de visitante vazia. O teste acionou os controles HTML de cada capítulo, confirmou 100% em cada território, atravessou os 14 mundos e chegou ao certificado.

- npm test executou 17 testes sem falhas. A contagem foi comparada a uma lista independente dos 66 livros e de seus totais. Há 1.189 identificadores de capítulo e 321 de etapa, sem duplicação. Cada mundo foi percorrido pelo modelo de progresso até o selo, incluindo serialização e desmarcação.
- cloud.test.js executou a migration em PostgreSQL local via PGlite com duas identidades simuladas. Foram verificados isolamento de leitura e escrita, negação de exclusão, proteção de recompensas e reconciliação em réplicas simuladas.
- verify.mjs e review.mjs exercitaram Origens em Chromium desktop e celular emulado, incluindo recarga na caminhada, revisão com pendência, persistência, desmarcação, selo e entrada em Patriarcas.
- tour.mjs entrou nos 14 territórios, abriu o painel de cada mundo e baixou o certificado em dois tamanhos. O teste usa uma sessão preenchida em memória local para inspecionar os mundos, inclusive o encerramento. Foram examinadas capturas de 390 × 844 e 1366 × 768. Elas incluem dados de teste. As cenas após cada recompensa individual não foram todas inspecionadas manualmente.
- auth.mjs fez login com o SDK real e respostas HTTP simuladas, conferindo PKCE, importação, gravação, recarga e logout. frame-login.mjs --verify abriu uma nova janela saindo da prévia incorporada com o endpoint interceptado. offline.mjs testou reabertura sem rede e preservação do primeiro capítulo.
- A consulta de metadados no Portal Umademats confirmou RLS, condições de leitura e escrita por auth.uid() e ausência de leitura anônima em jb_profiles e jb_worlds. Nenhum registro de usuário foi usado para teste. O modelo atual comporta todos os mundos sem nova migration.

## Desempenho

Build Vite de produção em aproximadamente 9,1 MiB no disco. JavaScript 308,65 kB (93,86 kB gzip), CSS 7,62 kB (2,71 kB gzip). Os WebP de mapas adicionais somam 5,7 MiB e são carregados por demanda. Origens conserva o arquivo PNG aprovado. O service worker não armazena respostas do Supabase.

perf.mjs contou por três segundos as chamadas de desenho do fundo em Chromium local após o aquecimento. Em 390 × 844, Origens e atlas atingiram 30 desenhos por segundo. Em 1366 × 768, foram 30 e 30,3. O contador exclui a segunda cópia reduzida do atlas. O carregamento inicial solicitou zero imagens em /maps/ e o atlas solicitou uma. Essas medidas não estimam bateria, rede móvel nem tempo de GPU de um celular real.

## Reproduzir

Execute npm ci, npm run build e python -m http.server 3000 --directory dist. Os testes de navegador usam /usr/bin/chromium e localhost:3000. Execute node seguido do nome de cada arquivo .mjs. Para auth.mjs use o servidor isolado descrito em SUPABASE.md. Não use contas de produção nos testes automatizados.

## Pendências externas

Verificar a allowlist do domínio definitivo e o retorno do Google em uma conta real, validar a renovação de sessão e a convergência entre dois aparelhos com a mesma conta e duas contas diferentes. Conferir a instalação e o áudio em Safari iOS e Chrome Android físicos. As capturas correspondem ao navegador emulado. O build está preparado para publicação, sem implantação pública. Antes da distribuição, recomenda-se revisão editorial da cronologia e das interpretações pela organização.
