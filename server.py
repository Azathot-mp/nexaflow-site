"""
NexaFlow - Servidor de Leads (Flask + SQLite)
Como rodar: pip install flask flask-cors && python server.py
Site: http://localhost:5000 | Admin: http://localhost:5000/admin
"""
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import sqlite3, json, os
from datetime import datetime

app = Flask(__name__, static_folder=".", static_url_path="")
CORS(app)
DB_PATH = "leads.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.execute("""CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT, empresa TEXT, email TEXT, whatsapp TEXT, setor TEXT,
        equipe_comercial TEXT, volume_leads TEXT, dores TEXT,
        maior_problema TEXT, ferramenta_atual TEXT, tentativas_anteriores TEXT,
        objetivo_30_dias TEXT, faturamento TEXT, score INTEGER DEFAULT 0,
        origem TEXT DEFAULT 'Quiz', criado_em TEXT, dados_extras TEXT)""")
    conn.commit(); conn.close()

@app.route("/api/lead", methods=["POST"])
def receive_lead():
    data = request.get_json()
    if not data: return jsonify({"error": "Dados invalidos"}), 400
    known = ["nome","empresa","email","whatsapp","setor","equipe_comercial","volume_leads",
             "dores","maior_problema","ferramenta_atual","tentativas_anteriores",
             "objetivo_30_dias","faturamento","score","origem"]
    extras = {k: v for k, v in data.items() if k not in known + ["timestamp"]}
    conn = sqlite3.connect(DB_PATH)
    conn.execute("""INSERT INTO leads (nome,empresa,email,whatsapp,setor,equipe_comercial,
        volume_leads,dores,maior_problema,ferramenta_atual,tentativas_anteriores,
        objetivo_30_dias,faturamento,score,origem,criado_em,dados_extras)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""", (
        data.get("nome"), data.get("empresa"), data.get("email"), data.get("whatsapp"),
        data.get("setor"), data.get("equipe_comercial"), data.get("volume_leads"),
        data.get("dores"), data.get("maior_problema"), data.get("ferramenta_atual"),
        data.get("tentativas_anteriores"), data.get("objetivo_30_dias"), data.get("faturamento"),
        int(data.get("score",0)), data.get("origem","Quiz"),
        datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        json.dumps(extras, ensure_ascii=False) if extras else None))
    conn.commit(); conn.close()
    print(f"[LEAD] {data.get('nome')} | {data.get('email')} | Score:{data.get('score',0)}")
    return jsonify({"success": True}), 201

@app.route("/api/leads")
def list_leads():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    rows = conn.execute("SELECT * FROM leads ORDER BY id DESC").fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

@app.route("/admin")
def admin(): return send_from_directory(".", "admin.html")

@app.route("/")
def index(): return send_from_directory(".", "index.html")

@app.route("/<path:p>")
def static_files(p): return send_from_directory(".", p)

if __name__ == "__main__":
    init_db()
    print("\n  NexaFlow Server | http://localhost:5000 | Admin: http://localhost:5000/admin\n")
    app.run(debug=False, port=5000)
