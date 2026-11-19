import csv
import os
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = PROJECT_ROOT / "data" / "processed"
PATH = DATA_DIR / "violencia_ma.csv"
BRAZIL_PATH = DATA_DIR / "violencia_brasil.csv"
UF_COMPARISON_PATH = DATA_DIR / "violencia_ufs_fbsp.csv"
DEFAULT_ORIGINS = "http://localhost:3000,http://127.0.0.1:3000"
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", DEFAULT_ORIGINS).split(",")
    if origin.strip()
]

app = FastAPI(
    title="Mapa da Violência — Brasil e Maranhão",
    description=(
        "Séries anuais de homicídios dolosos e feminicídios. As bases nacionais "
        "e estaduais são mantidas separadas; consulte a metodologia antes de comparar anos."
    ),
    version="1.1.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET"],
    allow_headers=["Accept", "Content-Type"],
)


def read_data(path: Path = PATH) -> list[dict[str, Any]]:
    """Read and validate one source CSV; fail loudly instead of serving bad totals."""
    try:
        with path.open(encoding="utf-8-sig", newline="") as file:
            rows = []
            for row in csv.DictReader(file):
                parsed = {
                    **row,
                    "ano": int(row["ano"]),
                    "homicidios": int(row["homicidios"]),
                    "feminicidios": int(row["feminicidios"]),
                }
                if parsed["ano"] < 1900:
                    raise ValueError(f"Ano inválido: {parsed['ano']}")
                if parsed["homicidios"] < 0 or parsed["feminicidios"] < 0:
                    raise ValueError(f"Contagem negativa em {parsed['ano']}")
                if (
                    not parsed.get("fonte")
                    or not parsed.get("fonte_url")
                    or not parsed.get("grupo_comparacao")
                ):
                    raise ValueError(f"Fonte ausente em {parsed['ano']}")
                rows.append(parsed)
    except (OSError, KeyError, TypeError, ValueError, csv.Error) as error:
        raise HTTPException(status_code=500, detail=f"Base inválida ({path.name}): {error}") from error

    years = [row["ano"] for row in rows]
    if len(years) != len(set(years)) or years != sorted(years):
        raise HTTPException(status_code=500, detail=f"Anos duplicados ou fora de ordem em {path.name}")
    if not rows:
        raise HTTPException(status_code=500, detail=f"Base vazia: {path.name}")
    return rows


def make_series(path: Path, *, state: str, uf: str, unit: str) -> dict[str, Any]:
    rows = read_data(path)
    return {
        "estado": state,
        "uf": uf,
        "unidade": unit,
        "revisado_em": "2026-10-31",
        "periodo": {"inicio": rows[0]["ano"], "fim": rows[-1]["ano"]},
        "metodologia": {
            "comparacao_homogenea": [2024, 2025],
            "observacao": (
                "O ano de 2023 vem de uma edição/fonte anterior e deve ser lido como contexto. "
                "Homicídios dolosos incluem feminicídios na série do FBSP; não some as categorias. "
                "Contagens absolutas não são taxas populacionais."
            ),
        },
        "dados": rows,
    }


def read_uf_comparison() -> list[dict[str, Any]]:
    """Read comparable 2024–2025 UF totals and rates published by FBSP."""
    numeric_fields = (
        "populacao_2025",
        "homicidios_2024",
        "homicidios_2025",
        "taxa_homicidios_2024",
        "taxa_homicidios_2025",
        "feminicidios_2024",
        "feminicidios_2025",
        "taxa_feminicidios_2024",
        "taxa_feminicidios_2025",
    )
    try:
        with UF_COMPARISON_PATH.open(encoding="utf-8-sig", newline="") as file:
            rows = []
            for row in csv.DictReader(file):
                parsed: dict[str, Any] = {**row}
                for field in numeric_fields:
                    parsed[field] = float(row[field]) if field.startswith("taxa_") else int(row[field])
                rows.append(parsed)
    except (OSError, KeyError, TypeError, ValueError, csv.Error) as error:
        raise HTTPException(
            status_code=500,
            detail=f"Base inválida ({UF_COMPARISON_PATH.name}): {error}",
        ) from error

    ufs = [row["uf"] for row in rows]
    if len(ufs) != len(set(ufs)) or not rows:
        raise HTTPException(status_code=500, detail="UFs duplicadas ou base de comparação vazia")
    if any(
        row["populacao_2025"] <= 0
        or any(row[field] < 0 for field in numeric_fields if field != "populacao_2025")
        or not row["uf"]
        or not row["estado"]
        for row in rows
    ):
        raise HTTPException(status_code=500, detail="Valor inválido na base comparativa por UF")
    return rows


@app.get("/api/health", tags=["status"])
def health():
    return {"status": "ok", "bases": 3}


@app.get("/api/series", tags=["séries"])
def series():
    return make_series(
        PATH, state="Maranhão", uf="MA", unit="ocorrências/vítimas registradas"
    )


@app.get("/api/brasil/series", tags=["séries"])
def brazil_series():
    return make_series(
        BRAZIL_PATH, state="Brasil", uf="BR", unit="vítimas registradas"
    )


@app.get("/api/estados/comparacao", tags=["séries"])
def state_comparison():
    return {
        "periodo": [2024, 2025],
        "fonte": "20º Anuário Brasileiro de Segurança Pública 2026 — FBSP, Tabelas 03 e 21",
        "fonte_url": "https://forumseguranca.org.br/wp-content/uploads/2026/07/anuario-2026.pdf",
        "fonte_populacao": "IBGE, Estimativas da População 2025",
        "fonte_populacao_url": "https://ftp.ibge.gov.br/Estimativas_de_Populacao/Estimativas_2025/",
        "notas": [
            "Taxas de homicídios por 100 mil habitantes; taxas de feminicídios por 100 mil mulheres, conforme o FBSP.",
            "As contagens estaduais de 2024 e 2025 seguem o FBSP para permitir comparação com a mesma fonte e período.",
            "Homicídios dolosos incluem feminicídios na definição usada pelo FBSP; não some as categorias.",
        ],
        "dados": read_uf_comparison(),
    }


@app.get("/api/series/{ano}", tags=["séries"])
def year(ano: int):
    row = next((item for item in read_data() if item["ano"] == ano), None)
    if row is None:
        raise HTTPException(404, "Ano sem registro nesta base")
    return row
