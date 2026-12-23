# Painel de Gestao de Energia

Demo publica para avaliacao da experiencia de uso do painel de ateste de energia.

## Demo

Esta versao usa dados sinteticos incorporados ao frontend. Nao ha backend, banco
de dados, autenticacao real ou documentos originais neste repositorio.

As telas de dashboard, filtros, historico e tarifas ficam disponiveis para
avaliacao. Operacoes administrativas estao desabilitadas.

## Desenvolvimento

```powershell
cd frontend
npm ci
$env:VITE_DEMO_MODE = "true"
npm run dev
```

O workflow `Deploy demo estatico` publica automaticamente o frontend na branch
`main` usando GitHub Pages.
