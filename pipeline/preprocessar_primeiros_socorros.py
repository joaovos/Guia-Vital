#!/usr/bin/env python3
"""
Pré-processamento de PDFs de Primeiros Socorros para base de conhecimento de Copilot.
- Fonte Primária (prioridade 1): MANUAL_PRIMEIROS_SOCORROS_PARA_LEIGOS.pdf (SAMU-SP 2022)
- Fonte Complementar Escolar (prioridade 2): GUIAPRIMEIROSSOCORROSLEEINORTEUNIFAP.pdf (MEC/UNIFAP 2025)
- Demais PDFs (CICV, Bombeiros-GO, SAMU-CE): descartados com registro em auditoria.

Requisito:
    pip install pdfplumber
"""

from __future__ import annotations

import argparse
import json
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable

import pdfplumber


# =============================================================================
# 1. DEFINIÇÃO DE FONTES E MAPA DE CAPÍTULOS (PÁGINAS 1-INDEXADAS DO PDF)
# =============================================================================

PDF_SAMU = "MANUAL_PRIMEIROS_SOCORROS_PARA_LEIGOS.pdf"
PDF_UNIFAP = "GUIAPRIMEIROSSOCORROSLEEINORTEUNIFAP.pdf"

PDFS_DESCARTADOS = {
    "cartilha-primeiros-socorros.pdf": (
        "Diagramação em livreto dobrado (páginas fora de ordem), texto institucional de GO "
        "e protocolos desatualizados de RCP infantil (5:1)."
    ),
    "icrc_007_0870.pdf": (
        "Manual do CICV voltado a socorristas em conflitos armados/guerra; conflita com "
        "protocolos civis para leigos (torniquete, tração de fraturas, hidratação em trauma)."
    ),
    "Primeiros Socorros - Serviço de Atendimento Móvel de Urgência.pdf": (
        "Impressão de página web (1 pág.) com instrução de RCP cortada por aviso de cookies."
    ),
    "Primeiros Socorros - SAMU.pdf": (
        "Impressão de página web (1 pág.) com instrução de RCP cortada por aviso de cookies."
    ),
}

SECOES_SAMU = [
    ("geral_01_fundamentos_e_seguranca", "Fundamentos de Primeiros Socorros e Segurança da Cena", 6, 10),
    ("geral_02_convulsao", "Convulsão (Crise Epiléptica)", 11, 13),
    ("geral_03_desmaio_mal_subito", "Desmaio ou Mal Súbito", 14, 17),
    ("geral_04_engasgo_adulto", "Engasgo no Adulto", 18, 21),
    ("geral_05_engasgo_bebe_crianca", "Engasgo no Bebê e na Criança", 22, 25),
    ("geral_06_parto_emergencia", "Parto de Emergência", 26, 30),
    ("geral_07_alergia_e_picada_insetos", "Alergia Grave (Anafilaxia) e Picadas de Insetos", 31, 33),
    ("geral_08_dor_no_peito", "Dor no Peito (Suspeita de Infarto)", 34, 35),
    ("geral_09_dificuldade_respirar", "Dificuldade para Respirar", 36, 38),
    ("geral_10_avc_derrame", "Acidente Vascular Cerebral (AVC / Derrame)", 39, 41),
    ("geral_11_crise_psiquiatrica", "Crise Psiquiátrica, Agressividade ou Comportamento Depressivo", 42, 43),
    ("geral_12_sangramento_e_torniquete", "Sangramento, Hemorragia Grave e Torniquete", 44, 49),
    ("geral_13_queda_acidentes_trauma", "Quedas, Atropelamento, Acidentes e Agressões", 50, 52),
    ("geral_14_queimadura", "Queimaduras", 53, 55),
    ("geral_15_parada_cardiaca_rcp_dea", "Parada Cardíaca, RCP e Uso do DEA", 56, 59),
    ("geral_16_prevencao_acidentes_criancas", "Prevenção de Acidentes com Crianças (Aviso aos Pais)", 60, 60),
]

# No guia da UNIFAP, o índice da página do PDF é +1 em relação ao número impresso.
SECOES_UNIFAP = [
    ("escolar_01_primeiros_passos", "Primeiros Passos no Ambiente Escolar", 8, 9),
    ("escolar_02_engasgo_infantil", "Engasgo na Escola (Bebês e Crianças)", 10, 13),
    ("escolar_03_trauma_cabeca_prevencao", "Ferimentos na Cabeça (TCE) e Prevenção Escolar", 14, 15),
    ("escolar_04_sangramento_nasal_boca", "Sangramento Nasal e Ferimentos na Boca (Contexto Escolar)", 16, 19),
    ("escolar_05_convulsao_escola", "Convulsão e Epilepsia na Escola", 20, 21),
    ("escolar_06_alergia_escola", "Alergia e Anafilaxia na Escola", 22, 26),
    ("escolar_07_animais_peconhentos", "Animais Peçonhentos (Cobras, Aranhas, Escorpiões e Arraias)", 27, 32),
    ("escolar_08_picadas_insetos_mordeduras", "Picadas de Insetos e Mordeduras na Escola", 33, 36),
    ("escolar_09_fratura_luxacao_entorse", "Fraturas (Fechada e Exposta), Luxação e Entorses", 37, 41),
    ("escolar_10_crise_asma_escola", "Crise de Asma na Escola", 42, 44),
    ("escolar_11_choque_eletrico", "Choque Elétrico (Prevenção e Primeiros Socorros)", 45, 47),
    ("escolar_12_afogamento", "Afogamento (Prevenção e Primeiros Socorros)", 48, 50),
    ("escolar_13_queimaduras_escola", "Queimaduras no Ambiente Escolar", 51, 53),
]

TEXTO_CORRIGIDO_UNIFAP_P53 = """## O QUE NÃO SE DEVE FAZER EM QUEIMADURAS?

[Nota de curadoria: A página 52 do guia original MEC/UNIFAP apresentava um erro de revisão editorial que duplicava as ações de 'Como agir'. O conteúdo abaixo foi corrigido para refletir as diretrizes de segurança do protocolo primário SAMU 192.]

- NÃO aplique pomadas, manteiga, óleo, creme dental, pó de café, clara de ovo ou qualquer produto caseiro sobre a queimadura.
- NÃO coloque gelo diretamente sobre a lesão (use apenas água corrente em temperatura ambiente/fria).
- NÃO estoure bolhas formadas na pele.
- NÃO tente arrancar roupas, tecidos ou objetos que estejam grudados na área queimada.
- NÃO ofereça alimentos ou líquidos em queimaduras extensas ou graves enquanto aguarda o atendimento.
- Em queimaduras graves, extensas, elétricas, químicas ou em rosto, mãos, pés, genitais e vias aéreas, acione imediatamente o SAMU 192 ou Bombeiros 193."""


# =============================================================================
# 2. AUDITORIA E FUNÇÕES DE LIMPEZA
# =============================================================================

@dataclass
class Auditoria:
    arquivos_processados: list[str] = field(default_factory=list)
    arquivos_descartados: list[dict] = field(default_factory=list)
    correcoes_aplicadas: list[dict] = field(default_factory=list)
    documentos_gerados: list[dict] = field(default_factory=list)

    def registrar_correcao(self, arquivo: str, pagina: int, regra: str, detalhe: str) -> None:
        self.correcoes_aplicadas.append(
            {"arquivo": arquivo, "pagina_pdf": pagina, "regra": regra, "detalhe": detalhe}
        )


def normalizar_espacos_e_paragrafos(texto: str) -> str:
    # Junta quebras de linha artificiais dentro do mesmo parágrafo preservando listas e títulos
    linhas = [l.rstrip() for l in texto.splitlines()]
    saida: list[str] = []
    buffer: list[str] = []

    def descarregar():
        if buffer:
            paragrafo = " ".join(buffer)
            paragrafo = re.sub(r"\s{2,}", " ", paragrafo).strip()
            if paragrafo:
                saida.append(paragrafo)
            buffer.clear()

    for linha in linhas:
        limpa = linha.strip()
        if not limpa:
            descarregar()
            continue
        eh_item_ou_titulo = (
            limpa.startswith(("-", "*", "#"))
            or limpa.isupper()
            and len(limpa) <= 90
            or re.match(r"^(OBS|ATENÇÃO|CUIDADO|IMPORTANTE|COMO AGIR|O QUE)", limpa, re.IGNORECASE)
        )
        if eh_item_ou_titulo:
            descarregar()
            saida.append(re.sub(r"\s{2,}", " ", limpa))
        else:
            if buffer and buffer[-1].endswith("-"):
                buffer[-1] = buffer[-1][:-1] + limpa
            else:
                buffer.append(limpa)

    descarregar()

    # Remove parágrafos idênticos consecutivos (ex.: aviso duplicado na pág. 34 da UNIFAP)
    dedup: list[str] = []
    for p in saida:
        norm = re.sub(r"\s+", " ", p.lower()).strip()
        prev_norm = re.sub(r"\s+", " ", dedup[-1].lower()).strip() if dedup else ""
        if norm != prev_norm:
            dedup.append(p)

    return "\n\n".join(dedup)


def limpar_pagina_samu(texto: str, num_pagina: int, auditoria: Auditoria) -> str:
    # Remove cabeçalho institucional repetido em todas as páginas
    texto = re.sub(
        r"(?im)^Cópia eletrônica não controlada\..*?sem fins lucrativos\.\s*$",
        "",
        texto,
    )
    texto = re.sub(
        r"(?im)^SAMU-192 São Paulo\.\s*2022\.\s*www\.prefeitura\.sp\.gov\.br\s*$",
        "",
        texto,
    )
    # Remove número de página isolado
    texto = re.sub(r"(?m)^\s*\d{1,2}\s*$", "", texto)

    # Converte marcador Wingdings ( / \uf0fc) em lista Markdown
    texto = re.sub(r"[\uf0fc]\s*", "- ", texto)

    # Corrige espaçamentos quebrados comuns da diagramação
    texto = re.sub(r"(\w)\s+-(se|a|o|as|os|la|lo|las|los|lhe)\b", r"\1-\2", texto)
    texto = re.sub(r"\bu\s+se\b", "use", texto)
    texto = re.sub(r"\bgotí\s+culas\b", "gotículas", texto)

    # Normaliza referência regional para âmbito nacional
    texto, n_resp = re.subn(
        r"SAMU-192\s+SÃO\s+PAULO\s+responde\s*:",
        "**Orientação:**",
        texto,
        flags=re.IGNORECASE,
    )
    texto, n_sp = re.subn(r"SAMU-192\s+São\s+Paulo", "SAMU 192", texto, flags=re.IGNORECASE)
    if n_resp or n_sp:
        auditoria.registrar_correcao(
            PDF_SAMU, num_pagina, "normalizacao_regional",
            f"Normalizadas {n_resp + n_sp} ocorrências de 'SAMU-192 São Paulo' para 'SAMU 192'."
        )

    # Correção de digitação na pág. 59 (RCP criança >= 1 ano: 'até chegar a 200' -> '1200')
    if num_pagina == 59:
        texto, n_fix = re.subn(
            r"1001\s*,\s*1002\s*,\s*1003\s+até\s+chegar\s+a\s+200\b",
            "1001, 1002, 1003 até chegar a 1200 (aproximadamente 2 minutos)",
            texto,
            flags=re.IGNORECASE,
        )
        if n_fix:
            auditoria.registrar_correcao(
                PDF_SAMU, num_pagina, "erro_digitacao_rcp",
                "Corrigido 'até chegar a 200' para 'até chegar a 1200 (aproximadamente 2 minutos)'."
            )

    return normalizar_espacos_e_paragrafos(texto)


def limpar_pagina_unifap(texto: str, num_pagina: int, auditoria: Auditoria) -> str:
    # CORREÇÃO CRÍTICA 1: Página 53 do PDF (pág. 52 impressa) tem 'O QUE NÃO SE DEVE FAZER?' corrompido
    if num_pagina == 53:
        auditoria.registrar_correcao(
            PDF_UNIFAP, num_pagina, "correcao_clinica_queimaduras_p52",
            "Substituído bloco corrompido em 'O QUE NÃO SE DEVE FAZER?' que repetia ações de 'Como agir'."
        )
        return TEXTO_CORRIGIDO_UNIFAP_P53

    # Remove numeração estilizada/sombreada duplicada (ex.: '11 11', '1100 1100', '4455')
    texto = re.sub(r"(?m)^\s*(?:(\d)\1){1,2}(?:\s+(?:(\d)\2){1,2})?\s*$", "", texto)
    # Remove número de página isolado
    texto = re.sub(r"(?m)^\s*\d{1,2}\s*$", "", texto)
    # Remove aspas isoladas soltas de layout
    texto = re.sub(r"(?m)^\s*[‘’']\s*$", "", texto)

    # Corrige quebras de palavras típicas da exportação gráfica do guia
    reparos_ortograficos = {
        r"\bprimei\s+ros\b": "primeiros",
        r"\ben\s+cravados\b": "encravados",
        r"\bli\s+mite\b": "limite",
        r"\bcaptur\s+e\b": "capture",
        r"\blev\s+e-o\b": "leve-o",
        r"\batent\s+o\(a\)": "atento(a)",
        r"\bUni\s+dade\b": "Unidade",
        r"\bcham\s+e\b": "chame",
        r"\bBombeiros192\b": "Bombeiros 192",
        r"\bCHOQUE\s+EÉTRICO\b": "CHOQUE ELÉTRICO",
        r"(\w)\s+-(la|lo|se|o|a)\b": r"\1-\2",
    }
    for padrao, subst in reparos_ortograficos.items():
        texto = re.sub(padrao, subst, texto)

    # CORREÇÃO CRÍTICA 2: Telefones de emergência invertidos (SAMU-193 / Bombeiros 192)
    texto, n_tel = re.subn(
        r"SAMU\s*-?\s*193\s+ou\s+Bombeiros\s*-?\s*192",
        "SAMU 192 ou Bombeiros 193",
        texto,
        flags=re.IGNORECASE,
    )
    if n_tel:
        auditoria.registrar_correcao(
            PDF_UNIFAP, num_pagina, "telefones_emergencia_invertidos",
            f"Corrigidas {n_tel} ocorrências de 'SAMU-193 ou Bombeiros 192' para 'SAMU 192 ou Bombeiros 193'."
        )

    # CORREÇÃO CRÍTICA 3: Conflito de protocolo em picada de abelha (pág. 34 do PDF / 33 impressa)
    if num_pagina == 34:
        texto, n_pinca = re.subn(
            r"Retire\s+os\s+ferrões\s+com\s+pinça\s*;?",
            (
                "Retire o ferrão o mais rápido possível raspando suavemente a pele com um objeto "
                "sem corte (como cartão plástico ou documento); NÃO use pinça, para evitar espremer "
                "mais veneno na pele (diretriz alinhada ao protocolo primário SAMU 192)."
            ),
            texto,
            flags=re.IGNORECASE,
        )
        if n_pinca:
            auditoria.registrar_correcao(
                PDF_UNIFAP, num_pagina, "conflito_protocolo_abelha_pinca",
                "Substituída instrução de 'retirar ferrão com pinça' por raspagem sem pinça (alinhado ao SAMU-SP)."
            )

    return normalizar_espacos_e_paragrafos(texto)


# =============================================================================
# 3. EXTRAÇÃO, MONTAGEM DE MARKDOWN E CHUNKING
# =============================================================================

def extrair_secoes_pdf(
    caminho_pdf: Path,
    secoes: list[tuple[str, str, int, int]],
    func_limpeza: Callable[[str, int, Auditoria], str],
    meta_base: dict,
    auditoria: Auditoria,
) -> list[dict]:
    documentos = []
    with pdfplumber.open(caminho_pdf) as pdf:
        total_paginas = len(pdf.pages)
        for slug, titulo, p_ini, p_fim in secoes:
            blocos_paginas = []
            for p_num in range(p_ini, min(p_fim, total_paginas) + 1):
                pagina = pdf.pages[p_num - 1]
                # crop(pagina.bbox) elimina textos de páginas vizinhas fora da área visível
                bruto = pagina.crop(pagina.bbox).extract_text(x_tolerance=2, y_tolerance=3) or ""
                limpo = func_limpeza(bruto, p_num, auditoria)
                if limpo:
                    blocos_paginas.append(limpo)

            conteudo_corpo = "\n\n".join(blocos_paginas).strip()
            if not conteudo_corpo:
                continue

            doc = {
                "id": slug,
                "titulo": titulo,
                "fonte": meta_base["fonte"],
                "prioridade": meta_base["prioridade"],
                "publico": meta_base["publico"],
                "contexto": meta_base["contexto"],
                "paginas_pdf": f"{p_ini}-{p_fim}",
                "conteudo": conteudo_corpo,
            }
            documentos.append(doc)
    return documentos


def formatar_markdown(doc: dict) -> str:
    frontmatter = [
        "---",
        f'id: "{doc["id"]}"',
        f'titulo: "{doc["titulo"]}"',
        f'fonte: "{doc["fonte"]}"',
        f'prioridade: {doc["prioridade"]}',
        f'publico: "{doc["publico"]}"',
        f'contexto: "{doc["contexto"]}"',
        f'paginas_pdf: "{doc["paginas_pdf"]}"',
        "---",
        "",
        f'# {doc["titulo"]}',
        "",
        f'> **Fonte:** {doc["fonte"]} | **Contexto:** {doc["contexto"]} | **Prioridade na base:** {doc["prioridade"]}',
        "",
        doc["conteudo"],
        "",
    ]
    return "\n".join(frontmatter)


def gerar_chunks(doc: dict, max_chars: int = 1200, overlap_paragrafos: int = 1) -> list[dict]:
    paragrafos = [p.strip() for p in doc["conteudo"].split("\n\n") if p.strip()]
    chunks = []
    atual: list[str] = []
    tam_atual = 0
    indice = 1

    for p in paragrafos:
        if atual and (tam_atual + len(p) + 2) > max_chars:
            chunks.append(
                {
                    "chunk_id": f'{doc["id"]}_c{indice:02d}',
                    "doc_id": doc["id"],
                    "titulo": doc["titulo"],
                    "fonte": doc["fonte"],
                    "prioridade": doc["prioridade"],
                    "publico": doc["publico"],
                    "contexto": doc["contexto"],
                    "texto": f'[{doc["titulo"]} | {doc["contexto"]}]\n\n' + "\n\n".join(atual),
                }
            )
            indice += 1
            atual = atual[-overlap_paragrafos:] if overlap_paragrafos > 0 else []
            tam_atual = sum(len(x) + 2 for x in atual)

        atual.append(p)
        tam_atual += len(p) + 2

    if atual:
        chunks.append(
            {
                "chunk_id": f'{doc["id"]}_c{indice:02d}',
                "doc_id": doc["id"],
                "titulo": doc["titulo"],
                "fonte": doc["fonte"],
                "prioridade": doc["prioridade"],
                "publico": doc["publico"],
                "contexto": doc["contexto"],
                "texto": f'[{doc["titulo"]} | {doc["contexto"]}]\n\n' + "\n\n".join(atual),
            }
        )
    return chunks


def escrever_guia_prioridade(pasta_md: Path) -> None:
    conteudo = """---
id: "00_regras_prioridade_copilot"
titulo: "Regras de Prioridade e Roteamento da Base de Primeiros Socorros"
prioridade: 0
publico: "sistema_copilot"
contexto: "governanca"
---

# Regras de Prioridade e Uso desta Base de Conhecimento

1. **Telefones de emergência no Brasil:** SAMU = **192** | Corpo de Bombeiros = **193** | Polícia Militar = **190**.
2. **Hierarquia de fontes:**
   - **Prioridade 1 (`geral_*` — SAMU 192, 2022):** Protocolo padrão para público leigo/cotidiano (RCP com compressões contínuas, DEA, engasgo, AVC, dor no peito, sangramento/torniquete, queimaduras, convulsão, alergia).
   - **Prioridade 2 (`escolar_*` — MEC/UNIFAP, 2025):** Complemento obrigatório para **ambiente escolar e infantil** (prevenção em escolas, comunicação com família/equipe pedagógica) e fonte de referência para temas não cobertos no manual geral: **crise de asma, afogamento, choque elétrico, fraturas/luxação/entorse, mordeduras e animais peçonhentos (cobras, aranhas, escorpiões e arraias)**.
3. **Resolução de sobreposições:** Se houver diferença de conduta entre um arquivo `geral_*` e um `escolar_*`, siga sempre a conduta técnica do arquivo `geral_*` (Prioridade 1), mantendo as dicas de prevenção e manejo pedagógico do arquivo `escolar_*`.
4. **Limites de atuação:** Primeiros socorros são medidas imediatas e temporárias; sempre oriente acionar o SAMU 192 ou Bombeiros 193 em sinais de gravidade.
"""
    (pasta_md / "00_REGRAS_PRIORIDADE_COPILOT.md").write_text(conteudo, encoding="utf-8")


# =============================================================================
# 4. EXECUÇÃO PRINCIPAL
# =============================================================================

def main() -> None:
    parser = argparse.ArgumentParser(
        description="Limpa e estrutura PDFs de Primeiros Socorros para ingestão no Copilot."
    )
    parser.add_argument("--input-dir", type=Path, default=Path("."), help="Pasta contendo os PDFs originais.")
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=Path("base_conhecimento_copilot"),
        help="Pasta de saída para Markdown, JSONL e auditoria.",
    )
    parser.add_argument("--chunk-size", type=int, default=1200, help="Tamanho máximo (caracteres) por chunk JSONL.")
    args = parser.parse_args()

    pasta_md = args.output_dir / "markdown"
    pasta_md.mkdir(parents=True, exist_ok=True)
    auditoria = Auditoria()

    # Registra PDFs presentes que serão ignorados intencionalmente
    for nome_descartado, motivo in PDFS_DESCARTADOS.items():
        if (args.input_dir / nome_descartado).exists():
            auditoria.arquivos_descartados.append({"arquivo": nome_descartado, "motivo": motivo})

    todos_docs: list[dict] = []

    # 1) Processa SAMU-SP (Fonte Primária)
    caminho_samu = args.input_dir / PDF_SAMU
    if caminho_samu.exists():
        auditoria.arquivos_processados.append(PDF_SAMU)
        docs_samu = extrair_secoes_pdf(
            caminho_samu,
            SECOES_SAMU,
            limpar_pagina_samu,
            {
                "fonte": "Manual de Primeiros Socorros para Leigos - SAMU 192 (2022)",
                "prioridade": 1,
                "publico": "leigo_cotidiano",
                "contexto": "geral_urbano_domestico",
            },
            auditoria,
        )
        todos_docs.extend(docs_samu)
    else:
        print(f"[AVISO] Arquivo não encontrado: {caminho_samu}")

    # 2) Processa MEC/UNIFAP (Fonte Complementar / Escolar)
    caminho_unifap = args.input_dir / PDF_UNIFAP
    if caminho_unifap.exists():
        auditoria.arquivos_processados.append(PDF_UNIFAP)
        docs_unifap = extrair_secoes_pdf(
            caminho_unifap,
            SECOES_UNIFAP,
            limpar_pagina_unifap,
            {
                "fonte": "Guia de Primeiros Socorros na Educação Infantil - MEC/UNIFAP (2025)",
                "prioridade": 2,
                "publico": "professores_cuidadores_leigos",
                "contexto": "escolar_infantil_e_complementar",
            },
            auditoria,
        )
        todos_docs.extend(docs_unifap)
    else:
        print(f"[AVISO] Arquivo não encontrado: {caminho_unifap}")

    # 3) Salva arquivos Markdown individuais + guia de prioridade
    escrever_guia_prioridade(pasta_md)
    todos_chunks: list[dict] = []

    for doc in todos_docs:
        arquivo_md = pasta_md / f'{doc["id"]}.md'
        arquivo_md.write_text(formatar_markdown(doc), encoding="utf-8")

        chunks = gerar_chunks(doc, max_chars=args.chunk_size)
        todos_chunks.extend(chunks)

        auditoria.documentos_gerados.append(
            {
                "arquivo": arquivo_md.name,
                "titulo": doc["titulo"],
                "prioridade": doc["prioridade"],
                "caracteres": len(doc["conteudo"]),
                "chunks": len(chunks),
            }
        )

    # 4) Salva JSONL para pipelines vetoriais (Azure AI Search / RAG)
    caminho_jsonl = args.output_dir / "chunks_copilot.jsonl"
    with caminho_jsonl.open("w", encoding="utf-8") as f:
        for ch in todos_chunks:
            f.write(json.dumps(ch, ensure_ascii=False) + "\n")

    # 5) Salva relatório de auditoria clínica e técnica
    caminho_auditoria = args.output_dir / "relatorio_auditoria.json"
    caminho_auditoria.write_text(
        json.dumps(
            {
                "arquivos_processados": auditoria.arquivos_processados,
                "arquivos_descartados": auditoria.arquivos_descartados,
                "total_documentos_md": len(auditoria.documentos_gerados),
                "total_chunks_jsonl": len(todos_chunks),
                "correcoes_aplicadas": auditoria.correcoes_aplicadas,
                "documentos_gerados": auditoria.documentos_gerados,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    print(f"Concluído! {len(todos_docs)} arquivos .md e {len(todos_chunks)} chunks salvos em: {args.output_dir}")
    print(f"Correções de segurança/limpeza registradas: {len(auditoria.correcoes_aplicadas)}")


if __name__ == "__main__":
    main()