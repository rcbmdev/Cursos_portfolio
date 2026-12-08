"""Baixa as imagens dos cursos listados nos JSONs de cursos da Udemy.

Uso (na mesma pasta dos JSONs):
    python3 baixar_imagens.py                      # todos os cursos_udemy_*.json da pasta, em 750x422
    python3 baixar_imagens.py 480x270              # outro tamanho: 750x422, 480x270, 240x135
    python3 baixar_imagens.py 750x422 cursos_udemy_16_a_55.json   # só um arquivo

As imagens vão para a pasta ./imagens/ com o nome indicado em "arquivo_local".
Só usa a biblioteca padrão do Python.
"""
import json
import sys
import urllib.request
from pathlib import Path

BASE = Path(__file__).resolve().parent
TAMANHO = sys.argv[1] if len(sys.argv) > 1 else "750x422"
arquivos = [BASE / a for a in sys.argv[2:]] or sorted(BASE.glob("cursos_udemy_*.json"))

(BASE / "imagens").mkdir(exist_ok=True)

for arquivo in arquivos:
    dados = json.loads(arquivo.read_text(encoding="utf-8"))
    print(f"\n== {arquivo.name} ({dados['total']} cursos)")
    for curso in dados["cursos"]:
        url = curso["imagem"][TAMANHO]
        destino = BASE / curso["imagem"]["arquivo_local"]
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                destino.write_bytes(resp.read())
            print(f"OK   {curso['posicao']:02d}  {destino.name}")
        except Exception as erro:
            print(f"ERRO {curso['posicao']:02d}  {url}  ({erro})")
