export type SearchEngine = 'google' | 'duckduckgo' | 'robail';

export interface SuggestionItem {
  text: string;
  category?: string;
  isTopGuess?: boolean;
  engine: SearchEngine;
}

export interface SuggestionResult {
  query: string;
  engine: SearchEngine;
  guess: string | null;
  guessMessage: string | null;
  items: SuggestionItem[];
}

// Curated high-relevance dictionary differentiated per engine
const ENGINE_DICTIONARIES: Record<SearchEngine, Array<{ text: string; category: string; aliases: string[] }>> = {
  google: [
    { text: 'Roblox', category: 'Игры', aliases: ['ro', 'rob', 'robl', 'роблокс', 'роб'] },
    { text: 'Roblox Promo Codes', category: 'Популярное', aliases: ['ro', 'rob', 'промокоды'] },
    { text: 'Roblox Studio', category: 'Разработка', aliases: ['ro', 'rob', 'студия'] },
    { text: 'Rocket League', category: 'Игры', aliases: ['ro', 'roc', 'рокет'] },
    { text: 'Rogue Company', category: 'Игры', aliases: ['ro', 'rog'] },
    { text: 'YouTube', category: 'Видео', aliases: ['yo', 'you', 'yt', 'ют', 'ютуб'] },
    { text: 'YouTube Music', category: 'Музыка', aliases: ['you', 'ytm'] },
    { text: 'Minecraft', category: 'Игры', aliases: ['mi', 'min', 'майн', 'майнкрафт'] },
    { text: 'Minecraft Mods CurseForge', category: 'Моды', aliases: ['mine', 'моды'] },
    { text: 'Steam Community', category: 'Игры', aliases: ['st', 'ste', 'стим'] },
    { text: 'Steam Store', category: 'Магазин', aliases: ['st', 'ste'] },
    { text: 'Discord Web', category: 'Общение', aliases: ['di', 'dis', 'дискорд'] },
    { text: 'Twitch TV', category: 'Стримы', aliases: ['tw', 'twi', 'твич'] },
    { text: 'GTA 5 Online', category: 'Игры', aliases: ['gt', 'gta', 'гта'] },
    { text: 'GTA 6 Trailer & News', category: 'Игры', aliases: ['gt', 'gta'] },
    { text: 'Spotify Web Player', category: 'Музыка', aliases: ['sp', 'spo', 'спотифай'] },
    { text: 'Speedtest by Ookla', category: 'Утилиты', aliases: ['sp', 'spe'] },
    { text: 'Reddit Popular', category: 'Сообщества', aliases: ['re', 'red', 'реддит'] },
    { text: 'Google Translate', category: 'Сервисы', aliases: ['go', 'goo', 'переводчик'] },
    { text: 'Google Maps', category: 'Карты', aliases: ['go', 'карты'] },
    { text: 'Counter-Strike 2', category: 'Игры', aliases: ['cs', 'cs2', 'кс'] },
    { text: 'Opera GX Browser', category: 'Браузеры', aliases: ['op', 'ope', 'опера'] },
  ],
  duckduckgo: [
    { text: 'Roblox official site', category: 'Gaming', aliases: ['ro', 'rob', 'roblox'] },
    { text: 'Roblox server status', category: 'Status', aliases: ['ro', 'status'] },
    { text: 'Rocket League tracker', category: 'Gaming', aliases: ['ro', 'rocket'] },
    { text: 'Roguelike games wiki', category: 'Gaming', aliases: ['ro', 'rogue'] },
    { text: '!w Wikipedia search', category: 'Bang Command', aliases: ['!w', 'wiki'] },
    { text: '!yt YouTube direct', category: 'Bang Command', aliases: ['!yt', 'youtube'] },
    { text: '!g Google encrypted', category: 'Bang Command', aliases: ['!g', 'google'] },
    { text: '!r Reddit communities', category: 'Bang Command', aliases: ['!r', 'reddit'] },
    { text: 'Privacy Guides & Tools', category: 'Privacy', aliases: ['pr', 'pri', 'privacy'] },
    { text: 'ProtonMail secure webmail', category: 'Privacy', aliases: ['pr', 'pro', 'proton'] },
    { text: 'GitHub open source', category: 'Development', aliases: ['gi', 'git', 'github'] },
    { text: 'DuckDuckGo Privacy Protection', category: 'Features', aliases: ['du', 'duck'] },
    { text: 'Linux kernel documentation', category: 'Tech', aliases: ['li', 'lin', 'linux'] },
  ],
  robail: [
    { text: 'Roblox: секреты и топовые плейсы 2026', category: 'ИИ Анализ', aliases: ['ro', 'rob', 'роблокс'] },
    { text: 'Roblox Studio: как создать свою игру с нуля', category: 'ИИ Гайд', aliases: ['ro', 'rob', 'студия'] },
    { text: 'Робототехника и современные нейросети', category: 'Технологии', aliases: ['ro', 'рос', 'робот'] },
    { text: 'Как ускорить работу браузера Robail', category: 'ИИ Совет', aliases: ['ка', 'как', 'ускорить'] },
    { text: 'Какая версия браузера Robail и ИИ Астра', category: 'Система', aliases: ['ве', 'версия', 'астра', 'омега'] },
    { text: 'Что такое квантовые вычисления простыми словами', category: 'ИИ Ответ', aliases: ['чт', 'что', 'квант'] },
    { text: 'Почему Roblox так популярен у геймеров', category: 'ИИ Исследование', aliases: ['по', 'поч', 'почему'] },
    { text: 'Создать 3D игру на JavaScript и Three.js', category: 'Разработка', aliases: ['со', 'соз', 'создать'] },
    { text: 'Генерация изображений с помощью нейросети', category: 'ИИ Творчество', aliases: ['ге', 'ген', 'нейросеть'] },
  ],
};

/**
 * Returns instant synchronous prediction for 0-latency typing response.
 */
export function getInstantGuess(
  query: string,
  engine: SearchEngine
): { guess: string | null; message: string | null; items: SuggestionItem[] } {
  const q = query.trim().toLowerCase();
  if (!q) {
    return { guess: null, message: null, items: [] };
  }

  const engineDict = ENGINE_DICTIONARIES[engine] || ENGINE_DICTIONARIES.google;

  // Match items where text starts with q, or aliases match q, or contains q
  const matched = engineDict.filter((item) => {
    if (!item || typeof item.text !== 'string') return false;
    const textLower = item.text.toLowerCase();
    if (textLower.startsWith(q)) return true;
    if (Array.isArray(item.aliases) && item.aliases.some((a) => typeof a === 'string' && (a.startsWith(q) || q.startsWith(a)))) return true;
    if (textLower.includes(q)) return true;
    return false;
  });

  // Pick top guess
  let topItem = matched[0];

  // Specific canonical overrides requested by the user:
  // "Если я ввел 'ro', браузер думал и написал вот так вот внизу в уголку, типа, вы хотите найти Roblox, как в обычных браузерах."
  if (q === 'ro' || q === 'rob') {
    if (engine === 'duckduckgo') {
      topItem = { text: 'Roblox official site', category: 'Gaming', aliases: [] };
    } else if (engine === 'robail') {
      topItem = { text: 'Roblox: секреты и топовые плейсы 2026', category: 'ИИ Анализ', aliases: [] };
    } else {
      topItem = { text: 'Roblox', category: 'Игры', aliases: [] };
    }
  }

  const guess = topItem && typeof topItem.text === 'string' ? topItem.text : null;
  let message: string | null = null;

  if (guess) {
    switch (engine) {
      case 'google':
        message = `Вы хотите найти: ${guess}?`;
        break;
      case 'duckduckgo':
        message = `Искать в DuckDuckGo: ${guess}`;
        break;
      case 'robail':
        message = `Спросить у Robail AI: ${guess}`;
        break;
      default:
        message = `Вы хотите найти: ${guess}?`;
    }
  }

  const items: SuggestionItem[] = matched
    .filter((m) => m && typeof m.text === 'string' && m.text.trim().length > 0)
    .slice(0, 6)
    .map((m, idx) => ({
      text: m.text,
      category: m.category,
      isTopGuess: idx === 0,
      engine,
    }));

  return { guess, message, items };
}

/**
 * Fetches suggestions asynchronously from `/api/suggest` with instant fallback.
 */
export async function fetchSearchSuggestions(
  query: string,
  engine: SearchEngine
): Promise<SuggestionResult> {
  const instant = getInstantGuess(query, engine);
  const trimmed = query.trim();

  if (!trimmed) {
    return {
      query,
      engine,
      guess: null,
      guessMessage: null,
      items: [],
    };
  }

  try {
    const res = await fetch(
      `/api/suggest?q=${encodeURIComponent(trimmed)}&engine=${encodeURIComponent(engine)}`,
      { signal: AbortSignal.timeout(2500) }
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.items) && data.items.length > 0) {
        const cleanItems: SuggestionItem[] = data.items
          .filter((item: any) => item && typeof item.text === 'string' && item.text.trim().length > 0)
          .map((item: any, idx: number) => ({
            text: String(item.text).trim(),
            category: typeof item.category === 'string' ? item.category : (idx === 0 ? 'Лучшее совпадение' : 'Поиск'),
            isTopGuess: Boolean(item.isTopGuess),
            engine: (item.engine || engine) as SearchEngine,
          }));
        if (cleanItems.length > 0) {
          return {
            query: trimmed,
            engine,
            guess: typeof data.guess === 'string' ? data.guess : instant.guess,
            guessMessage: typeof data.guessMessage === 'string' ? data.guessMessage : instant.message,
            items: cleanItems,
          };
        }
      }
    }
  } catch {
    // Network or timeout, fallback to instant
  }

  return {
    query: trimmed,
    engine,
    guess: instant.guess,
    guessMessage: instant.message,
    items: instant.items,
  };
}
