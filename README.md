# CineHome

Catálogo pessoal de filmes e séries em **React + TypeScript + Vite + Tailwind CSS + TanStack Query**, 100% estático (sem backend), pronto para hospedar no **GitHub Pages** ou **Vercel**.

**Funciona imediatamente sem nenhuma chave de API!** Usa o catálogo público **Cinemeta (IDs IMDb)** com CORS liberado (`*`) para busca, pôsteres, sinopses, gêneros e lista de episódios — e integra com o player **BingeAPI**. (Chave TMDB é totalmente opcional para metadados em pt-BR.)

## Player (BingeAPI)

Seguindo a [documentação da BingeAPI](https://bingeapi.com/docs/):

- **Filme:** `https://bingeapi.st/embed/movie/{id}`
- **Série (episódio):** `https://bingeapi.st/embed/tv/{id}/{season}/{episode}`

Aceita IDs do **IMDb** (`tt1375666`, `tt0903747`) ou **TMDB** (`27205`, `1396`). Temporada e episódio começam em `1` (especiais temporada `0` não são suportados pela BingeAPI e já são filtrados automaticamente).

O player também suporta opções configuráveis pela UI (salvas no `localStorage`):
- **Legenda preferida** (`sub_lang=pob` para Português BR + `sub_os=1` para fallback automático no OpenSubtitles)
- **Prioridade de servidores** (`servers`, ex: `95,87,80,84`)
- **Cor de destaque** (`color`)
- **Autoplay inicial** (`autoplay=0/1`)
- **Auto próximo episódio** (`autonext=0/1`)

## Por que Cinemeta em vez de `data.imdb.com` ou TMDB obrigatório?

- **`data.imdb.com`** (API oficial da IMDb) é um produto comercial corporativo via **AWS Data Exchange**, exigindo conta AWS e licenças pagas.
- **`v3-cinemeta.strem.io`** é público, **gratuito**, **sem chave de API** e com **CORS liberado**, retornando `imdb_id`, `moviedb_id`, capas, sinopses, notas IMDb, gêneros, elenco e episódios completos com thumbnails.
- **TMDB (opcional):** se um dia quiser títulos e sinopses em português (pt-BR), basta colar a chave em **Configurações**.

## Funcionalidades

- **Home cinematográfica** com banner em destaque e carrosséis (Filmes populares, Séries populares, Mais bem avaliados)
- **Busca em tempo real** com debounce, filtro por filme/série e gêneros, e paginação
- **Página de detalhes e player**: pôster, backdrop, sinopse, nota, ano, duração, gêneros, prêmios, elenco, lista de temporadas/episódios com thumbnail e navegação **Anterior / Próximo episódio**
- **Player direto por ID** (IMDb ou TMDB) com atalhos rápidos (`27205`, `tt1375666`, `tt0903747`)
- **Favoritos (Minha Lista)** e **Continuar assistindo** persistidos no `localStorage`
- **PWA instalável** (`manifest.webmanifest`, ícones PNG `192×192`, `512×512`, `maskable`, `apple-touch-icon` e service worker seguro) — pode ser instalado na tela inicial do celular ou desktop e abrir em tela cheia
- **Migração automática** caso o navegador tenha salvo o antigo `myembed.biz` no `localStorage`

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

Build de produção e checagem de tipos:

```bash
npm run typecheck
npm run build
npm run preview
```

## Deploy

### Vercel
1. Suba a pasta `cine-home` para um repositório no GitHub.
2. Importe o repositório na [Vercel](https://vercel.com/).
3. Framework preset: **Vite** (`vercel.json` já configurado).
4. Clique em **Deploy**.

### GitHub Pages
Inclui `.github/workflows/deploy.yml`, `vite.config.ts` com `base: './'` e `HashRouter`.
1. No repositório do GitHub, vá em **Settings → Pages → Source: GitHub Actions**.
2. Faça push na branch `main` (commite o `package-lock.json` junto).

## Variáveis de ambiente opcionais (`.env`)

Veja [.env.example](./.env.example):
- `VITE_EMBED_BASE_URL` — padrão: `https://bingeapi.st`
- `VITE_TMDB_API_KEY` — opcional (evite em deploys públicos)

## Aviso

Este projeto é uma interface de catálogo pessoal para fins de estudo e portfólio. Não hospeda, armazena ou distribui arquivos de vídeo.
