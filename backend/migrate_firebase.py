"""
Script de Migración desde Firebase a FitCoach Pro Mobile

INSTRUCCIONES:
1. Exporta los datos de tu Firebase a un archivo JSON
2. Coloca el archivo como 'firebase_export.json' en /app/backend/
3. Ejecuta este script: python /app/backend/migrate_firebase.py
4. Los datos se importarán a MongoDB

ESTRUCTURA ESPERADA del JSON exportado:
{
    "fitcoach": {
        "db": [
            {
                "nombre": "...",
                "sexo": "H",
                "edad": 30,
                "peso": 75,
                "altura": 175,
                "plan": {...},
                "sesiones": [...],
                "antro": [...],
                ...
            }
        ]
    }
}
"""

import asyncio
import json
import os
from pathlib import Path
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]


async def migrate():
    export_file = ROOT_DIR / 'firebase_export.json'
    
    if not export_file.exists():
        print("❌ No se encontró el archivo 'firebase_export.json'")
        print(f"   Por favor coloca tu export en: {export_file}")
        return

    print("📂 Leyendo archivo de Firebase...")
    with open(export_file, 'r', encoding='utf-8') as f:
        data = json.load(f)

    # Buscar la lista de afiliados (puede estar en diferentes paths)
    afiliados = None
    
    if isinstance(data, list):
        afiliados = data
    elif 'fitcoach' in data and 'db' in data['fitcoach']:
        afiliados = data['fitcoach']['db']
    elif 'db' in data:
        afiliados = data['db']
    elif 'DB' in data:
        afiliados = data['DB']
    
    if not afiliados:
        print("❌ No se pudo encontrar la lista de afiliados en el JSON")
        print("   Estructura esperada: { 'fitcoach': { 'db': [...] } } o array directo")
        return

    print(f"✅ Encontrados {len(afiliados)} afiliados para migrar")

    # Limpiar colección actual (opcional - comenta si quieres conservar datos)
    confirm = input("\n⚠️  ¿Borrar todos los afiliados actuales en MongoDB? (s/N): ")
    if confirm.lower() == 's':
        await db.afiliados.delete_many({})
        print("🗑️  Colección limpia")

    # Insertar afiliados
    migrated = 0
    for afiliado in afiliados:
        try:
            # Limpiar campos
            afiliado.pop('_id', None)
            afiliado.pop('id', None)
            
            # Asegurar valores por defecto
            afiliado.setdefault('plan', {})
            afiliado.setdefault('sesiones', [])
            afiliado.setdefault('antro', [])
            afiliado.setdefault('actividad', 1.55)
            afiliado.setdefault('objPct', 0)
            afiliado.setdefault('protKg', 2.0)
            afiliado.setdefault('grasKg', 0.9)
            afiliado.setdefault('aguaKg', 35)
            afiliado.setdefault('lesiones', 'No')
            afiliado.setdefault('created_at', datetime.utcnow())
            
            # Convertir created_at si es string
            if isinstance(afiliado.get('created_at'), str):
                try:
                    afiliado['created_at'] = datetime.fromisoformat(afiliado['created_at'].replace('Z', '+00:00'))
                except:
                    afiliado['created_at'] = datetime.utcnow()
            
            await db.afiliados.insert_one(afiliado)
            migrated += 1
            print(f"  ✓ {afiliado.get('nombre', 'Sin nombre')}")
        except Exception as e:
            print(f"  ❌ Error migrando {afiliado.get('nombre', 'desconocido')}: {e}")

    print(f"\n🎉 Migración completa: {migrated}/{len(afiliados)} afiliados")
    print("\n💡 Abre la app para ver tus datos importados")


if __name__ == '__main__':
    asyncio.run(migrate())
