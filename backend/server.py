from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ============= MODELS =============

class Ejercicio(BaseModel):
    ej: str  # nombre del ejercicio
    tipo: str = "reps"  # "reps" o "tiempo"
    prog: float = 2.5  # incremento de peso
    rm: float = 0  # RM base
    desc: int = 120  # descanso en segundos

class Serie(BaseModel):
    peso: float = 0
    reps: int = 0
    notas: str = ""

class EjercicioSesion(BaseModel):
    nombre: str
    tipo: str = "reps"
    series: List[Serie] = []

class Sesion(BaseModel):
    fecha: str
    dia: str
    ejercicios: List[EjercicioSesion] = []
    notas: str = ""

class Afiliado(BaseModel):
    nombre: str
    sexo: str = "H"  # H o M
    edad: int = 25
    peso: float = 70.0
    altura: int = 170
    plan: Dict[str, List[Ejercicio]] = {}  # {"Lunes": [ejercicios], ...}
    sesiones: List[Sesion] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)

class AfiliadoCreate(BaseModel):
    nombre: str
    sexo: str = "H"
    edad: int = 25
    peso: float = 70.0
    altura: int = 170

class AfiliadoUpdate(BaseModel):
    nombre: Optional[str] = None
    sexo: Optional[str] = None
    edad: Optional[int] = None
    peso: Optional[float] = None
    altura: Optional[int] = None
    plan: Optional[Dict[str, List[Dict[str, Any]]]] = None
    sesiones: Optional[List[Dict[str, Any]]] = None

class SesionCreate(BaseModel):
    fecha: str
    dia: str
    ejercicios: List[Dict[str, Any]]
    notas: str = ""

# ============= HELPERS =============

def afiliado_helper(afiliado) -> dict:
    return {
        "id": str(afiliado["_id"]),
        "nombre": afiliado["nombre"],
        "sexo": afiliado.get("sexo", "H"),
        "edad": afiliado.get("edad", 25),
        "peso": afiliado.get("peso", 70.0),
        "altura": afiliado.get("altura", 170),
        "plan": afiliado.get("plan", {}),
        "sesiones": afiliado.get("sesiones", []),
        "created_at": afiliado.get("created_at", datetime.utcnow()).isoformat()
    }

# ============= FITNESS CALCULATIONS =============

def calc_rm1(peso: float, reps: int) -> float:
    """Calcula 1RM estimado usando promedio de Epley y Brzycki"""
    if not peso or reps < 1:
        return peso
    if reps == 1:
        return peso
    
    epley = peso * (1 + reps / 30)
    brzycki = peso / (1.0278 - 0.0278 * min(reps, 28))
    return (epley + brzycki) / 2

def peso_para_rango(rm: float, reps_min: int, reps_max: int) -> float:
    """Calcula peso sugerido para un rango de reps dado un RM"""
    mid = (reps_min + reps_max) / 2
    table = [[3,1.0],[4,.94],[5,.90],[6,.86],[7,.83],[8,.80],[9,.77],[10,.74],[12,.70],[15,.65],[20,.60]]
    
    pct = 0.60
    for i in range(len(table) - 1):
        if mid <= table[i][0]:
            pct = table[i][1]
            break
        if mid <= table[i+1][0]:
            pct = table[i][1] + (table[i+1][1] - table[i][1]) * (mid - table[i][0]) / (table[i+1][0] - table[i][0])
            break
    
    return round(rm * pct * 2) / 2

def calc_peso_sugerido(sesiones: List[dict], ej_nombre: str, dia: str, mx: int, prog: float, rm_base: float) -> float:
    """Calcula peso sugerido basado en historial"""
    hist = []
    for s in sesiones:
        if s.get("dia") == dia:
            for e in s.get("ejercicios", []):
                if e.get("nombre") == ej_nombre:
                    hist.append({"fecha": s["fecha"], "series": e.get("series", [])})
    
    hist.sort(key=lambda x: x["fecha"])
    
    if not hist:
        return round(rm_base * 0.80 * 2) / 2
    
    ult = hist[-1]
    peso_ref = ult["series"][0].get("peso", 0) if ult["series"] else 0
    todas_sobre = all(sr.get("reps", 0) > mx for sr in ult["series"])
    
    return round((peso_ref + prog) * 2) / 2 if todas_sobre else peso_ref

def calc_reps_sugeridas(sesiones: List[dict], ej_nombre: str, dia: str, mn: int, mx: int) -> int:
    """Calcula reps sugeridas basado en historial"""
    hist = []
    for s in sesiones:
        if s.get("dia") == dia:
            for e in s.get("ejercicios", []):
                if e.get("nombre") == ej_nombre:
                    hist.append({"fecha": s["fecha"], "series": e.get("series", [])})
    
    hist.sort(key=lambda x: x["fecha"])
    
    if not hist:
        return round((mn + mx) / 2)
    
    ult = hist[-1]
    if all(sr.get("reps", 0) > mx for sr in ult["series"]):
        return mn
    
    avg_reps = sum(sr.get("reps", 0) for sr in ult["series"]) / len(ult["series"]) if ult["series"] else mn
    return min(round(avg_reps) + 1, mx)

# ============= ROUTES =============

@api_router.get("/")
async def root():
    return {"message": "FitCoach Pro API", "version": "1.0"}

# ---- AFILIADOS ----

@api_router.get("/afiliados")
async def get_afiliados():
    afiliados = await db.afiliados.find().to_list(1000)
    return [afiliado_helper(a) for a in afiliados]

@api_router.get("/afiliados/{afiliado_id}")
async def get_afiliado(afiliado_id: str):
    if not ObjectId.is_valid(afiliado_id):
        raise HTTPException(status_code=400, detail="ID inválido")
    
    afiliado = await db.afiliados.find_one({"_id": ObjectId(afiliado_id)})
    if not afiliado:
        raise HTTPException(status_code=404, detail="Afiliado no encontrado")
    
    return afiliado_helper(afiliado)

@api_router.post("/afiliados")
async def create_afiliado(afiliado: AfiliadoCreate):
    afiliado_dict = afiliado.model_dump()
    afiliado_dict["plan"] = {}
    afiliado_dict["sesiones"] = []
    afiliado_dict["created_at"] = datetime.utcnow()
    
    result = await db.afiliados.insert_one(afiliado_dict)
    new_afiliado = await db.afiliados.find_one({"_id": result.inserted_id})
    
    return afiliado_helper(new_afiliado)

@api_router.put("/afiliados/{afiliado_id}")
async def update_afiliado(afiliado_id: str, update: AfiliadoUpdate):
    if not ObjectId.is_valid(afiliado_id):
        raise HTTPException(status_code=400, detail="ID inválido")
    
    update_data = {k: v for k, v in update.model_dump().items() if v is not None}
    
    if not update_data:
        raise HTTPException(status_code=400, detail="No hay datos para actualizar")
    
    result = await db.afiliados.update_one(
        {"_id": ObjectId(afiliado_id)},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Afiliado no encontrado")
    
    updated_afiliado = await db.afiliados.find_one({"_id": ObjectId(afiliado_id)})
    return afiliado_helper(updated_afiliado)

@api_router.delete("/afiliados/{afiliado_id}")
async def delete_afiliado(afiliado_id: str):
    if not ObjectId.is_valid(afiliado_id):
        raise HTTPException(status_code=400, detail="ID inválido")
    
    result = await db.afiliados.delete_one({"_id": ObjectId(afiliado_id)})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Afiliado no encontrado")
    
    return {"message": "Afiliado eliminado"}

# ---- SESIONES ----

@api_router.post("/afiliados/{afiliado_id}/sesiones")
async def add_sesion(afiliado_id: str, sesion: SesionCreate):
    if not ObjectId.is_valid(afiliado_id):
        raise HTTPException(status_code=400, detail="ID inválido")
    
    sesion_dict = sesion.model_dump()
    
    result = await db.afiliados.update_one(
        {"_id": ObjectId(afiliado_id)},
        {"$push": {"sesiones": {"$each": [sesion_dict], "$position": 0}}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Afiliado no encontrado")
    
    updated_afiliado = await db.afiliados.find_one({"_id": ObjectId(afiliado_id)})
    return afiliado_helper(updated_afiliado)

# ---- CÁLCULOS ----

@api_router.post("/calculos/peso-sugerido")
async def calcular_peso_sugerido(
    afiliado_id: str,
    ej_nombre: str,
    dia: str,
    reps_min: int = 6,
    reps_max: int = 10,
    prog: float = 2.5,
    rm_base: float = 0
):
    if not ObjectId.is_valid(afiliado_id):
        raise HTTPException(status_code=400, detail="ID inválido")
    
    afiliado = await db.afiliados.find_one({"_id": ObjectId(afiliado_id)})
    if not afiliado:
        raise HTTPException(status_code=404, detail="Afiliado no encontrado")
    
    sesiones = afiliado.get("sesiones", [])
    peso_sug = calc_peso_sugerido(sesiones, ej_nombre, dia, reps_max, prog, rm_base)
    
    return {"peso_sugerido": peso_sug}

@api_router.post("/calculos/reps-sugeridas")
async def calcular_reps_sugeridas(
    afiliado_id: str,
    ej_nombre: str,
    dia: str,
    reps_min: int = 6,
    reps_max: int = 10
):
    if not ObjectId.is_valid(afiliado_id):
        raise HTTPException(status_code=400, detail="ID inválido")
    
    afiliado = await db.afiliados.find_one({"_id": ObjectId(afiliado_id)})
    if not afiliado:
        raise HTTPException(status_code=404, detail="Afiliado no encontrado")
    
    sesiones = afiliado.get("sesiones", [])
    reps_sug = calc_reps_sugeridas(sesiones, ej_nombre, dia, reps_min, reps_max)
    
    return {"reps_sugeridas": reps_sug}

@api_router.post("/calculos/rm1")
async def calcular_rm1(peso: float, reps: int):
    rm1 = calc_rm1(peso, reps)
    return {"rm1": round(rm1, 2)}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
