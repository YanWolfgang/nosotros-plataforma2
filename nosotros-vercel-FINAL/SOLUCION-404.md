# 🔧 SOLUCIÓN AL ERROR 404

Si ves "404: NOT_FOUND" en Vercel, sigue estos pasos:

## ✅ SOLUCIÓN RÁPIDA (2 minutos):

### Opción 1: Actualizar archivos en GitHub

1. **Descarga el nuevo ZIP** (nosotros-vercel.zip actualizado)
2. Descomprímelo
3. Ve a tu repositorio en GitHub: `https://github.com/TU-USUARIO/nosotros-plataforma`
4. Haz clic en "Add file" → "Upload files"
5. **Arrastra todos los archivos** del nuevo ZIP (esto sobreescribirá los anteriores)
6. Scroll abajo → "Commit changes"
7. Ve a Vercel, espera 1-2 minutos (auto-detecta cambios)
8. Recarga tu sitio

### Opción 2: Re-deploy en Vercel

Si ya actualizaste GitHub:

1. Ve a tu proyecto en Vercel
2. Haz clic en "Deployments"
3. Click en los 3 puntos (...) del deployment más reciente
4. "Redeploy"
5. Espera 2 minutos
6. Recarga tu sitio

---

## 🔍 ¿Qué causó el error?

Faltaba el archivo `pages/_document.js` que Next.js necesita.

## ✅ ¿Cómo sé que está arreglado?

Cuando veas la plataforma NOSOTROS en lugar del error 404.

---

## 📝 Checklist de archivos necesarios:

Verifica que tu repositorio tenga:
- ✅ pages/index.js
- ✅ pages/_app.js
- ✅ pages/_document.js ← Este era el que faltaba
- ✅ pages/api/claude.js
- ✅ components/Nosotros.jsx
- ✅ package.json
- ✅ next.config.js

---

## 🆘 ¿Sigue sin funcionar?

1. Ve a Vercel → Tu proyecto → Settings → General
2. Verifica que "Framework Preset" sea **Next.js**
3. Verifica que "Root Directory" esté en blanco
4. Haz un "Redeploy"

---

¿Necesitas más ayuda? Dime qué ves en pantalla.
