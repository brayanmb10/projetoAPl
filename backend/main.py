from fastapi import Depends, FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from rotas import clientes, senioridade, tatuadores, agendamentos, estilos, usuarios, login
from seguranca import verificar_token
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],      # "*" = qualquer origem (usado em desenvolvimento)
    allow_methods=["*"],      # permite todos os métodos (GET, POST, PUT, DELETE)
    allow_headers=["*"],      # permite todos os cabeçalhos
)

os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(login.router, tags=["Login"])
app.include_router(usuarios.router, prefix="/usuarios", tags=["Usuários"])
app.include_router(
    clientes.router,
    prefix="/clientes",
    tags=["Clientes"],
    dependencies=[Depends(verificar_token)]
)
app.include_router(
    senioridade.router,
    prefix="/senioridade",
    tags=["Senioridade"],
    dependencies=[Depends(verificar_token)]
)
app.include_router(
    estilos.router,
    prefix="/estilos",
    tags=["Estilos"],
    dependencies=[Depends(verificar_token)]
)
app.include_router(
    tatuadores.router,
    prefix="/tatuadores",
    tags=["Tatuadores"],
    dependencies=[Depends(verificar_token)]
)
app.include_router(
    agendamentos.router,
    prefix="/agendamentos",
    tags=["Agendamentos"],
    dependencies=[Depends(verificar_token)]
)


@app.get("/")                # define que essa função responde ao endereço "/"
def inicio():                # quando alguém acessar "/", essa função vai rodar
    return {"mensagem": "API do estúdio de tatuagem funcionando!"}