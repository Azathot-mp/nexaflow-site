# -*- coding: utf-8 -*-
"""
Gerador de narracao profissional para o VSL da NexaFlow.
Usa a Microsoft Edge TTS (edge-tts) com a voz masculina neural pt-BR-AntonioNeural.
Gera os arquivos .mp3 para cada frase do roteiro.
"""
import io, sys
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

import asyncio
import subprocess
import sys
import os

# Instala edge-tts se necessário
subprocess.check_call([sys.executable, "-m", "pip", "install", "edge-tts", "-q"])
import edge_tts

VOICE = "pt-BR-AntonioNeural"  # Voz masculina brasileira neural da Microsoft
OUTPUT_DIR = r"C:\Users\Pedro_mp\.gemini\antigravity\nexaflow-site\assets\narration"

os.makedirs(OUTPUT_DIR, exist_ok=True)

# Roteiro completo do VSL - cada frase gera um arquivo separado
ROTEIRO = [
    (0,  "Neste exato segundo, enquanto você pisca..."),
    (1,  "o seu melhor concorrente acabou de roubar uma venda sua."),
    (2,  "Não porque ele tem um produto melhor."),
    (3,  "Mas porque o sistema dele é mais rápido."),
    (4,  "Enquanto o seu time demora horas para responder..."),
    (5,  "a Inteligência Artificial dele já atendeu, qualificou e fechou."),
    (6,  "Bem-vindo à Nexa Flow. Nós não vendemos curativos..."),
    (7,  "Nós construímos máquinas de vendas."),
    (8,  "Um robô funcionário que trabalha vinte e quatro horas por dia, integrado ao seu CRM."),
    (9,  "A era do trabalho braçal acabou."),
    (10, "Agende o seu diagnóstico gratuito abaixo. E deixe a Nexa Flow automatizar o seu sucesso."),
]

async def gerar_audio(index, texto):
    nome_arquivo = os.path.join(OUTPUT_DIR, f"narr_{index:02d}.mp3")
    comunicado = edge_tts.Communicate(
        text=texto,
        voice=VOICE,
        rate="+5%",    # levemente mais rápido
        pitch="-5Hz",  # levemente mais grave
    )
    await comunicado.save(nome_arquivo)
    print(f"  OK: narr_{index:02d}.mp3 | '{texto[:50]}...'") 

async def main():
    print(f"\nGerando narracao com a voz '{VOICE}'...\n")
    tarefas = [gerar_audio(i, texto) for i, texto in ROTEIRO]
    await asyncio.gather(*tarefas)
    print("\nTodos os audios foram gerados com sucesso!")
    print(f"Pasta: {OUTPUT_DIR}")

if __name__ == "__main__":
    asyncio.run(main())
