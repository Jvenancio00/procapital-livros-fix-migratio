# Venâncio & Gideane — Our Private World

> Um universo só nosso. Um lugar onde o tempo guarda as nossas histórias.

Plataforma privada para duas pessoas: Venâncio e Gideane. Guarda fotografias, vídeos,
cartas, pequenos momentos, marcos do tempo e tudo o que ainda querem viver juntos.
Não existe registo público, não existe partilha por omissão e não há conteúdo inventado:
o arquivo começa vazio e cresce com o que o casal lá puser.

- **Início** — contador ao segundo, contagem para o próximo aniversário, atividade recente.
- **Fotografias / Vídeos** — galeria privada, favoritos, comentários, reações e downloads.
- **Álbuns** — coleções mistas (fotos + vídeos), com download do álbum em ZIP, banda sonora própria e apresentação automática (slideshow) ao som da música.
- **Música** — biblioteca partilhada: ficheiros próprios (MP3, M4A, AAC, WAV, OGG, FLAC até 60 MB) ou links do YouTube/Spotify. Cada álbum e cada carta pode ter a sua música; há também um leitor geral com lista que continua a tocar ao navegar.
- **A nossa história** — linha do tempo dos momentos que quiseram marcar.
- **Cartas para ti** — cartas enviadas, rascunhos privados, favoritas, «Abrir quando…» e desbloqueio futuro.
- **Pequenos momentos** — notas e frases que só vocês entenderiam.
- **Ainda vamos viver** — lista partilhada de experiências: por realizar, em preparação, realizado.
- **Datas especiais** — calendário, contagens decrescentes e o aniversário do casal em destaque.
- **365 dias, infinitas memórias** — cada ciclo mensal e os marcos de 1/3/6/9 meses e 1/2/3/5/10 anos.
- **Notificações** — avisos internos com indicador de não lidas, histórico e ligação direta.
- **Definições** — identidade, data do contador, segurança, acessos, armazenamento e sessões.

O contador começa a **4 de outubro de 2025, 00:00 em Africa/Luanda** (UTC+1) e pode ser
ajustado em Definições. É calculado com calendário real (anos, meses, dias, horas, minutos
e segundos), não com blocos de 30 dias, e atualiza-se a cada segundo no browser.

## Estado da Fase 1

Auditoria e correções técnicas preparadas para revisão, **sem publicação nem alterações
nos serviços reais**. Relatório: [docs/FASE-1-AUDITORIA.md](docs/FASE-1-AUDITORIA.md).
A aplicação recusa SQLite/disco local em produção e exige PostgreSQL com TLS verificado,
Supabase Storage, dois emails autorizados e segredos distintos. A recuperação por email
fica explicitamente indisponível (503) até à Fase 3; não há links em logs nem recuperação
administrativa da conta da outra pessoa.

## Fase 2 — preparação do Supabase

Migração restritiva, auditoria somente de leitura e testes PostgreSQL locais preparados.
**Nenhuma configuração real foi confirmada**: conectar o Supabase para inventariar, fazer
backup e aplicar o plano revisto. Ver [docs/FASE-2-SUPABASE.md](docs/FASE-2-SUPABASE.md).

---

## Stack

| Camada | Tecnologia |
| --- | --- |
| Aplicação | Next.js 15.5 (App Router), React 18, TypeScript |
| Estilo | Tailwind CSS 3.4, tipografia Cormorant Garamond + Jost |
| Dados | Prisma previsto na especificação → **Kysely** neste ambiente (motor do Prisma não instalável aqui) |
| Base de dados | SQLite em desenvolvimento; PostgreSQL (Supabase, eu-central-1) em produção |
| Ficheiros | Bucket privado (`casamento`) no Supabase Storage; disco local em desenvolvimento |
| Autenticação | Sessões próprias em cookie httpOnly + bcrypt + limitação de tentativas |
| Validação | Zod (servidor e cliente) |
| ZIP | `archiver` (streaming, sem ficheiros temporários) |

> Prisma não foi possível de instalar neste sandbox (binários bloqueados). Kysely cumpre
> o mesmo papel com SQL tipado, funciona em SQLite e Postgres e manteve o schema
> portável entre os dois motores. A troca está isolada em `src/lib/db`.

---

## Começar localmente

```bash
npm install
cp .env.example .env

# segredos fortes
node -e "const c=require('crypto');console.log(c.randomBytes(48).toString('base64'))"   # SESSION_SECRET
node -e "const c=require('crypto');console.log(c.randomBytes(48).toString('base64'))"   # MEDIA_SIGNING_SECRET

# contas iniciais (nunca ficam no código)
# SEED_VENANCIO_EMAIL / SEED_VENANCIO_PASSWORD / SEED_GIDEANE_EMAIL / SEED_GIDEANE_PASSWORD
# início do contador: SEED_RELATIONSHIP_START="2025-10-04"

npm run setup   # desenvolvimento: schema + contas + candidatos SQL
npm run dev     # http://localhost:3000
```

Apenas em desenvolvimento, se as palavras-passe não forem definidas no `.env`, o seed gera-as e mostra-as **uma vez**
no terminal. Podem ser alteradas em Definições → Segurança.

O arquivo começa **vazio**: sem fotografias, sem cartas, sem datas inventadas. A única
informação pré-definida é a data de início do relacionamento (configurável).

---

## Contador e calendário

- Início: `2025-10-03T23:00:00.000Z` = 04/10/2025 00:00 em `Africa/Luanda`.
- `src/lib/relationship.ts` faz conversão hora civil ↔ instante UTC com `Intl`, soma meses
  com ajuste de fim de mês (31 Jan + 1 mês = 28/29 Fev) e decompõe o resto em dias/horas/
  minutos/segundos.
- O próximo aniversário é sempre 4 de outubro às 00:00 de Luanda. No próprio dia a
  contagem fica a zero, aparece a mensagem especial e a animação de celebração; a partir
  do dia seguinte aponta para o ano seguinte.
- 365 dias: um cartão por cada ciclo mensal («Outubro de 2025», …) onde se guarda uma
  recordação, uma frase ou uma fotografia.
- Marcos automáticos: 1, 3, 6, 9 meses e 1, 2, 3, 5, 10 anos. Marcos pessoais livres.

Testes do calendário (15 verificações, sem servidor):

```bash
npm run test:counter
```

---

## Privacidade, segurança e permissões

- Duas contas individuais, sem registo público e sem password partilhada. Nenhuma pode
  editar/remover/recuperar a identidade da outra. O espaço de memórias continua partilhado.
- Sessão em cookie `httpOnly`, `SameSite=Lax`, com expiração e revogação; limitação de
  tentativas de login por janela temporal; CSRF exigido em todos os pedidos mutáveis.
- Toda a API valida a sessão no servidor e filtra por `space_id`; nenhuma consulta à base de
  dados é feita a partir do browser.
- **Rascunhos de cartas** são visíveis apenas para quem escreve. Cartas enviadas ficam
  visíveis para autor e destinatário; com data de desbloqueio futura, o **corpo não sai do
  servidor** até essa data (só o título, a categoria e a contagem).
- Bucket privado; media servida por URL assinada de curta duração (2 h local, 60 s no
  Supabase) e validada em `/api/media/[...key]` com sessão obrigatória.
- Upload direto para o armazenamento por URL assinada (vídeos grandes não passam pela
  Vercel); tipos MIME, extensões perigosas e limites configuráveis validados no servidor
  (`LIMITS` em `src/lib/config.ts`). Tamanho/MIME declarados não substituem limites do bucket nem inspeção do binário.
- Downloads só com sessão: ficheiro individual (`/api/download?ids=…`), seleção múltipla
  (ZIP) e álbum completo (ZIP). Não são criados links públicos nem permanentes.
- Registo de atividade com autor identificado (`activities`) e notificações internas
  (`notifications`). Nenhuma notificação externa é enviada sem configuração explícita.
- Limpeza de artefactos de teste desativada por omissão (`ALLOW_TEST_CLEANUP=false`);
  só o smoke a usa, em ambiente local.

---

## Modelo de dados

Tabelas base (`0001_init.sql`): `users`, `sessions`, `password_reset_tokens`,
`login_attempts`, `albums`, `media_items`, `timeline_entries`, `moments`, `special_dates`,
`app_settings`, `upload_logs`.

Migração aditiva `0002_universe.sql` (não altera nem apaga nada do que existe):
`comments` (com `parent_id` para respostas), `reactions` (uma por pessoa e memória, 5 tipos),
`activities`, `notifications`, `letters`, `milestones` (automáticos, mensais e pessoais) e
`wishes`. `scripts/ddl.mjs` é a fonte única do schema; os ficheiros SQL são gerados.

Reação e comentário guardam autor e data; comentários têm edição/remoção restrita ao autor.
As notificações têm tipo, título, ligação direta e `read_at`.

---

## Produção: Supabase + Vercel

1. Rever [o relatório da Fase 1](docs/FASE-1-AUDITORIA.md) e os bloqueios antes de publicar.
2. Usar `.env.production.example` como referência: PostgreSQL/pooler com
   `sslmode=verify-full`, Supabase Storage explícito, dois segredos distintos e aleatórios,
   `APP_URL` HTTPS e `AUTHORIZED_EMAILS` com **exatamente os dois emails reais**.
3. Na Fase 2, fazer backup, inventariar tabelas/políticas antigas e aplicar as migrações
   `0001_init.sql`, `0002_universe.sql` e `0003_security_boundary.sql` revistas. Políticas permissivas antigas não são
   anuladas por uma nova política `USING(false)`. Não assumir segurança só por ativar RLS.
4. Confirmar bucket privado e políticas sem leitura anónima, quotas e limites reais de
   tamanho/MIME. A chave service role fica apenas no servidor. Ver `supabase/README.md`.
5. `SHOW_RESET_LINK=false` e `ALLOW_TEST_CLEANUP=false`. Produção rejeita `true`, mesmo
   se configurado por engano. O email de recuperação **ainda precisa de implementação**.
6. Só depois das migrações verificadas, executar `seed` administrativamente com emails
   e passwords individuais explícitos. `db:setup`/`setup` são apenas desenvolvimento.
   O seed não modifica passwords de contas existentes e não imprime passwords de produção.
7. Testar os serviços reais, configurar variáveis no ambiente correto e fazer o deploy
   apenas após aprovação das fases correspondentes. Não executar smoke em produção.

Backups PostgreSQL e cópias/recuperação dos objetos devem ser configurados e ensaiados
separadamente; backup da BD não é backup dos ficheiros do Storage.

---

## Estrutura

```
src/app/(app)         páginas privadas (início, fotografias, vídeos, álbuns, história,
                      cartas, momentos, sonhos, marcos, datas, notificações, definições)
src/app/(auth)        login, recuperação e redefinição de palavra-passe
src/app/api           auth, media, uploads, fotos/vídeos, álbuns, comentários, reações,
                      notificações, atividades, cartas, sonhos, marcos, downloads, admin
src/components        shell, galeria/lightbox, interação, cartas, sonhos, marcos, datas
src/lib               auth, storage, assinatura, serviços, validação, relationship, formatação
scripts               schema, seed, geração de SQL, testes de contador e smoke
supabase/migrations   schema PostgreSQL + RLS + bucket privado (com rollback)
storage/              armazenamento local (ignorado pelo Git)
```

---

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Build e servidor de produção |
| `npm run setup` | Desenvolvimento: schema + contas + exportação de candidatos SQL |
| `npm run db:setup` | Schema local de desenvolvimento (bloqueado em produção) |
| `npm run db:sql` | Exporta candidatos históricos para `.cache`, sem reescrever migrações |
| `npm run db:sql:check` | Verifica consistência das migrações históricas |
| `npm run supabase:audit` | Auditoria read-only do PostgreSQL/Supabase real, requer ligação protegida |
| `npm run test:supabase` | Testes de migrações/RLS com PostgreSQL embutido (PGlite) |
| `npm run seed` | Cria as duas contas ausentes; não altera credenciais existentes |
| `npm run test:counter` | Testes do contador e do aniversário (calendário real) |
| `npm test` | Calendário + testes de segurança isolados, sem servidor nem credenciais reais |
| `npm run test:security` | Configuração, CSRF, ficheiros, privacidade, tokens e sessões |
| `npm run smoke` | 98 verificações HTTP (apenas ambiente de teste local com duas contas fictícias) |
| `npm run check` | Verificação de tipos + build de produção |

```bash
npm test           # sem servidor
# Para smoke: iniciar npm run dev noutro terminal, com BD/ficheiros e contas de teste
npm run smoke
```

O smoke cobre: login das duas contas, password errada, CSRF, proteção de rotas, contador e
contagem decrescente, upload assinado + registo, media assinada (401/403/206), vídeo grande
(URL direta) e acima do limite (413), comentários com resposta e permissões, 5 reações
(alterar/remover), notificações (não lidas, marcar, ligação direta) e histórico, cartas
(rascunho privado, envio, desbloqueio futuro, favoritos, permissões), sonhos, marcos
automáticos e pessoais, downloads individual/seleção/álbum (ZIP válido), CRUD de datas,
história e momentos, estatísticas e logout.

---

## Limitações conhecidas

- **Email**: sem envio real integrado. A recuperação responde 503 em produção, sem
  gerar ou registar links. Apenas desenvolvimento pode ativar SHOW_RESET_LINK=true.
  É obrigatório integrar e testar um provedor na Fase 3, antes da publicação.
- **Compressão de vídeo**: sem transcodificação (exigiria FFmpeg); o vídeo é guardado no
  formato original.
- **Notificações externas**: deliberadamente ausentes. Só serão ligadas com consentimento
  e configuração explícita.
- **Prisma**: substituído por Kysely neste ambiente (ver acima).

## Música (migração 0004)

- Aplicar `supabase/migrations/0004_music.sql` **depois** da 0003. Só acrescenta duas tabelas (`music_tracks`, `music_attachments`) com a mesma RLS restritiva e acrescenta os tipos `audio/*` à lista do bucket `casamento`. Reverter: `supabase/rollbacks/0004_music.down.sql`.
- Se a 0003 for reaplicada depois da 0004, volta a repor a lista de tipos sem áudio: reaplicar a 0004.
- Ficheiros de áudio ficam em `music/` no bucket privado e saem por URLs assinados, como as fotografias.
- Links: só `https` do YouTube e do Spotify; o servidor extrai o identificador e reconstrói o URL de incorporação (nunca usa o texto colado num `<iframe>`). A CSP ganhou `frame-src` apenas para `youtube-nocookie.com` e `open.spotify.com`.
- Limites conhecidos: nos links, o navegador não deixa controlar o leitor de terceiros (pausa/seguinte só funcionam em ficheiros próprios; o Spotify sem sessão só toca excertos). Música de uma carta fechada só aparece depois de a carta abrir.
- `npm run test:music` e o bloco «Música» do `npm run smoke` cobrem validação de links, upload, permissões e remoção.
