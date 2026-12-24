# Jornada Bíblica • Origens

Execute `npm ci` e `npm run dev`. A rota /celular.html simula uma tela de 390 × 844. Use a mesma origem para compartilhar o progresso entre as duas visualizações.

## Produção e testes

Execute `npm run build`. Sirva dist na porta 3000 com `python -m http.server 3000 --directory dist`. Com Chromium instalado em /usr/bin/chromium, execute `node verify.mjs` e `node review.mjs`. Os testes usam contextos isolados. Para gerar o arquivo HTML independente, execute `python export.py`. Prefira o servidor HTTP para ter uma origem estável de armazenamento.

## Organização

- world.js contém os textos e capítulos.
- progress.js controla as leituras e conquistas. unlocked indica o índice mais alto liberado. O percentual mede capítulos marcados, enquanto o selo exige todas as etapas finalizadas.
- storage.js implementa o adaptador local com load e save. Uma futura integração remota pode carregar o estado antes da inicialização e enfileirar gravações pelo adaptador.
- main.js coordena interface, câmera e deslocamento. A posição é o parâmetro da curva definida em route.js.
- sprites.js e effects.js desenham os elementos animados e as recompensas.

## Contas e sincronização

Consulte [SUPABASE.md](SUPABASE.md). Para autenticação e suporte offline use a versão HTTP gerada pelo Vite. O HTML avulso da etapa anterior é apenas uma demonstração local.
