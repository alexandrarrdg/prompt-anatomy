# Anatomía del prompt

Herramienta pedagógica para el **Máster en IA Generativa**. El alumnado pega un prompt, la herramienta lo audita y lo reescribe, y explica visualmente qué seis componentes hacen que un prompt funcione.

Pensada para usarse en el bloque de **Playgrounds y prompting efectivo**.

## Qué hace

1. Recibe un prompt cualquiera del usuario.
2. Lo analiza con Llama 3.3 70B (vía Groq) buscando los 6 componentes anatómicos: rol, tarea, contexto, restricciones, formato y ejemplos.
3. Devuelve una puntuación (1-10), un veredicto, qué componentes están presentes (con citas literales) y cuáles faltan.
4. Lista las debilidades accionables.
5. Genera el prompt reescrito listo para copiar.
6. Explica los cambios clave y cierra con una lección recordable.

## Stack

- **Frontend**: HTML + CSS + JS vanilla (sin build, sin frameworks).
- **Backend**: Vercel Serverless Function en Node.
- **Modelo**: Llama 3.3 70B en Groq (free tier).
- **Despliegue**: Vercel (free tier, dominio HTTPS automático).

La API key de Groq vive como variable de entorno en Vercel y nunca llega al navegador.

## Estructura

```
prompt-anatomy/
├── api/
│   └── audit.js          # Serverless function (Groq)
├── public/
│   └── index.html        # Frontend completo
├── vercel.json           # Configuración de despliegue
├── package.json
├── .gitignore
└── README.md
```

## Despliegue paso a paso

### 1. Conseguir API key de Groq (gratis)

1. Ir a [console.groq.com](https://console.groq.com).
2. Iniciar sesión con cuenta Google o GitHub.
3. Menú izquierdo → **API Keys** → **Create API Key**.
4. Copiar la key (empieza por `gsk_…`). Guárdala bien, no se vuelve a mostrar.

Free tier de Groq al cierre de 2025: aproximadamente 30 peticiones por minuto y miles de peticiones diarias gratis con Llama 3.3 70B. Suficiente para una clase entera.

### 2. Subir a GitHub

```bash
cd prompt-anatomy
git init
git add .
git commit -m "Versión inicial"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/prompt-anatomy.git
git push -u origin main
```

### 3. Desplegar en Vercel

**Opción A — Desde la web (recomendada):**

1. Ir a [vercel.com](https://vercel.com) e iniciar sesión con GitHub.
2. **Add New** → **Project** → seleccionar el repo `prompt-anatomy`.
3. En *Configure Project* → **Environment Variables**, añadir:
   - Nombre: `GROQ_API_KEY`
   - Valor: la key que copiaste de Groq.
4. **Deploy**.
5. En 30 segundos tendrás una URL tipo `prompt-anatomy.vercel.app`.

**Opción B — Desde la terminal:**

```bash
npm install -g vercel
vercel login
vercel                              # primer despliegue (preview)
vercel env add GROQ_API_KEY         # añadir la key cuando lo pida
vercel --prod                       # despliegue a producción
```

### 4. Probar

Abre la URL de Vercel. Pega cualquier prompt. Pulsa "Auditar prompt". Deberías ver el resultado en 1-3 segundos.

Si da error, revisa en el panel de Vercel → tu proyecto → **Logs** → busca errores en `/api/audit`.

## Desarrollo local

```bash
npm install -g vercel
cd prompt-anatomy
echo "GROQ_API_KEY=gsk_xxx" > .env.local
vercel dev
```

Abre http://localhost:3000.

## Personalización

### Cambiar el modelo

En `api/audit.js`, línea con `model: 'llama-3.3-70b-versatile'`. Modelos de Groq disponibles en [console.groq.com/docs/models](https://console.groq.com/docs/models).

Alternativas útiles:
- `llama-3.1-8b-instant` — más rápido, menor calidad.
- `mixtral-8x7b-32768` — bueno para contextos largos.
- `gemma2-9b-it` — alternativa de Google.

### Cambiar el system prompt del auditor

Editar la constante `SYSTEM_PROMPT` en `api/audit.js`. Si cambias la estructura JSON, ajusta también `renderResults()` en `public/index.html`.

### Idioma

El system prompt instruye a responder en el idioma del prompt original. Funciona en español e inglés sin cambios.

## Uso pedagógico

Sugerencias para integrar la herramienta en una clase:

1. **Apertura del bloque de prompting**: cada estudiante audita un prompt suyo del historial de ChatGPT y comparte la puntuación. Sirve de diagnóstico inicial.
2. **Antes y después**: cada estudiante audita un prompt, copia el reescrito, lo prueba en ChatGPT/Gemini y compara outputs. La diferencia es visible.
3. **Reto en equipos**: equipos compiten por subir la puntuación de un prompt común. El primer equipo que llegue a 9/10 lo presenta.
4. **Tarea entregable**: cada estudiante presenta un prompt antes-después con captura del análisis y reflexión.

## Limitaciones honestas

- El auditor usa Llama 3.3, no GPT-4 ni Claude. La calidad del análisis es buena pero no perfecta.
- El componente "ejemplos" tiende a marcarse como ausente con frecuencia, lo cual es realista (pocos prompts incluyen few-shot).
- En picos de uso de Groq puede haber rate limit. Reintenta en unos segundos.
- No hay autenticación: cualquiera con la URL puede usarlo. Para una clase está bien; para uso público considerar añadir Vercel Edge Config con rate limiting por IP.

## Licencia

MIT. Úsalo, modifícalo, compártelo con tu alumnado.
