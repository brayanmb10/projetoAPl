import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

import bcrypt
import jwt
from dotenv import load_dotenv
from fastapi import APIRouter
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from database import conectar

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

router = APIRouter()

SECRET_KEY = os.getenv("SECRET_KEY")
if not SECRET_KEY:
    raise RuntimeError("SECRET_KEY não está configurada no arquivo .env.")

ALGORITMO = "HS256"


class Login(BaseModel):
    email: str
    senha: str


@router.post("/login")
def login(dados: Login):
    conn = conectar()
    try:
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute(
                "SELECT email, senha, tipo FROM usuario WHERE email = %s",
                (dados.email,)
            )
            usuario = cursor.fetchone()
        finally:
            cursor.close()
    finally:
        conn.close()

    senha_bytes = dados.senha.encode("utf-8")
    senha_valida = (
        usuario is not None
        and len(senha_bytes) <= 72
        and bcrypt.checkpw(senha_bytes, usuario["senha"].encode("utf-8"))
    )
    if not senha_valida:
        return JSONResponse(
            status_code=401,
            content={"erro": "E-mail ou senha inválidos"}
        )

    expira_em = datetime.now(timezone.utc) + timedelta(hours=2)
    payload = {
        "sub": usuario["email"],
        "tipo": usuario["tipo"],
        "exp": expira_em
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITMO)

    return {"access_token": token, "token_type": "bearer"}
