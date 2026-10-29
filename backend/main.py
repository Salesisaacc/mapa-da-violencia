import csv
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Painel de Violência — Maranhão", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

PATH = Path(__file__).parent / "data" / "violencia_ma.csv"
BRAZIL_PATH = Path(__file__).parent / "data" / "violencia_brasil.csv"


def read_data(path=PATH):
    with path.open(encoding="utf-8-sig", newline="") as file:
        return [
            {
                **row,
                "ano": int(row["ano"]),
                "homicidios": int(row["homicidios"]),
                "feminicidios": int(row["feminicidios"]),
            }
            for row in csv.DictReader(file)
        ]


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/series")
def series():
    return {
        "estado": "Maranhão",
        "uf": "MA",
        "unidade": "ocorrências registradas",
        "dados": read_data(),
    }


@app.get("/api/brasil/series")
def brazil_series():
    return {
        "estado": "Brasil",
        "uf": "BR",
        "unidade": "vítimas registradas",
        "dados": read_data(BRAZIL_PATH),
    }


@app.get("/api/series/{ano}")
def year(ano: int):
    row = next((item for item in read_data() if item["ano"] == ano), None)
    if row is None:
        raise HTTPException(404, "Ano sem registro nesta base")
    return row
