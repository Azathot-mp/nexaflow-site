# NexaFlow Site

Site profissional da agência de automação NexaFlow.

## Estrutura
- `index.html` — Landing Page principal
- `quiz.html` — Quiz de diagnóstico de leads
- `admin.html` — Painel admin (acesso restrito)
- `server.py` — Backend Flask (API de leads + SQLite)
- `css/` — Estilos
- `js/` — Scripts
- `assets/` — Imagens e áudios

## Rodar localmente
```bash
pip install -r requirements.txt
python server.py
```
Acesse: http://localhost:5000

## Deploy
- **Frontend:** Vercel (conectar este repositório)
- **Backend:** Render (Web Service, Python, `gunicorn server:app`)
