import csv
import os
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

DATA_DIR = Path(__file__).parent / "data"
PATH = DATA_DIR / "violencia_ma.csv"
BRAZIL_PATH = DATA_DIR / "violencia_brasil.csv"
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
        "revisado_em": "2026-10-29",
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


@app.get("/api/health", tags=["status"])
def health():
    return {"status": "ok", "bases": 2}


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


@app.get("/api/series/{ano}", tags=["séries"])
def year(ano: int):
    row = next((item for item in read_data() if item["ano"] == ano), None)
    if row is None:
        raise HTTPException(404, "Ano sem registro nesta base")
    return row
