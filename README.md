# CineHome

Catálogo pessoal de filmes e séries em **React + TypeScript + Vite + Tailwind CSS + TanStack Query**, 100% estático (sem backend), pronto para hospedar no **GitHub Pages** ou **Vercel**.

Integra com a API gratuita do **TMDB** (sua própria chave salva apenas no `localStorage` do navegador) e reproduz via `<iframe>` configurável seguindo o padrão:

- **Filme:** `{EMBED_BASE_URL}/filme/{id}`
- **Série (geral):** `{EMBED_BASE_URL}/serie/{id}`
- **Série (episódio):** `{EMBED_BASE_URL}/serie/{id}/{season}/{episode}`

Aceita IDs do **TMDB** (ex: `550`) ou **IMDB** (ex: `tt0137523`).

## Funcionalidades

- **Home cinematográfica** com banner em destaque e carrosséis (Em alta, Filmes populares, Séries populares, Mais bem avaliados)
- **Busca em tempo real** com debounce e exploração por gênero e paginação
- **Página de detalhes e player**: sinopse, nota, ano, duração, gêneros, elenco, recomendações, lista de temporadas/episódios com thumbnail e navegação **Anterior / Próximo episódio**
- **Player direto por ID** (funciona mesmo antes de configurar a chave do TMDB)
- **Modo série geral ou por episódio**, preservando compatibilidade total com `iframe` simples (sem `sandbox` restritivo)
- **Favoritos (Minha Lista)** e **Continuar assistindo** persistidos no `localStorage`
- **Configuração segura no navegador** — suporta TMDB **API Key v3** e **Read Access Token v4**, com botão de teste e sem expor chaves no repositório

## Stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite 6](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [TanStack Query v5](https://tanstack.com/query/latest)
- [React Router v7](https://reactrouter.com/) (`HashRouter` para compatibilidade com GitHub Pages)
- [Lucide React](https://lucide.dev/)

## Como rodar localmente

```bash
cd cine-home
npm install
npm run dev
```

Para build de produção e checagem de tipos:

```bash
npm run typecheck
npm run build
npm run preview
```

## Configurando a chave do TMDB

1. Crie uma conta gratuita em [themoviedb.org](https://www.themoviedb.org/signup).
2. Acesse **Settings → API** ([link direto](https://www.themoviedb.org/settings/api)) e gere sua chave (**API Key v3** ou **Read Access Token v4**).
3. No app, clique em **Adicionar chave TMDB** no topo, cole a chave e clique em **Salvar e testar**.

> Sua chave fica salva apenas no `localStorage` do seu navegador — nunca faça commit de chaves reais no GitHub.

## Deploy

### Vercel
1. Suba a pasta `cine-home` para um repositório no GitHub.
2. Importe o repositório na [Vercel](https://vercel.com/).
3. Framework preset: **Vite** (o arquivo `vercel.json` já está configurado).
4. Clique em **Deploy**.

### GitHub Pages
O projeto já inclui `.github/workflows/deploy.yml` e `vite.config.ts` com `base: './'` + `HashRouter`.

1. No repositório do GitHub, vá em **Settings → Pages**.
2. Em **Source**, selecione **GitHub Actions**.
3. Faça push na branch `main` — o build e deploy acontecem automaticamente.

*(Dica: se o `package-lock.json` ainda não existir no repo, rode `npm install` localmente e commite o `package-lock.json` antes do push para que `npm ci` funcione no Actions.)*

## Variáveis de ambiente opcionais (`.env`)

Veja [.env.example](./.env.example):

- `VITE_EMBED_BASE_URL` — URL base padrão do player embed (padrão: `https://myembed.biz`)
- `VITE_TMDB_API_KEY` — opcional para uso local privado (evite em deploys públicos)

## Aviso

Este projeto é uma interface de catálogo pessoal para fins de estudo e portfólio. Não hospeda, armazena ou distribui arquivos de vídeo. Os metadados e imagens são fornecidos pela API do [TMDB](https://www.themoviedb.org/).
