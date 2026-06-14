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
import math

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
    ej: str
    tipo: str = "reps"
    prog: float = 2.5
    rm: float = 0
    desc: int = 120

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

class Antropometria(BaseModel):
    fecha: str
    peso: float
    grasa: float = 0
    magra: float = 0
    kgGrasa: float = 0
    ffmi: float = 0
    cuello: float = 0
    torax: float = 0
    brazo: float = 0
    cintura: float = 0
    cadera: float = 0
    pierna: float = 0
    pant: float = 0

class AfiliadoCreate(BaseModel):
    nombre: str
    sexo: str = "H"
    edad: int = 25
    peso: float = 70.0
    altura: int = 170
    objetivo: str = "Hipertrofia"

class AfiliadoUpdate(BaseModel):
    nombre: Optional[str] = None
    sexo: Optional[str] = None
    edad: Optional[int] = None
    peso: Optional[float] = None
    altura: Optional[int] = None
    objetivo: Optional[str] = None
    lesiones: Optional[str] = None
    # Nutricion
    actividad: Optional[float] = None
    objPct: Optional[float] = None
    protKg: Optional[float] = None
    grasKg: Optional[float] = None
    aguaKg: Optional[float] = None
    calorias: Optional[int] = None
    proteina: Optional[int] = None
    carbs: Optional[int] = None
    grasas: Optional[int] = None
    agua: Optional[float] = None
    tmb: Optional[int] = None
    # Composicion corporal
    ffmi: Optional[float] = None
    pctGrasa: Optional[float] = None
    masaMagra: Optional[float] = None
    kgGrasa: Optional[float] = None
    nivel: Optional[str] = None
    # Plan y sesiones
    plan: Optional[Dict[str, List[Dict[str, Any]]]] = None
    sesiones: Optional[List[Dict[str, Any]]] = None
    antro: Optional[List[Dict[str, Any]]] = None

class SesionCreate(BaseModel):
    fecha: str
    dia: str
    ejercicios: List[Dict[str, Any]]
    notas: str = ""

class AntropometriaCreate(BaseModel):
    fecha: str
    peso: float
    grasa: float = 0
    magra: float = 0
    kgGrasa: float = 0
    ffmi: float = 0
    cuello: float = 0
    torax: float = 0
    brazo: float = 0
    cintura: float = 0
    cadera: float = 0
    pierna: float = 0
    pant: float = 0

# ============= HELPERS =============

def afiliado_helper(afiliado) -> dict:
    return {
        "id": str(afiliado["_id"]),
        "nombre": afiliado["nombre"],
        "sexo": afiliado.get("sexo", "H"),
        "edad": afiliado.get("edad", 25),
        "peso": afiliado.get("peso", 70.0),
        "altura": afiliado.get("altura", 170),
        "objetivo": afiliado.get("objetivo", "Hipertrofia"),
        "lesiones": afiliado.get("lesiones", "No"),
        # Nutricion
        "actividad": afiliado.get("actividad", 1.55),
        "objPct": afiliado.get("objPct", 0),
        "protKg": afiliado.get("protKg", 2.0),
        "grasKg": afiliado.get("grasKg", 0.9),
        "aguaKg": afiliado.get("aguaKg", 35),
        "calorias": afiliado.get("calorias", 0),
        "proteina": afiliado.get("proteina", 0),
        "carbs": afiliado.get("carbs", 0),
        "grasas": afiliado.get("grasas", 0),
        "agua": afiliado.get("agua", 0),
        "tmb": afiliado.get("tmb", 0),
        # Composicion corporal
        "ffmi": afiliado.get("ffmi", 0),
        "pctGrasa": afiliado.get("pctGrasa", 0),
        "masaMagra": afiliado.get("masaMagra", 0),
        "kgGrasa": afiliado.get("kgGrasa", 0),
        "nivel": afiliado.get("nivel", "Promedio"),
        # Plan y sesiones
        "plan": afiliado.get("plan", {}),
        "sesiones": afiliado.get("sesiones", []),
        "antro": afiliado.get("antro", []),
        "created_at": afiliado.get("created_at", datetime.utcnow()).isoformat()
    }

# ============= FITNESS CALCULATIONS =============

def calc_rm1(peso: float, reps: int) -> float:
    if not peso or reps < 1:
        return peso
    if reps == 1:
        return peso
    epley = peso * (1 + reps / 30)
    brzycki = peso / (1.0278 - 0.0278 * min(reps, 28))
    return (epley + brzycki) / 2

def calc_peso_sugerido(sesiones: List[dict], ej_nombre: str, dia: str, mx: int, prog: float, rm_base: float) -> float:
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
    return {"message": "FitCoach Pro API", "version": "2.0"}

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
    afiliado_dict["antro"] = []
    afiliado_dict["actividad"] = 1.55
    afiliado_dict["objPct"] = 0
    afiliado_dict["protKg"] = 2.0
    afiliado_dict["grasKg"] = 0.9
    afiliado_dict["aguaKg"] = 35
    afiliado_dict["lesiones"] = "No"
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

# ---- ANTROPOMETRIA ----

@api_router.post("/afiliados/{afiliado_id}/antro")
async def add_antropometria(afiliado_id: str, medicion: AntropometriaCreate):
    if not ObjectId.is_valid(afiliado_id):
        raise HTTPException(status_code=400, detail="ID inválido")
    
    medicion_dict = medicion.model_dump()
    result = await db.afiliados.update_one(
        {"_id": ObjectId(afiliado_id)},
        {"$push": {"antro": medicion_dict}}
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

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
