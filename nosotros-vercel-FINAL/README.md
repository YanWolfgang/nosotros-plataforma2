# 🎬 NOSOTROS - Plataforma de Contenido

Plataforma profesional para generar contenido con IA para redes sociales y YouTube.

## 📋 Requisitos Previos

1. Cuenta en [Vercel](https://vercel.com) (gratis)
2. Cuenta en [GitHub](https://github.com) (gratis)
3. API Key de Anthropic ([obtenerla aquí](https://console.anthropic.com))

## 🚀 Desplegar en Vercel (Recomendado)

### Paso 1: Preparar el código

1. Descarga todo el proyecto
2. Sube los archivos a un repositorio de GitHub:
   - Ve a [github.com/new](https://github.com/new)
   - Crea un repositorio nuevo (ej: "nosotros-plataforma")
   - Sube todos los archivos del proyecto

### Paso 2: Conectar con Vercel

1. Ve a [vercel.com](https://vercel.com)
2. Haz clic en "Sign Up" y usa tu cuenta de GitHub
3. Una vez dentro, haz clic en "Add New Project"
4. Selecciona tu repositorio "nosotros-plataforma"
5. Haz clic en "Import"

### Paso 3: Configurar la API Key (MUY IMPORTANTE)

Antes de hacer deploy:

1. En la pantalla de configuración, busca la sección **"Environment Variables"**
2. Añade una nueva variable:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** Tu API key de Anthropic (empieza con `sk-ant-...`)
3. Asegúrate de marcar "Production", "Preview" y "Development"
4. Haz clic en "Add"

### Paso 4: Deploy

1. Haz clic en "Deploy"
2. Espera 2-3 minutos mientras se construye tu sitio
3. ¡Listo! Tendrás una URL como: `https://nosotros-plataforma.vercel.app`

## 🔑 Obtener tu API Key de Anthropic

1. Ve a [console.anthropic.com](https://console.anthropic.com)
2. Inicia sesión o crea una cuenta
3. Ve a "API Keys" en el menú
4. Haz clic en "Create Key"
5. Copia la key (empieza con `sk-ant-...`)
6. **IMPORTANTE:** Añade créditos a tu cuenta ($5-10 para empezar)

## 💰 Costos

- **Vercel:** Gratis (hasta 100GB de ancho de banda/mes)
- **Anthropic API:** 
  - Claude Sonnet: ~$3 por millón de tokens de entrada
  - Uso estimado: $0.10-0.50 por día de uso normal
  - Necesitas añadir créditos en console.anthropic.com

## 🛠️ Desarrollo Local (Opcional)

Si quieres probar en tu Mac antes de subir:

```bash
# 1. Instalar dependencias
npm install

# 2. Crear archivo .env.local
# Copia .env.example a .env.local y añade tu API key

# 3. Ejecutar en desarrollo
npm run dev

# 4. Abrir en navegador
# http://localhost:3000
```

## 📝 Actualizar el proyecto

Para hacer cambios:

1. Modifica los archivos en tu computadora
2. Sube los cambios a GitHub:
   ```bash
   git add .
   git commit -m "Descripción de cambios"
   git push
   ```
3. Vercel detectará los cambios y hará deploy automáticamente

## 🆘 Solución de Problemas

### Error: "API key not configured"
- Verifica que añadiste la variable `ANTHROPIC_API_KEY` en Vercel
- Ve a tu proyecto en Vercel → Settings → Environment Variables
- Asegúrate de que el valor sea correcto y haz re-deploy

### Error: "Insufficient credits"
- Ve a console.anthropic.com
- Añade créditos a tu cuenta (Settings → Billing)

### El sitio no carga
- Espera 2-3 minutos después del deploy
- Limpia el caché del navegador (Cmd+Shift+R en Mac)
- Revisa los logs en Vercel → Tu proyecto → Deployments → Ver logs

## 📧 Soporte

Si tienes problemas, revisa:
1. Los logs de deployment en Vercel
2. La consola del navegador (F12 → Console)
3. Que tu API key tenga créditos

## 🎯 Características

- ✅ 7 formatos de contenido diferentes
- ✅ Generación con IA (Claude Sonnet 4)
- ✅ Búsqueda de noticias en tiempo real
- ✅ Análisis de ángulos narrativos
- ✅ Estructuras de storytelling
- ✅ Historial de contenidos
- ✅ Copiar con un clic
- ✅ Diseño responsive

---

Creado con ❤️ para NOSOTROS
