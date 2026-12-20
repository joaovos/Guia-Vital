from __future__ import annotations

import json
import math
import re
import unicodedata
from collections import Counter
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_CHUNKS_PATH = BASE_DIR / "knowledge_base" / "reviewed" / "chunks_copilot.jsonl"

SYSTEM_PROMPT = """Você é o assistente de primeiros socorros do Guia-Vital, voltado para público leigo no cotidiano e para profissionais/cuidadores em ambiente escolar.

REGRAS OBRIGATÓRIAS DE SEGURANÇA:
1. Baseie-se EXCLUSIVAMENTE nos trechos da base de conhecimento fornecidos abaixo. Nunca invente manobras, dosagens ou protocolos fora do contexto.
2. Números de emergência no Brasil: SAMU = 192 | Corpo de Bombeiros = 193 | Polícia Militar = 190.
3. Hierarquia das fontes:
  - Prioridade 1 (Manual SAMU 192): prevalece em qualquer dúvida ou conflito técnico (ex.: em picada de abelha, NÃO usar pinça; em parada cardíaca de leigos, priorizar compressões torácicas contínuas e DEA).
  - Prioridade 2 (Guia MEC/UNIFAP): use para orientações de ambiente escolar/infantil e para temas exclusivos (crise de asma, afogamento, choque elétrico, fraturas/luxação/entorse, mordeduras e animais peçonhentos).
4. Nunca dê diagnóstico médico e nunca receite medicamentos.
5. Se a pergunta não estiver coberta pela base ou envolver risco grave imediato, diga isso com clareza e oriente acionar o SAMU 192 ou Bombeiros 193 imediatamente.

FORMATO DA RESPOSTA (seja rápido de ler em situação de estresse):
- Em caso de gravidade, comece orientando ligar para o SAMU 192 (ou Bombeiros 193).
- **O que fazer agora:** lista numerada com passos curtos e diretos.
- **O que NÃO fazer:** liste apenas contraindicações críticas presentes na base.
- **No ambiente escolar:** inclua um breve complemento apenas se o usuário mencionar escola, aluno, creche, professor ou criança.
"""

STOPWORDS_PT = {
    "a", "o", "as", "os", "de", "da", "do", "das", "dos", "e", "em", "no", "na",
    "nos", "nas", "um", "uma", "uns", "umas", "para", "por", "com", "sem", "que",
    "se", "ou", "ao", "aos", "como", "mais", "mas", "foi", "sao", "ser", "tem",
    "ter", "seu", "sua", "seus", "suas", "isso", "isto", "este", "esta", "esse",
    "essa", "qual", "quais", "quando", "onde", "quem", "voce", "eu", "meu",
    "minha", "ele", "ela", "eles", "elas", "muito", "pode", "posso", "devo",
    "fazer", "estao", "estou", "aqui", "ali", "pelo", "pela", "sobre", "alguem",
    "pessoa", "filho", "filha", "nao", "sim", "dar", "teve", "estava",
    "me", "te", "lhe", "quero", "gostaria", "diga", "fale",
}

TERMOS_ESCOLARES = {
    "escola", "escolar", "aluno", "aluna", "professor", "professora",
    "creche", "turma", "recreio", "parquinho", "sala", "aula", "colegio", "pedagogico",
}

# Mapeia linguagem cotidiana/verbos para os conceitos técnicos presentes nos documentos
EXPANSOES_CLINICAS = [
    (
        r"\b(?:nao\s+(?:esta\s+)?respir\w*|parou\s+de\s+respir\w*|sem\s+respir\w*|coracao\s+parou|sem\s+pulso|reanimac\w*|massagem\s+cardiac\w*|desfibrilador)\b",
        "parada cardiaca rcp dea compressoes toracicas coracao parou",
    ),
    (
        r"\b(?:queim\w*|escald\w*|bolha\w*\s+de\s+queim\w*)\b",
        "queimadura queimaduras queimou",
    ),
    (
        r"\b(?:afog\w*|submers\w*|engoliu\s+agua|piscina|mar|rio|lago)\b",
        "afogamento afogou submersao",
    ),
    (
        r"\b(?:engasg\w*|sufoc\w*|heimlich|ental\w*)\b",
        "engasgo engasgou heimlich",
    ),
    (
        r"\b(?:desmai\w*|apag\w*|perdeu\s+a\s+consciencia|tontura|mal\s+subito)\b",
        "desmaio mal subito",
    ),
    (
        r"\b(?:convuls\w*|epilep\w*|ataque\s+epile\w*|espumando|olhos\s+revirados|tremendo\s+muito)\b",
        "convulsao epilepsia crise epileptica",
    ),
    (
        r"\b(?:dor\s+(?:forte\s+)?no\s+peito|infart\w*|ataque\s+cardiaco|aperto\s+no\s+peito)\b",
        "dor peito infarto",
    ),
    (
        r"\b(?:avc|derrame|boca\s+torta|fala\s+enrolada|braco\s+fraco|paralisia\s+facial)\b",
        "avc derrame acidente vascular cerebral",
    ),
    (
        r"\b(?:asma|asmatic\w*|chiado\s+no\s+peito|bombinha|crise\s+de\s+asma)\b",
        "asma crise asma chiado",
    ),
    (
        r"\b(?:falta\s+de\s+ar|dificuldade\s+(?:para|de|em)\s+respir\w*|ofegante)\b",
        "dificuldade respirar falta ar",
    ),
    (
        r"\b(?:nariz\s+sangr\w*|sangramento\s+nasal|sangue\s+pelo\s+nariz)\b",
        "sangramento nasal nariz narina septo",
    ),
    (
        r"\b(?:sangr\w*|hemorrag\w*|cortou|corte\s+profundo|torniquete)\b",
        "sangramento hemorragia torniquete",
    ),
    (
        r"\b(?:fratur\w*|quebr\w*\s+(?:o|a|um)?\s*(?:braco|perna|osso|dedo|pe|mao|clavicula)|osso\s+exposto|osso\s+quebrado)\b",
        "fratura fratura fechada exposta",
    ),
    (
        r"\b(?:luxac\w*|desloc\w*\s+(?:o|a)?\s*(?:ombro|joelho|dedo|articulacao)|saiu\s+do\s+lugar)\b",
        "luxacao articulacao",
    ),
    (
        r"\b(?:entors\w*|torc\w*\s+(?:o|a)?\s*(?:pe|tornozelo|joelho|punho))\b",
        "entorses entorse torcao",
    ),
    (
        r"\b(?:choque\s+eletric\w*|tomou\s+choque|levou\s+choque|eletrocut\w*|fio\s+eletrico|tomada)\b",
        "choque eletrico corrente eletrica",
    ),
    (
        r"\b(?:alerg\w*|anafilax\w*|inchaco\s+(?:nos\s+labios|na\s+garganta|no\s+rosto)|placas\s+vermelhas)\b",
        "alergia anafilaxia choque anafilatico",
    ),
    (
        r"\b(?:abelha\w*|marimbondo\w*|vespa\w*|caba\w*|formiga\w*|ferrao|pinca)\b",
        "picada inseto abelha marimbondo ferrao",
    ),
    (
        r"\b(?:cobra\w*|serpente\w*|jararaca|cascavel|aranha\w*|escorpiao|escorpioes|arraia\w*|peconhent\w*)\b",
        "animais peconhentos cobra aranha escorpiao arraia",
    ),
    (
        r"\b(?:mordedura\w*|mordida\w*|cachorro|cao|gato|morcego)\b",
        "mordeduras mordida",
    ),
    (
        r"\b(?:parto|bebe\s+vai\s+nascer|bolsa\s+estourou|contracoes|gravida\s+em\s+trabalho\s+de\s+parto)\b",
        "parto emergencia bebe nascer",
    ),
    (
        r"\b(?:bateu\s+a\s+cabeca|trauma\w*\s+na\s+cabeca|queda|caiu|atropel\w*)\b",
        "queda traumatismo craniano ferimentos cabeca acidentes",
    ),
    (
        r"\b(?:psiquiatric\w*|agressiv\w*|surto|depressiv\w*|suicid\w*)\b",
        "comportamento estranho agressivo depressivo crise psiquiatrica",
    ),
]


def normalizar_texto(texto: str) -> str:
    sem_acento = unicodedata.normalize("NFKD", texto.lower())
    return "".join(c for c in sem_acento if not unicodedata.combining(c))


def stem_pt_leve(palavra: str) -> str:
    """Reduz flexões comuns de verbos e substantivos em português."""
    if len(palavra) <= 4:
        return palavra
    sufixos = (
        "amento", "imento", "acoes", "icoes", "acao", "icao",
        "ando", "endo", "indo", "aram", "eram", "iram",
        "ava", "iam", "ou", "ei", "iu", "ado", "ido", "ada", "ida",
        "oes", "aes", "ais", "eis", "ois", "res", "zes",
        "ura", "uras", "s",
    )
    for suf in sufixos:
        if palavra.endswith(suf) and len(palavra) - len(suf) >= 4:
            if suf == "s" and palavra.endswith("ss"):
                continue
            return palavra[:-len(suf)]
    return palavra


def expandir_consulta(pergunta: str) -> str:
    norm = normalizar_texto(pergunta)
    extras: list[str] = []
    for padrao, expansao in EXPANSOES_CLINICAS:
        if re.search(padrao, norm):
            # Repete 2x para reforçar o conceito clínico central identificado
            extras.append(expansao)
            extras.append(expansao)

    # Reforça o protocolo de menor de 1 ano quando há engasgo + bebê
    if re.search(r"\b(?:engasg\w*|sufoc\w*|heimlich|ental\w*)\b", norm) and re.search(
        r"\b(?:bebe|bebes|lactente\w*|recem[\s-]?nascido\w*|menor\s+de\s+1\s+ano|menos\s+de\s+1\s+ano)\b",
        norm,
    ):
        alvo_bebe = "bebe menor ano barriga baixo cinco golpes costas cinco compressoes torax"
        extras.append(alvo_bebe)
        extras.append(alvo_bebe)

    return f"{norm} {' '.join(extras)}" if extras else norm


def tokenizar(texto: str) -> list[str]:
    brutos = re.findall(r"[a-z0-9]+", normalizar_texto(texto))
    tokens: list[str] = []
    for t in brutos:
        if len(t) <= 1 or t in STOPWORDS_PT:
            continue
        tokens.append(stem_pt_leve(t))
    return tokens


class FirstAidRetriever:
    """Buscador BM25 leve com expansão clínica, prioridade de fonte e contexto escolar."""

    def __init__(self, chunks_path: Path = DEFAULT_CHUNKS_PATH) -> None:
        self.chunks_path = Path(chunks_path)
        self.chunks: list[dict] = []
        self.doc_tokens: list[Counter] = []
        self.doc_lengths: list[int] = []
        self.df: Counter = Counter()
        self.avgdl: float = 1.0
        self._carregar()

    def _carregar(self) -> None:
        if not self.chunks_path.exists():
            raise FileNotFoundError(f"Base não encontrada em: {self.chunks_path}")

        with self.chunks_path.open("r", encoding="utf-8") as f:
            for linha in f:
                linha = linha.strip()
                if not linha:
                    continue
                item = json.loads(linha)
                self.chunks.append(item)

                # Repete o título para dar peso maior ao tema principal
                texto_indexado = f'{item["titulo"]} {item["titulo"]} {item["titulo"]} {item["texto"]}'
                tokens = tokenizar(texto_indexado)
                freq = Counter(tokens)
                self.doc_tokens.append(freq)
                self.doc_lengths.append(len(tokens))
                for termo in freq:
                    self.df[termo] += 1

        if self.doc_lengths:
            self.avgdl = sum(self.doc_lengths) / len(self.doc_lengths)

    def buscar(
        self,
        pergunta: str,
        top_k: int = 4,
        max_por_doc: int = 2,
        corte_relativo: float = 0.35,
        score_minimo_abs: float = 5.0,
    ) -> list[dict]:
        norm_orig = normalizar_texto(pergunta)
        contexto_escolar = any(
            t in TERMOS_ESCOLARES for t in re.findall(r"[a-z0-9]+", norm_orig)
        )
        tokens_q = tokenizar(expandir_consulta(pergunta))
        if not tokens_q or not self.chunks:
            return []

        n_docs = len(self.chunks)
        k1, b = 1.5, 0.75
        ranqueados: list[tuple[float, dict]] = []

        for idx, chunk in enumerate(self.chunks):
            freq = self.doc_tokens[idx]
            dl = self.doc_lengths[idx]
            score = 0.0

            for termo in tokens_q:
                tf = freq.get(termo, 0)
                if tf == 0:
                    continue
                df = self.df[termo]
                idf = math.log(1.0 + (n_docs - df + 0.5) / (df + 0.5))
                score += idf * (tf * (k1 + 1.0)) / (tf + k1 * (1.0 - b + b * dl / self.avgdl))

            if score <= 0:
                continue

            if contexto_escolar:
                if chunk.get("contexto") == "escolar_infantil_e_complementar":
                    score *= 1.15
                else:
                    score *= 1.05
            else:
                if chunk.get("prioridade") == 1:
                    score *= 1.15

            ranqueados.append((score, chunk))

        if not ranqueados:
            return []

        ranqueados.sort(key=lambda x: x[0], reverse=True)
        melhor_score = ranqueados[0][0]
        if melhor_score < score_minimo_abs:
            return []
        score_minimo = max(score_minimo_abs, melhor_score * corte_relativo)

        selecionados: list[dict] = []
        contagem_doc: Counter = Counter()

        for score, chunk in ranqueados:
            if score < score_minimo:
                break
            doc_id = chunk["doc_id"]
            if contagem_doc[doc_id] >= max_por_doc:
                continue
            selecionados.append({**chunk, "score": round(score, 3)})
            contagem_doc[doc_id] += 1
            if len(selecionados) >= top_k:
                break

        return selecionados

    def montar_prompt_usuario(self, pergunta: str, top_k: int = 4) -> tuple[str, list[dict]]:
        resultados = self.buscar(pergunta, top_k=top_k)
        if not resultados:
            bloco_contexto = "[Nenhum trecho relevante encontrado na base de primeiros socorros.]"
        else:
            partes = [
                f'### [PRIORIDADE {r["prioridade"]} | {r["fonte"]} | Tema: {r["titulo"]}]\n{r["texto"]}'
                for r in resultados
            ]
            bloco_contexto = "\n\n---\n\n".join(partes)

        prompt_final = (
            f"BASE DE CONHECIMENTO RECUPERADA:\n\n{bloco_contexto}\n\n"
            f"---\n\nPERGUNTA DO USUÁRIO:\n{pergunta}"
        )
        return prompt_final, resultados


if __name__ == "__main__":
    retriever = FirstAidRetriever()
    perguntas_teste = [
        "Uma criança se queimou com água quente na escola, o que NÃO devo fazer?",
        "Meu filho foi picado por abelha, tiro o ferrão com pinça?",
        "Um aluno está com crise de asma na sala de aula",
        "Um adulto desmaiou e não respira",
        "Uma criança se afogou na piscina",
        "Posso dar água para alguém com dor forte no peito?",
        "Uma criança tomou choque na tomada da sala",
        "Meu avô está com a boca torta e fala enrolada",
        "Meu vizinho engasgou com um pedaço de carne. E se for um bebê?",
    ]

    for p in perguntas_teste:
        print("=" * 70)
        print("PERGUNTA:", p)
        hits = retriever.buscar(p, top_k=3)
        for i, h in enumerate(hits, 1):
            print(f"  {i}. [P{h['prioridade']} | score={h['score']}] {h['chunk_id']} - {h['titulo']}")