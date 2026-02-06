# 📖 GUÍA PASO A PASO: Subir NOSOTROS a Vercel

## ⏱️ Tiempo estimado: 10 minutos

---

## 🎯 PASO 1: Obtener tu API Key de Anthropic (5 min)

### 1.1 Ir a Anthropic Console
- Abre: https://console.anthropic.com
- Haz clic en "Sign In" o "Sign Up"
- Usa tu email para crear cuenta

### 1.2 Crear API Key
1. Una vez dentro, ve al menú lateral
2. Haz clic en "API Keys"
3. Haz clic en el botón "Create Key"
4. Dale un nombre (ej: "NOSOTROS Producción")
5. **COPIA LA KEY** (empieza con `sk-ant-api...`)
6. ⚠️ **GUÁRDALA EN UN LUGAR SEGURO** - Solo se muestra una vez

### 1.3 Añadir Créditos
1. Ve a "Settings" → "Billing" en el menú
2. Haz clic en "Add Credits"
3. Añade $10 USD (te durará mucho tiempo)
4. Completa el pago

✅ **Listo el Paso 1** - Tienes tu API key y créditos

---

## 🐙 PASO 2: Subir código a GitHub (2 min)

### 2.1 Crear cuenta en GitHub (si no tienes)
- Ve a: https://github.com/signup
- Crea tu cuenta gratis

### 2.2 Crear repositorio nuevo
1. Una vez en GitHub, haz clic en el botón "+" (esquina superior derecha)
2. Selecciona "New repository"
3. Nombre del repositorio: `nosotros-plataforma`
4. Descripción: "Plataforma de contenido NOSOTROS"
5. Selecciona "Public" o "Private" (da igual)
6. **NO marques** "Add a README" ni nada más
7. Haz clic en "Create repository"

### 2.3 Subir archivos
Hay 2 formas:

**FORMA FÁCIL (Drag & Drop):**
1. En la página del repositorio vacío, verás "uploading an existing file"
2. Haz clic ahí
3. Arrastra TODA la carpeta `nosotros-vercel` a la ventana
4. Escribe un mensaje: "Versión inicial"
5. Haz clic en "Commit changes"

**FORMA CON TERMINAL (si sabes usar):**
```bash
cd nosotros-vercel
git init
git add .
git commit -m "Versión inicial"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/nosotros-plataforma.git
git push -u origin main
```

✅ **Listo el Paso 2** - Código en GitHub

---

## 🚀 PASO 3: Deploy en Vercel (3 min)

### 3.1 Crear cuenta en Vercel
1. Ve a: https://vercel.com/signup
2. Haz clic en "Continue with GitHub"
3. Autoriza a Vercel a acceder a tu GitHub
4. Completa el registro

### 3.2 Importar proyecto
1. En el dashboard de Vercel, haz clic en "Add New..." → "Project"
2. Verás una lista de tus repositorios de GitHub
3. Busca "nosotros-plataforma"
4. Haz clic en "Import"

### 3.3 Configurar Environment Variables
⚠️ **PASO CRÍTICO - NO TE LO SALTES**

1. En la pantalla de configuración del proyecto, ANTES de hacer deploy:
2. Busca la sección "Environment Variables"
3. Haz clic en el primer campo y escribe:
   - **Variable Name:** `ANTHROPIC_API_KEY`
4. En el segundo campo, pega tu API key de Anthropic
5. Asegúrate de que estén marcados los 3 checkboxes:
   - ✅ Production
   - ✅ Preview  
   - ✅ Development
6. Haz clic en "Add"

Deberías ver algo como:
```
ANTHROPIC_API_KEY    sk-ant-api...xxxxx    Production, Preview, Development
```

### 3.4 Hacer Deploy
1. Deja todo lo demás como está (Framework Preset: Next.js)
2. Haz clic en el botón grande "Deploy"
3. Espera 2-3 minutos mientras se construye
4. Verás confetti cuando esté listo 🎉

### 3.5 Obtener tu URL
1. Una vez completado, verás tu URL: `https://nosotros-plataforma-xxxxx.vercel.app`
2. Haz clic en "Visit" para abrir tu sitio
3. ¡Ya está funcionando!

✅ **Listo el Paso 3** - Sitio en línea

---

## ✅ VERIFICAR QUE TODO FUNCIONA

1. Abre tu URL de Vercel
2. Deberías ver la plataforma NOSOTROS
3. Selecciona cualquier formato (ej: "Carrusel IG")
4. Haz clic en "Buscar Noticias Disponibles"
5. Si aparecen noticias → **✅ TODO FUNCIONA**
6. Si hay error → Lee "Solución de Problemas" abajo

---

## 🔧 SOLUCIÓN DE PROBLEMAS

### Error: "API key not configured"

**Causa:** No agregaste la API key en Vercel

**Solución:**
1. Ve a tu proyecto en Vercel
2. Haz clic en "Settings" (arriba)
3. Haz clic en "Environment Variables" (menú lateral)
4. Añade la variable:
   - Name: `ANTHROPIC_API_KEY`
   - Value: tu API key de Anthropic
5. Haz clic en "Save"
6. Ve a "Deployments" → Haz clic en los 3 puntos del último → "Redeploy"

### Error: "Insufficient credits" o "401 Unauthorized"

**Causa:** Tu API key no tiene créditos o es inválida

**Solución:**
1. Ve a console.anthropic.com
2. Verifica que tengas créditos ($5+ recomendado)
3. Verifica que la API key sea correcta
4. Si creaste una nueva key, actualízala en Vercel (ver arriba)

### El sitio carga pero no hace nada

**Solución:**
1. Abre la consola del navegador (F12 o Cmd+Option+I en Mac)
2. Ve a la pestaña "Console"
3. Busca errores en rojo
4. Recarga la página (Cmd+R)
5. Intenta de nuevo

### "Failed to fetch" o errores de red

**Causa:** Problema temporal o CORS

**Solución:**
1. Espera 1 minuto
2. Recarga la página
3. Si persiste, ve a Vercel → Deployments → Logs
4. Busca errores en los logs

---

## 🎨 PERSONALIZAR TU URL

Por defecto tendrás: `nosotros-plataforma-xxxxx.vercel.app`

Para cambiarla:
1. Ve a tu proyecto en Vercel
2. Settings → Domains
3. Agrega un dominio personalizado gratis (.vercel.app)
4. O conecta tu propio dominio

---

## 🔄 ACTUALIZAR LA PLATAFORMA

Cuando hagas cambios al código:

1. Haz cambios en tu código local
2. Súbelos a GitHub:
   - Desde GitHub web: Upload files
   - Desde terminal: `git add . && git commit -m "Cambios" && git push`
3. Vercel detecta automáticamente y hace re-deploy
4. Espera 2 min y recarga tu sitio

---

## 📊 MONITOREAR USO

Para ver cuánto gastas:

**En Anthropic:**
- console.anthropic.com → Usage
- Verás el uso diario y costos

**En Vercel:**
- Tu proyecto → Analytics
- Verás visitas y ancho de banda usado

---

## 💡 TIPS PRO

1. **Dominio personalizado:**
   - Compra un dominio (.com, .mx) en Namecheap o GoDaddy
   - Conéctalo en Vercel → Settings → Domains

2. **Backup automático:**
   - Todo tu código está en GitHub
   - Vercel guarda historial de deployments

3. **Colaboración:**
   - Invita a tu equipo en Vercel → Settings → Team Members
   - Pueden hacer cambios y deploys

4. **Analytics:**
   - Activa Vercel Analytics (gratis) para ver estadísticas

---

## ❓ PREGUNTAS FRECUENTES

**P: ¿Cuánto cuesta mantener esto?**
R: Vercel es gratis. Solo pagas la API de Anthropic (~$0.10-0.50/día de uso normal)

**P: ¿Puedo usar mi propio dominio?**
R: Sí, en Vercel → Settings → Domains

**P: ¿Mis datos están seguros?**
R: Sí, la API key está en variables de entorno seguras de Vercel

**P: ¿Puedo compartir con mi equipo?**
R: Sí, comparte la URL o invítalos al proyecto de Vercel

**P: ¿Funciona en celular?**
R: Sí, es 100% responsive

---

## 📞 NECESITAS AYUDA?

1. Revisa los logs en Vercel → Deployments → View Function Logs
2. Revisa la consola del navegador (F12)
3. Verifica que tu API key tenga créditos
4. Asegúrate de haber añadido la variable de entorno correctamente

---

¡Listo! Tu plataforma NOSOTROS ya está en línea 🎉
