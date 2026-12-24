# Jornada Bíblica • Ativação do Supabase

O acesso exige uma sessão Google válida. A segunda migration (202607010002_jb_google.sql) exige OAuth e Google entre os provedores da conta. O Google é o único provedor OAuth habilitado neste projeto. Reavalie essa regra antes de habilitar outro provedor OAuth. A opção de combinar progresso serve apenas para dados antigos de visitante.


## Estado da integração

A migration jornada_biblica_isolated_progress já foi aplicada no Portal Umademats. Não a reaplique. Ambas as tabelas têm RLS e a API retornou HTTP 401 para consultas anônimas. O endpoint de autorização redirecionou ao Google. O login completo ainda depende da verificação do retorno com uma conta real.

O Portal Umademats foi consultado em modo somente leitura antes da integração. A tabela user_progress registra reading_item_id, reading_ref, user_id, user_name, id e created_at. A política permissiva Leitura Publica Painel permite SELECT com condição true para public, sujeita aos privilégios de tabela. Não reutilize essa estrutura para dados privados. Não houve leitura de registros de jogadores. Não foram encontrados conflitos de nomes jb_* ou gatilhos personalizados em auth.users. A API de configurações públicas confirmou Google habilitado.

O ambiente Cloud já tem .env.local com URL e chave publicável. Esse arquivo fica fora do pacote. Para outros ambientes siga as instruções abaixo. Preserve a Site URL existente do Portal. Acrescente somente os retornos do jogo necessários à lista de redirecionamentos, sem remover os atuais.

- https://533b72ed13948191a8488dbf1cfd4886--3000--preview.chatgpt.site/
- https://533b72ed13948191a8488dbf1cfd4886--3000--preview.chatgpt.site/index.html

O callback do provedor Google é https://qvsjlvdiuxuotlmdmtzr.supabase.co/auth/v1/callback. Os passos do Google abaixo servem para conferência. Não substitua o cliente OAuth do Portal.

 Execute supabase/inspect.sql no SQL Editor para conferir tabelas, colunas, políticas e funções públicas. Compare com a proposta antes de aprovar a migration. Se já houver estrutura equivalente, adapte a integração antes de aplicar. Teste primeiro em homologação. O script transacional supabase/migrations/202607010001_jb.sql cria apenas objetos jb_* e falha se houver colisão. Não altera auth.users. Não é preciso habilitar Realtime.

## Configuração

1. Em Supabase, obtenha o Project URL e a chave **Publishable** no diálogo Connect ou em Settings → API Keys. Copie .env.example para .env.local, preencha apenas VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY. Não coloque service_role, chave secreta, senha de banco nem segredo OAuth no cliente. Execute npm ci e reinicie o Vite ou refaça npm run build e publique dist na raiz HTTPS.
2. Em Authentication → Providers → Google, copie a URL de callback mostrada pelo Supabase. Normalmente é https://SEU_REF.supabase.co/auth/v1/callback.
3. No Google Cloud, configure a tela de consentimento, os usuários de teste se necessário e um cliente OAuth do tipo aplicativo web. Registre o callback exato do Supabase como URI de redirecionamento autorizado. Registre a origem HTTPS do app nas origens JavaScript autorizadas. Use os escopos de identidade, perfil e e-mail.
4. Habilite Google no Supabase e salve o Client ID e o Client Secret exclusivamente no painel do provedor. Em Authentication → URL Configuration, mantenha a Site URL do Portal. Autorize as URLs exatas de retorno do jogo, incluindo / e /index.html. Para desenvolvimento inclua http://localhost:5173/ e http://localhost:5173/index.html. Para a prévia privada use a origem fornecida pelo Cloud com esses mesmos caminhos. Abra em uma aba independente para o OAuth. A prévia incorporada abre o login em nova aba com retorno à raiz do domínio.
5. No Portal Umademats a migration já foi aplicada. No aplicativo, abra Conta, entre com Google e selecione Combinar progresso de visitante no navegador original. O visitante permanece separado para que um login em dispositivo compartilhado não absorva leituras de outra pessoa automaticamente. A importação inclui marcações positivas e preserva a posição remota existente. A opção volta se o progresso de visitante mudar.

## Dados e conflitos

- jb_profiles usa o UUID de auth.users e o nome exibido. jb_worlds usa a chave composta jogador/mundo. Uma linha representa um mundo desbloqueado. O primeiro login sem progresso cria apenas GEN-ORIGINS. Os mundos JB-02 a JB-14 ficam disponíveis a partir do selo anterior. Não há limite de 14 linhas ou 1.189 capítulos. Não renomeie IDs publicados. Use códigos de livro OSIS e número de capítulo, por exemplo GEN.1, e IDs explícitos de etapa como GEN-FLOOD. Os nomes traduzidos não são armazenados no banco. O percentual é derivado das marcações.
- O cliente lê antes de gravar. Se a revisão mudou entre leitura e escrita, combina as mudanças e tenta novamente. As listas de etapas, caminhos e recompensas só crescem. Cada capítulo mantém o último evento, inclusive desmarcações. A posição e o destino formam um único evento. Eventos simultâneos usam relógio lógico baseado em milissegundos e identificador aleatório da sessão como desempate. Relógios muito divergentes podem influenciar a ordem de alterações concorrentes do mesmo campo. O banco registra updated_at no servidor.
- O cache é separado por projeto, UUID e mundo. Atualizações são agrupadas por 650 ms e a consulta periódica ocorre a cada 15 segundos em aba visível, também ao focar, reconectar ou sincronizar manualmente. Confira “Sincronizado” antes de trocar de aparelho. Ao sair, o cache privado permanece no navegador para retomar pendências com a mesma conta. Em computador compartilhado, após sincronizar, saia e limpe os dados do site para remover cópias locais. O RLS protege o banco, não o armazenamento físico do navegador.
- O service worker guarda somente arquivos estáticos na versão de produção após o primeiro acesso online em HTTPS ou localhost. Entrar exige conexão. Se precisar renovar a sessão, reconecte com a mesma conta. O navegador pode remover dados locais. A origem precisa ser a mesma para recuperar progresso local anterior.

## Validação

Execute npm test para PostgreSQL local via PGlite e conflitos simulados. Para node auth.mjs, abra um Vite isolado com VITE_SUPABASE_URL=https://jbtest.supabase.co VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_test npm run dev -- --port 3199 --strictPort. O Playwright intercepta as respostas desse domínio de teste.

Em homologação, confira o login com dois usuários reais, o retorno PKCE na URL autorizada, a renovação da sessão e o logout. Verifique se a conta B não vê leituras da A. Abra A em dois dispositivos, altere capítulos diferentes sem conexão em um deles e reconecte. Verifique a convergência após uma consulta, desmarque um capítulo, recarregue e confira os desbloqueios. Confira também o status das políticas no painel.
