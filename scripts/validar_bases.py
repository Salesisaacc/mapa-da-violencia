"""Check that the project's annual and state-comparison CSVs are readable."""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from backend.app.main import BRAZIL_PATH, PATH, read_data, read_uf_comparison  # noqa: E402


def main() -> None:
    for label, csv_path in (("Maranhão", PATH), ("Brasil", BRAZIL_PATH)):
        rows = read_data(csv_path)
        print(f"{label}: {len(rows)} anos ({rows[0]['ano']}–{rows[-1]['ano']}) — {csv_path.relative_to(ROOT)}")

    states = read_uf_comparison()
    print(f"Comparação por UF: {len(states)} linhas — período 2024–2025")


if __name__ == "__main__":
    main()
