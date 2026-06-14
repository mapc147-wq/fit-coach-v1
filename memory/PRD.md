# FitCoach Pro - Product Requirements Document

## 🎯 Descripción
App móvil para entrenadores fitness que gestionan múltiples clientes (afiliados) con sistema avanzado de seguimiento de entrenamientos, progresión automática y cálculos de RM.

## 👥 Usuario Target
- Entrenadores personales con múltiples clientes
- Atletas que quieren registrar progreso detallado
- Personas que entrenan en gimnasio

## 🏗️ Arquitectura

### Stack Tecnológico
- **Frontend**: React Native + Expo (SDK 54)
- **Backend**: FastAPI + Python
- **Database**: MongoDB
- **State Management**: React Context API
- **Offline Storage**: AsyncStorage (via @/src/utils/storage)
- **Navigation**: Expo Router (file-based)

### Estructura
```
/app
├── backend/
│   └── server.py (FastAPI API with all endpoints)
├── frontend/
│   ├── app/
│   │   ├── _layout.tsx (Root with AppProvider)
│   │   ├── index.tsx (Redirect to tabs)
│   │   └── (tabs)/
│   │       ├── _layout.tsx (Tab navigation)
│   │       ├── inicio.tsx (Dashboard)
│   │       ├── sesion.tsx (Training session - CORE)
│   │       ├── afiliados.tsx (Client management)
│   │       └── perfil.tsx (Plan editor)
│   └── src/
│       ├── context/AppContext.tsx (Global state)
│       ├── services/api.ts (API client)
│       ├── types/index.ts (TypeScript types)
│       ├── utils/fitness.ts (Calculations)
│       └── constants/colors.ts (Theme)
```

## ✨ Features Implementadas

### 🏠 Dashboard (Inicio)
- Vista general del afiliado activo
- Datos físicos (peso, altura, edad)
- Días sin entrenar (con indicador visual)
- Total de sesiones realizadas
- Última sesión registrada
- Acceso rápido a nueva sesión
- Estado de sincronización (online/offline/syncing)

### 💪 Sesión de Entrenamiento (CORE)
- Selector de fecha y día de entrenamiento
- Rango de progresión configurable (reps mín/máx)
- **Timer de descanso circular animado** con SVG
- Lista de ejercicios del plan del día
- Por cada ejercicio:
  - **Peso sugerido** basado en historial
  - **Reps sugeridas** basadas en progresión
  - **Cálculo de 1RM** (fórmulas Epley + Brzycki)
  - **Indicador visual** SUBE / MANTÉN / RANGO
  - **Sugerencia próxima sesión** (peso × reps)
  - Series dinámicas (agregar más)
  - Notas por serie y generales
- Guardar sesión completa

### 👥 Gestión de Afiliados
- Lista con tarjetas detalladas
- Crear nuevo afiliado (modal form)
- Cambiar afiliado activo
- Información completa: nombre, sexo, edad, peso, altura
- Contador de sesiones por afiliado
- FAB para crear nuevo

### 📋 Perfil / Plan de Entrenamiento
- Vista de datos físicos del afiliado
- Plan organizado por días personalizables
- Agregar/eliminar días (Lunes, Miércoles, etc. o Push, Pull, etc.)
- Agregar/eliminar ejercicios por día
- Configurar por ejercicio:
  - Tipo (reps o tiempo)
  - RM base
  - Progresión (kg a sumar)
  - Tiempo de descanso

## 🎨 Design System

### Colores
- **Background**: #0a0a0a (bg1), #121212 (bg2), #1a1a1a (bg3)
- **Primary**: #D4AF37 (Gold)
- **Success**: #3DB87A (Green)
- **Warning**: #E09424 (Amber)
- **Danger**: #D94F4F (Red)
- **Text**: #F0EDE8 / #9C9891

### Typography
- Headers: System bold (700)
- Body: System (400-600)
- Monospace: For numbers and stats

## 🔄 Sincronización

### Offline-First Strategy
1. **Local Storage**: AsyncStorage para persistencia local
2. **Auto-Sync**: Cada 30 segundos en background
3. **On-Demand Refresh**: Pull-to-refresh
4. **Conflict Resolution**: Server timestamp wins
5. **Status Indicator**: Online/Offline/Syncing visible

## 🧮 Cálculos Implementados

### 1RM (One-Rep Max)
- **Fórmula Epley**: peso × (1 + reps/30)
- **Fórmula Brzycki**: peso / (1.0278 - 0.0278 × min(reps, 28))
- **Promedio** de ambas para mayor precisión

### Peso Sugerido
- Basado en última sesión del mismo día/ejercicio
- Si todas las series superaron repsMax → aumentar peso
- Si no → mantener peso actual

### Reps Sugeridas
- Promedio de última sesión + 1
- Limitado al rango configurado
- Si superó rango → reset al mínimo

## 📊 Datos de Ejemplo Creados
- **Afiliado**: Juan Pérez (H, 30 años, 75kg, 175cm)
- **Plan**: 3 días (Lunes, Miércoles, Viernes)
- **Ejercicios**: Press Banca, Sentadilla, Plancha, Peso Muerto, Dominadas, Press Militar, Remo
- **Sesión registrada**: 2026-06-13 (Lunes)

## 🚀 Status
✅ **MVP COMPLETE & FUNCTIONAL**
- Backend: Working
- Frontend: All 4 screens functional
- Database: Connected and storing data
- API Integration: All endpoints tested
- Offline Sync: Implemented
