'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, Loader2, Copy, Check, Sparkles, Home, ChevronRight, Info, Film } from 'lucide-react';

export default function NosotrosPlataforma() {
  const [currentFormat, setCurrentFormat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [newsOptions, setNewsOptions] = useState([]);
  const [selectedNews, setSelectedNews] = useState([]);
  const [results, setResults] = useState(null);
  const [manualInput, setManualInput] = useState('');
  const [mode, setMode] = useState('auto');
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [narrativeAngles, setNarrativeAngles] = useState([]);
  const [selectedAngles, setSelectedAngles] = useState([]);
  const [showAngleSelection, setShowAngleSelection] = useState(false);
  const [scriptStructures, setScriptStructures] = useState([]);
  const [selectedStructure, setSelectedStructure] = useState(null);
  const [showStructureSelection, setShowStructureSelection] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [history, setHistory] = useState([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const [charCount, setCharCount] = useState({ copy: 0, title: 0 });

  const formats = [
    { id: 'carrusel', icon: '📱', title: 'Carrusel IG', desc: '3 slides + CTA + Copy', badge: 'Popular' },
    { id: 'noticias-hoy', icon: '🌍', title: 'Noticias de Hoy', desc: '4 noticias importantes' },
    { id: 'sketch', icon: '🎭', title: 'Sketch', desc: 'Humor/sátira con ángulos', badge: 'Nuevo' },
    { id: 'nr', icon: '📰', title: 'NR - Investigación', desc: 'Análisis con ángulos' },
    { id: 'mexico', icon: '🇲🇽', title: 'Noticias México', desc: 'Solo noticias nacionales' },
    { id: 'youtube-largo', icon: '🎥', title: 'Guión YouTube', desc: '12-15 min + 4 clips', badge: 'Pro' },
    { id: 'copy-youtube', icon: '✍️', title: 'Copy & Título', desc: 'Desde texto' },
  ];

  const formatTitles = {
    'carrusel': '📱 Carrusel de Instagram',
    'noticias-hoy': '🌍 Noticias de Hoy',
    'sketch': '🎭 Sketch Humorístico',
    'nr': '📰 Nota de Investigación',
    'mexico': '🇲🇽 Noticias de México',
    'youtube-largo': '🎥 Guión para YouTube (12-15 min)',
    'copy-youtube': '✍️ Copy & Título para YouTube'
  };

  useEffect(() => {
    const saved = localStorage.getItem('nosotros-history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading history');
      }
    }
  }, []);

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === 'Escape' && currentFormat) {
        backToGrid();
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentFormat]);

  useEffect(() => {
    if (showConfetti) {
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showConfetti]);

  const saveToHistory = (format, content) => {
    const newItem = {
      id: Date.now(),
      format,
      content,
      date: new Date().toLocaleString('es-MX', { 
        day: '2-digit',
        month: '2-digit', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      formatTitle: formatTitles[format]
    };
    const newHistory = [newItem, ...history].slice(0, 5);
    setHistory(newHistory);
    localStorage.setItem('nosotros-history', JSON.stringify(newHistory));
  };

  const fetchNews = async (format) => {
    setLoading(true);
    setLoadingText('Buscando noticias del momento...');
    setNewsOptions([]);
    setSelectedNews([]);

    try {
      const today = new Date().toLocaleDateString('es-MX', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });

      let searchQuery = '';
      if (format === 'mexico') {
        searchQuery = `Busca 8 noticias importantes de México de hoy ${today}. Solo noticias nacionales.`;
      } else {
        searchQuery = `Busca 8 noticias importantes de hoy ${today}. Internacionales y de México.`;
      }

      const response = await fetch("/api/claude", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          messages: [{
            role: "user",
            content: `${searchQuery}

Responde SOLO en formato JSON:
{
  "noticias": [
    {
      "titulo": "...", 
      "resumen": "...",
      "fecha": "DD/MM/YYYY",
      "hora": "HH:MM" o "No disponible"
    }
  ]
}`
          }],
          tools: [{ type: "web_search_20250305", name: "web_search" }]
        })
      });

      const data = await response.json();
      const text = data.content.filter(i => i.type === "text").map(i => i.text).join("\n");
      const jsonText = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(jsonText);
      
      setNewsOptions(parsed.noticias || []);
    } catch (error) {
      alert('Error al buscar noticias: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const generateContent = async () => {
    if (currentFormat === 'copy-youtube') {
      if (!manualInput.trim()) {
        alert('Ingresa el texto para generar copy y título');
        return;
      }
      await generateCopyYoutube();
      return;
    }

    // YouTube largo: paso 1 - ángulos
    if (currentFormat === 'youtube-largo' && !showAngleSelection && !showStructureSelection) {
      if (mode === 'auto' && selectedNews.length === 0) {
        alert('Selecciona una noticia');
        return;
      }
      await generateNarrativeAngles();
      return;
    }

    // YouTube largo: paso 2 - estructuras
    if (currentFormat === 'youtube-largo' && showAngleSelection && !showStructureSelection) {
      if (selectedAngles.length === 0) {
        alert('Selecciona al menos un ángulo');
        return;
      }
      await generateScriptStructures();
      return;
    }

    // Sketch y NR: ángulos
    if ((currentFormat === 'sketch' || currentFormat === 'nr') && !showAngleSelection) {
      if (mode === 'auto' && selectedNews.length === 0) {
        alert('Selecciona una noticia');
        return;
      }
      await generateNarrativeAngles();
      return;
    }

    if (mode === 'auto' && selectedNews.length === 0) {
      alert('Selecciona al menos una noticia');
      return;
    }

    if (mode === 'manual' && !manualInput.trim()) {
      alert('Ingresa el contenido de la noticia');
      return;
    }

    setLoading(true);
    setLoadingText('Generando contenido profesional...');

    try {
      const selected = mode === 'auto' 
        ? selectedNews.map(i => newsOptions[i]) 
        : [{ titulo: 'Noticia personalizada', resumen: manualInput }];

      const prompt = buildPrompt(currentFormat, selected, selectedAngles, selectedStructure);

      const response = await fetch("/api/claude", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: currentFormat === 'youtube-largo' ? 16000 : 4000,
          messages: [{ role: "user", content: prompt }]
        })
      });

      const data = await response.json();
      const content = data.content.filter(i => i.type === "text").map(i => i.text).join("\n");
      
      setResults(content);
      saveToHistory(currentFormat, content);
      setShowConfetti(true);
      
      const copyMatch = content.match(/COPY PARA REDES[:\s]*([^\n]+(?:\n(?!TÍTULO)[^\n]+)*)/i);
      const titleMatch = content.match(/TÍTULO[^:]*:[:\s]*([^\n]+)/i);
      setCharCount({
        copy: copyMatch ? copyMatch[1].trim().length : 0,
        title: titleMatch ? titleMatch[1].trim().length : 0
      });
    } catch (error) {
      alert('Error al generar: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const generateScriptStructures = async () => {
    setLoading(true);
    setLoadingText('Generando estructuras narrativas basadas en storytelling para YouTube...');

    try {
      const selected = mode === 'auto' 
        ? newsOptions[selectedNews[0]]
        : { titulo: 'Noticia personalizada', resumen: manualInput };

      const anglesText = selectedAngles.map((a, i) => `${i+1}. ${a.titulo}: ${a.descripcion}`).join('\n');

      const prompt = `Basándote en las mejores prácticas de storytelling para YouTube, crea 4 estructuras narrativas diferentes para un video de 12-15 minutos sobre esta noticia:

Noticia: ${selected.titulo}
${selected.resumen}

Ángulos narrativos seleccionados:
${anglesText}

Para cada estructura, describe cómo funcionaría aplicada a esta noticia. Usa estructuras como:
- El Viaje del Héroe
- Problema-Solución-Transformación
- Cronológico con giros
- Misterio-Revelación
- Etc.

Responde SOLO en formato JSON:
{
  "estructuras": [
    {
      "nombre": "nombre de la estructura de storytelling",
      "descripcion": "explicación detallada de cómo se aplicaría a esta noticia, qué elementos destacaría, y por qué funcionaría para YouTube"
    }
  ]
}`;

      const response = await fetch("/api/claude", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2500,
          messages: [{ role: "user", content: prompt }]
        })
      });

      const data = await response.json();
      const text = data.content.filter(i => i.type === "text").map(i => i.text).join("\n");
      const jsonText = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(jsonText);
      
      setScriptStructures(parsed.estructuras || []);
      setShowStructureSelection(true);
    } catch (error) {
      alert('Error al generar estructuras: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const generateNarrativeAngles = async () => {
    setLoading(true);
    setLoadingText('Analizando noticia y generando ángulos narrativos...');

    try {
      const selected = mode === 'auto' 
        ? newsOptions[selectedNews[0]]
        : { titulo: 'Noticia personalizada', resumen: manualInput };

      const prompt = `Analiza esta noticia y dame ${currentFormat === 'youtube-largo' ? '6' : '5'} ángulos narrativos diferentes desde los cuales podríamos abordarla:

Noticia: ${selected.titulo}
${selected.resumen}

Responde SOLO en formato JSON:
{
  "angulos": [
    {
      "titulo": "nombre corto del ángulo",
      "descripcion": "breve explicación de qué enfoque toma"
    }
  ]
}`;

      const response = await fetch("/api/claude", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1500,
          messages: [{ role: "user", content: prompt }]
        })
      });

      const data = await response.json();
      const text = data.content.filter(i => i.type === "text").map(i => i.text).join("\n");
      const jsonText = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(jsonText);
      
      setNarrativeAngles(parsed.angulos || []);
      setShowAngleSelection(true);
    } catch (error) {
      alert('Error al generar ángulos: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const generateCopyYoutube = async () => {
    setLoading(true);
    setLoadingText('Generando copy y título...');

    try {
      const prompt = `Basado en este texto, crea:

${manualInput}

1. Un COPY para redes sociales (máximo 280 caracteres, con emojis y atractivo)
2. Un TÍTULO para YouTube (llamativo, optimizado para SEO, que genere clicks)

Formato de respuesta:
COPY PARA REDES:
[tu copy aquí]

TÍTULO PARA YOUTUBE:
[tu título aquí]`;

      const response = await fetch("/api/claude", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }]
        })
      });

      const data = await response.json();
      const content = data.content.filter(i => i.type === "text").map(i => i.text).join("\n");
      
      setResults(content);
      saveToHistory('copy-youtube', content);
      setShowConfetti(true);
      
      const copyMatch = content.match(/COPY PARA REDES[:\s]*([^\n]+(?:\n(?!TÍTULO)[^\n]+)*)/i);
      const titleMatch = content.match(/TÍTULO[^:]*:[:\s]*([^\n]+)/i);
      setCharCount({
        copy: copyMatch ? copyMatch[1].trim().length : 0,
        title: titleMatch ? titleMatch[1].trim().length : 0
      });
    } catch (error) {
      alert('Error al generar: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const buildPrompt = (format, noticias, angles = [], structure = null) => {
    const noticiasText = noticias.map((n, i) => `${i+1}. ${n.titulo}\n   ${n.resumen}`).join('\n\n');
    const baseRules = `
REGLAS EDITORIALES:
- Duración: ${format === 'youtube-largo' ? '12-15 minutos' : '1:00 - 1:30 minutos'}
- Lenguaje coloquial mexicano pero sin perder seriedad
- Solo usa lenguaje muy casual para ejemplificar o enfatizar
- Ganchos constantes y atractivo`;

    if (format === 'youtube-largo') {
      const anglesText = angles.map((a, i) => `${i+1}. ${a.titulo}: ${a.descripcion}`).join('\n');
      
      return `${baseRules}

Noticia:
${noticiasText}

Ángulos seleccionados:
${anglesText}

Estructura narrativa seleccionada:
${structure.nombre}: ${structure.descripcion}

Crea un GUIÓN COMPLETO para YouTube de 12-15 minutos usando la estructura narrativa seleccionada.

FORMATO:

=== GUIÓN PRINCIPAL (12-15 MIN) ===

[Escribe el guión completo del video, siguiendo la estructura narrativa. Usa marcas de tiempo aproximadas tipo [0:00-0:30], [0:30-1:15], etc.]

=== TÍTULO YOUTUBE ===
[Título llamativo y optimizado para SEO]

=== DESCRIPCIÓN YOUTUBE ===
[Descripción completa del video de 200-300 palabras, con timestamps de las secciones principales, hashtags relevantes]

=== 4 CLIPS CORTOS (máx 1:30 min cada uno) ===

CLIP 1:
Título: [título llamativo para el clip]
Duración estimada: [X segundos/minutos]
Sección del guión: [extracto exacto del guión principal que se usará]
Copy para redes (280 caracteres máx): [copy con emojis y hashtags]

CLIP 2:
Título: [título llamativo para el clip]
Duración estimada: [X segundos/minutos]
Sección del guión: [extracto exacto del guión principal que se usará]
Copy para redes (280 caracteres máx): [copy con emojis y hashtags]

CLIP 3:
Título: [título llamativo para el clip]
Duración estimada: [X segundos/minutos]
Sección del guión: [extracto exacto del guión principal que se usará]
Copy para redes (280 caracteres máx): [copy con emojis y hashtags]

CLIP 4:
Título: [título llamativo para el clip]
Duración estimada: [X segundos/minutos]
Sección del guión: [extracto exacto del guión principal que se usará]
Copy para redes (280 caracteres máx): [copy con emojis y hashtags]`;
    }

    if (format === 'carrusel') {
      return `Crea un CARRUSEL de Instagram sobre:
${noticiasText}

${baseRules}

FORMATO (IMPORTANTE - 3 SLIDES + CTA):
SLIDE 1 - HOOK:
[Headline llamativo y breve]

SLIDE 2 - CONTEXTO BREVE:
[2-3 líneas]

SLIDE 3 - CONTEXTO AMPLIO:
[MÁXIMO 200 caracteres]

SLIDE 4 - CTA:
[Call to action MUY breve, pocas palabras tipo "Síguenos para más"]

COPY PARA REDES (500 caracteres):
[Copy completo con emojis y hashtags]`;
    }

    if (format === 'noticias-hoy' || format === 'mexico') {
      return `${baseRules}

Noticias:
${noticiasText}

FORMATO:
HOOK INICIAL:
[MUY BREVE - Solo palabras clave, directo al punto]

NOTICIA 1:
[1 párrafo breve]

NOTICIA 2:
[1 párrafo breve]

NOTICIA 3:
[1 párrafo breve]

NOTICIA 4:
[1 párrafo breve]

CIERRE:
[Despedida breve]

COPY PARA REDES (280 caracteres):
[Copy con emojis]

TÍTULO YOUTUBE:
[Título llamativo]`;
    }

    if (format === 'sketch') {
      const anglesText = angles.length > 0 ? `\n\nÁNGULOS NARRATIVOS SELECCIONADOS:\n${angles.map((a, i) => `${i+1}. ${a.titulo}: ${a.descripcion}`).join('\n')}` : '';
      
      return `${baseRules}

Noticia:
${noticiasText}${anglesText}

FORMATO:
PARTE 1 - SKETCH (Humor/Sátira):
[Sketch breve enfocado en ángulos. Fácil de hacer en casa]

PARTE 2 - CONTEXTO SERIO:
[Contexto real. Coloquial pero serio, casual solo para enfatizar]

INDICACIONES VISUALES:
[Sugerencias de edición]

COPY PARA REDES (280 caracteres):
[Copy con emojis]

TÍTULO YOUTUBE:
[Título llamativo]`;
    }

    if (format === 'nr') {
      const anglesText = angles.length > 0 ? `\n\nÁNGULOS NARRATIVOS SELECCIONADOS:\n${angles.map((a, i) => `${i+1}. ${a.titulo}: ${a.descripcion}`).join('\n')}` : '';
      
      return `${baseRules}

Noticia:
${noticiasText}${anglesText}

FORMATO:
HOOK INICIAL:
[Gancho enfocado en ángulos seleccionados]

CONTEXTO GENERAL:
[Explicación general]

CONTEXTO A FONDO:
[Análisis desde ángulos seleccionados]

DIFERENTES POSTURAS:
[Qué dicen sectores. Coloquial pero serio]

CIERRE:
[Conclusión]

COPY PARA REDES (280 caracteres):
[Copy]

TÍTULO YOUTUBE:
[Título]`;
    }
  };

  const toggleAngle = (index) => {
    const maxAngles = currentFormat === 'youtube-largo' ? 3 : 2;
    if (selectedAngles.find(a => a.titulo === narrativeAngles[index].titulo)) {
      setSelectedAngles(selectedAngles.filter(a => a.titulo !== narrativeAngles[index].titulo));
    } else {
      if (selectedAngles.length < maxAngles) {
        setSelectedAngles([...selectedAngles, narrativeAngles[index]]);
      } else {
        alert(`Solo puedes seleccionar máximo ${maxAngles} ángulo(s)`);
      }
    }
  };

  const toggleNews = (index, maxSelection) => {
    if (selectedNews.includes(index)) {
      setSelectedNews(selectedNews.filter(i => i !== index));
    } else {
      if (selectedNews.length < maxSelection) {
        setSelectedNews([...selectedNews, index]);
      } else {
        alert(`Solo puedes seleccionar ${maxSelection} noticia(s)`);
      }
    }
  };

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    });
  };

  const backToGrid = () => {
    setCurrentFormat(null);
    setNewsOptions([]);
    setSelectedNews([]);
    setResults(null);
    setManualInput('');
    setNarrativeAngles([]);
    setSelectedAngles([]);
    setShowAngleSelection(false);
    setScriptStructures([]);
    setSelectedStructure(null);
    setShowStructureSelection(false);
    setActiveTab('all');
  };

  const extractSections = (content) => {
    const sections = { guion: '', copy: '', titulo: '' };
    
    const copyMatch = content.match(/COPY PARA REDES[:\s]*([^\n]+(?:\n(?!TÍTULO)[^\n]+)*)/i);
    const titleMatch = content.match(/TÍTULO[^:]*:[:\s]*([^\n]+)/i);
    
    if (copyMatch) {
      sections.copy = copyMatch[1].trim();
      content = content.replace(copyMatch[0], '');
    }
    if (titleMatch) {
      sections.titulo = titleMatch[1].trim();
      content = content.replace(titleMatch[0], '');
    }
    
    sections.guion = content.trim();
    
    return sections;
  };

  const Confetti = () => {
    if (!showConfetti) return null;
    
    return (
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-fall"
            style={{
              left: `${Math.random() * 100}%`,
              top: `-10px`,
              animation: `fall ${2 + Math.random() * 2}s linear`,
              animationDelay: `${Math.random() * 0.5}s`
            }}
          >
            <div className="text-2xl">
              {['🎉', '✨', '🎊', '⭐', '💫'][Math.floor(Math.random() * 5)]}
            </div>
          </div>
        ))}
        <style jsx>{`
          @keyframes fall {
            to {
              transform: translateY(100vh) rotate(360deg);
              opacity: 0;
            }
          }
        `}</style>
      </div>
    );
  };

  if (!currentFormat) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50">
        <Confetti />
        
        <div className="bg-gradient-to-r from-purple-900 via-purple-700 to-indigo-800 text-white sticky top-0 z-40 shadow-2xl">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-3xl font-black tracking-widest select-none" style={{ fontFamily: 'Arial, sans-serif' }}>
                  <span className="text-white">NOSO</span>
                  <span className="inline-block w-2 h-7 bg-white mx-0.5 rounded align-middle" style={{ marginBottom: '3px' }}></span>
                  <span className="text-white">TROS</span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-sm text-purple-200">
                  📊 {history.length} contenidos generados
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-600 text-white py-20 text-center overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute animate-pulse"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animation: `pulse ${2 + Math.random() * 3}s ease-in-out infinite`,
                  animationDelay: `${Math.random() * 2}s`
                }}
              >
                <Sparkles size={20} className="text-white" />
              </div>
            ))}
          </div>
          
          <div className="relative z-10">
            <h2 className="text-6xl font-extrabold mb-4 animate-fade-in">🎬 Centro de Creación</h2>
            <p className="text-2xl opacity-95 animate-fade-in-delay">
              Genera contenido profesional con IA en segundos
            </p>
          </div>
        </div>

        {history.length > 0 && (
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span>📝</span> Últimos contenidos generados
              </h3>
              <div className="space-y-3">
                {history.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-all cursor-pointer"
                    onClick={() => {
                      setCurrentFormat(item.format);
                      setResults(item.content);
                    }}
                  >
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">{item.formatTitle}</div>
                      <div className="text-sm text-gray-600">{item.date}</div>
                    </div>
                    <ChevronRight className="text-purple-500" size={20} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {formats.map(format => (
              <div
                key={format.id}
                onClick={() => setCurrentFormat(format.id)}
                className="group bg-white rounded-2xl p-8 cursor-pointer transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl border-2 border-transparent hover:border-purple-500 relative overflow-hidden"
              >
                {format.badge && (
                  <div className="absolute top-4 right-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs px-3 py-1 rounded-full font-bold">
                    {format.badge}
                  </div>
                )}
                <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">{format.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors">
                  {format.title}
                </h3>
                <p className="text-gray-600">{format.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <style jsx>{`
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes fade-in-delay {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fade-in 0.8s ease-out;
          }
          .animate-fade-in-delay {
            animation: fade-in-delay 0.8s ease-out 0.3s both;
          }
        `}</style>
      </div>
    );
  }

  const maxSelection = (currentFormat === 'noticias-hoy' || currentFormat === 'mexico') ? 4 : 1;
  const showModeSelector = currentFormat === 'carrusel';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50">
      <Confetti />
      
      <div className="bg-gradient-to-r from-purple-900 via-purple-700 to-indigo-800 text-white sticky top-0 z-40 shadow-2xl">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="text-3xl font-black tracking-widest select-none" style={{ fontFamily: 'Arial, sans-serif' }}>
              <span className="text-white">NOSO</span>
              <span className="inline-block w-2 h-7 bg-white mx-0.5 rounded align-middle" style={{ marginBottom: '3px' }}></span>
              <span className="text-white">TROS</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-6 py-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Home size={16} className="cursor-pointer hover:text-purple-600" onClick={backToGrid} />
            <ChevronRight size={16} />
            <span className="font-semibold text-purple-600">{formatTitles[currentFormat]}</span>
            {showAngleSelection && !showStructureSelection && !results && (
              <>
                <ChevronRight size={16} />
                <span className="text-gray-900">Ángulos</span>
              </>
            )}
            {showStructureSelection && !results && (
              <>
                <ChevronRight size={16} />
                <span className="text-gray-900">Estructuras</span>
              </>
            )}
            {results && (
              <>
                <ChevronRight size={16} />
                <span className="text-gray-900">Resultados</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex justify-between items-center mb-8 pb-6 border-b-2">
            <h2 className="text-3xl font-bold text-gray-900">{formatTitles[currentFormat]}</h2>
            <button
              onClick={backToGrid}
              className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg font-semibold transition-all"
            >
              <ChevronLeft size={20} />
              Volver
            </button>
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-l-4 border-purple-500 p-4 rounded mb-6 text-purple-900 flex items-start gap-3">
            <Info size={20} className="mt-0.5 flex-shrink-0" />
            <div>
              🤖 Esta herramienta usa IA para generar contenido profesional automáticamente.
              <div className="text-sm mt-1 text-purple-700">Tip: Presiona ESC para volver al menú principal</div>
            </div>
          </div>

          {showModeSelector && !newsOptions.length && !results && (
            <div className="flex gap-4 mb-6">
              <button
                onClick={() => setMode('auto')}
                className={`flex-1 p-4 rounded-xl font-semibold transition-all transform hover:scale-105 ${
                  mode === 'auto'
                    ? 'bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-purple-500 text-purple-700 shadow-lg'
                    : 'bg-gray-100 border-2 border-gray-300 text-gray-700'
                }`}
              >
                🤖 Seleccionar de Noticias
              </button>
              <button
                onClick={() => setMode('manual')}
                className={`flex-1 p-4 rounded-xl font-semibold transition-all transform hover:scale-105 ${
                  mode === 'manual'
                    ? 'bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-purple-500 text-purple-700 shadow-lg'
                    : 'bg-gray-100 border-2 border-gray-300 text-gray-700'
                }`}
              >
                ✍️ Ingresar Manualmente
              </button>
            </div>
          )}

          {showModeSelector && mode === 'manual' && !results && (
            <div className="mb-6">
              <label className="block font-semibold text-gray-900 mb-2 flex items-center gap-2">
                Pega aquí la noticia completa:
                <span className="text-xs text-gray-500 font-normal">(Caracteres: {manualInput.length})</span>
              </label>
              <textarea
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Pega el texto de la noticia que quieres convertir en carrusel..."
                className="w-full p-4 border-2 border-gray-300 rounded-xl focus:border-purple-500 focus:outline-none min-h-[150px] focus:ring-2 focus:ring-purple-200 transition-all"
              />
            </div>
          )}

          {!newsOptions.length && !results && mode === 'auto' && !showAngleSelection && !showStructureSelection && (
            <button
              onClick={() => fetchNews(currentFormat)}
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-purple-800 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-xl transition-all disabled:opacity-50 transform hover:scale-105 active:scale-95"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="animate-spin" size={20} />
                  Buscando...
                </span>
              ) : 'Buscar Noticias Disponibles'}
            </button>
          )}

          {showModeSelector && mode === 'manual' && !results && (
            <button
              onClick={generateContent}
              disabled={loading || !manualInput.trim()}
              className="w-full bg-gradient-to-r from-purple-600 to-purple-800 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-xl transition-all disabled:opacity-50 transform hover:scale-105 active:scale-95"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="animate-spin" size={20} />
                  Generando...
                </span>
              ) : 'Generar Carrusel'}
            </button>
          )}

          {loading && (
            <div className="text-center py-12">
              <Loader2 className="animate-spin mx-auto mb-4 text-purple-600" size={48} />
              <p className="text-lg text-gray-600">{loadingText}</p>
              <div className="mt-4 flex justify-center gap-2">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="w-3 h-3 bg-purple-600 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
            </div>
          )}

          {newsOptions.length > 0 && !results && !showAngleSelection && !showStructureSelection && (
            <div className="mt-6 animate-fade-in">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <span>📰</span> Selecciona {maxSelection} noticia(s):
                <span className="text-sm text-gray-500 font-normal">
                  ({selectedNews.length}/{maxSelection} seleccionadas)
                </span>
              </h3>
              <div className="space-y-3 mb-6">
                {newsOptions.map((noticia, index) => (
                  <div
                    key={index}
                    onClick={() => toggleNews(index, maxSelection)}
                    className={`p-4 rounded-xl cursor-pointer transition-all border-2 transform hover:scale-[1.02] ${
                      selectedNews.includes(index)
                        ? 'bg-gradient-to-r from-purple-100 to-pink-100 border-purple-500 shadow-md'
                        : 'bg-gray-50 border-gray-300 hover:border-purple-300 hover:shadow'
                    }`}
                  >
                    <div className="flex gap-3">
                      <input
                        type="checkbox"
                        checked={selectedNews.includes(index)}
                        onChange={() => {}}
                        className="mt-1 w-5 h-5"
                      />
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">{noticia.titulo}</div>
                        <div className="text-sm text-gray-600 mt-1">{noticia.resumen}</div>
                        <div className="flex gap-4 mt-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            📅 {noticia.fecha || 'Fecha no disponible'}
                          </span>
                          <span className="flex items-center gap-1">
                            🕐 {noticia.hora || 'Hora no disponible'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={generateContent}
                disabled={loading || selectedNews.length === 0}
                className="w-full bg-gradient-to-r from-purple-600 to-purple-800 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-xl transition-all disabled:opacity-50 transform hover:scale-105 active:scale-95"
              >
                {(currentFormat === 'sketch' || currentFormat === 'nr' || currentFormat === 'youtube-largo') ? (
                  <span className="flex items-center justify-center gap-2">
                    🎯 Analizar y Ver Ángulos Narrativos
                  </span>
                ) : (
                  'Generar Contenido'
                )}
              </button>
            </div>
          )}

          {showAngleSelection && !showStructureSelection && !results && (
            <div className="mt-6 animate-fade-in">
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-l-4 border-purple-500 p-4 rounded mb-6">
                <h3 className="font-bold text-purple-900 mb-2 flex items-center gap-2">
                  <span>🎯</span> Ángulos Narrativos Disponibles
                </h3>
                <p className="text-sm text-purple-700">
                  Selecciona {currentFormat === 'youtube-largo' ? '1-3' : '1-2'} ángulo(s) desde los cuales quieres abordar esta noticia
                  <span className="ml-2 text-purple-900 font-semibold">
                    ({selectedAngles.length}/{currentFormat === 'youtube-largo' ? '3' : '2'} seleccionados)
                  </span>
                </p>
              </div>
              
              <div className="space-y-3 mb-6">
                {narrativeAngles.map((angle, index) => (
                  <div
                    key={index}
                    onClick={() => toggleAngle(index)}
                    className={`p-4 rounded-xl cursor-pointer transition-all border-2 transform hover:scale-[1.02] ${
                      selectedAngles.find(a => a.titulo === angle.titulo)
                        ? 'bg-gradient-to-r from-purple-100 to-pink-100 border-purple-500 shadow-md'
                        : 'bg-gray-50 border-gray-300 hover:border-purple-300 hover:shadow'
                    }`}
                  >
                    <div className="flex gap-3">
                      <input
                        type="checkbox"
                        checked={!!selectedAngles.find(a => a.titulo === angle.titulo)}
                        onChange={() => {}}
                        className="mt-1 w-5 h-5"
                      />
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">{angle.titulo}</div>
                        <div className="text-sm text-gray-600 mt-1">{angle.descripcion}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <button
                onClick={generateContent}
                disabled={loading || selectedAngles.length === 0}
                className="w-full bg-gradient-to-r from-purple-600 to-purple-800 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-xl transition-all disabled:opacity-50 transform hover:scale-105 active:scale-95"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="animate-spin" size={20} />
                    Generando...
                  </span>
                ) : currentFormat === 'youtube-largo' ? 'Ver Estructuras Narrativas' : 'Generar Contenido con Ángulos Seleccionados'}
              </button>
            </div>
          )}

          {showStructureSelection && !results && (
            <div className="mt-6 animate-fade-in">
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-l-4 border-indigo-500 p-4 rounded mb-6">
                <h3 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
                  <Film size={24} />
                  Estructuras Narrativas para YouTube
                </h3>
                <p className="text-sm text-indigo-700">
                  Selecciona la estructura de storytelling que mejor se adapte a esta noticia
                </p>
              </div>
              
              <div className="space-y-3 mb-6">
                {scriptStructures.map((structure, index) => (
                  <div
                    key={index}
                    onClick={() => setSelectedStructure(structure)}
                    className={`p-4 rounded-xl cursor-pointer transition-all border-2 transform hover:scale-[1.02] ${
                      selectedStructure?.nombre === structure.nombre
                        ? 'bg-gradient-to-r from-indigo-100 to-purple-100 border-indigo-500 shadow-md'
                        : 'bg-gray-50 border-gray-300 hover:border-indigo-300 hover:shadow'
                    }`}
                  >
                    <div className="flex gap-3">
                      <input
                        type="radio"
                        checked={selectedStructure?.nombre === structure.nombre}
                        onChange={() => {}}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <div className="font-bold text-lg text-gray-900 mb-2">{structure.nombre}</div>
                        <div className="text-sm text-gray-600 leading-relaxed">{structure.descripcion}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <button
                onClick={generateContent}
                disabled={loading || !selectedStructure}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-xl transition-all disabled:opacity-50 transform hover:scale-105 active:scale-95"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="animate-spin" size={20} />
                    Generando guión completo...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Film size={20} />
                    Generar Guión Completo de 12-15 min
                  </span>
                )}
              </button>
            </div>
          )}

          {currentFormat === 'copy-youtube' && !results && (
            <div className="mt-6 animate-fade-in">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 p-4 rounded mb-6 text-blue-900">
                <div className="flex items-start gap-3">
                  <Info size={20} className="mt-0.5 flex-shrink-0" />
                  <div>
                    ✍️ Ingresa cualquier texto y generaré un copy optimizado para redes (máx 280 caracteres) y un título llamativo para YouTube
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <label className="block font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  Pega o escribe tu texto aquí:
                  <span className="text-xs text-gray-500 font-normal">(Caracteres: {manualInput.length})</span>
                </label>
                <textarea
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  placeholder="Ejemplo: 'Descubrimos que el 80% de las personas no sabe cómo hacer café correctamente. Te enseñamos los 3 errores más comunes...'"
                  className="w-full p-4 border-2 border-gray-300 rounded-xl focus:border-purple-500 focus:outline-none min-h-[200px] focus:ring-2 focus:ring-purple-200 transition-all"
                />
              </div>
              
              <button
                onClick={generateContent}
                disabled={loading || !manualInput.trim()}
                className="w-full bg-gradient-to-r from-purple-600 to-purple-800 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-xl transition-all disabled:opacity-50 transform hover:scale-105 active:scale-95"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="animate-spin" size={20} />
                    Generando...
                  </span>
                ) : 'Generar Copy y Título'}
              </button>
            </div>
          )}

          {results && (
            <div className="mt-6 animate-fade-in">
              {currentFormat !== 'youtube-largo' && (
                <div className="flex gap-2 mb-4 border-b-2">
                  <button
                    onClick={() => setActiveTab('all')}
                    className={`px-6 py-3 font-semibold transition-all border-b-4 ${
                      activeTab === 'all'
                        ? 'border-purple-600 text-purple-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    📄 Todo
                  </button>
                  <button
                    onClick={() => setActiveTab('guion')}
                    className={`px-6 py-3 font-semibold transition-all border-b-4 ${
                      activeTab === 'guion'
                        ? 'border-purple-600 text-purple-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    🎬 Guión
                  </button>
                  {charCount.copy > 0 && (
                    <button
                      onClick={() => setActiveTab('copy')}
                      className={`px-6 py-3 font-semibold transition-all border-b-4 ${
                        activeTab === 'copy'
                          ? 'border-purple-600 text-purple-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      💬 Copy ({charCount.copy} chars)
                    </button>
                  )}
                  {charCount.title > 0 && (
                    <button
                      onClick={() => setActiveTab('titulo')}
                      className={`px-6 py-3 font-semibold transition-all border-b-4 ${
                        activeTab === 'titulo'
                          ? 'border-purple-600 text-purple-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      📺 Título
                    </button>
                  )}
                </div>
              )}

              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border-l-4 border-purple-500">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-purple-700 flex items-center gap-2">
                    <Sparkles size={24} />
                    Contenido Generado
                  </h3>
                  <button
                    onClick={() => copyToClipboard(
                      currentFormat === 'youtube-largo' || activeTab === 'all' ? results : 
                      activeTab === 'copy' ? extractSections(results).copy :
                      activeTab === 'titulo' ? extractSections(results).titulo :
                      extractSections(results).guion,
                      0
                    )}
                    className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                  >
                    {copiedIndex === 0 ? (
                      <>
                        <Check size={18} />
                        ¡Copiado!
                      </>
                    ) : (
                      <>
                        <Copy size={18} />
                        Copiar
                      </>
                    )}
                  </button>
                </div>
                
                <div className="bg-white p-6 rounded-lg whitespace-pre-wrap text-gray-800 leading-relaxed shadow-inner max-h-[600px] overflow-y-auto">
                  {currentFormat === 'youtube-largo' ? results : (
                    <>
                      {activeTab === 'all' && results}
                      {activeTab === 'guion' && extractSections(results).guion}
                      {activeTab === 'copy' && (
                        <div>
                          <div className="text-sm text-gray-500 mb-2">
                            {charCount.copy} caracteres {charCount.copy > 280 && '⚠️ Excede 280 caracteres'}
                          </div>
                          {extractSections(results).copy}
                        </div>
                      )}
                      {activeTab === 'titulo' && extractSections(results).titulo}
                    </>
                  )}
                </div>
              </div>
              
              <button
                onClick={() => {
                  setResults(null);
                  setNewsOptions([]);
                  setSelectedNews([]);
                  setManualInput('');
                  setNarrativeAngles([]);
                  setSelectedAngles([]);
                  setShowAngleSelection(false);
                  setScriptStructures([]);
                  setSelectedStructure(null);
                  setShowStructureSelection(false);
                  setActiveTab('all');
                }}
                className="w-full mt-6 bg-gradient-to-r from-gray-200 to-gray-300 hover:from-gray-300 hover:to-gray-400 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 active:scale-95"
              >
                ✨ Generar Nuevo Contenido
              </button>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.4s ease-out;
        }
      `}</style>
    </div>
  );
}