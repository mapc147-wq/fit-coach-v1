# 📱 FitCoach Pro - Guía Completa

## 🎯 Características Implementadas

### ✅ 6 Módulos Completos
1. **🏠 Inicio** - Dashboard con estado del afiliado activo
2. **💪 Sesión** - Registro avanzado de entrenamientos con RM, RPS sugeridas
3. **🔥 Nutrición** - Cálculo de macros, TMB, TDEE, objetivos
4. **👤 Cuerpo** - Mediciones antropométricas con FFMI y US Navy
5. **📅 Calendario** - Vista mensual con sesiones marcadas
6. **👥 Coach** - Gestión completa de clientes/afiliados

## 🔄 Migrar Datos desde Firebase

Si quieres traer tus afiliados existentes de Firebase:

### Paso 1: Exportar desde Firebase
1. Ve a [Firebase Console](https://console.firebase.google.com)
2. Selecciona tu proyecto
3. Ve a **Realtime Database** o **Firestore**
4. Click en los 3 puntos → **Exportar JSON**
5. Descarga el archivo JSON

### Paso 2: Importar a FitCoach Pro
1. Sube el archivo `firebase_export.json` a `/app/backend/`
2. Abre una terminal y ejecuta:
   ```bash
   cd /app/backend
   python migrate_firebase.py
   ```
3. El script importará todos tus afiliados con su historial

### Estructura JSON esperada
```json
{
  "fitcoach": {
    "db": [
      {
        "nombre": "Tu Cliente",
        "sexo": "H",
        "edad": 30,
        "peso": 75,
        "altura": 175,
        "plan": { "Lunes": [...], "Miércoles": [...] },
        "sesiones": [...],
        "antro": [...]
      }
    ]
  }
}
```

## 🚀 Publicar la App

### Opción 1: Probar primero en Expo Go
1. Descarga **Expo Go** en tu celular (iOS/Android)
2. Escanea el QR code que se muestra en la app de Emergent
3. ¡La app aparecerá directamente en tu teléfono!

### Opción 2: Publicar como APK/IPA
1. En la interfaz de Emergent, busca el botón **"Publish"** arriba a la derecha
2. Click en **Publish** 
3. Sigue los pasos para:
   - **Android (APK)**: Genera un archivo `.apk` para instalación directa
   - **iOS (IPA)**: Necesitarás una cuenta de Apple Developer ($99/año)
4. Emergent generará los builds automáticamente

### Opción 3: Publicar en Google Play / App Store
1. Primero genera los builds (Paso anterior)
2. Para **Google Play**: Sube el `.aab` a [Google Play Console](https://play.google.com/console) ($25 una vez)
3. Para **App Store**: Sube el `.ipa` a [App Store Connect](https://appstoreconnect.apple.com) ($99/año)

## 📊 Cálculos Implementados

| Cálculo | Fórmula | Uso |
|---------|---------|-----|
| **1RM** | (Epley + Brzycki) / 2 | Estimar máximo de fuerza |
| **TMB** | Mifflin-St Jeor | Calorías basales |
| **TDEE** | TMB × Actividad | Gasto total diario |
| **FFMI** | Magra / (Altura/100)² | Índice masa libre grasa |
| **% Grasa** | US Navy formula | Composición corporal |
| **Peso sugerido** | Tabla % RM + historial | Próxima sesión |

## 🎨 Tema

- **Background**: #0a0a0a (negro profundo)
- **Primary**: #D4AF37 (dorado)
- **Success**: #3DB87A (verde)
- **Warning**: #E09424 (ámbar)
- **Danger**: #D94F4F (rojo)

## 💡 Próximas mejoras sugeridas

1. **Notas con IA** - Análisis automático de progresión con GPT/Claude
2. **Gráficas detalladas** - Evolución de peso, FFMI, RM por ejercicio
3. **Exportar PDF** - Reportes mensuales para cada cliente
4. **Compartir plan** - Enviar plan a clientes vía WhatsApp/email
5. **Sistema de pagos** - Cobro mensual a clientes con Stripe
6. **Multi-entrenador** - Login con permisos por entrenador
