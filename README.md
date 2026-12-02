# Mapa da Violência — Brasil e Maranhão

Painel acadêmico para explorar dados públicos de homicídios dolosos e feminicídios. O projeto combina uma API em **FastAPI**, uma interface em **Next.js** e arquivos **CSV** versionados junto ao código.

> **Fonte dos totais anuais:** o painel usa o Fórum Brasileiro de Segurança Pública (FBSP) para o Brasil e para o Maranhão. Assim, os dados de 2024 e 2025 usam a mesma publicação e podem ser comparados entre si. As taxas por estado usam as estimativas populacionais de 2025 do IBGE.

## O que o painel oferece

- Panorama separado para Brasil e Maranhão, com séries históricas e gráficos.
- Comparação das 27 unidades da federação por taxa de homicídios e feminicídios.
- Filtros por indicador, período e ano; busca na tabela e compartilhamento da visualização filtrada.
- Exportação dos dados em CSV e impressão/salvamento do painel em PDF pelo navegador.
- Fontes, notas metodológicas e contexto em linguagem simples.
- API documentada automaticamente pelo Swagger UI.

## Dados e metodologia

Os CSVs preparados para consulta ficam em `data/processed/`:

| Arquivo | Conteúdo |
| --- | --- |
| `violencia_ma.csv` | Maranhão, série anual 2023–2025 |
| `violencia_brasil.csv` | Brasil, série anual 2023–2025 |
| `violencia_ufs_fbsp.csv` | Brasil e 27 UFs, contagens e taxas de 2024–2025 |

Os CSVs registram a fonte e o grupo de comparação em cada linha. Em 2024 e 2025, os números anuais do Brasil e do Maranhão vêm do **20º Anuário Brasileiro de Segurança Pública (FBSP, 2026)**. Para 2023, são mantidos dados de edições anteriores do FBSP como contexto; o painel sinaliza que a comparação anual homogênea é 2024–2025. Os arquivos são a fonte de dados do projeto; não há PostgreSQL nem coleta automatizada nesta versão.

As taxas de homicídios são calculadas por 100 mil habitantes; as taxas de feminicídios, por 100 mil mulheres, conforme as tabelas do FBSP. O denominador populacional vem das [Estimativas da População 2025 do IBGE](https://ftp.ibge.gov.br/Estimativas_de_Populacao/Estimativas_2025/). Homicídios dolosos incluem feminicídios na classificação do FBSP: **não some essas duas categorias**. Contagens absolutas não são taxas e não medem o risco individual.

O recorte parcial de feminicídios do Maranhão de janeiro a maio de 2026 é divulgado separadamente pela SSP-MA. Ele não é somado nem incorporado aos totais anuais do FBSP.

### Fontes principais

- [20º Anuário Brasileiro de Segurança Pública 2026 — FBSP](https://forumseguranca.org.br/wp-content/uploads/2026/07/anuario-2026.pdf): dados de 2024–2025 e comparação entre UFs.
- [19º Anuário Brasileiro de Segurança Pública 2025 — FBSP](https://forumseguranca.org.br/wp-content/uploads/2025/07/anuario-2025.pdf): dados nacionais de 2023.
- [Anuário Brasileiro de Segurança Pública 2024 — FBSP](https://forumseguranca.org.br/wp-content/uploads/2024/07/anuario-2024.pdf): referência histórica para o Maranhão em 2023.
- [Estimativas da População 2025 — IBGE](https://ftp.ibge.gov.br/Estimativas_de_Populacao/Estimativas_2025/): denominadores usados nas taxas.
- [Dados parciais de feminicídio, janeiro a maio de 2026 — SSP-MA](https://www.ssp.ma.gov.br/feminicidios-caem-333-no-maranhao-e-reforcam-avancos-das-politicas-de-protecao-as-mulheres/): recorte parcial exibido à parte.

## Tecnologias

- **Frontend:** Next.js 16, React, TypeScript, Tailwind CSS, shadcn/ui, Recharts, GSAP e Lenis.
- **Backend:** Python, FastAPI e Uvicorn.
- **Dados:** CSV local, lido e validado pela API.
- **Verificação:** pytest e Playwright.

## Executar localmente

Requisitos: Python 3.10 ou superior, Node.js compatível com Next.js 16 e pnpm.

### 1. Preparar o ambiente Python e iniciar a API

No PowerShell, a partir da raiz do repositório:

```powershell
py -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
backend\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --port 8001
```

### 2. Iniciar o frontend

Abra outro terminal na raiz do repositório:

```powershell
cd frontend
pnpm install
pnpm dev
```

Abra [http://localhost:3000](http://localhost:3000). O frontend consulta a API em `http://127.0.0.1:8001`. Para usar outro endereço, defina `NEXT_PUBLIC_API_URL` antes de iniciar o Next.js. Em produção, configure também `CORS_ORIGINS` no backend com a origem do frontend, por exemplo `https://painel.exemplo.com`.

### Nome e apresentação nos buscadores

O título, a descrição e os termos de busca do site ficam em `frontend/app/layout.tsx`. O projeto usa o nome **Mapa da Violência: Homicídios e Feminicídios no Brasil e Maranhão** e inclui cartões de compartilhamento para redes sociais. O Google só consegue indexar uma versão publicada em um endereço público; `localhost` e o preview local não aparecem nos resultados. Depois de publicar, solicite a indexação do domínio pelo Google Search Console.

## Publicar o site

O arquivo `render.yaml` configura os dois serviços do projeto no Render: a API FastAPI e o frontend Next.js. Para publicar, crie um **Blueprint** no Render, conecte este repositório e aplique o plano gratuito. O endereço público de cada serviço é criado pelo Render; o frontend recebe automaticamente o endereço externo da API. A API é somente leitura e usa CSVs versionados no repositório.

No plano gratuito, os serviços podem entrar em repouso após um período sem acessos; a primeira abertura depois disso pode demorar enquanto a API inicia. Para aparecer na Busca Google, o site precisa estar publicado e acessível. Depois do deploy, cadastre o endereço público no [Google Search Console](https://search.google.com/search-console/about) e solicite a indexação.

## API

Com a API em execução, acesse a documentação interativa em [http://localhost:8001/docs](http://localhost:8001/docs).

| Método e rota | Retorno |
| --- | --- |
| `GET /api/health` | Estado da API e quantidade de bases CSV |
| `GET /api/series` | Série anual do Maranhão e metadados de fonte |
| `GET /api/brasil/series` | Série anual do Brasil e metadados de fonte |
| `GET /api/estados/comparacao` | Contagens e taxas por UF em 2024–2025, mais fontes e metodologia |
| `GET /api/series/{ano}` | Registro do Maranhão para o ano solicitado; retorna 404 se não houver dado |

## Verificações

Para validar os três arquivos CSV sem abrir o painel:

```powershell
backend\.venv\Scripts\python.exe scripts\validar_bases.py
```

Para executar os testes da API:

```powershell
backend\.venv\Scripts\python.exe -m pytest tests\unit -q
```

Para compilar e executar os testes de navegador:

```powershell
cd frontend
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

## Estrutura do projeto

```text
data/
  processed/            CSVs preparados e versionados
backend/
  app/                  Aplicação e rotas FastAPI
  requirements.txt      Dependências Python
frontend/
  app/                  Páginas, estilos e introdução
  components/ui/        Componentes de interface reutilizáveis
  playwright.config.ts  Configuração dos testes de navegador
tests/
  unit/                 Testes da API e validação dos dados
  e2e/                  Testes do fluxo pela interface
docs/                    Arquitetura e metodologia
scripts/                 Utilitários de validação local
.github/workflows/       Verificações automáticas no GitHub
```

O fluxo é: CSVs em `data/processed/` → API em `backend/app/` → interface em `frontend/`. Como a fonte escolhida para o trabalho é CSV, pastas de coleta automatizada, banco relacional e migrações SQL não fazem parte desta versão.

Consulte também [a arquitetura](docs/arquitetura.md) e [fontes e metodologia](docs/fontes-e-metodologia.md).

## Limites de interpretação

Este projeto organiza e apresenta dados publicados por fontes oficiais e de pesquisa; não substitui essas publicações. Diferenças de classificação, revisão e cobertura podem afetar as séries. Consulte as notas e a fonte indicada junto aos dados antes de comparar períodos ou territórios.
