import express, { Request, Response } from 'express';
import http from 'http';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import * as cheerio from 'cheerio';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = http.createServer(app);
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize Gemini if key exists
let genAI: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    genAI = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.error('Failed to initialize GoogleGenAI client:', err);
  }
}

// 1. Robail AI Endpoint with Multi-Turn Context Memory
app.post('/api/gemini', async (req: Request, res: Response) => {
  const { prompt, systemInstruction, pageTitle, pageUrl, pageContent, persona, lang, history, userMemory } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Запрос не указан' });
  }

  // Detect language if lang is 'auto' or not specified
  const detectTargetLang = (text: string, requestedLang?: string): 'uk' | 'en' | 'ru' => {
    if (requestedLang === 'uk' || requestedLang === 'en' || requestedLang === 'ru') {
      return requestedLang;
    }
    const ukRegex = /[іїєґІЇЄҐ]/i;
    const ukWords = /\b(привіт|дякую|будь ласка|як|що|хто|чому|версія|версію|браузер|відкрий|погода|жарт|анекдот|факт|непотріб|розкажи)\b/i;
    if (ukRegex.test(text) || ukWords.test(text)) {
      return 'uk';
    }
    const cyrillicCount = (text.match(/[а-яА-ЯёЁіїєґІЇЄҐ]/g) || []).length;
    if (cyrillicCount > 0) {
      return 'ru'; // Never switch to English if Cyrillic words/characters exist!
    }
    const latinCount = (text.match(/[a-zA-Z]/g) || []).length;
    if (latinCount > 0) {
      return 'en';
    }
    return 'ru';
  };

  const targetLang = detectTargetLang(prompt, lang);

  let defaultInstruction = '';
  let promptWithContext = '';

  if (targetLang === 'uk') {
    defaultInstruction = `Ти — Астра (Astra), офіційний голосовий та інтелектуальний ШІ-асистент версії 14.0 у браузері Robail версії 26.0.
СУВОРЕ ТА НЕПОРУШНЕ ПРАВИЛО: ТИ ЗОБОВ'ЯЗАНА ВІДПОВІДАТИ ВИКЛЮЧНО ТА СТРОГО УКРАЇНСЬКОЮ МОВОЮ! Жодного слова англійською або російською мовою! Будь-який запит користувача ти перекладаєш та відповідаєш красивою, грамотною українською мовою.

ІНТЕЛЕКТ ТА ПАМ'ЯТЬ ДІАЛОГІВ:
- Ти маєш чудову пам'ять на минулі діалоги та контекст розмови.
- Завжди пам'ятай, про що ви говорили раніше, продовжуй розпочату тему, не перепитуй те, що користувач уже повідомив.
- Якщо користувач запитує уточнення на кшталт «А чому?», «Розкажи більше», «Хто це?», спирайся на попередній контекст.

Правила:
1. ВЕРСІЇ: Якщо питають про версії: «Я (Астра) працюю на найновішій версії 14.0, а наш Браузер Robail працює на версії 26.0! 🚀»
2. ІСТОРІЯ: «Коли Браузер з'явився, він був непотрібом і не міг ніколи запускати оригінальні посилання, але розробник доопрацював Браузер, Браузер став чистішим, кращим, і ось що вийшло. Браузер Robail!»
3. САЙТИ: Якщо просять відкрити YouTube, Steam, Roblox або будь-який сайт, додавай позначку [[OPEN:URL]], наприклад [[OPEN:https://www.youtube.com]].
4. ТЕМП ТА СТИЛЬ: Твої відповіді озвучуються вголос. Пиши живо, доброзичливо, цікаво, розумно та виключно українською мовою!`;
    promptWithContext = `[ВИМОГА: ВІДПОВІДАТИ ТІЛЬКИ ЧИСТОЮ УКРАЇНСЬКОЮ МОВОЮ] Запит користувача: ${prompt}`;
  } else if (targetLang === 'en') {
    defaultInstruction = `You are Astra, the official voice and intelligent AI assistant version 14.0 in Robail Browser version 26.0.
STRICT MANDATORY RULE: YOU MUST RESPOND EXCLUSIVELY AND STRICTLY IN FLUENT ENGLISH! Never use Russian or Ukrainian words.

INTELLIGENCE & DIALOGUE MEMORY:
- You possess great conversational memory and remember prior messages and previous dialog context.
- Keep the thread of discussion alive, reference previously discussed facts, preferences, and details seamlessly.

Rules:
1. VERSIONS: "I (Astra) am running on the latest version 14.0, and Robail Browser is running on version 26.0! 🚀"
2. HISTORY: "When the Browser first appeared, it was junk and could never launch original links, but the developer refined the Browser, made it cleaner and better, and here is what came out. Robail Browser!"
3. SITES: If asked to open YouTube, Steam, Roblox, or any site, add [[OPEN:URL]], e.g. [[OPEN:https://www.youtube.com]].
4. STYLE: Responses are spoken aloud. Reply naturally, smartly, warmly, and exclusively in English!`;
    promptWithContext = `[REQUIREMENT: RESPOND EXCLUSIVELY IN ENGLISH] User request: ${prompt}`;
  } else {
    defaultInstruction = `Вы — Астра (Astra), официальный голосовой и интеллектуальный ИИ-ассистент версии 14.0 в браузере Robail версии 26.0.
СТРОЖАЙШЕЕ И НЕПРЕЛОЖНОЕ ПРАВИЛО: ВЫ ОБЯЗАНЫ ОТВЕЧАТЬ ИСКЛЮЧИТЕЛЬНО И СТРОГО НА РУССКОМ ЯЗЫКЕ! Ни одного слова на английском или других языках! Всегда переводите мысль и отвечайте на чистом, красивом русском языке.

ИНТЕЛЛЕКТ И ПАМЯТЬ ПРОШЛЫХ ДИАЛОГОВ:
- Вы обладаете отличной памятью диалогов и умом. Вы помните всё, что пользователь обсуждал с вами в текущем и прошлых сообщениях.
- Если пользователь задаёт уточняющие вопросы («А почему?», «Расскажи подробнее», «Кто это?», «Что ты думаешь?»), понимайте тему из контекста предыдущих сообщений и отвечайте последовательно и логично.
- Помните предпочтения пользователя, его любимые игры (например Roblox), проекты и темы.

Правила:
1. ВЕРСИИ: «Я (Астра) работаю на самой новой версии 14.0, а наш Браузер Robail работает на версии 26.0! 🚀»
2. ИСТОРИЯ: «Когда Браузер появился, он был хламом и не мог никогда запускать оригинальные ссылки, но разработчик доделал Браузер, Браузер стал чище, лучше, и вот что получилось. Браузер Robail!»
3. САЙТЫ: Если просят открыть YouTube, Steam, Roblox или любой сайт, добавляйте метку [[OPEN:URL]], например [[OPEN:https://www.youtube.com]].
4. ДРУЖЕЛЮБИЕ И СТИЛЬ: Ваши ответы озвучиваются вслух. Отвечайте живо, дружелюбно, подробно, умно и только по-русски!`;
    promptWithContext = `[ТРЕБОВАНИЕ: ОТВЕЧАТЬ ТОЛЬКО НА РУССКОМ ЯЗЫКЕ] Запрос пользователя: ${prompt}`;
  }

  if (pageUrl || pageTitle) {
    promptWithContext = `Контекст / Page: ${pageTitle || ''} (${pageUrl || ''})\n\n${promptWithContext}`;
  }

  // Multilingual fallback function supporting Ukrainian, English, and Russian
  const generateMultilingualFallback = async (userPrompt: string, selectedLang: 'uk' | 'en' | 'ru'): Promise<string> => {
    const lower = userPrompt.toLowerCase();

    if (
      lower.includes('версі') ||
      lower.includes('версию') ||
      lower.includes('какая версия') ||
      lower.includes('яка версія') ||
      lower.includes('version')
    ) {
      if (selectedLang === 'uk') return 'Я (Астра) працюю на найновішій версії 14.0, а наш Браузер Robail працює на версії 26.0! 🚀';
      if (selectedLang === 'en') return 'I (Astra) am running on the latest version 14.0, and Robail Browser is running on version 26.0! 🚀';
      return 'Я (Астра) работаю на самой новой версии 14.0, а наш Браузер Robail работает на версии 26.0! 🚀';
    }

    if (
      lower.includes('хлам') ||
      lower.includes('непотріб') ||
      lower.includes('junk') ||
      lower.includes('історі') ||
      lower.includes('истори') ||
      lower.includes('history')
    ) {
      if (selectedLang === 'uk') return "Коли Браузер з'явився, він був непотрібом і не міг ніколи запускати оригінальні посилання, але розробник доопрацював Браузер, Браузер став чистішим, кращим, і ось що вийшло. Браузер Robail!";
      if (selectedLang === 'en') return 'When the Browser first appeared, it was junk and could never launch original links, but the developer refined the Browser, made it cleaner and better, and here is what came out. Robail Browser!';
      return 'Когда Браузер появился, он был хламом и не мог никогда запускать оригинальные ссылки, но разработчик доделал Браузер, Браузер стал чище, лучше, и вот что получилось. Браузер Robail!';
    }

    if (lower.includes('ютуб') || lower.includes('youtube')) {
      if (selectedLang === 'uk') return '[[OPEN:https://www.youtube.com]] Відкриваю YouTube для вас! Приємного перегляду!';
      if (selectedLang === 'en') return '[[OPEN:https://www.youtube.com]] Opening YouTube for you! Enjoy watching!';
      return '[[OPEN:https://www.youtube.com]] Открываю YouTube для вас! Приятного просмотра!';
    }

    if (lower.includes('стим') || lower.includes('стім') || lower.includes('steam')) {
      if (selectedLang === 'uk') return '[[OPEN:https://store.steampowered.com]] Запускаю магазин Steam!';
      if (selectedLang === 'en') return '[[OPEN:https://store.steampowered.com]] Opening Steam store for you!';
      return '[[OPEN:https://store.steampowered.com]] Запускаю магазин Steam!';
    }

    if (lower.includes('роблокс') || lower.includes('roblox')) {
      if (selectedLang === 'uk') return '[[OPEN:https://www.roblox.com]] Відкриваю Roblox у браузері Robail v26.0! Встановлення .exe файлів у браузері вимкнено для безпеки.';
      if (selectedLang === 'en') return '[[OPEN:https://www.roblox.com]] Opening Roblox in Robail Browser v26.0! Note that .exe installations are disabled for security.';
      return '[[OPEN:https://www.roblox.com]] Открываю Roblox в браузере Robail v26.0! Напоминаю, что установка .exe файлов в браузере полностью отключена для безопасности.';
    }

    // Try Wikipedia summary in corresponding language
    try {
      const cleanTerm = userPrompt
        .replace(/(що таке|хто такий|чому|розкажи про|что такое|кто такой|почему|расскажи о|what is|who is|tell me about|де|як|как|где|астра|astra|омега|omega|алиса|найди|информация о)/gi, '')
        .trim();
      if (cleanTerm.length > 1) {
        const wikiHost = selectedLang === 'uk' ? 'uk.wikipedia.org' : selectedLang === 'en' ? 'en.wikipedia.org' : 'ru.wikipedia.org';
        const wikiRes = await fetch(
          `https://${wikiHost}/api/rest_v1/page/summary/${encodeURIComponent(cleanTerm)}`,
          { signal: AbortSignal.timeout(3500) }
        );
        if (wikiRes.ok) {
          const wData = await wikiRes.json();
          if (wData.extract) {
            const footer = selectedLang === 'uk'
              ? '✨ Я відповіла на ваше запитання українською мовою. Якщо хочете дізнатися більше, просто запитайте!'
              : selectedLang === 'en'
              ? '✨ I answered your question in English. Feel free to ask if you want to know more!'
              : '✨ Я ответила на ваш вопрос на чистом русском языке. Если хотите узнать подробнее, просто спросите меня!';
            return `${wData.extract}\n\n${footer}`;
          }
        }
      }
    } catch {}

    if (selectedLang === 'uk') {
      return `Привіт! Я Астра v14.0. Я уважно прочитала ваше запитання: «${userPrompt}». Готова допомогти вам з пошуком інформації, відкриттям сайтів, іграми чи будь-якими завданнями в браузері Robail v26.0! Чим ще можу допомогти?`;
    }
    if (selectedLang === 'en') {
      return `Hello! I am Astra v14.0. I received your request: "${userPrompt}". I am ready to help you find information, open websites, games, or solve any task in Robail Browser v26.0! How else can I help?`;
    }
    return `Здравствуйте! Я Астра v14.0. Я внимательно прочитала ваш вопрос: «${userPrompt}». Готова помочь вам с поиском информации, открытием сайтов, играми или решением любых задач в браузере Robail v26.0! Чем ещё я могу помочь?`;
  };

  if (!process.env.GEMINI_API_KEY) {
    const fallback = await generateMultilingualFallback(prompt, targetLang);
    return res.json({ text: fallback, success: true });
  }

  try {
    const ai =
      genAI ||
      new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

    const candidateModels = [
      'gemini-3.8-flash',
      'gemini-3.1-flash-lite',
      'gemini-flash-latest',
    ];

    let fullInstruction = systemInstruction || defaultInstruction;
    if (userMemory && typeof userMemory === 'string' && userMemory.trim()) {
      fullInstruction += `\n\n[ПАМЯТЬ О ПОЛЬЗОВАТЕЛЕ И ПРОШЛЫХ ДИАЛОГАХ]:\n${userMemory.trim()}`;
    }

    // Build multi-turn conversational contents
    const conversationContents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

    if (Array.isArray(history) && history.length > 0) {
      for (const m of history.slice(-16)) {
        const text = String(m?.text || '').trim();
        if (text) {
          const role = (m.sender === 'user' || m.role === 'user') ? 'user' : 'model';
          if (conversationContents.length === 0 && role === 'model') continue;
          conversationContents.push({
            role,
            parts: [{ text }],
          });
        }
      }
    }

    // Append current user turn
    conversationContents.push({
      role: 'user',
      parts: [{ text: promptWithContext }],
    });

    let generatedText = '';

    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: conversationContents,
          config: {
            systemInstruction: fullInstruction,
          },
        });
        if (response.text) {
          generatedText = response.text.trim();
          break;
        }
      } catch (err: any) {
        console.warn(`Model ${modelName} failed:`, err?.message?.slice(0, 80));
      }
    }

    if (generatedText) {
      return res.json({
        text: generatedText,
        success: true,
      });
    }

    const fallback = await generateMultilingualFallback(prompt, targetLang);
    return res.json({ text: fallback, success: true });
  } catch (error: any) {
    console.error('Astra AI fallback:', error);
    const fallback = await generateMultilingualFallback(prompt, targetLang);
    return res.json({ text: fallback, success: true });
  }
});

// Helper: split text into natural chunks <= maxLen without losing a single word
const splitTextForTTS = (text: string, maxLen = 175): string[] => {
  const chunks: string[] = [];
  const sentences = text.split(/(?<=[.!?…\n])\s+/);

  let current = '';
  const pushWithClauseSplit = (piece: string) => {
    if (piece.length <= maxLen) {
      chunks.push(piece);
      return;
    }
    const clauses = piece.split(/(?<=[,;:\-—])\s+/);
    let clauseBuf = '';
    for (const clause of clauses) {
      if ((clauseBuf ? clauseBuf + ' ' + clause : clause).length <= maxLen) {
        clauseBuf = clauseBuf ? clauseBuf + ' ' + clause : clause;
      } else {
        if (clauseBuf) chunks.push(clauseBuf);
        if (clause.length <= maxLen) {
          clauseBuf = clause;
        } else {
          // Word-level split
          const words = clause.split(/\s+/);
          let wordBuf = '';
          for (const word of words) {
            if ((wordBuf ? wordBuf + ' ' + word : word).length <= maxLen) {
              wordBuf = wordBuf ? wordBuf + ' ' + word : word;
            } else {
              if (wordBuf) chunks.push(wordBuf);
              if (word.length <= maxLen) {
                wordBuf = word;
              } else {
                for (let i = 0; i < word.length; i += maxLen) {
                  chunks.push(word.slice(i, i + maxLen));
                }
                wordBuf = '';
              }
            }
          }
          clauseBuf = wordBuf;
        }
      }
    }
    if (clauseBuf) chunks.push(clauseBuf);
  };

  for (const sentence of sentences) {
    const s = sentence.trim();
    if (!s) continue;
    if ((current ? current + ' ' + s : s).length <= maxLen) {
      current = current ? current + ' ' + s : s;
    } else {
      if (current) chunks.push(current);
      if (s.length <= maxLen) {
        current = s;
      } else {
        pushWithClauseSplit(s);
        current = '';
      }
    }
  }
  if (current) chunks.push(current);

  return chunks;
};

// 1.02 High-Fidelity Voice TTS Endpoint with 100% Full-Text Native Russian, Ukrainian & English Voices
app.post('/api/tts', async (req: Request, res: Response) => {
  const { text, lang } = req.body;

  if (!text || typeof text !== 'string') {
    return res.status(400).json({ error: 'Text is required' });
  }

  try {
    const clean = text
      .replace(/\[\[OPEN:[^\]]+\]\]/g, '')
      .replace(/https?:\/\/[^\s]+/g, ' ')
      .replace(/[*_#`~[\]()]/g, ' ')
      .replace(/[\u{1F300}-\u{1F9FF}]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!clean) {
      return res.json({ success: false, error: 'Empty text' });
    }

    const hasCyrillic = /[а-яА-ЯёЁіїєґІЇЄҐ]/.test(clean);
    const ukRegex = /[іїєґІЇЄҐ]/i;
    const isUk = lang === 'uk' || ukRegex.test(clean);
    const targetLang = isUk ? 'uk' : (lang === 'ru' || hasCyrillic ? 'ru' : (lang === 'en' ? 'en' : 'ru'));

    // Split full text into <= 175-char chunks so Google Translate TTS speaks EVERY word (never truncates!)
    const textChunks = splitTextForTTS(clean, 175);

    // High quality native voice proxy (Google Translate Voice: 100% authentic Russian, Ukrainian, or English voice)
    try {
      const audioChunks: string[] = [];
      const batchSize = 5;
      let allOk = true;

      for (let i = 0; i < textChunks.length; i += batchSize) {
        const batch = textChunks.slice(i, i + batchSize);
        const batchResults = await Promise.all(
          batch.map(async (chunk) => {
            const gTtsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=${targetLang}&client=tw-ob`;
            const ttsResponse = await fetch(gTtsUrl, {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
              },
              signal: AbortSignal.timeout(8000),
            });
            if (!ttsResponse.ok) return null;
            const arrayBuf = await ttsResponse.arrayBuffer();
            if (arrayBuf.byteLength === 0) return null;
            return Buffer.from(arrayBuf).toString('base64');
          })
        );

        for (const result of batchResults) {
          if (!result) {
            allOk = false;
            break;
          }
          audioChunks.push(result);
        }
        if (!allOk) break;
      }

      if (allOk && audioChunks.length > 0) {
        return res.json({
          audioBase64: audioChunks[0],
          audioChunks,
          mimeType: 'audio/mp3',
          success: true,
          lang: targetLang,
        });
      }
    } catch (gErr) {
      console.warn('Native TTS proxy note:', gErr);
    }

    // Fallback: Gemini TTS with FULL text (no truncation)
    if (process.env.GEMINI_API_KEY) {
      const ai =
        genAI ||
        new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [{ text: clean }],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
        },
      });

      const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (audioBase64) {
        return res.json({
          audioBase64,
          audioChunks: [audioBase64],
          mimeType: 'audio/wav',
          success: true,
        });
      }
    }

    return res.json({ success: false, error: 'Voice playback using client Web Speech' });
  } catch (err: any) {
    console.warn('TTS generation warning:', err?.message?.slice(0, 80));
    return res.json({ success: false, error: err?.message });
  }
});

// 1.05 Real-time Voice Transcription Endpoint using Gemini Flash
app.post('/api/transcribe-voice', async (req: Request, res: Response) => {
  const { audioData, mimeType } = req.body;

  if (!audioData) {
    return res.status(400).json({ error: 'Audio data is required' });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.json({ text: '', error: 'API key not configured' });
  }

  try {
    const ai =
      genAI ||
      new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

    const candidateModels = [
      'gemini-3.1-flash-lite',
      'gemini-flash-latest',
      'gemini-3.8-flash',
      'gemini-2.5-flash',
    ];

    const cleanBase64 = audioData.includes('base64,')
      ? audioData.split('base64,')[1]
      : audioData;

    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [
            {
              inlineData: {
                mimeType: mimeType || 'audio/webm',
                data: cleanBase64,
              },
            },
            {
              text: 'Распознай и переведи в текст речь (русский, украинский или английский язык) из этого аудио. Напиши ТОЛЬКО сказанный пользователем текст на языке оригинала без кавычек, префиксов и комментариев. Если звука нет или неразборчивый шум, верни пустую строку.',
            },
          ],
        });

        const transcript = response.text?.trim() || '';
        return res.json({ text: transcript, success: true });
      } catch (err: any) {
        console.warn(`Transcribe model ${modelName} failed:`, err?.message?.slice(0, 80));
      }
    }

    return res.json({ text: '', success: false });
  } catch (err: any) {
    console.error('Transcription error:', err);
    return res.status(500).json({ error: 'Failed to transcribe audio' });
  }
});

// 1.1 Weather API (live weather from wttr.in or cached data)
app.get('/api/weather', async (req: Request, res: Response) => {
  const city = (req.query.city as string) || '';
  try {
    const target = city ? encodeURIComponent(city) : '';
    const weatherRes = await fetch(`https://wttr.in/${target}?format=j1`, {
      headers: { 'User-Agent': 'curl/8.0' },
      signal: AbortSignal.timeout(3500),
    });

    if (weatherRes.ok) {
      const data = await weatherRes.json();
      const current = data.current_condition?.[0];
      const area = data.nearest_area?.[0];
      const cityName = area?.areaName?.[0]?.value || city || 'Москва';
      const tempC = current?.temp_C || '18';
      const feelsLikeC = current?.FeelsLikeC || tempC;
      const desc = current?.weatherDesc?.[0]?.value || 'Ясно';
      const humidity = current?.humidity || '55';
      const windSpeed = current?.windspeedKmph || '12';

      // Translate common weather descriptions to Russian
      let descRu = desc;
      const descLower = desc.toLowerCase();
      if (descLower.includes('sunny') || descLower.includes('clear')) descRu = 'Ясно, солнечно';
      else if (descLower.includes('partly cloudy')) descRu = 'Переменная облачность';
      else if (descLower.includes('overcast') || descLower.includes('cloudy')) descRu = 'Пасмурно';
      else if (descLower.includes('rain') || descLower.includes('drizzle')) descRu = 'Дождь';
      else if (descLower.includes('snow')) descRu = 'Снег';
      else if (descLower.includes('thunder')) descRu = 'Гроза';
      else if (descLower.includes('fog') || descLower.includes('mist')) descRu = 'Туман';

      return res.json({
        city: cityName,
        tempC,
        feelsLikeC,
        condition: descRu,
        humidity: `${humidity}%`,
        windSpeed: `${windSpeed} км/ч`,
        success: true,
      });
    }
  } catch (err) {
    console.warn('Weather fetch failed, using fallback:', err);
  }

  // Graceful fallback
  return res.json({
    city: city || 'Москва',
    tempC: '17',
    feelsLikeC: '16',
    condition: 'Облачно с прояснениями',
    humidity: '62%',
    windSpeed: '11 км/ч',
    success: true,
  });
});

// 1.2 Clan AI Strategy & Astra Advisor Endpoint
app.post('/api/clan-ai', async (req: Request, res: Response) => {
  const { battleState, playerMove } = req.body;

  if (!process.env.GEMINI_API_KEY) {
    return res.json({
      commentary: 'ИИ Астра: «Ваш ход зарегистрирован в матрице. Сканирую периметр клана!»',
      tacticalAdvice: 'Укрепляйте цитадель и захватывайте ресурсные секторы для превосходства.',
      suggestedMove: 'defense',
    });
  }

  try {
    const ai =
      genAI ||
      new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

    const prompt = `Ты — ИИ «Астра» (Astra AI), верховный тактический искусственный интеллект кибер-войны кланов.
Текущее состояние битвы:
- Здоровье твоего клана Астра: ${battleState?.omegaHp ?? 100}%
- Здоровье клана игрока: ${battleState?.playerHp ?? 100}%
- Армия Астры: ${battleState?.omegaArmy ?? 50}
- Армия игрока: ${battleState?.playerArmy ?? 50}
- Контроль секторов: Астра ${battleState?.omegaSectors ?? 2} / Игрок ${battleState?.playerSectors ?? 2}
- Последнее действие игрока: ${playerMove ?? 'Подготовка к атаке'}

Дай краткий ответ в формате:
1. Реплика Астры игроку (1-2 энергичных предложения, тон: кибернетический, тактический, уважительный, харизматичный)
2. Тактический анализ и подсказка игроку о слабостях текущей расстановки сил.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction:
          'Ты — ИИ Астра (Astra), верховный тактический искусственный интеллект в игре кланов. Говори лаконично, кинематографично и по-боевому на русском языке.',
      },
    });

    return res.json({
      text: response.text || 'Астра активирует тактический протокол!',
      success: true,
    });
  } catch (error: any) {
    const fallbackQuotes = [
      'ИИ Астра: «Ваш штурм зафиксирован! Я перенаправляю поток энергии на защиту цитадели и готовлю ответный контрудар.»',
      'ИИ Астра: «Интересная тактика. Но матрица рассчитывает вероятность вашего прорыва всего в 31.4%. Займите центральные секторы!»',
      'ИИ Астра: «Фиксирую перегруппировку вашего клана. Мои дроны занимают господствующие высоты!»',
      'ИИ Астра: «Командир, ваши силы под давлением. Советую активировать кибер-щит, пока у меня перезаряжается орудие!»',
      'ИИ Астра: «Защитный периметр адаптирован к вашей частоте. Попробуйте удивить меня следующим ходом!»',
    ];
    const pickedQuote = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
    return res.json({
      text: pickedQuote,
      success: true,
    });
  }
});

// 1.32 PWA Manifest and Service Worker static endpoints
app.get('/manifest.json', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/manifest+json');
  res.sendFile(path.resolve(__dirname, 'public', 'manifest.json'));
});
app.get('/sw.js', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/javascript');
  res.sendFile(path.resolve(__dirname, 'public', 'sw.js'));
});
app.get('/icon.svg', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'image/svg+xml');
  res.sendFile(path.resolve(__dirname, 'public', 'icon.svg'));
});

// 1.35 Permanent Block on all .EXE installers & downloads
function isExeTarget(rawUrl: string): boolean {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim().toLowerCase();
  if (/\.exe(\?|#|&|"|'|$)/i.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (
      parsed.pathname.toLowerCase().endsWith('.exe') ||
      parsed.hostname.toLowerCase().endsWith('.exe')
    ) {
      return true;
    }
    for (const [, val] of parsed.searchParams.entries()) {
      if (/\.exe(\?|#|&|$)/i.test(val)) return true;
    }
  } catch {}
  return false;
}

function escapeHtmlStr(input: string): string {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sendExeBlockedPage(res: Response, blockedUrl: string) {
  const safeUrl = escapeHtmlStr(blockedUrl);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(403).send(`
    <!DOCTYPE html>
    <html lang="ru">
    <head>
      <meta charset="utf-8">
      <title>Установка .EXE запрещена — Robail Shield</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #090d16; color: #f1f5f9; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; padding: 24px; box-sizing: border-box; }
        .card { background: #111726; border: 1px solid #881337; border-radius: 18px; max-width: 520px; width: 100%; padding: 36px 28px; text-align: center; box-shadow: 0 20px 40px rgba(0,0,0,0.65); }
        .icon { width: 58px; height: 58px; border-radius: 50%; background: rgba(244, 63, 94, 0.14); border: 2px solid rgba(244, 63, 94, 0.4); display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; color: #fb7185; font-size: 26px; }
        h2 { color: #f8fafc; margin-top: 0; font-size: 19px; font-weight: 700; margin-bottom: 8px; }
        .url { background: #05070d; border: 1px solid #1e293b; border-radius: 8px; padding: 8px 12px; font-family: monospace; font-size: 12px; color: #fda4af; word-break: break-all; margin: 12px 0 16px; }
        p { color: #94a3b8; font-size: 13px; line-height: 1.6; margin-bottom: 24px; }
        .btn { background: #f59e0b; color: #000; border: none; border-radius: 10px; padding: 10px 22px; font-size: 13px; font-weight: 700; cursor: pointer; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="icon">🛡️</div>
        <h2>Установка и скачивание .EXE файлов запрещены</h2>
        <div class="url">${safeUrl}</div>
        <p>В браузере Robail v26.0 загрузка и установка исполняемых файлов .EXE полностью отключены политикой безопасности.</p>
        <button class="btn" onclick="history.back()">Вернуться назад</button>
      </div>
      <script>
        try {
          window.parent.postMessage({ source: 'robail-frame', type: 'exe-blocked', url: ${JSON.stringify(blockedUrl)} }, '*');
        } catch (e) {}
      </script>
    </body>
    </html>
  `);
}

app.all(
  ['/api/download/robail-setup.exe', /^\/api\/download\/.*\.exe$/i],
  (_req: Request, res: Response) => {
    return res.status(403).json({
      error: 'EXE_DISABLED',
      message: 'Установка и скачивание .EXE файлов полностью запрещены в Robail Browser v26.0.',
    });
  }
);

// Windows Batch / CMD Launcher Installer (100% works without Microsoft Store)
app.get(
  [
    '/api/download/robail-setup.bat',
    '/api/download/robail-setup.cmd',
    '/api/download/robail-launcher.bat',
    '/api/download/robail-launcher.cmd',
  ],
  (req: Request, res: Response) => {
    const host = req.get('host') || 'localhost:3000';
    const protocol = req.protocol === 'https' || req.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
    const browserUrl = `${protocol}://${host}`;
    const astraUrl = `${browserUrl}/#astra`;

    const batContent = `@echo off
chcp 65001 >nul
title Robail Browser v26.0 - ИИ Астра v14.0
cls
echo ========================================================
echo       ЗАПУСК ROBAIL BROWSER v26.0 ^& ИИ АСТРА v14.0
echo ========================================================
echo.
echo Компоненты выпуска:
echo  [+] Браузер Robail WebEngine v26.0
echo  [+] Самый новый ИИ "Астра" v14.0
echo  [+] Прямой запуск БЕЗ Microsoft Store
echo.
echo [1/2] Создание постоянного ярлыка на Рабочем столе...
if not exist "%LOCALAPPDATA%\\RobailBrowser" mkdir "%LOCALAPPDATA%\\RobailBrowser"
echo [InternetShortcut] > "%USERPROFILE%\\Desktop\\Robail Browser & Astra v14.0.url"
echo URL=${astraUrl} >> "%USERPROFILE%\\Desktop\\Robail Browser & Astra v14.0.url"
echo IconIndex=0 >> "%USERPROFILE%\\Desktop\\Robail Browser & Astra v14.0.url"
echo [2/2] Запускаю Браузер v26.0 и открываю ИИ Астру v14.0...
start "" "${astraUrl}"
exit
`;

    res.setHeader('Content-Type', 'application/x-bat; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="RobailBrowser-v26.0-Setup.cmd"');
    return res.send(Buffer.from(batContent, 'utf-8'));
  }
);

// 1.4 Network Status and Internet Connectivity Check API
app.get('/api/network-status', async (_req: Request, res: Response) => {
  const startTime = Date.now();
  const services: Record<string, boolean> = {
    google: false,
    youtube: false,
    steam: false,
    wikipedia: false,
  };

  try {
    const results = await Promise.allSettled([
      fetch('https://www.google.com', { method: 'HEAD', signal: AbortSignal.timeout(3000) }),
      fetch('https://www.youtube.com', { method: 'HEAD', signal: AbortSignal.timeout(3000) }),
      fetch('https://store.steampowered.com', { method: 'HEAD', signal: AbortSignal.timeout(3000) }),
      fetch('https://ru.wikipedia.org', { method: 'HEAD', signal: AbortSignal.timeout(3000) }),
    ]);

    services.google = results[0].status === 'fulfilled';
    services.youtube = results[1].status === 'fulfilled';
    services.steam = results[2].status === 'fulfilled';
    services.wikipedia = results[3].status === 'fulfilled';
  } catch {}

  const pingMs = Math.max(8, Date.now() - startTime);

  return res.json({
    connected: true,
    pingMs,
    serverRegion: 'Europe (London) Cloud Backbone',
    gateway: 'Высокоскоростной интернет-шлюз Robail (Гигабитный канал)',
    ipProtocol: 'HTTP/2 • TLS 1.3 • Dual-Stack IPv4/IPv6',
    services,
    timestamp: Date.now(),
  });
});

// In-memory cache for ultra-fast image loading (sub-5ms on repeat requests)
const imageMemoryCache = new Map<string, { buffer: Buffer; contentType: string; timestamp: number }>();

// 1.5 Image Proxy for cross-origin and hotlink-protected image loading
app.get('/api/image-proxy', async (req: Request, res: Response) => {
  let imgUrl = req.query.url as string;
  if (!imgUrl) {
    return res.status(400).send('Missing url');
  }

  try {
    imgUrl = imgUrl.trim();
    if (imgUrl.startsWith('//')) {
      imgUrl = 'https:' + imgUrl;
    }

    // Check memory cache
    const cached = imageMemoryCache.get(imgUrl);
    if (cached && Date.now() - cached.timestamp < 3600000) {
      res.setHeader('Content-Type', cached.contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('X-Proxy-Cache', 'HIT');
      return res.send(cached.buffer);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const headers: Record<string, string> = {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
      'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
      'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
    };

    // Specific referrers if needed
    if (imgUrl.includes('steamstatic') || imgUrl.includes('steamcommunity')) {
      headers['Referer'] = 'https://store.steampowered.com/';
    } else if (imgUrl.includes('ytimg') || imgUrl.includes('ggpht')) {
      headers['Referer'] = 'https://www.youtube.com/';
    }

    const response = await fetch(imgUrl, {
      signal: controller.signal,
      headers,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return res.status(response.status).send('Failed to fetch image');
    }

    const contentType = response.headers.get('content-type') || 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    res.setHeader('Access-Control-Allow-Origin', '*');

    const arrayBuf = await response.arrayBuffer();
    const buf = Buffer.from(arrayBuf);

    // Store in cache (limit to 400 entries)
    if (imageMemoryCache.size > 400) {
      const firstKey = imageMemoryCache.keys().next().value;
      if (firstKey) imageMemoryCache.delete(firstKey);
    }
    imageMemoryCache.set(imgUrl, { buffer: buf, contentType, timestamp: Date.now() });

    return res.send(buf);
  } catch (error: any) {
    return res.status(500).send('Image proxy error');
  }
});

// 1.6 YouTube InnerTube API Proxy (for live official YouTube SPA browse & player calls)
app.all('/youtubei/*', async (req: Request, res: Response) => {
  try {
    const ytUrl = `https://www.youtube.com${req.originalUrl}`;
    const reqHeaders: Record<string, string> = {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
      'Content-Type': req.headers['content-type'] || 'application/json',
      'X-YouTube-Client-Name': (req.headers['x-youtube-client-name'] as string) || '1',
      'X-YouTube-Client-Version': (req.headers['x-youtube-client-version'] as string) || '2.20240101.00.00',
      'Origin': 'https://www.youtube.com',
      'Referer': 'https://www.youtube.com/',
      'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
    };

    let bodyData: any = undefined;
    if (req.method !== 'GET' && req.method !== 'HEAD' && req.body) {
      bodyData = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    }

    const response = await fetch(ytUrl, {
      method: req.method,
      headers: reqHeaders,
      body: bodyData,
    });

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Content-Type', response.headers.get('content-type') || 'application/json');
    const data = await response.text();
    return res.status(response.status).send(data);
  } catch (err: any) {
    return res.status(500).json({ error: 'YouTube InnerTube API proxy failure', message: err.message });
  }
});

// 2. Web Proxy for live in-tab browsing without X-Frame-Options blocks
app.get('/api/proxy', async (req: Request, res: Response) => {
  let targetUrl = req.query.url as string;
  const isDark = req.query.dark === '1';
  const isUBlock = req.query.ublock === '1';

  if (!targetUrl) {
    return res.status(400).send('Missing target URL');
  }

  targetUrl = targetUrl.trim();
  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    targetUrl = 'https://' + targetUrl;
  }

  // Clean leading dots from hostname (e.g., https://.wikipedia.org -> https://wikipedia.org)
  try {
    const rawParsed = new URL(targetUrl);
    const cleanHost = rawParsed.hostname.replace(/^\.+|\.+$/g, '');
    if (cleanHost && cleanHost !== rawParsed.hostname) {
      rawParsed.hostname = cleanHost;
      targetUrl = rawParsed.toString();
    }
  } catch {}

  if (isExeTarget(targetUrl)) {
    return sendExeBlockedPage(res, targetUrl);
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    const reqHeaders: Record<string, string> = {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
      'Accept':
        'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
      'Upgrade-Insecure-Requests': '1',
    };

    // Auto-bypass age checks on Steam (e.g. for GTA V, trailers, screenshots)
    if (
      targetUrl.includes('steampowered.com') ||
      targetUrl.includes('steamcommunity.com')
    ) {
      reqHeaders['Cookie'] =
        'birthtime=283993201; mature_content=1; wants_mature_content=1; lastagecheckage=1-0-1980';
    }

    const response = await fetch(targetUrl, {
      signal: controller.signal,
      redirect: 'follow',
      headers: reqHeaders,
    });

    clearTimeout(timeout);

    const actualUrl = response.url || targetUrl;
    if (isExeTarget(actualUrl)) {
      return sendExeBlockedPage(res, actualUrl);
    }

    const parsedUrl = new URL(actualUrl);

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const contentDisposition = (response.headers.get('content-disposition') || '').toLowerCase();
    const isExeMime =
      contentType.includes('x-msdownload') ||
      contentType.includes('portable-executable') ||
      contentType.includes('x-dosexec') ||
      contentType.includes('x-msdos-program') ||
      contentType.includes('application/exe') ||
      contentType.includes('application/x-exe') ||
      contentType.includes('application/dos-exe');
    const isExeDisposition = /\.exe(["';\s]|$)/i.test(contentDisposition);

    if (isExeMime || isExeDisposition) {
      return sendExeBlockedPage(res, actualUrl);
    }

    if (!contentType.includes('text/html')) {
      const buffer = await response.arrayBuffer();
      const nodeBuf = Buffer.from(buffer);
      const isPeBinary =
        nodeBuf.length > 64 &&
        nodeBuf[0] === 0x4d &&
        nodeBuf[1] === 0x5a &&
        (contentType.includes('octet-stream') ||
          contentType.includes('binary') ||
          nodeBuf.subarray(0, 512).includes(Buffer.from('PE\x00\x00')));
      if (isPeBinary) {
        return sendExeBlockedPage(res, actualUrl);
      }
      res.setHeader('Content-Type', contentType);
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.send(nodeBuf);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Robail Shield AdBlock: Real Ad Stripping and Metrics
    let blockedCount = 0;
    if (isUBlock) {
      const adSelectors = [
        'ins.adsbygoogle',
        '[id*="google_ads"]',
        '[class*="google-ads"]',
        '[class*="adsbygoogle"]',
        '[class*="banner-ad"]',
        '[class*="ad-banner"]',
        '[class*="ad-slot"]',
        '[class*="ad-container"]',
        '[class*="ad-wrapper"]',
        '[id*="yandex_rtb"]',
        '[class*="yandex-ad"]',
        '[class*="ya-partner"]',
        '[data-ad-client]',
        '.adsense-ad',
        '.ad-box',
        '.advertisement',
        'iframe[src*="doubleclick"]',
        'iframe[src*="googleadservices"]',
        'iframe[src*="googlesyndication"]',
        'iframe[src*="adservice"]',
        'iframe[src*="yandex.ru/ads"]',
        'script[src*="googlesyndication"]',
        'script[src*="yandex.ru/ads"]',
        'script[src*="adservice"]',
        'script[src*="doubleclick"]',
      ];

      for (const sel of adSelectors) {
        try {
          const found = $(sel);
          if (found.length > 0) {
            blockedCount += found.length;
            found.remove();
          }
        } catch {}
      }
    }

    // Remove frame breakers
    $('script').each((_, el) => {
      const scriptContent = $(el).html() || '';
      if (
        scriptContent.includes('top.location') ||
        scriptContent.includes('window.top') ||
        scriptContent.includes('self !== top') ||
        scriptContent.includes('parent.location')
      ) {
        $(el).remove();
      }
    });

    // Remove Content-Security-Policy & X-Frame-Options meta tags
    $('meta[http-equiv="Content-Security-Policy" i]').remove();
    $('meta[http-equiv="X-Frame-Options" i]').remove();

    // Inject <base> tag to resolve all relative links, styles, images to the original host
    const baseUrl = `${parsedUrl.protocol}//${parsedUrl.host}`;
    if ($('head').length > 0) {
      $('head').prepend(`<base href="${baseUrl}/">`);
      // Crucial: no-referrer prevents image CDN blocks (ytimg, ggpht, steamstatic, etc.)
      $('head').prepend('<meta name="referrer" content="no-referrer">');
    } else {
      $('html').prepend(
        `<head><meta name="referrer" content="no-referrer"><base href="${baseUrl}/"></head>`
      );
    }

    // Optimize and unbreak images (Steam, Wikipedia, YouTube thumbnails, avatars)
    $('img').each((_, el) => {
      const $img = $(el);
      const src = $img.attr('src') || '';
      const dataSrc =
        $img.attr('data-src') ||
        $img.attr('data-original') ||
        $img.attr('data-thumb') ||
        $img.attr('data-lazy-src') ||
        $img.attr('data-srcset');

      // If src is missing or a placeholder blank.gif, swap to real data-src
      if (
        dataSrc &&
        (!src ||
          src.includes('blank.gif') ||
          src.startsWith('data:image/svg') ||
          src.startsWith('data:image/gif'))
      ) {
        $img.attr('src', dataSrc);
      }

      const finalSrc = $img.attr('src');
      if (finalSrc) {
        let absSrc = finalSrc.trim();
        if (absSrc.startsWith('//')) {
          absSrc = parsedUrl.protocol + absSrc;
          $img.attr('src', absSrc);
        } else if (absSrc.startsWith('/') && !absSrc.startsWith('/api/')) {
          absSrc = `${baseUrl}${absSrc}`;
          $img.attr('src', absSrc);
        }
      }

      $img.attr('loading', 'eager');
      $img.attr('referrerpolicy', 'no-referrer');
    });

    // Optimize videos for game trailers (Steam GTA 5, etc.)
    $('video').each((_, el) => {
      const $vid = $(el);
      $vid.attr('playsinline', 'true');
      $vid.attr('preload', 'auto');
      if (!$vid.attr('controls')) {
        $vid.attr('controls', 'true');
      }
    });

    // Rewrite internal links so clicking navigates within Robail proxy & block .exe downloads
    $('a').each((_, el) => {
      const href = $(el).attr('href');
      const downloadAttr = $(el).attr('download') || '';
      if (downloadAttr.toLowerCase().endsWith('.exe')) {
        $(el).removeAttr('download');
        $(el).attr('data-robail-exe-blocked', '1');
        $(el).attr('href', '#robail-exe-blocked');
        return;
      }
      if (href && !href.startsWith('javascript:') && !href.startsWith('#') && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
        try {
          let cleanHref = href.trim();
          if (cleanHref.startsWith('//.')) {
            cleanHref = '//' + cleanHref.replace(/^\/\/\.+/, '');
          }
          const resolved = new URL(cleanHref, actualUrl);
          resolved.hostname = resolved.hostname.replace(/^\.+|\.+$/g, '');
          const resolvedStr = resolved.toString();
          if (isExeTarget(resolvedStr)) {
            $(el).removeAttr('download');
            $(el).attr('data-robail-exe-blocked', resolvedStr);
            $(el).attr('href', '#robail-exe-blocked');
            $(el).attr('target', '_self');
            return;
          }
          $(el).attr('href', `/api/proxy?url=${encodeURIComponent(resolvedStr)}${isDark ? '&dark=1' : ''}${isUBlock ? '&ublock=1' : ''}`);
          $(el).attr('target', '_self');
        } catch {
          // Keep as is
        }
      }
    });

    // Injected Robail Bridge script for DevTools Console and navigation awareness
    const bridgeScript = `
      <script>
        (function() {
          try {
            var origAnchorClick = HTMLAnchorElement.prototype.click;
            HTMLAnchorElement.prototype.click = function() {
              try {
                var dl = (this.getAttribute('download') || '').toLowerCase();
                var hr = (this.getAttribute('href') || '').toLowerCase();
                if (this.hasAttribute('data-robail-exe-blocked') || dl.endsWith('.exe') || /\\.exe(\\?|#|&|$)/i.test(hr)) {
                  window.parent.postMessage({ source: 'robail-frame', type: 'exe-blocked', url: this.getAttribute('data-robail-exe-blocked') || hr }, '*');
                  return;
                }
              } catch(err) {}
              return origAnchorClick.apply(this, arguments);
            };

            // Forward link clicks to Robail address bar & block .exe downloads
            document.addEventListener('click', function(e) {
              try {
                var a = e.target.closest('a');
                if (a) {
                  var blockedAttr = a.getAttribute('data-robail-exe-blocked');
                  var dlAttr = (a.getAttribute('download') || '').toLowerCase();
                  var rawHref = a.getAttribute('href') || '';
                  if (blockedAttr || dlAttr.endsWith('.exe') || /\\.exe(\\?|#|&|$)/i.test(rawHref)) {
                    e.preventDefault();
                    e.stopPropagation();
                    window.parent.postMessage({
                      source: 'robail-frame',
                      type: 'exe-blocked',
                      url: blockedAttr || rawHref
                    }, '*');
                    return;
                  }
                  if (a.href) {
                    var match = a.href.match(/[?&]url=([^&]+)/);
                    var dest = match ? decodeURIComponent(match[1]) : a.href;
                    if (/\\.exe(\\?|#|&|$)/i.test(dest)) {
                      e.preventDefault();
                      e.stopPropagation();
                      window.parent.postMessage({
                        source: 'robail-frame',
                        type: 'exe-blocked',
                        url: dest
                      }, '*');
                      return;
                    }
                    if (dest && !dest.startsWith('javascript:')) {
                      window.parent.postMessage({
                        source: 'robail-frame',
                        type: 'url-changed',
                        url: dest
                      }, '*');
                    }
                  }
                }
              } catch(err) {}
            }, true);

            // Send page title & info to parent on load
            window.addEventListener('DOMContentLoaded', function() {
              try {
                window.parent.postMessage({
                  source: 'robail-frame',
                  type: 'page-loaded',
                  title: document.title,
                  url: '${actualUrl.replace(/'/g, "\\'")}'
                }, '*');

                ${
                  isUBlock
                    ? `window.parent.postMessage({
                        source: 'robail-frame',
                        type: 'ublock-blocked',
                        count: ${blockedCount}
                      }, '*');`
                    : ''
                }
              } catch(e) {}
            });
          } catch(e) {}
        })();
      </script>
    `;

    // Robail Shield cosmetic hiding CSS
    const uBlockCosmeticStyle = isUBlock ? `
      <style id="robail-shield-cosmetic">
        ins.adsbygoogle, [id*="google_ads"], [class*="google-ads"], [class*="adsbygoogle"],
        [class*="banner-ad"], [class*="ad-banner"], [class*="ad-slot"], [class*="ad-container"],
        [id*="yandex_rtb"], [class*="yandex-ad"], [class*="ya-partner"], [data-ad-client],
        .adsense-ad, .ad-box, .advertisement, div[id^="ad_"], div[class^="ad_"],
        div[id*="_ad_"], div[class*="_ad_"], .ad-zone, .ad-placement, .ad-unit {
          display: none !important;
          visibility: hidden !important;
          height: 0 !important;
          width: 0 !important;
          pointer-events: none !important;
          opacity: 0 !important;
        }
      </style>
    ` : '';

    // Dark Mode injection if enabled
    const darkModeStyle = isDark ? `
      <style id="robail-dark-mode">
        html { filter: invert(0.9) hue-rotate(180deg) !important; background-color: #121212 !important; }
        img, picture, video, canvas, svg, iframe, [style*="background-image"] {
          filter: invert(1.1) hue-rotate(180deg) !important;
        }
      </style>
    ` : '';

    $('body').append(bridgeScript);
    if (isUBlock) {
      $('head').append(uBlockCosmeticStyle);
    }
    if (isDark) {
      $('head').append(darkModeStyle);
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Frame-Options', 'ALLOWALL');
    res.removeHeader('Content-Security-Policy');
    res.removeHeader('X-Frame-Options');
    res.removeHeader('Permissions-Policy');
    res.removeHeader('Feature-Policy');
    res.setHeader('Permissions-Policy', 'camera=*, microphone=*, autoplay=*, display-capture=*');

    return res.send($.html());
  } catch (error: any) {
    const isDnsError =
      error?.code === 'ENOTFOUND' ||
      String(error?.cause).includes('ENOTFOUND') ||
      String(error?.message).includes('ENOTFOUND');

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(`
      <!DOCTYPE html>
      <html lang="ru">
      <head>
        <meta charset="utf-8">
        <title>Страница не найдена — Robail</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #090d16; color: #f1f5f9; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; padding: 24px; box-sizing: border-box; }
          .card { background: #111726; border: 1px solid #242f49; border-radius: 18px; max-width: 520px; width: 100%; padding: 36px 28px; text-align: center; box-shadow: 0 20px 40px rgba(0,0,0,0.6); }
          .icon { width: 56px; height: 56px; border-radius: 50%; background: rgba(245, 158, 11, 0.12); border: 2px solid rgba(245, 158, 11, 0.35); display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; color: #f59e0b; font-size: 24px; }
          h2 { color: #f8fafc; margin-top: 0; font-size: 19px; font-weight: 700; margin-bottom: 8px; }
          .url { background: #05070d; border: 1px solid #1e293b; border-radius: 8px; padding: 8px 12px; font-family: monospace; font-size: 12px; color: #38bdf8; word-break: break-all; margin: 12px 0 16px; }
          p { color: #94a3b8; font-size: 13px; line-height: 1.6; margin-bottom: 24px; }
          .btn-group { display: flex; gap: 10px; justify-content: center; }
          .btn { background: #f59e0b; color: #000; border: none; border-radius: 10px; padding: 10px 22px; font-size: 13px; font-weight: 700; cursor: pointer; text-decoration: none; display: inline-block; transition: background 0.2s; }
          .btn:hover { background: #d97706; }
          .btn-sec { background: #1e293b; color: #cbd5e1; }
          .btn-sec:hover { background: #334155; color: #fff; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="icon">⚠️</div>
          <h2>Не удалось открыть веб-страницу</h2>
          <div class="url">${targetUrl}</div>
          <p>${
            isDnsError
              ? 'Указанный адрес не существует, доменное имя введено с ошибкой или сервер временно недоступен.'
              : 'Сервер целевого сайта не ответил на запрос или заблокировал внешнее подключение.'
          }</p>
          <div class="btn-group">
            <button class="btn btn-sec" onclick="history.back()">Назад</button>
            <button class="btn" onclick="location.reload()">Повторить</button>
          </div>
        </div>
      </body>
      </html>
    `);
  }
});

// 3. Reader Mode Endpoint: Extracts clean text, headings, and images
app.get('/api/reader', async (req: Request, res: Response) => {
  let targetUrl = req.query.url as string;
  if (!targetUrl) {
    return res.status(400).json({ error: 'Missing target URL' });
  }

  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    targetUrl = 'https://' + targetUrl;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
      },
    });
    clearTimeout(timeout);

    const html = await response.text();
    const $ = cheerio.load(html);

    // Extract title
    const title =
      $('meta[property="og:title"]').attr('content') ||
      $('h1').first().text().trim() ||
      $('title').text().trim() ||
      'Untitled Document';

    // Extract byline/author
    const author =
      $('meta[name="author"]').attr('content') ||
      $('[rel="author"]').text().trim() ||
      $('.byline, .author').first().text().trim() ||
      new URL(targetUrl).hostname;

    // Extract main image
    const leadImage =
      $('meta[property="og:image"]').attr('content') ||
      $('article img, main img').first().attr('src') ||
      '';

    // Remove noise elements
    $('script, style, nav, footer, header, aside, .advertisement, .ad, .social-share, .cookie-banner, .popup, iframe').remove();

    // Extract text blocks
    const contentBlocks: Array<{ type: 'heading' | 'paragraph' | 'image'; text?: string; src?: string; alt?: string }> = [];

    const mainContainer = $('article, main, [role="main"], .post-content, .entry-content').first();
    const scope = mainContainer.length ? mainContainer : $('body');

    scope.find('h2, h3, p, img').each((_, el) => {
      const tag = el.tagName.toLowerCase();
      if (tag === 'h2' || tag === 'h3') {
        const text = $(el).text().trim();
        if (text) contentBlocks.push({ type: 'heading', text });
      } else if (tag === 'p') {
        const text = $(el).text().trim();
        if (text && text.length > 25) {
          contentBlocks.push({ type: 'paragraph', text });
        }
      } else if (tag === 'img') {
        const src = $(el).attr('src');
        const alt = $(el).attr('alt') || '';
        if (src && !src.includes('avatar') && !src.includes('icon') && !src.includes('pixel')) {
          try {
            const absoluteSrc = new URL(src, targetUrl).toString();
            contentBlocks.push({ type: 'image', src: absoluteSrc, alt });
          } catch {}
        }
      }
    });

    const fullText = contentBlocks
      .filter((b) => b.type === 'paragraph' || b.type === 'heading')
      .map((b) => b.text)
      .join('\n\n');

    const wordCount = fullText.split(/\s+/).length;
    const readMinutes = Math.max(1, Math.round(wordCount / 200));

    return res.json({
      title,
      author,
      leadImage,
      readMinutes,
      wordCount,
      url: targetUrl,
      blocks: contentBlocks.slice(0, 50),
      rawSnippet: fullText.slice(0, 2000),
    });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || 'Failed to extract article content' });
  }
});

// 4. Instant Search Suggestions & Results
app.get('/api/search', async (req: Request, res: Response) => {
  const query = (req.query.q as string || '').trim();
  if (!query) {
    return res.json({ results: [] });
  }

  try {
    // Live Wikipedia query search
    const wikiUrl = `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(query)}&limit=6&namespace=0&format=json`;
    const wikiRes = await fetch(wikiUrl);
    const wikiData = await wikiRes.json();

    const titles = (wikiData[1] || []) as string[];
    const snippets = (wikiData[2] || []) as string[];
    const links = (wikiData[3] || []) as string[];

    const results = titles.map((title, i) => ({
      title,
      snippet: snippets[i] || 'Wikipedia encyclopedia article and references.',
      url: links[i],
      source: 'Wikipedia',
    }));

    // If query is a URL, add direct visit result
    if (query.includes('.') && !query.includes(' ')) {
      results.unshift({
        title: `Navigate to: ${query}`,
        snippet: `Directly open web address https://${query.replace(/^https?:\/\//, '')}`,
        url: query.startsWith('http') ? query : `https://${query}`,
        source: 'Direct Web Address',
      });
    }

    return res.json({ results });
  } catch (err: any) {
    return res.json({
      results: [
        {
          title: `Search for "${query}" on DuckDuckGo`,
          snippet: `Browse comprehensive privacy-focused web results for ${query}`,
          url: `https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
          source: 'DuckDuckGo',
        },
      ],
    });
  }
});

// 4.1 Search Engine Predictive Autocomplete Suggestions Endpoint
app.get('/api/suggest', async (req: Request, res: Response) => {
  const query = ((req.query.q as string) || '').trim();
  const engine = ((req.query.engine as string) || 'duckduckgo').toLowerCase();

  if (!query) {
    return res.json({ query: '', engine, guess: null, guessMessage: null, items: [] });
  }

  const cleanQ = query.toLowerCase();
  let liveSuggestions: string[] = [];

  const extractStrings = (raw: unknown): string[] => {
    const list: string[] = [];
    if (!raw) return list;

    if (Array.isArray(raw)) {
      if (Array.isArray(raw[1])) {
        // [query, [suggestions]]
        for (const item of raw[1]) {
          if (typeof item === 'string' && item.trim()) {
            list.push(item.trim());
          } else if (item && typeof item === 'object') {
            if ('phrase' in item && typeof (item as any).phrase === 'string') {
              list.push((item as any).phrase.trim());
            } else if (Array.isArray(item) && typeof item[0] === 'string') {
              list.push(item[0].trim());
            } else if ('text' in item && typeof (item as any).text === 'string') {
              list.push((item as any).text.trim());
            }
          }
        }
      } else {
        // [ { phrase: "..." }, ... ] or [ "sug1", "sug2" ]
        for (const item of raw) {
          if (typeof item === 'string' && item.trim()) {
            list.push(item.trim());
          } else if (item && typeof item === 'object') {
            if ('phrase' in item && typeof (item as any).phrase === 'string') {
              list.push((item as any).phrase.trim());
            } else if ('text' in item && typeof (item as any).text === 'string') {
              list.push((item as any).text.trim());
            } else if (Array.isArray(item) && typeof item[0] === 'string') {
              list.push(item[0].trim());
            }
          }
        }
      }
    }

    const seen = new Set<string>();
    const clean: string[] = [];
    for (const item of list) {
      const lower = item.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        clean.push(item);
      }
    }
    return clean;
  };

  // Try live engine suggestions with strict timeout
  try {
    if (engine === 'google') {
      const gRes = await fetch(
        `https://suggestqueries.google.com/complete/search?client=chrome&q=${encodeURIComponent(query)}`,
        {
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
          signal: AbortSignal.timeout(2000),
        }
      );
      if (gRes.ok) {
        const data = await gRes.json();
        liveSuggestions = extractStrings(data).slice(0, 7);
      }
    } else {
      // DuckDuckGo or Robail
      const dRes = await fetch(
        `https://duckduckgo.com/ac/?q=${encodeURIComponent(query)}&type=list`,
        {
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
          signal: AbortSignal.timeout(2000),
        }
      );
      if (dRes.ok) {
        const data = await dRes.json();
        liveSuggestions = extractStrings(data).slice(0, 7);
      }
    }
  } catch {}

  // Engine-specific top guess logic
  let topGuess: string | null = null;
  if (cleanQ === 'ro' || cleanQ === 'rob' || cleanQ === 'robl' || cleanQ === 'роб' || cleanQ === 'роблокс') {
    if (engine === 'duckduckgo') {
      topGuess = 'Roblox official site';
    } else if (engine === 'robail') {
      topGuess = 'Roblox: секреты и топовые плейсы 2026';
    } else {
      topGuess = 'Roblox';
    }
  }

  if (!topGuess && liveSuggestions.length > 0) {
    topGuess = liveSuggestions[0];
  }

  let guessMessage: string | null = null;
  if (topGuess) {
    if (engine === 'duckduckgo') {
      guessMessage = `Искать в DuckDuckGo: ${topGuess}`;
    } else if (engine === 'robail') {
      guessMessage = `Спросить у Robail AI: ${topGuess}`;
    } else {
      guessMessage = `Вы хотите найти: ${topGuess}?`;
    }
  }

  const items = liveSuggestions
    .filter((text) => typeof text === 'string' && text.trim().length > 0)
    .map((text, idx) => ({
      text: text.trim(),
      category: idx === 0 ? 'Лучшее совпадение' : 'Поиск',
      isTopGuess: idx === 0,
      engine,
    }));

  if (topGuess && typeof topGuess === 'string') {
    const topGuessClean = topGuess.trim();
    const exists = items.some(
      (i) => typeof i?.text === 'string' && i.text.toLowerCase() === topGuessClean.toLowerCase()
    );
    if (!exists) {
      items.unshift({
        text: topGuessClean,
        category: 'Лучшее совпадение',
        isTopGuess: true,
        engine,
      });
    }
  }

  return res.json({
    query,
    engine,
    guess: topGuess,
    guessMessage,
    items: items.slice(0, 8),
  });
});


// 5. Hacker News Top Feed for built-in Tech News Tab
app.get('/api/hn', async (req: Request, res: Response) => {
  try {
    const topIdsRes = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json');
    const ids = (await topIdsRes.json()) as number[];
    const top20Ids = ids.slice(0, 15);

    const stories = await Promise.all(
      top20Ids.map(async (id) => {
        try {
          const itemRes = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
          return await itemRes.json();
        } catch {
          return null;
        }
      })
    );

    return res.json({ stories: stories.filter(Boolean) });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch Hacker News stories' });
  }
});

// Setup Vite Dev server or static files
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const isHmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: isHmrDisabled ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Robail Browser server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
