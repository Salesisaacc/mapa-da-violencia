# Arquitetura do projeto

## Organização

- `data/processed/`: CSVs versionados, com fonte e grupo de comparação em cada linha.
- `backend/app/`: API FastAPI que lê e valida os arquivos antes de responder.
- `frontend/`: interface Next.js; solicita os dados aos endpoints da API.
- `tests/unit/`: testes da API e das bases CSV.
- `tests/e2e/`: testes da navegação e dos filtros no navegador.
- `scripts/`: utilitários locais para conferir as bases.
- `docs/`: documentação da arquitetura, fontes e metodologia.

## Fluxo dos dados

```text
Publicações do FBSP e IBGE
          ↓ organização e conferência
data/processed/*.csv
          ↓ leitura e validação
backend/app/main.py (FastAPI)
          ↓ endpoints JSON
frontend/app (Next.js)
```

Os CSVs ficam separados do código da API para que a origem e o uso dos dados sejam fáceis de localizar. A API valida campos, anos, contagens e metadados antes de expor as séries.

## Por que não há `coleta/`, `banco/` ou migrações

O escopo deste trabalho escolheu CSV como base e não inclui coleta automatizada nem armazenamento relacional. Por isso, as pastas próprias para ETL, PostgreSQL e migrações não acrescentariam uma etapa real ao fluxo. Se o projeto passar a importar dados automaticamente ou precisar de consultas persistentes maiores, essas áreas podem ser adicionadas sem misturar a lógica com a interface.
