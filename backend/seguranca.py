import os
from pathlib import Path
from typing import Optional

import jwt
from dotenv import load_dotenv
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

load_dotenv(Path(__file__).resolve().parent / ".env")

SECRET_KEY = os.getenv("SECRET_KEY")
if not SECRET_KEY:
    raise RuntimeError("SECRET_KEY não está configurada no arquivo .env.")

ALGORITMO = "HS256"
esquema_token = HTTPBearer(auto_error=False)


def verificar_token(
    credenciais: Optional[HTTPAuthorizationCredentials] = Depends(esquema_token)
):
    if credenciais is None:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"}
        )

    try:
        return jwt.decode(
            credenciais.credentials,
            SECRET_KEY,
            algorithms=[ALGORITMO]
        )
    except jwt.ExpiredSignatureError as erro:
        raise HTTPException(
            status_code=401,
            detail="Token expirado, faça login de novo",
            headers={"WWW-Authenticate": "Bearer"}
        ) from erro
    except jwt.InvalidTokenError as erro:
        raise HTTPException(
            status_code=401,
            detail="Token inválido",
            headers={"WWW-Authenticate": "Bearer"}
        ) from erro
