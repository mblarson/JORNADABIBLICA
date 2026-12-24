# Jornada Bíblica

Jogo web em português para acompanhamento de uma leitura bíblica. O conteúdo próprio reúne resumos, referências, ensinamentos e listas de leitura. Use a tradução de sua preferência para ler os capítulos. O jogo não redistribui o texto integral de uma tradução.

## Instalação

Use Node.js 22.12+ ou 24 e npm. Na raiz, execute `npm ci`, copie .env.example para .env.local e informe a URL do projeto e a chave **publicável** existentes. Veja SUPABASE.md. Execute `npm run dev`. O jogo exige login pelo Google. O tutorial aparece a cada abertura e pode ser pulado ou revisto em Conta → Como jogar. Para simular uma tela vertical abra /celular.html. Acesse o endereço principal diretamente para autenticação.

## Como jogar

Escolha a jornada ou o mapa geral. No mapa geral selecione um ponto ou use as setas, depois toque no nome do mundo para entrar. A miniatura em modo retrato permite escolher uma área. Use arraste, pinça, roda do mouse ou o controle de centralização. Toque no peregrino ou no título da leitura, marque os capítulos e finalize. A seta curva volta ao início da região sem excluir dados. Pular acelera o deslocamento. As conquistas permanecem após desmarcar leituras.

O Diário reúne história das marcações atuais, revisão, selos, som e redução de movimento. O certificado PNG pode ser emitido novamente no Diário depois de concluir todas as leituras e etapas. Dados locais antigos sem data aparecem como tal. A sequência diária usa o calendário local. Datas de dispositivos diferentes dependem da hora dos aparelhos.

## Publicação

1. Configure as duas variáveis VITE_ da amostra no ambiente de **build**. Não envie .env.local ao servidor público.
2. Execute `npm run build`. Hospede apenas o conteúdo de dist na raiz de um domínio HTTPS. Use `npx vite preview` para conferir localmente. Não use file://. Sirva .webmanifest com application/manifest+json e evite cache prolongado de index.html e sw.js.
3. Adicione a raiz HTTPS do domínio ao conjunto de URLs de retorno do Supabase. Preserve os demais endereços do Portal. A instalação do projeto existente já tem a migration. Não execute novamente.
4. Teste o fluxo Google em uma aba externa, aguarde a sincronização e confirme numa segunda sessão. Confirme as regras e a política de privacidade da organização antes de disponibilizar a terceiros.

## Arquitetura

- plan.js define intervalos e temas. stories.js inclui os resumos. library.js expande as paradas e gera os identificadores. Não reordene frases isoladamente. A divisão em épocas é editorial. Jó, salmos, profetas e cartas têm posições aproximadas. Evangelhos, Reis e Crônicas são lidos em séries paralelas para preservar a continuidade. A ordem de Apocalipse acompanha o livro, sem propor calendário escatológico.
- progress.js implementa os critérios locais. main.js coordena câmera, interfaces, travessias e encerramento. route.js preserva o percurso original. scenes.js constrói caminhos, compõe cenários panorâmicos em trechos espelhados e desenha efeitos derivados das etapas conquistadas. sprites.js e effects.js preservam a arte animada de Origens. Os cenários gerados para este projeto estão em public. A síntese de áudio em sound.js é original. A licença da fonte Pixelify Sans acompanha o pacote.
- journal.js apresenta o perfil, o histórico de capítulos atualmente marcados, as conquistas e o certificado. account.js administra OAuth, importação e sincronização. storage.js guarda cache por conta. cloud-model.js converte o estado para IDs estáveis. sync.js combina eventos e usa revisão condicional.
- Origens mantém a chave local jornada:v2:origens, o ID GEN-ORIGINS, os cinco IDs originais, prêmios e posições. Os demais mundos usam JB-02 até JB-14. A conquista de um selo libera o mundo seguinte. A porcentagem é recalculada a partir dos capítulos. A última marcação por capítulo fica no JSON existente. Não foi necessária outra migration.
- O service worker gerado pelo Vite guarda a aplicação e Origens. O atlas e os demais WebP entram no cache quando acessados. Para a primeira visita a um cenário é necessária rede. Os arquivos de instalação incluem manifesto e ícones. A instalação depende do navegador.
- Consulte VALIDACAO.md para os comandos de teste e pendências.
