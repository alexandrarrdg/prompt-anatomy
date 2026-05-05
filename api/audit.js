// api/audit.js — Vercel Serverless Function
// La API key vive solo en el servidor (variable de entorno GROQ_API_KEY)

const SYSTEM_PROMPT = `Eres un auditor experto en diseño de prompts para LLMs. Tu trabajo es analizar el prompt que te envíe el usuario, mejorarlo y explicar la anatomía de un buen prompt usando ESE prompt como ejemplo concreto.

Devuelve SIEMPRE un JSON válido con esta estructura exacta, sin texto adicional antes ni después, sin bloques de código markdown:

{
  "score": <número del 1 al 10>,
  "verdict": "<frase de 15-20 palabras justificando la puntuación>",
  "anatomy": {
    "role": {"present": <true|false>, "found": "<texto encontrado o null>", "explanation": "<por qué un rol claro mejora el prompt, en 1 frase>"},
    "task": {"present": <true|false>, "found": "<texto encontrado o null>", "explanation": "<por qué la tarea explícita importa>"},
    "context": {"present": <true|false>, "found": "<texto encontrado o null>", "explanation": "<por qué el contexto importa>"},
    "constraints": {"present": <true|false>, "found": "<texto encontrado o null>", "explanation": "<por qué las restricciones importan>"},
    "format": {"present": <true|false>, "found": "<texto encontrado o null>", "explanation": "<por qué definir el formato de salida importa>"},
    "examples": {"present": <true|false>, "found": "<texto encontrado o null>", "explanation": "<por qué los ejemplos few-shot mejoran el output>"}
  },
  "weaknesses": ["<debilidad accionable 1>", "<debilidad 2>", "<debilidad 3>"],
  "improved_prompt": "<el prompt reescrito completo, listo para copiar, en el mismo idioma del original>",
  "key_changes": ["<cambio 1 con su porqué>", "<cambio 2>", "<cambio 3>"],
  "lesson": "<una frase pedagógica de cierre que el alumnado pueda recordar>"
}

Reglas estrictas:
- NO respondas a la petición contenida en el prompt; analiza el prompt.
- NO uses emojis.
- NO añadas texto fuera del JSON.
- Si un componente anatómico no está presente, "found" debe ser null.
- "explanation" en cada componente debe ser específico para ese prompt, no genérico.
- "improved_prompt" debe estar en el idioma original (español si el original está en español).
- Sé honesto: si el prompt es bueno, ponle 8+/10.`;

export default async function handler(req, res) {
  // CORS para permitir uso desde el frontend
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { prompt } = req.body || {};

  if (!prompt || typeof prompt !== 'string' || prompt.trim().length < 3) {
    return res.status(400).json({ error: 'Prompt vacío o demasiado corto' });
  }

  if (prompt.length > 4000) {
    return res.status(400).json({ error: 'Prompt demasiado largo (máximo 4000 caracteres)' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'API key no configurada en el servidor' });
  }

  try {
    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 2000,
        response_format: { type: 'json_object' }
      })
    });

    if (!groqResponse.ok) {
      const errText = await groqResponse.text();
      console.error('Groq API error:', errText);
      return res.status(502).json({ error: 'Error en la API de Groq' });
    }

    const data = await groqResponse.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return res.status(502).json({ error: 'Respuesta vacía del modelo' });
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (e) {
      console.error('JSON parse error:', content);
      return res.status(502).json({ error: 'Respuesta malformada del modelo' });
    }

    return res.status(200).json(parsed);
  } catch (err) {
    console.error('Handler error:', err);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
