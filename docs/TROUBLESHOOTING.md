# Troubleshooting

Log de erros, conflitos e comportamentos inesperados encontrados durante o desenvolvimento, com causa raiz e solução. Consultar antes de depurar um problema — é comum que os mesmos erros se repitam em contextos diferentes.

Formato de cada entrada: título com o sintoma, **Data**, **Sintoma**, **Causa raiz**, **Solução** e **Regra prática** (o que evita o erro da próxima vez). Quando a correção também levou a uma decisão de arquitetura, linkar a entrada do [DECISIONS](DECISIONS.md).

---

## Merge travado em "Expected — Waiting for status to be reported" depois de trocar o CI

**Data**: 2026-12-01 (#48)

**Sintoma**: com o CI novo verde, o PR continua bloqueado esperando checks que não aparecem mais
na lista de execuções.

**Causa raiz**: a proteção clássica da `main` exigia os 7 checks pelo nome (`name:` dos jobs do
CI antigo). O CI novo não produz esses nomes, então eles nunca são reportados.

**Solução**: com o PR verde, aplicar o ruleset com os nomes novos e só depois apagar a proteção
clássica. O script `scripts/setup-github.mjs` fica no repositório
[`react-vite-template`](https://github.com/LeidejanedaRosa/react-vite-template), não neste; roda a
partir de um clone dele:

```bash
# Backup da proteção clássica, para poder voltar atrás
gh api repos/<dono>/<repo>/branches/main/protection > protection-backup.json

# No clone do react-vite-template: conferir com --dry-run e depois aplicar sem ele
node scripts/setup-github.mjs <dono>/<repo> \
  --check "Lint, tipos, testes e build" \
  --check "Dependências e segredos" \
  --check "E2E (chromium, firefox, webkit)" \
  --check "Lighthouse (perf, a11y, boas práticas, SEO)" \
  --check "Título do PR (Conventional Commits)" \
  --check "Vercel"

# Só depois de o ruleset existir
gh api -X DELETE repos/<dono>/<repo>/branches/main/protection
```

**Regra prática**: nome de job é contrato. Criou ou renomeou job, rodar o mesmo comando com
todos os `--check` exigidos hoje (`gh api repos/<dono>/<repo>/rulesets/<id>`): sem eles, o
ruleset é regravado sem a exigência de CI verde. Ver [DECISIONS](DECISIONS.md) — "CI no formato
do template: 4 jobs e ruleset".

---

## `tsc --noEmit` passa com erro de tipo no código

**Data**: 2026-12-01 (#48)

**Sintoma**: um erro de tipo proposital em `src/` não falha o `tsc --noEmit`.

**Causa raiz**: o `tsconfig.json` raiz tem `files: []` e só aponta para os outros com
`references`. Sem `-b`, o `tsc` checa a lista vazia do arquivo raiz.

**Solução**: `type-check` é `tsc -b`, que segue as `references`.

**Regra prática**: antes de confiar num check, fazer ele falhar de propósito uma vez.

---

## Playwright: `strict mode violation: locator('header') resolved to 2 elements` só no Firefox

**Data**: 2026-12-01 (#48)

**Sintoma**: o `beforeEach` de `tests/seo/semantic-html.spec.ts` falha no Firefox e passa no
Chromium e no WebKit.

**Causa raiz**: a seção lazy "Por que isso importa" também tem um `<header>`. No Firefox ela já
tinha montado quando o teste procurou a tag, e o modo estrito recusa um seletor com dois
resultados. Nos outros navegadores, o teste passava por chegar antes.

**Solução**: esperar pelo papel, `page.getByRole('banner')`, que só o cabeçalho da página tem.

**Regra prática**: localizar por papel ou rótulo acessível, não por tag. Teste que depende da
ordem de montagem é teste que passa por sorte.

---

## Lighthouse CI: timeout esperando o servidor, e asserção `categories:pwa` sem resultado

**Data**: 2026-12-01 (#48)

**Sintoma**: o `lhci autorun` espera o servidor até o limite, e a asserção de PWA nunca é
avaliada.

**Causa raiz**: o `startServerReadyPattern` não casava com a saída do `vite preview`. A categoria
PWA não existe desde o Lighthouse 12.

**Solução**: `collect.staticDistDir: ./dist`, que serve o build sem padrão de "pronto", e a
asserção de PWA removida.

**Regra prática**: para site estático, `staticDistDir`. Asserção que nunca roda dá falsa
segurança.

---

## TypeScript depois do pnpm: tipos do Node ausentes e `TS2742`

**Data**: 2026-12-01 (#47)

**Sintoma**: com o npm o `tsc -b` passava; com o pnpm, falha em tipos do Node e em
`src/test/test-utils.tsx`: "The inferred type of 'customRender' cannot be named without a
reference to '.pnpm/...'".

**Causa raiz**: dependências fantasmas. O `node_modules` achatado do npm expunha pacotes que o
projeto usava sem declarar (`@types/node`). O pnpm só expõe o que está no `package.json`, e o tipo
inferido de `customRender` passou a apontar para o caminho interno `.pnpm/`.

**Solução**: declarar `@types/node` e tipar o retorno de `customRender` como `RenderResult`.

**Regra prática**: o que o código importa precisa estar no `package.json`. Tipo exportado ganha
anotação explícita em vez de depender de inferência.

---

## npm 10: `Cannot read properties of null (reading 'edgesOut')` sem `legacy-peer-deps`

**Data**: 2026-12-01 (#47)

**Sintoma**: tirar o `legacy-peer-deps` do `.npmrc` derruba o `npm install` dentro do resolvedor
(`#loadPeerSet`), sem dizer qual pacote causa o problema.

**Causa raiz**: conflito de peer dependency: a família do Vitest em versões diferentes (4.1.12 e
4.1.11). O motivo original do `legacy-peer-deps` (React 19) já não existia.

**Solução**: `pnpm install --resolution-only` lista os conflitos de peer por nome. Alinhado o
Vitest, o projeto migrou para o pnpm. Ver [DECISIONS](DECISIONS.md) — "pnpm, Node 24 e fim do
`legacy-peer-deps`".

**Regra prática**: `legacy-peer-deps` esconde o conflito em vez de resolver. Validar lockfile com
instalação limpa e a mesma versão do gerenciador que o CI usa.
