# Painel de Violência — Brasil e Maranhão

Projeto acadêmico de ponta a ponta: frontend em Next.js com shadcn/ui e Tailwind CSS 4, API em FastAPI e bases CSV locais. O painel apresenta duas áreas independentes: panorama nacional do Brasil e recorte estadual exclusivo do Maranhão.

## Fontes e dados

- [Balanço anual de 2025 — SSP-MA](https://www.ssp.ma.gov.br/maranhao-reduz-indices-de-violencia-com-queda-nos-homicidios-feminicidios-latrocinios-e-roubos/): homicídios no Maranhão caíram de 1.913 em 2024 para 1.814 em 2025; feminicídios passaram de 69 para 51 no balanço inicial.
- [Atualização da SSP-MA publicada em maio de 2026](https://www.ssp.ma.gov.br/maranhao-fortalece-seguranca-publica-com-investimentos-historicos-mais-de-35-mil-promocoes-e-centenas-de-obras-entregues-e-em-execucao/): revisa os feminicídios de 2025 para 50 registros.
- [Recorte parcial de feminicídios, janeiro a maio de 2026 — SSP-MA](https://www.ssp.ma.gov.br/feminicidios-caem-333-no-maranhao-e-reforcam-avancos-das-politicas-de-protecao-as-mulheres/): 16 registros em 2026 contra 24 no mesmo período de 2025; este dado parcial aparece separado e não entra na série anual.
- [20º Anuário Brasileiro de Segurança Pública 2026 — FBSP](https://forumseguranca.org.br/wp-content/uploads/2026/07/anuario-2026.pdf): série nacional atualizada para homicídios dolosos e feminicídios de 2024 e 2025; registra 32.914 vítimas de homicídio doloso e 1.571 vítimas de feminicídio em 2025.
- [19º Anuário Brasileiro de Segurança Pública 2025 — FBSP](https://forumseguranca.org.br/wp-content/uploads/2025/07/anuario-2025.pdf): série nacional de 2023 usada como ponto anterior; a tabela nacional de feminicídios do Anuário 2026 fornece a série histórica revisada, incluindo 2023.

Os arquivos `backend/data/violencia_ma.csv` e `backend/data/violencia_brasil.csv` mantêm as áreas separadas e guardam, em cada linha, a fonte, o link para a publicação e o grupo de comparação. Para o Brasil, 2023 usa o Anuário 2025 e 2024–2025 usam a edição 2026; para o Maranhão, 2023 usa o FBSP e 2024–2025 a SSP-MA. Use **Série completa** para manter 2023 como contexto ou **Comparar 2024–2025** para comparar anos da mesma série. A tabela permite alternar Brasil/Maranhão e exportar a seleção, inclusive os metadados da fonte.

No FBSP, homicídios dolosos incluem feminicídios, portanto essas categorias não devem ser somadas. O dado parcial estadual de feminicídios de janeiro a maio de 2026 fica separado da série anual. Contagens absolutas não são taxas populacionais e não permitem comparar territórios de tamanhos diferentes sem denominadores populacionais.

## Executar localmente

### API

```powershell
cd backend
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

API Maranhão: `http://localhost:8000/api/series` · API Brasil: `http://localhost:8000/api/brasil/series` · documentação interativa: `http://localhost:8000/docs`.

As respostas das rotas de série incluem território, período disponível, data de revisão e notas metodológicas. A API valida anos, contagens e referências antes de disponibilizar os CSVs. Em produção, defina `CORS_ORIGINS` como uma lista de origens separadas por vírgula (por exemplo, `https://painel.exemplo.com`).

### Frontend

Em outro terminal (com Node.js e pnpm instalados):

```powershell
cd frontend
pnpm install
pnpm dev
```

Abra `http://localhost:3000`. Para mudar o endereço da API, defina `NEXT_PUBLIC_API_URL` antes de iniciar o frontend.

Os componentes de interface ficam em `frontend/components/ui/`; `frontend/components.json` guarda as configurações do shadcn/ui. A página principal usa esses componentes locais e Tailwind para montar o painel.

### Verificações automatizadas

Com a API parada, rode os testes unitários no diretório `backend`:

```powershell
cd backend
.venv\Scripts\python.exe -m pytest -q
```

Os testes de navegador iniciam o Next.js e simulam respostas das rotas, para verificar filtros, tabelas, exportação e layout móvel:

```powershell
cd frontend
pnpm install
pnpm exec playwright install chromium
pnpm test:e2e
```

Também é possível conferir a compilação de produção com `pnpm build`.
O GitHub Actions executa os testes da API, o build do frontend e os testes de navegador em pushes e pull requests para `main`.

### Movimento e ferramentas de desenvolvimento

- `frontend/CLAUDE.md` registra as regras de movimento: Lenis controla o scroll e GSAP anima o herói. A seção seguinte usa cartões estáticos de navegação para chegar aos dados, à série histórica e à metodologia.
- `frontend/.codex/config.toml` aponta o projeto para o servidor remoto do Context7. Reinicie ou abra uma nova sessão do Codex na pasta `frontend` para carregar o servidor.
- Playwright está como dependência de desenvolvimento do frontend. O Chromium foi baixado dentro de `node_modules`; no PowerShell, rode `$env:PLAYWRIGHT_BROWSERS_PATH='0'` antes de comandos Playwright.
- Strix está isolado em `tools/strix/.venv` para não misturar suas dependências com a API. Execute `tools/strix/.venv/Scripts/strix.exe --version`. Um pentest exige Docker ativo e uma chave de LLM configurada; nenhum scan foi iniciado.
- O herói usa um clipe de vigília com velas do [Pexels](https://www.pexels.com/video/people-holding-a-lighted-candles-on-the-street-4766262/), em referência à memória das vítimas, com camadas de contraste para manter a leitura do título.

## Rotas

- `GET /api/health` — status da API.
- `GET /api/series` — metadados e série completa.
- `GET /api/brasil/series` — série nacional do Brasil, separada da série estadual.
- `GET /api/series/{ano}` — observação anual, HTTP 404 para ano indisponível.
