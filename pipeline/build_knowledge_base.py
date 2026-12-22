#!/usr/bin/env python3
"""Gera a base documental usada pelo assistente Python.

O arquivo de entrada é revisado manualmente. Este pipeline não baixa fontes,
não inventa conteúdo e não substitui a revisão profissional.
"""
from __future__ import annotations

import json
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "backend"
SOURCE = ROOT / "knowledge_base" / "protocols.json"
OUTPUT = ROOT / "knowledge_base" / "knowledge-base.json"


def main() -> None:
    source = json.loads(SOURCE.read_text(encoding="utf-8"))
    output = {
        "schema_version": 1,
        "generated_at": date.today().isoformat(),
        "status": source["status"],
        "notice": "Base acadêmica revisada manualmente; revisão profissional pendente.",
        "protocols": source["protocols"],
    }
    OUTPUT.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Base gerada: {OUTPUT.relative_to(ROOT)} ({len(output['protocols'])} protocolos)")


if __name__ == "__main__":
    main()
