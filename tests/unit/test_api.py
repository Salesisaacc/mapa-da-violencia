import csv
from pathlib import Path

from fastapi.testclient import TestClient

from backend.app.main import BRAZIL_PATH, PATH, app, read_data

client = TestClient(app)


def test_health_reports_all_bases():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "bases": 3}


def test_ma_series_has_ordered_provenance_and_comparable_recent_years():
    response = client.get("/api/series")
    assert response.status_code == 200
    payload = response.json()
    assert payload["uf"] == "MA"
    assert payload["periodo"] == {"inicio": 2023, "fim": 2025}
    assert payload["revisado_em"] == "2026-10-31"
    assert [row["ano"] for row in payload["dados"]] == [2023, 2024, 2025]
    assert all(row["fonte_url"].startswith("https://") for row in payload["dados"])
    assert payload["dados"][1]["grupo_comparacao"] == payload["dados"][2]["grupo_comparacao"]
    assert (payload["dados"][2]["homicidios"], payload["dados"][2]["feminicidios"]) == (1865, 51)
    assert payload["dados"][2]["fonte"].startswith("FBSP,")
    assert all(row["fonte"].startswith("FBSP,") for row in payload["dados"])


def test_brazil_series_is_separate_and_keeps_2023_context():
    response = client.get("/api/brasil/series")
    assert response.status_code == 200
    payload = response.json()
    assert payload["uf"] == "BR"
    assert [row["ano"] for row in payload["dados"]] == [2023, 2024, 2025]
    assert payload["dados"][0]["grupo_comparacao"] != payload["dados"][1]["grupo_comparacao"]
    assert (payload["dados"][2]["homicidios"], payload["dados"][2]["feminicidios"]) == (32914, 1571)


def test_year_route_returns_404_for_missing_year():
    response = client.get("/api/series/2022")
    assert response.status_code == 404


def test_csv_sources_have_unique_sorted_years_and_nonnegative_counts():
    for path in (PATH, BRAZIL_PATH):
        with path.open(encoding="utf-8-sig", newline="") as file:
            rows = list(csv.DictReader(file))
        years = [int(row["ano"]) for row in rows]
        assert years == sorted(set(years))
        assert all(int(row["homicidios"]) >= 0 for row in rows)
        assert all(int(row["feminicidios"]) >= 0 for row in rows)
        assert all(row["fonte"] and row["fonte_url"].startswith("https://") for row in rows)


def test_missing_source_metadata_fails_validation(tmp_path: Path):
    broken_csv = tmp_path / "broken.csv"
    broken_csv.write_text(
        "ano,uf,estado,homicidios,feminicidios,fonte,fonte_url,grupo_comparacao\n"
        "2025,MA,Maranhão,1,1,,,\n",
        encoding="utf-8",
    )
    try:
        read_data(broken_csv)
    except Exception as error:
        assert "Fonte ausente" in str(error)
    else:
        raise AssertionError("A base sem fonte deveria ser rejeitada")
