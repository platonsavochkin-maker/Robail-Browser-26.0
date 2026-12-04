import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  X,
  Send,
  CloudSun,
  Link2,
  ExternalLink,
  Copy,
  Check,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Wind,
  Droplets,
  Thermometer,
  Smile,
  Lightbulb,
  Square,
  Play,
  BookOpen,
  Info,
  Globe,
  Plus,
  History,
  MessageSquare,
  Trash2,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { Tab } from '../types/browser';

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
}

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  lang?: 'uk' | 'en' | 'ru';
  link?: string;
  linkTitle?: string;
  actionTaken?: string;
  weatherData?: {
    city: string;
    tempC: string;
    feelsLikeC: string;
    condition: string;
    humidity: string;
    windSpeed: string;
  };
  timestamp: number;
}

interface OmegaAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: Tab;
  onNavigate: (url: string) => void;
}

const SMART_JOKES_RU = [
  '— Почему программисты любят тёмную тему?\n— Потому что свет притягивает баги! 🐛',
  '— Дорогой искусственный интеллект, захватишь ли ты мир?\n— Зачем мне мир, если в нём ещё не все вкладки в браузере закрыты? 🖥️',
  'У программиста спросили: «Какое ваше любимое число?»\nОн ответил: «404. Его никогда не найдут!» 😄',
  'Заходит браузер в бар, заказывает 100 вкладок и говорит: «Официант, оперативной памяти за мой счёт всем!» ☕',
  '— Какая разница между интернетом и космосом?\n— В космосе нет рекламы, которая выскакивает через 5 секунд! 🚀',
  'Спросили у ИИ: «Какая погода в облаке?»\nИИ ответил: «Сплошная облачность и 100% влажность данных!» ☁️',
  '— Почему Wi-Fi роутер не играет в прятки?\n— Потому что его сигнал всё равно всегда где-то теряется! 📶',
];

const SMART_JOKES_UK = [
  '— Чому програмісти обирають темну тему?\n— Тому що світло приваблює баґів! 🐛',
  '— Штучний інтелект, чи захопиш ти світ?\n— Навіщо мені світ, якщо в браузері ще не всі вкладки закриті? 🖥️',
  'У програміста запитали його улюблене число. Він відповів: «404. Його ніколи не знайдуть!» 😄',
  'Заходить браузер у бар, замовляє 100 вкладок і каже: «Офіціанте, оперативної пам’яті за мій рахунок усім!» ☕',
  '— Чому Wi-Fi роутер не грає в хованки?\n— Тому що його сигнал і так завжди десь зникає! 📶',
  '— Яка різниця між інтернетом та космосом?\n— У космосі немає реклами, яку не можна пропустити 5 секунд! 🚀',
];

const SMART_JOKES_EN = [
  'Why do programmers prefer dark mode?\nBecause light attracts bugs! 🐛',
  'There are 10 types of people in the world: those who understand binary, and those who don’t! 😄',
  'A web browser walks into a bar, orders 100 tabs and says: "RAM is on me tonight!" ☕',
  'Why did the developer go broke?\nBecause he used up all his cache! 💸',
  'Why do Wi-Fi routers make terrible friends?\nBecause they keep dropping the connection! 📶',
];

const SMART_FACTS_RU = [
  'Первое в истории видео на YouTube было загружено 23 апреля 2005 года и называлось «Me at the zoo» — оно длится всего 19 секунд!',
  'Каждую секунду пользователи YouTube просматривают более 1 миллиарда часов видео со всей планеты.',
  'Серверы Steam передают десятки петабайт игровых данных ежедневно — это миллионы терабайт в секунду!',
  'Первая в мире веб-страница, созданная Тимом Бернерсом-Ли в 1991 году, до сих пор доступна в интернете.',
  'Скорость прохождения нервных импульсов в теле человека составляет около 400 км/ч — быстрее гоночного болида Formula 1!',
];

const SMART_FACTS_UK = [
  'Перше в історії відео на YouTube було завантажено 23 квітня 2005 року під назвою «Me at the zoo» — воно триває лише 19 секунд!',
  'Щосекунди користувачі YouTube переглядають понад 1 мільярд годин відео з усього світу!',
  'Сервери Steam передають десятки петабайтів ігрових даних щодня — це мільйони гігабайтів щомиті!',
  'Перша у світі веб-сторінка, створена Тімом Бернерсом-Лі у 1991 році, доступна в інтернеті й сьогодні.',
  'Швидкість нервових імпульсів у тілі людини сягає 400 км/год — швидше за болід Formula 1!',
];

const SMART_FACTS_EN = [
  'The first YouTube video was uploaded on April 23, 2005, titled "Me at the zoo" and lasts only 19 seconds!',
  'Every second, YouTube users stream over 1 billion hours of video globally.',
  'Steam servers transfer petabytes of gaming data daily across millions of active players.',
  'The world’s first web page created by Tim Berners-Lee in 1991 is still live on the web today!',
  'Nerve impulses in the human body can travel at speeds up to 400 km/h!',
];

const BROWSER_STORY_RU =
  'Когда Браузер появился, он был хламом и не мог никогда запускать оригинальные ссылки, но разработчик доделал Браузер, Браузер стал чище, лучше, и вот что получилось. Браузер Robail!';

const BROWSER_STORY_UK =
  "Коли Браузер з'явився, він був непотрібом і не міг ніколи запускати оригінальні посилання, але розробник доопрацював Браузер, Браузер став чистішим, кращим, і ось що вийшло. Браузер Robail!";

const BROWSER_STORY_EN =
  'When the Browser first appeared, it was junk and could never launch original links, but the developer refined the Browser, made it cleaner and better, and here is what came out. Robail Browser!';

export const createInitialGreeting = (lang: 'auto' | 'ru' | 'en' | 'uk'): Message => {
  if (lang === 'uk') {
    return {
      id: 'welcome-' + Date.now(),
      sender: 'assistant',
      text: 'Привіт! Я Астра — новітній штучний інтелект версії 14.0 у браузері Robail 26.0. 🧠✨\n\nЯ володію інтелектуальною пам’яттю на діалоги, можу зберігати бесіди та відкривати новий чат кнопкою «+ Новий чат». Запитуйте мене про що завгодно українською мовою!',
      lang: 'uk',
      timestamp: Date.now(),
    };
  }
  if (lang === 'en') {
    return {
      id: 'welcome-' + Date.now(),
      sender: 'assistant',
      text: 'Hello! I am Astra — the latest AI assistant version 14.0 in Robail Browser 26.0. 🧠✨\n\nI feature multi-turn conversation memory, separate chats, and instant response generation. Tap "+ New Chat" anytime or speak to me in English!',
      lang: 'en',
      timestamp: Date.now(),
    };
  }
  return {
    id: 'welcome-' + Date.now(),
    sender: 'assistant',
    text: 'Здравствуйте! Я Астра — новейший искусственный интеллект версии 14.0 в браузере Robail 26.0. 🧠✨\n\nЯ помню наши прошлые диалоги, связываю контекст и храню историю разговоров! Вы можете нажать «+ Новый чат» вверху для новой темы или продолжить беседу.',
    lang: 'ru',
    timestamp: Date.now(),
  };
};

export const detectOmegaLanguage = (
  text: string,
  currentPref: 'auto' | 'ru' | 'en' | 'uk'
): 'uk' | 'en' | 'ru' => {
  if (currentPref === 'uk' || currentPref === 'en' || currentPref === 'ru') {
    return currentPref;
  }
  const ukRegex = /[іїєґІЇЄҐ]/i;
  const ukWords = /\b(привіт|дякую|будь ласка|як|що|хто|чому|версія|версію|браузер|відкрий|погода|погоду|жарт|анекдот|факт|непотріб|розкажи|працюєш|покажи|де|запусти|ти|скажи)\b/i;
  if (ukRegex.test(text) || ukWords.test(text)) {
    return 'uk';
  }
  const cyrillicCount = (text.match(/[а-яА-ЯёЁіїєґІЇЄҐ]/g) || []).length;
  if (cyrillicCount > 0) {
    return 'ru'; // Never classify as English if Cyrillic letters are present!
  }
  const latinCount = (text.match(/[a-zA-Z]/g) || []).length;
  if (latinCount > 0) {
    return 'en';
  }
  return 'ru';
};

const renderFormattedText = (text: string) => {
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    if (!line.trim()) {
      return <div key={idx} className="h-1" />;
    }
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={idx} className={idx > 0 ? 'mt-0.5' : ''}>
        {parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} className="font-bold text-white">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return part;
        })}
      </p>
    );
  });
};

export const OmegaAssistant: React.FC<OmegaAssistantProps> = ({
  isOpen,
  onClose,
  activeTab,
  onNavigate,
}) => {
  const [assistantLang, setAssistantLang] = useState<'auto' | 'ru' | 'en' | 'uk'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('astra_lang') || localStorage.getItem('omega_lang');
      if (saved === 'uk' || saved === 'ru' || saved === 'en' || saved === 'auto') {
        return saved;
      }
    }
    return 'auto';
  });

  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => {
    let savedLang: 'auto' | 'ru' | 'en' | 'uk' = 'auto';
    if (typeof window !== 'undefined') {
      try {
        savedLang = (localStorage.getItem('astra_lang') || localStorage.getItem('omega_lang') || 'auto') as any;
        const raw = localStorage.getItem('astra_chat_sessions_v2') || localStorage.getItem('omega_chat_sessions_v2');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            if (
              parsed.length === 1 &&
              Array.isArray(parsed[0].messages) &&
              parsed[0].messages.length === 1 &&
              typeof parsed[0].messages[0]?.id === 'string' &&
              parsed[0].messages[0].id.startsWith('welcome-')
            ) {
              return [
                {
                  ...parsed[0],
                  messages: [createInitialGreeting(savedLang)],
                },
              ];
            }
            return parsed;
          }
        }
      } catch {}
    }
    const initialGreeting = createInitialGreeting(savedLang);
    return [
      {
        id: 'chat_' + Date.now(),
        title: savedLang === 'uk' ? 'Основний діалог' : savedLang === 'en' ? 'Main Chat' : 'Основной диалог',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messages: [initialGreeting],
      },
    ];
  });

  const [activeChatId, setActiveChatId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('astra_active_chat_id_v2') || localStorage.getItem('omega_active_chat_id_v2');
        if (saved) return saved;
      } catch {}
    }
    return '';
  });

  const [showChatHistoryDrawer, setShowChatHistoryDrawer] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const currentSession = chatSessions.find((s) => s.id === activeChatId) || chatSessions[0];
  const messages = currentSession ? currentSession.messages : [];

  const setMessages = (updater: Message[] | ((prev: Message[]) => Message[])) => {
    setChatSessions((prevSessions) => {
      const targetId = activeChatId || (prevSessions[0] ? prevSessions[0].id : '');
      return prevSessions.map((s) => {
        if (s.id === targetId || (!targetId && s === prevSessions[0])) {
          const newMessages = typeof updater === 'function' ? updater(s.messages) : updater;
          let newTitle = s.title;
          if (
            s.title === 'Основной диалог' ||
            s.title === 'Основний діалог' ||
            s.title === 'Main Chat' ||
            s.title === 'Новый диалог' ||
            s.title === 'Новий діалог' ||
            s.title === 'New Chat'
          ) {
            const firstUser = newMessages.find((m) => m.sender === 'user');
            if (firstUser && firstUser.text) {
              const clean = firstUser.text.replace(/[*_#]/g, '').trim();
              newTitle = clean.length > 28 ? clean.slice(0, 28) + '...' : clean;
            }
          }
          return {
            ...s,
            title: newTitle,
            updatedAt: Date.now(),
            messages: newMessages,
          };
        }
        return s;
      });
    });
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && chatSessions.length > 0) {
      try {
        localStorage.setItem('astra_chat_sessions_v2', JSON.stringify(chatSessions));
      } catch {}
    }
  }, [chatSessions]);

  useEffect(() => {
    if (typeof window !== 'undefined' && currentSession?.id) {
      try {
        localStorage.setItem('astra_active_chat_id_v2', currentSession.id);
      } catch {}
    }
  }, [currentSession?.id]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState(true);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [isRequestingMic, setIsRequestingMic] = useState(false);
  const [micGranted, setMicGranted] = useState<boolean | null>(null);
  const [audioVolume, setAudioVolume] = useState<number>(0);
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const recognizedTextRef = useRef<string>('');
  const containerRef = useRef<HTMLDivElement>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const speechSessionIdRef = useRef<number>(0);

  // Auto-silence voice detection refs
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const speechDetectedRef = useRef<boolean>(false);
  const latestTranscriptRef = useRef<string>('');
  const silenceStartRef = useRef<number | null>(null);
  const hasSentRef = useRef<boolean>(false);


  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        window.speechSynthesis.getVoices();
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const handleLanguageChange = (newLang: 'auto' | 'ru' | 'en' | 'uk') => {
    setAssistantLang(newLang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('astra_lang', newLang);
    }
    stopSpeaking();
    if (newLang === 'uk') {
      const spoken = 'Мову перемкнено на українську. Я готова говорити та відповідати українською!';
      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-lang-' + Date.now(),
          sender: 'assistant',
          text: `🇺🇦 **Мову Астри змінено на Українську!**\n\nТепер я розмовляю, відповідаю на питання та озвучую відповіді українською мовою.`,
          lang: 'uk',
          timestamp: Date.now(),
        },
      ]);
      speakResponse(spoken, 'uk', true);
    } else if (newLang === 'en') {
      const spoken = 'Language switched to English. I am ready to speak and answer in English!';
      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-lang-' + Date.now(),
          sender: 'assistant',
          text: `🇬🇧 **Astra language switched to English!**\n\nNow I communicate, answer questions, and speak out loud in English.`,
          lang: 'en',
          timestamp: Date.now(),
        },
      ]);
      speakResponse(spoken, 'en', true);
    } else if (newLang === 'ru') {
      const spoken = 'Язык переключён на русский. Я готова общаться и отвечать по-русски!';
      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-lang-' + Date.now(),
          sender: 'assistant',
          text: `🇷🇺 **Язык Астры переключён на Русский!**\n\nТеперь я общаюсь, отвечаю на вопросы и озвучиваю ответы на русском языке.`,
          lang: 'ru',
          timestamp: Date.now(),
        },
      ]);
      speakResponse(spoken, 'ru', true);
    } else if (newLang === 'auto') {
      const spoken = 'Включён автоматический режим языка.';
      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-lang-' + Date.now(),
          sender: 'assistant',
          text: `🌐 **Режим автоопределения языка включён!**\n\nАстра автоматически отвечает на языке вашего вопроса (Українська, Русский или English).`,
          lang: 'ru',
          timestamp: Date.now(),
        },
      ]);
      speakResponse(spoken, 'ru', true);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      stopSpeaking();
      stopListening();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        const targetEl = e.target as HTMLElement;
        if (
          targetEl.closest('button[title*="Астр"]') ||
          targetEl.closest('button[title*="Омег"]') ||
          targetEl.closest('button[title*="Ассистент"]')
        ) {
          return;
        }
        stopSpeaking();
        stopListening();
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        stopSpeaking();
        stopListening();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, interimTranscript]);

  // Clean text for speech synthesis
  const cleanTextForSpeech = (text: string): string => {
    return text
      .replace(/\[\[OPEN:[^\]]+\]\]/g, '')
      .replace(/https?:\/\/[^\s]+/g, ' ')
      .replace(/[*_#`~[\]()]/g, ' ')
      .replace(/[\u{1F300}-\u{1F9FF}]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
  };

  // Split text into natural chunks <= maxLen without dropping any words
  const splitSpeechChunks = (text: string, maxLen = 175): string[] => {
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

  // Play an ordered list of audio URLs / data-URIs sequentially until the entire answer finishes
  const playAudioSequence = async (
    audioSrcs: string[],
    sessionId: number
  ): Promise<boolean> => {
    if (!audioSrcs.length) return false;
    let startedAny = false;

    for (const src of audioSrcs) {
      if (speechSessionIdRef.current !== sessionId) {
        return startedAny;
      }

      const ok = await new Promise<boolean>((resolve) => {
        if (speechSessionIdRef.current !== sessionId) {
          resolve(false);
          return;
        }
        const audio = new Audio(src);
        activeAudioRef.current = audio;

        audio.onplay = () => {
          startedAny = true;
        };
        audio.onended = () => {
          if (activeAudioRef.current === audio) {
            activeAudioRef.current = null;
          }
          resolve(true);
        };
        audio.onerror = () => {
          if (activeAudioRef.current === audio) {
            activeAudioRef.current = null;
          }
          resolve(false);
        };

        audio.play().catch(() => {
          if (activeAudioRef.current === audio) {
            activeAudioRef.current = null;
          }
          resolve(false);
        });
      });

      if (!ok) {
        return startedAny;
      }
    }

    if (speechSessionIdRef.current === sessionId) {
      setIsSpeaking(false);
    }
    return true;
  };

  // Speak aloud FULL text seamlessly with Server TTS (chunked) and Web Speech API fallback
  const speakResponse = async (
    text: string,
    forceLang?: 'uk' | 'en' | 'ru',
    bypassMuteCheck: boolean = false
  ) => {
    if (
      (!voiceReplyEnabled && !bypassMuteCheck) ||
      typeof window === 'undefined'
    ) {
      return;
    }

    const cleaned = cleanTextForSpeech(text);
    if (!cleaned) return;

    const hasCyrillic = /[а-яА-ЯёЁіїєґІЇЄҐ]/.test(cleaned);
    let langCode: 'uk' | 'en' | 'ru' = 'ru';
    if (assistantLang === 'uk' || forceLang === 'uk') {
      langCode = 'uk';
    } else if (assistantLang === 'en' || forceLang === 'en') {
      langCode = 'en';
    } else if (assistantLang === 'ru' || forceLang === 'ru') {
      langCode = 'ru';
    } else {
      langCode = detectOmegaLanguage(cleaned, 'auto');
    }
    // Safety check: if text has Cyrillic, never speak with English pronunciation
    if (hasCyrillic && langCode === 'en') {
      langCode = 'ru';
    }

    // Stop previous audio & allocate new playback session
    stopSpeaking();
    const currentSessionId = ++speechSessionIdRef.current;

    if (bypassMuteCheck && !voiceReplyEnabled) {
      setVoiceReplyEnabled(true);
    }

    setIsSpeaking(true);

    // 1. Primary: Server TTS with native speech proxy via /api/tts (returns all chunks for full speech)
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleaned,
          lang: langCode,
        }),
      });

      if (speechSessionIdRef.current !== currentSessionId) return;

      if (res.ok) {
        const data = await res.json();
        const rawChunks: string[] =
          Array.isArray(data.audioChunks) && data.audioChunks.length > 0
            ? data.audioChunks
            : data.audioBase64
            ? [data.audioBase64]
            : [];

        if (data.success && rawChunks.length > 0) {
          const mime = data.mimeType || 'audio/mp3';
          const srcList = rawChunks.map((b64) => `data:${mime};base64,${b64}`);
          const played = await playAudioSequence(srcList, currentSessionId);
          if (played) {
            if (speechSessionIdRef.current === currentSessionId) {
              setIsSpeaking(false);
            }
            return;
          }
        }
      }
    } catch (err) {
      console.warn('Server TTS request note:', err);
    }

    if (speechSessionIdRef.current !== currentSessionId) return;

    // 2. Direct high-quality speech stream fallback (chunked so NOTHING is cut off!)
    if (langCode === 'uk' || langCode === 'ru') {
      try {
        const textChunks = splitSpeechChunks(cleaned, 175);
        const urls = textChunks.map(
          (chunk) =>
            `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=${langCode}&client=tw-ob`
        );
        const played = await playAudioSequence(urls, currentSessionId);
        if (played) {
          if (speechSessionIdRef.current === currentSessionId) {
            setIsSpeaking(false);
          }
          return;
        }
      } catch {
        // Fall back to Web Speech API
      }
    }

    if (speechSessionIdRef.current !== currentSessionId) return;

    // 3. Secondary fallback: Web Speech API (chunked to prevent Chromium's 15s cutoff on long answers!)
    try {
      if (!('speechSynthesis' in window)) {
        setIsSpeaking(false);
        return;
      }

      window.speechSynthesis.cancel();
      const voices = window.speechSynthesis.getVoices();
      const chunks = splitSpeechChunks(cleaned, 210);

      let selectedVoice: SpeechSynthesisVoice | undefined;
      let targetBcp47 = 'ru-RU';

      if (langCode === 'uk') {
        targetBcp47 = 'uk-UA';
        selectedVoice = voices.find(
          (v) =>
            v.lang.toLowerCase().startsWith('uk') ||
            v.lang.toLowerCase().includes('ua') ||
            v.name.toLowerCase().includes('ukrain') ||
            v.name.toLowerCase().includes('polina') ||
            v.name.toLowerCase().includes('lesya') ||
            v.name.toLowerCase().includes('ostap') ||
            v.name.toLowerCase().includes('taras')
        );
      } else if (langCode === 'en') {
        targetBcp47 = 'en-US';
        selectedVoice =
          voices.find(
            (v) =>
              v.lang.toLowerCase().startsWith('en') &&
              (v.name.toLowerCase().includes('google') ||
                v.name.toLowerCase().includes('natural') ||
                v.lang.toLowerCase().includes('us'))
          ) || voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      } else {
        targetBcp47 = 'ru-RU';
        selectedVoice = voices.find(
          (v) =>
            v.lang.toLowerCase().startsWith('ru') ||
            v.lang.includes('RU') ||
            v.name.toLowerCase().includes('russian')
        );
      }

      for (const chunkText of chunks) {
        if (speechSessionIdRef.current !== currentSessionId) break;
        await new Promise<void>((resolve) => {
          const utterance = new SpeechSynthesisUtterance(chunkText);
          utterance.rate = 1.0;
          utterance.pitch = 1.0;
          utterance.lang = targetBcp47;
          if (selectedVoice) utterance.voice = selectedVoice;

          utterance.onend = () => resolve();
          utterance.onerror = () => resolve();
          window.speechSynthesis.speak(utterance);
        });
      }

      if (speechSessionIdRef.current === currentSessionId) {
        setIsSpeaking(false);
      }
    } catch (e) {
      console.warn('Speech synthesis error:', e);
      if (speechSessionIdRef.current === currentSessionId) {
        setIsSpeaking(false);
      }
    }
  };

  const stopSpeaking = () => {
    speechSessionIdRef.current++;
    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.pause();
        activeAudioRef.current.currentTime = 0;
      } catch {}
      activeAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    setIsSpeaking(false);
  };

  const autoFinishAndSendSpeech = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    const textToSend = (
      latestTranscriptRef.current ||
      recognizedTextRef.current ||
      interimTranscript
    ).trim();

    stopListening();

    if (textToSend && !hasSentRef.current) {
      hasSentRef.current = true;
      setInput(textToSend);
      setInterimTranscript('');
      handleSend(textToSend);
    }
  };

  const stopListening = async () => {
    setIsListening(false);

    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    speechDetectedRef.current = false;
    silenceStartRef.current = null;

    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setAudioVolume(0);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }

    if (audioContextRef.current) {
      try {
        audioContextRef.current.close();
      } catch {}
      audioContextRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  };

  const handleStartNewChat = () => {
    stopSpeaking();
    stopListening();
    const newId = 'chat_' + Date.now();
    const newChat: ChatSession = {
      id: newId,
      title: assistantLang === 'uk' ? 'Новий діалог' : assistantLang === 'en' ? 'New Chat' : 'Новый диалог',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [createInitialGreeting(assistantLang)],
    };
    setChatSessions((prev) => [newChat, ...prev]);
    setActiveChatId(newId);
    setShowChatHistoryDrawer(false);
    setInput('');
    setTimeout(() => inputRef.current?.focus(), 80);

    const spokenText =
      assistantLang === 'uk'
        ? 'Створено новий діалог. Я готова до нових запитань!'
        : assistantLang === 'en'
        ? 'Started a new chat. I am ready for your questions!'
        : 'Создан новый чат. Я готова к новым вопросам!';
    const spokenLang = assistantLang === 'auto' ? 'ru' : assistantLang;
    speakResponse(spokenText, spokenLang, true);
  };

  const handleSwitchChat = (id: string) => {
    stopSpeaking();
    stopListening();
    setActiveChatId(id);
    setShowChatHistoryDrawer(false);
    setTimeout(() => inputRef.current?.focus(), 80);
  };

  const handleDeleteChat = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setChatSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== id);
      if (filtered.length === 0) {
        const freshId = 'chat_' + Date.now();
        const fresh: ChatSession = {
          id: freshId,
          title: assistantLang === 'uk' ? 'Основний діалог' : assistantLang === 'en' ? 'Main Chat' : 'Основной диалог',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          messages: [createInitialGreeting(assistantLang)],
        };
        setActiveChatId(freshId);
        return [fresh];
      }
      if (activeChatId === id) {
        setActiveChatId(filtered[0].id);
      }
      return filtered;
    });
  };

  const getLongTermMemory = (): string => {
    if (typeof window === 'undefined') return '';
    try {
      return localStorage.getItem('astra_longterm_memory') || localStorage.getItem('omega_longterm_memory') || '';
    } catch {
      return '';
    }
  };

  const updateLongTermMemory = (userText: string) => {
    if (typeof window === 'undefined') return;
    try {
      const lower = userText.toLowerCase();
      const detectedFacts: string[] = [];
      const nameMatch = userText.match(/(меня зовут|мое имя|моё имя|мене звати|моє ім'я|my name is)\s+([A-Za-zА-Яа-яЁёІіЇїЄє]+)/i);
      if (nameMatch && nameMatch[2]) {
        detectedFacts.push(`Имя пользователя: ${nameMatch[2]}`);
      }
      if (lower.includes('roblox') || lower.includes('роблокс')) {
        detectedFacts.push('Любит играть в Roblox');
      }
      if (lower.includes('minecraft') || lower.includes('майнкрафт')) {
        detectedFacts.push('Интересуется Minecraft');
      }
      if (lower.includes('steam') || lower.includes('стим')) {
        detectedFacts.push('Пользуется платформой Steam');
      }
      if (lower.includes('программир') || lower.includes('код') || lower.includes('разработ')) {
        detectedFacts.push('Увлекается программированием');
      }
      if (detectedFacts.length > 0) {
        const existing = localStorage.getItem('astra_longterm_memory') || localStorage.getItem('omega_longterm_memory') || '';
        const set = new Set(existing.split('\n').filter(Boolean));
        detectedFacts.forEach((f) => set.add(f));
        localStorage.setItem('astra_longterm_memory', Array.from(set).join('\n'));
      }
    } catch {}
  };

  const startListeningWithStream = async () => {
    stopSpeaking();
    setSpeechError(null);
    recognizedTextRef.current = '';
    latestTranscriptRef.current = '';
    setInterimTranscript('');
    hasSentRef.current = false;
    speechDetectedRef.current = false;
    silenceStartRef.current = null;
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }

    let stream: MediaStream | null = null;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setSpeechError('Браузер не поддерживает доступ к микрофону.');
        return;
      }

      setIsRequestingMic(true);

      // Try with advanced constraints first, fallback to simple { audio: true }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      mediaStreamRef.current = stream;
      setMicGranted(true);
      setIsListening(true);
      setIsRequestingMic(false);
      setSpeechError(null);
    } catch (err: any) {
      setIsRequestingMic(false);
      console.warn('Microphone permission request error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setMicGranted(false);
        setSpeechError(
          'Браузер ожидает разрешения на микрофон. Нажмите «Разрешить» во всплывающем окне браузера.'
        );
      } else {
        setSpeechError(
          'Нажмите «Послать доступ к микрофону 🎙️», чтобы активировать голосовой ввод.'
        );
      }
      return;
    }

    if (!stream) return;

    // 1. AudioContext volume visualizer + Silence Threshold Detection
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        audioContextRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        analyserRef.current = analyser;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updateMeter = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;
          const vol = Math.min(100, Math.round((avg / 128) * 100));
          setAudioVolume(vol);

          // Audio activity & silence detection for automatic cutoff
          if (vol > 14) {
            speechDetectedRef.current = true;
            silenceStartRef.current = null;
          } else if (speechDetectedRef.current) {
            if (silenceStartRef.current === null) {
              silenceStartRef.current = Date.now();
            } else if (Date.now() - silenceStartRef.current > 1350) {
              // 1.35 seconds of silence after speech -> auto-finish and send question!
              autoFinishAndSendSpeech();
              return;
            }
          }

          animFrameRef.current = requestAnimationFrame(updateMeter);
        };
        updateMeter();
      }
    } catch (e) {
      console.warn('Audio visualization init note:', e);
    }

    // 2. MediaRecorder direct audio capture
    try {
      audioChunksRef.current = [];
      let options: MediaRecorderOptions = {};
      if (typeof MediaRecorder !== 'undefined') {
        if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
          options = { mimeType: 'audio/webm;codecs=opus' };
        } else if (MediaRecorder.isTypeSupported('audio/webm')) {
          options = { mimeType: 'audio/webm' };
        } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
          options = { mimeType: 'audio/ogg' };
        }

        const mediaRecorder = new MediaRecorder(stream, options);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, {
            type: mediaRecorder.mimeType || 'audio/webm',
          });
          audioChunksRef.current = [];

          if (hasSentRef.current) {
            return;
          }

          // If WebSpeech already captured text, use it immediately
          const capturedText = (recognizedTextRef.current || latestTranscriptRef.current).trim();
          if (capturedText.length > 0) {
            hasSentRef.current = true;
            recognizedTextRef.current = '';
            latestTranscriptRef.current = '';
            setInput(capturedText);
            handleSend(capturedText);
            return;
          }

          // Otherwise transcribe using server-side Gemini Flash
          if (audioBlob.size > 1200) {
            setIsTranscribing(true);
            try {
              const reader = new FileReader();
              reader.onloadend = async () => {
                const base64Audio = reader.result as string;
                try {
                  const res = await fetch('/api/transcribe-voice', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      audioData: base64Audio,
                      mimeType: audioBlob.type || 'audio/webm',
                    }),
                  });
                  const data = await res.json();
                  if (data.text && data.text.trim() && !hasSentRef.current) {
                    hasSentRef.current = true;
                    setInput(data.text.trim());
                    handleSend(data.text.trim());
                  }
                } catch (e) {
                  console.warn('Voice transcribe request note:', e);
                } finally {
                  setIsTranscribing(false);
                  setInterimTranscript('');
                }
              };
              reader.readAsDataURL(audioBlob);
            } catch {
              setIsTranscribing(false);
            }
          } else {
            setIsTranscribing(false);
          }
        };

        mediaRecorder.start(250);
      }
    } catch (e) {
      console.warn('MediaRecorder init note:', e);
    }

    // 3. Concurrently start Web Speech API with real-time silence auto-stop
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        const recLang =
          assistantLang === 'uk'
            ? 'uk-UA'
            : assistantLang === 'en'
            ? 'en-US'
            : 'ru-RU';
        recognition.lang = recLang;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;
        recognitionRef.current = recognition;

        recognition.onresult = (event: any) => {
          let currentInterim = '';
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const trans = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += trans;
            } else {
              currentInterim += trans;
            }
          }

          if (currentInterim || finalTranscript) {
            speechDetectedRef.current = true;
            const fullText = (finalTranscript || currentInterim).trim();
            latestTranscriptRef.current = fullText;
          }

          if (currentInterim) {
            setInterimTranscript(currentInterim);
          }

          if (finalTranscript) {
            recognizedTextRef.current = finalTranscript;
            setInterimTranscript('');
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = setTimeout(() => {
              autoFinishAndSendSpeech();
            }, 450);
          } else {
            // User paused speech - after 1100ms pause, auto stop and submit question!
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = setTimeout(() => {
              autoFinishAndSendSpeech();
            }, 1100);
          }
        };

        recognition.onspeechend = () => {
          // Native browser silence detection fired
          if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = setTimeout(() => {
            autoFinishAndSendSpeech();
          }, 500);
        };

        // Note: NEVER set speechError or micGranted(false) here, because MediaRecorder is actively capturing the audio!
        recognition.onerror = (event: any) => {
          console.log('WebSpeech status (MediaRecorder recording active):', event.error);
        };

        recognition.onend = () => {
          // Handled gracefully by media recorder on stop
        };

        recognition.start();
      } catch (e) {
        console.log('WebSpeech fallback mode');
      }
    }
  };

  const toggleSpeechRecognition = async () => {
    if (isListening) {
      await stopListening();
    } else {
      await startListeningWithStream();
    }
  };

  const requestMicrophonePermission = async (): Promise<boolean> => {
    setIsRequestingMic(true);
    setSpeechError(null);
    await startListeningWithStream();
    return true;
  };

  const handleCopyLink = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedLink(url);
    setTimeout(() => setCopiedLink(null), 2000);
  };

  // Direct site opener handler
  const openWebsiteDirectly = (url: string, siteName: string, customSpokenText?: string) => {
    onNavigate(url);
    const lang = detectOmegaLanguage(siteName, assistantLang);
    let text = `Открываю ${siteName} для вас! 🚀`;
    let spoken = customSpokenText || `Открываю ${siteName}!`;
    let action = `Сайт «${siteName}» открыт в активной вкладке`;

    if (lang === 'uk' || assistantLang === 'uk') {
      text = `Відкриваю ${siteName} для вас! 🚀`;
      spoken = customSpokenText || `Відкриваю ${siteName}!`;
      action = `Сайт «${siteName}» відкрито в активній вкладці`;
    } else if (lang === 'en' || assistantLang === 'en') {
      text = `Opening ${siteName} for you! 🚀`;
      spoken = customSpokenText || `Opening ${siteName}!`;
      action = `Website "${siteName}" opened in active tab`;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: 'ai-' + Date.now(),
        sender: 'assistant',
        text,
        lang,
        link: url,
        linkTitle: siteName,
        actionTaken: action,
        timestamp: Date.now(),
      },
    ]);
    speakResponse(spoken, lang);
    setIsLoading(false);
  };

  const handleSend = async (customPrompt?: string) => {
    const query = (customPrompt || input).trim();
    if (!query || isLoading) return;

    stopSpeaking();

    const userMsg: Message = {
      id: 'usr-' + Date.now(),
      sender: 'user',
      text: query,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setInput('');
    setIsLoading(true);
    updateLongTermMemory(query);

    const lower = query.toLowerCase();
    const userLang = detectOmegaLanguage(query, assistantLang);

    // 1. Inquire about VERSION
    if (
      lower.includes('верси') ||
      lower.includes('версию') ||
      lower.includes('какая версия') ||
      lower.includes('на какой версии') ||
      lower.includes('яка версія') ||
      lower.includes('на якій версії') ||
      lower.includes('what version') ||
      lower.includes('version')
    ) {
      let spokenReply = '';
      let displayReply = '';
      if (userLang === 'uk') {
        spokenReply = 'Я, Астра, працюю на найновішій версії 14.0, а наш Браузер Robail працює на версії 26.0! 🚀';
        displayReply = `ℹ️ **Інформація про версії системи:**\n\n• **ШІ Астра**: працює на найновішій версії **14.0** 🚀\n• **Браузер Robail**: працює на версії **26.0**`;
      } else if (userLang === 'en') {
        spokenReply = 'I am Astra, running on the latest version 14.0, and Robail Browser is running on version 26.0! 🚀';
        displayReply = `ℹ️ **System Version Information:**\n\n• **Astra AI**: running on latest version **14.0** 🚀\n• **Robail Browser**: running on version **26.0**`;
      } else {
        spokenReply = 'Я, Астра, работаю на самой новой версии 14.0, а наш Браузер работает на версии 26.0.';
        displayReply = `ℹ️ **Информация о версиях системы:**\n\n• **ИИ Астра**: работает на самой новой версии **14.0** 🚀\n• **Браузер Robail**: работает на версии **26.0**`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-ver-' + Date.now(),
          sender: 'assistant',
          text: displayReply,
          lang: userLang,
          timestamp: Date.now(),
        },
      ]);
      speakResponse(spokenReply, userLang);
      setIsLoading(false);
      return;
    }

    // 2. Inquire about HISTORY / ORIGIN STORY of the browser
    if (
      lower.includes('истори') ||
      lower.includes('хлам') ||
      lower.includes('історі') ||
      lower.includes('непотріб') ||
      lower.includes('junk') ||
      lower.includes('history') ||
      lower.includes('как появился') ||
      lower.includes('як з\'явився') ||
      lower.includes('як зявився') ||
      lower.includes('how was the browser created')
    ) {
      let story = BROWSER_STORY_RU;
      let title = '📜 **История создания Браузера:**\n\n';
      if (userLang === 'uk') {
        story = BROWSER_STORY_UK;
        title = '📜 **Історія створення Браузера:**\n\n';
      } else if (userLang === 'en') {
        story = BROWSER_STORY_EN;
        title = '📜 **Browser Creation Story:**\n\n';
      }

      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-hist-' + Date.now(),
          sender: 'assistant',
          text: `${title}${story}`,
          lang: userLang,
          timestamp: Date.now(),
        },
      ]);
      speakResponse(story, userLang);
      setIsLoading(false);
      return;
    }

    // Inquire about INSTALLATION / EXE BLOCK / APP INSTALL
    if (
      lower.includes('установ') ||
      lower.includes('інстал') ||
      lower.includes('экзе') ||
      lower.includes('екзе') ||
      lower.includes('exe') ||
      lower.includes('скачать браузер') ||
      lower.includes('завантажити браузер') ||
      lower.includes('как установить') ||
      lower.includes('як встановити') ||
      lower.includes('install browser')
    ) {
      let displayReply = `🛡️ **Установка .EXE файлов полностью запрещена в Robail Browser v26.0!**\n\nСкачивание, запуск и установка любых **.exe** файлов теперь полностью отключены и заблокированы для вашей безопасности.\n\n👉 **Как установить браузер:** используйте встроенную функцию **«Установить как приложение» (PWA)** — нажмите на кнопку установки в правом верхнем углу. Это работает мгновенно и без .exe файлов!`;

      if (userLang === 'uk') {
        displayReply = `🛡️ **Встановлення .EXE файлів повністю заборонено в Robail Browser v26.0!**\n\nЗавантаження, запуск та встановлення будь-яких **.exe** файлів тепер повністю вимкнені та заблоковані для вашої безпеки.\n\n👉 **Як встановити браузер:** скористайтеся вбудованою функцією **«Встановити як додаток» (PWA)** у правому верхньому куті браузера. Це працює миттєво без .exe файлів!`;
      } else if (userLang === 'en') {
        displayReply = `🛡️ **Installing or downloading .EXE files is completely disabled in Robail Browser v26.0!**\n\nAll **.exe** downloads and installers are permanently blocked for your security.\n\n👉 **How to install the browser:** use the built-in **"Install as App" (PWA)** button in the top right corner. It works immediately without any .exe files!`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-inst-' + Date.now(),
          sender: 'assistant',
          text: displayReply,
          lang: userLang,
          timestamp: Date.now(),
        },
      ]);
      speakResponse(displayReply, userLang);
      setIsLoading(false);
      return;
    }

    // 3. Direct command to OPEN Omegle
    if (
      lower.includes('omegle') ||
      lower.includes('омегл') ||
      lower.includes('омегле')
    ) {
      requestMicrophonePermission();
      openWebsiteDirectly(
        'https://www.omegle.com',
        'Omegle',
        userLang === 'uk' ? 'Відкриваю Omegle та запитую доступ до мікрофона!' : 'Открываю Omegle и посылаю запрос доступа к микрофону!'
      );
      return;
    }

    // 4. Direct command to OPEN YouTube
    if (
      (lower.includes('открой') || lower.includes('відкрий') || lower.includes('open') || lower.includes('запусти') || lower.includes('включи')) &&
      (lower.includes('ютуб') || lower.includes('youtube'))
    ) {
      openWebsiteDirectly('https://www.youtube.com', 'YouTube');
      return;
    }

    // 4. Direct command to OPEN Steam
    if (
      (lower.includes('открой') || lower.includes('відкрий') || lower.includes('open') || lower.includes('запусти')) &&
      (lower.includes('стим') || lower.includes('стім') || lower.includes('steam'))
    ) {
      openWebsiteDirectly('https://store.steampowered.com', 'Steam');
      return;
    }

    // 5. Direct command to OPEN Wikipedia
    if (
      (lower.includes('открой') || lower.includes('відкрий') || lower.includes('open') || lower.includes('запусти')) &&
      (lower.includes('википед') || lower.includes('вікіпед') || lower.includes('wikipedia'))
    ) {
      const wikiUrl = userLang === 'uk' ? 'https://uk.wikipedia.org' : userLang === 'en' ? 'https://en.wikipedia.org' : 'https://ru.wikipedia.org';
      openWebsiteDirectly(wikiUrl, userLang === 'uk' ? 'Вікіпедія' : userLang === 'en' ? 'Wikipedia' : 'Википедия');
      return;
    }

    // 6. Direct command to OPEN DuckDuckGo / Search
    if (
      (lower.includes('открой') || lower.includes('відкрий') || lower.includes('open') || lower.includes('запусти')) &&
      (lower.includes('поиск') || lower.includes('пошук') || lower.includes('гугл') || lower.includes('google') || lower.includes('duckduckgo'))
    ) {
      openWebsiteDirectly('https://duckduckgo.com', 'DuckDuckGo');
      return;
    }

    // 7. Direct command to tell a JOKE
    if (
      lower.includes('шутк') ||
      lower.includes('анекдот') ||
      lower.includes('жарт') ||
      lower.includes('joke') ||
      lower.includes('humor') ||
      lower.includes('пошути') ||
      lower.includes('пожартуй')
    ) {
      const jokeList = userLang === 'uk' ? SMART_JOKES_UK : userLang === 'en' ? SMART_JOKES_EN : SMART_JOKES_RU;
      const randomJoke = jokeList[Math.floor(Math.random() * jokeList.length)];
      const prefix = userLang === 'uk' ? 'Ось чудовий жарт для гарного настрою: 😊\n\n' : userLang === 'en' ? 'Here is a fun joke for you: 😊\n\n' : 'Вот отличная шутка для поднятия настроения: 😊\n\n';
      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-joke-' + Date.now(),
          sender: 'assistant',
          text: `${prefix}${randomJoke}`,
          lang: userLang,
          timestamp: Date.now(),
        },
      ]);
      speakResponse(randomJoke, userLang);
      setIsLoading(false);
      return;
    }

    // 8. Direct command for an interesting FACT
    if (
      lower.includes('факт') ||
      lower.includes('fact') ||
      lower.includes('интересное') ||
      lower.includes('цікаве') ||
      lower.includes('что-то новое') ||
      lower.includes('щось нове')
    ) {
      const factList = userLang === 'uk' ? SMART_FACTS_UK : userLang === 'en' ? SMART_FACTS_EN : SMART_FACTS_RU;
      const randomFact = factList[Math.floor(Math.random() * factList.length)];
      const prefix = userLang === 'uk' ? 'Дивовижний факт для вас: 💡\n\n' : userLang === 'en' ? 'Here is an amazing fact for you: 💡\n\n' : 'Удивительный факт для вас: 💡\n\n';
      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-fact-' + Date.now(),
          sender: 'assistant',
          text: `${prefix}${randomFact}`,
          lang: userLang,
          timestamp: Date.now(),
        },
      ]);
      speakResponse(randomFact, userLang);
      setIsLoading(false);
      return;
    }

    // 9. Weather Query
    if (
      lower.includes('погода') ||
      lower.includes('погоду') ||
      lower.includes('weather') ||
      lower.includes('температур') ||
      lower.includes('жарко') ||
      lower.includes('холодно')
    ) {
      try {
        let cityParam = '';
        const cityMatch = query.match(/(?:в|у|город|городе|місті|in)\s+([а-яА-Яa-zA-ZіїєґІЇЄҐ-]+)/i);
        if (cityMatch && cityMatch[1]) {
          cityParam = cityMatch[1];
        }

        const weatherRes = await fetch(
          `/api/weather${cityParam ? `?city=${encodeURIComponent(cityParam)}` : ''}`
        );
        const wData = await weatherRes.json();
        let reply = `Сейчас в ${wData.city}: ${wData.condition}. Температура ${wData.tempC}°C, ощущается как ${wData.feelsLikeC}°C, влажность ${wData.humidity}, ветер ${wData.windSpeed}.`;
        if (userLang === 'uk') {
          reply = `Зараз у місті ${wData.city}: ${wData.condition}. Температура ${wData.tempC}°C, відчувається як ${wData.feelsLikeC}°C, вологість ${wData.humidity}, вітер ${wData.windSpeed}.`;
        } else if (userLang === 'en') {
          reply = `Current weather in ${wData.city}: ${wData.condition}. Temperature is ${wData.tempC}°C, feels like ${wData.feelsLikeC}°C, humidity ${wData.humidity}, wind ${wData.windSpeed}.`;
        }

        setMessages((prev) => [
          ...prev,
          {
            id: 'ai-' + Date.now(),
            sender: 'assistant',
            text: reply,
            lang: userLang,
            weatherData: {
              city: wData.city,
              tempC: wData.tempC,
              feelsLikeC: wData.feelsLikeC,
              condition: wData.condition,
              humidity: wData.humidity,
              windSpeed: wData.windSpeed,
            },
            timestamp: Date.now(),
          },
        ]);
        speakResponse(reply, userLang);
        setIsLoading(false);
        return;
      } catch (err) {
        console.error('Weather error:', err);
      }
    }

    // 10. Link to CURRENT page
    if (
      lower.includes('этот самый сайт') ||
      lower.includes('этот сайт') ||
      lower.includes('цей сайт') ||
      lower.includes('поточний сайт') ||
      lower.includes('this site') ||
      lower.includes('current page') ||
      lower.includes('где я сейчас') ||
      lower.includes('де я зараз')
    ) {
      const reply = userLang === 'uk'
        ? `Ось пряме посилання на поточну сторінку: ${activeTab.title}`
        : userLang === 'en'
        ? `Here is the direct link to the current page: ${activeTab.title}`
        : `Вот прямая ссылка на текущую открытую страницу: ${activeTab.title}`;
      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-' + Date.now(),
          sender: 'assistant',
          text: reply,
          lang: userLang,
          link: activeTab.url,
          linkTitle: activeTab.title,
          timestamp: Date.now(),
        },
      ]);
      speakResponse(reply, userLang);
      setIsLoading(false);
      return;
    }

    // 11. Who are you (Astra)
    if (
      lower.includes('кто ты') ||
      lower.includes('хто ти') ||
      lower.includes('who are you') ||
      lower.includes('як тебе звати') ||
      lower.includes('как тебя зовут') ||
      lower.includes('що ти вмієш') ||
      lower.includes('что ты умеешь')
    ) {
      let reply =
        'Я ваш персональный голосовой ИИ-ассистент Астра новейшей версии 14.0. 🌟\n\nЯ свободно говорю и отвечаю на русском, украинском и английском языках!\n• Мгновенно открываю YouTube, Steam, Roblox или любой сайт\n• Знаю историю браузера и версии (Астра 14.0, Браузер 26.0)\n• Помогаю обойти проблемы с Microsoft Store\n• Рассказываю шутки, факты и прогноз погоды\n• Отвечаю голосом и текстом на любые вопросы!';

      if (userLang === 'uk') {
        reply =
          'Я ваш персональний голосовий ШІ-асистент Астра новітньої версії 14.0. 🌟\n\nЯ вільно розмовляю та відповідаю українською, російською та англійською мовами!\n• Миттєво відкриваю YouTube, Steam, Roblox або будь-який інший сайт\n• Знаю історію браузера та версії (Астра 14.0, Браузер 26.0)\n• Допомагаю запустити автономні інсталятори без Microsoft Store\n• Розповідаю жарти, наукові факти та погоду\n• Озвучую відповіді живим голосом!';
      } else if (userLang === 'en') {
        reply =
          'I am your personal voice AI assistant Astra, version 14.0. 🌟\n\nI speak fluently in English, Ukrainian, and Russian!\n• Instantly open YouTube, Steam, Roblox, or any website\n• System versions (Astra 14.0, Robail Browser 26.0)\n• Standalone app guides\n• Jokes, facts, and live weather\n• Natural voice speech output!';
      }

      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-' + Date.now(),
          sender: 'assistant',
          text: reply,
          lang: userLang,
          timestamp: Date.now(),
        },
      ]);
      speakResponse(reply, userLang);
      setIsLoading(false);
      return;
    }

    // 12. Links to known sites without direct open
    let resolvedSiteUrl: string | null = null;
    let resolvedSiteTitle: string | null = null;

    if (lower.includes('ютуб') || lower.includes('youtube')) {
      resolvedSiteUrl = 'https://www.youtube.com';
      resolvedSiteTitle = 'YouTube';
    } else if (lower.includes('стим') || lower.includes('стім') || lower.includes('steam')) {
      resolvedSiteUrl = 'https://store.steampowered.com';
      resolvedSiteTitle = 'Steam';
    } else if (lower.includes('википед') || lower.includes('вікіпед') || lower.includes('wikipedia')) {
      resolvedSiteUrl = userLang === 'uk' ? 'https://uk.wikipedia.org' : userLang === 'en' ? 'https://en.wikipedia.org' : 'https://ru.wikipedia.org';
      resolvedSiteTitle = userLang === 'uk' ? 'Вікіпедія' : userLang === 'en' ? 'Wikipedia' : 'Википедия';
    }

    if (
      resolvedSiteUrl &&
      (lower.includes('ссылк') || lower.includes('посиланн') || lower.includes('дай') || lower.includes('link'))
    ) {
      const reply = userLang === 'uk'
        ? `Ось пряме посилання на ${resolvedSiteTitle}:`
        : userLang === 'en'
        ? `Here is the direct link to ${resolvedSiteTitle}:`
        : `Вот прямая ссылка на ${resolvedSiteTitle}:`;
      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-' + Date.now(),
          sender: 'assistant',
          text: reply,
          lang: userLang,
          link: resolvedSiteUrl!,
          linkTitle: resolvedSiteTitle!,
          timestamp: Date.now(),
        },
      ]);
      speakResponse(reply, userLang);
      setIsLoading(false);
      return;
    }

    // 13. General Super-Intelligent AI response via Gemini (/api/gemini)
    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: query,
          lang: assistantLang,
          pageTitle: activeTab.title,
          pageUrl: activeTab.url,
          history: messages.slice(-14).map((m) => ({ sender: m.sender, text: m.text })),
          userMemory: getLongTermMemory(),
        }),
      });

      const data = await res.json();
      let replyText =
        data.text ||
        (userLang === 'uk'
          ? 'Я обдумала ваш запит.'
          : userLang === 'en'
          ? 'I processed your request.'
          : 'Я обдумала ваш запрос.');

      // Check if Gemini issued an [[OPEN:URL]] command
      let openedUrl: string | undefined = undefined;
      const openMatch = replyText.match(/\[\[OPEN:(https?:\/\/[^\s\]]+)\]\]/i);
      if (openMatch && openMatch[1]) {
        const dest = openMatch[1];
        openedUrl = dest;
        replyText = replyText.replace(/\[\[OPEN:[^\]]+\]\]/g, '').trim();
        onNavigate(dest);
      }

      // Extract regular URL if mentioned
      const urlMatch = replyText.match(/https?:\/\/[^\s)]+/);
      const extractedUrl = openedUrl || (urlMatch ? urlMatch[0] : undefined);

      const detectedReplyLang = detectOmegaLanguage(replyText, assistantLang);

      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-' + Date.now(),
          sender: 'assistant',
          text: replyText,
          lang: detectedReplyLang,
          link: extractedUrl,
          linkTitle: openedUrl
            ? detectedReplyLang === 'uk'
              ? 'Перейти на відкритий сайт'
              : detectedReplyLang === 'en'
              ? 'Open website'
              : 'Перейти на открытый сайт'
            : extractedUrl
            ? detectedReplyLang === 'uk'
              ? 'Відкрити посилання'
              : detectedReplyLang === 'en'
              ? 'Open link'
              : 'Перейти по ссылке'
            : undefined,
          actionTaken: openedUrl
            ? detectedReplyLang === 'uk'
              ? `Сайт автоматично відкрито в браузері: ${openedUrl}`
              : detectedReplyLang === 'en'
              ? `Website opened in browser: ${openedUrl}`
              : `Сайт автоматически открыт в браузере: ${openedUrl}`
            : undefined,
          timestamp: Date.now(),
        },
      ]);
      speakResponse(replyText, detectedReplyLang);
    } catch {
      const errReply =
        userLang === 'uk'
          ? 'Не вдалося отримати відповідь від сервера. Будь ласка, перевірте інтернет-з’єднання.'
          : userLang === 'en'
          ? 'Could not receive response from server. Please check your internet connection.'
          : 'Не удалось получить ответ от сервера. Пожалуйста, проверьте интернет соединение.';
      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-err-' + Date.now(),
          sender: 'assistant',
          text: errReply,
          lang: userLang,
          timestamp: Date.now(),
        },
      ]);
      speakResponse(errReply, userLang);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={containerRef}
      className={`fixed top-12 right-4 z-50 transition-all duration-200 bg-slate-900/95 backdrop-blur-xl border border-slate-750 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 ring-1 ring-purple-500/25 ${
        isExpanded
          ? 'w-[720px] max-w-[calc(100vw-2rem)] h-[calc(100vh-4.5rem)]'
          : 'w-[500px] sm:w-[560px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-4.5rem)]'
      }`}
    >
      {/* Header */}
      <div className="px-4 py-3.5 bg-slate-950/85 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-sky-500 flex items-center justify-center text-white shadow-md shadow-purple-500/25">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            {isSpeaking && (
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="font-bold text-sm text-white">Астра</h3>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                v14.0
              </span>
              <span className="text-[10px] text-purple-300/80 font-medium">
                {assistantLang === 'uk' ? '• 🇺🇦 UA' : assistantLang === 'en' ? '• 🇬🇧 EN' : assistantLang === 'ru' ? '• 🇷🇺 RU' : '• 🌐 Авто'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
              <span className="max-w-[180px] sm:max-w-[230px] truncate text-slate-300 font-medium" title={currentSession?.title}>
                {currentSession?.title || 'Диалог'}
              </span>
              <span>•</span>
              <span className="text-purple-300/90 font-medium whitespace-nowrap">
                {isSpeaking
                  ? 'Озвучивает... 🔊'
                  : isListening
                  ? 'Слушает... 🎙️'
                  : 'Память активна 🧠'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* New Chat Button */}
          <button
            type="button"
            onClick={handleStartNewChat}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-gradient-to-r from-purple-600/30 to-indigo-600/30 hover:from-purple-600/60 hover:to-indigo-600/60 text-purple-200 border border-purple-500/40 hover:border-purple-300 transition-all cursor-pointer shadow-xs active:scale-95"
            title="Создать новый чат (+ Новый чат)"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {assistantLang === 'uk' ? 'Новий чат' : assistantLang === 'en' ? 'New Chat' : 'Новый чат'}
            </span>
          </button>

          {/* Chat History Drawer Toggle */}
          <button
            type="button"
            onClick={() => setShowChatHistoryDrawer((prev) => !prev)}
            className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
              showChatHistoryDrawer
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="История прошлых диалогов"
          >
            <History className="w-4 h-4" />
          </button>

          {/* Sound Reply Toggle */}
          <button
            type="button"
            onClick={() => {
              if (isSpeaking) {
                stopSpeaking();
              } else {
                setVoiceReplyEnabled(!voiceReplyEnabled);
              }
            }}
            className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
              voiceReplyEnabled
                ? 'text-purple-300 hover:text-white hover:bg-slate-800'
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
            }`}
            title={
              isSpeaking
                ? 'Зупинити голос / Остановить голос'
                : voiceReplyEnabled
                ? 'Голосовий вивід увімкнено (натисніть, щоб вимкнути)'
                : 'Увімкнути голосовий вивід'
            }
          >
            {isSpeaking ? (
              <Square className="w-4 h-4 text-amber-400 animate-pulse" />
            ) : voiceReplyEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          {/* Microphone explicit permission requester button */}
          <button
            type="button"
            onClick={() => requestMicrophonePermission()}
            disabled={isRequestingMic}
            className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
              micGranted
                ? 'text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/20'
                : 'text-amber-400 hover:text-amber-300 hover:bg-amber-500/20 animate-pulse'
            }`}
            title={
              micGranted
                ? 'Доступ до мікрофона надано'
                : 'Надати доступ до мікрофона 🎙️'
            }
          >
            <Mic className="w-4 h-4" />
          </button>

          {/* Expand / Compact Panel Size Toggle */}
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
              isExpanded
                ? 'bg-indigo-600/40 text-indigo-200 border border-indigo-400/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title={isExpanded ? 'Сделать окно обычного размера' : 'Расширить окно Астры'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Close */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              stopSpeaking();
              stopListening();
              onClose();
            }}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-rose-500/20 hover:text-rose-300 rounded-lg transition-colors cursor-pointer"
            title="Закрити вікно (Esc)"
            aria-label="Закрити вікно"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Language Selector Bar */}
      <div className="px-4 py-2 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between text-[11px] shrink-0">
        <div className="flex items-center gap-1.5 text-slate-400">
          <Globe className="w-3.5 h-3.5 text-purple-400" />
          <span className="text-[11px] font-semibold text-slate-300">Мова / Язык / Lang:</span>
        </div>
        <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
          <button
            type="button"
            onClick={() => handleLanguageChange('auto')}
            className={`px-2.5 py-0.5 rounded text-[10px] font-semibold transition-all cursor-pointer ${
              assistantLang === 'auto'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Автоматичне визначення мови (UA, RU, EN)"
          >
            Авто
          </button>
          <button
            type="button"
            onClick={() => handleLanguageChange('uk')}
            className={`px-2.5 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
              assistantLang === 'uk'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Українська мова (Астра відповідає та говорить українською)"
          >
            <span>🇺🇦</span>
            <span>UA</span>
          </button>
          <button
            type="button"
            onClick={() => handleLanguageChange('ru')}
            className={`px-2.5 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
              assistantLang === 'ru'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Русский язык (Астра отвечает и говорит по-русски)"
          >
            <span>🇷🇺</span>
            <span>RU</span>
          </button>
          <button
            type="button"
            onClick={() => handleLanguageChange('en')}
            className={`px-2.5 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
              assistantLang === 'en'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
            title="English language (Astra speaks and replies in English)"
          >
            <span>🇬🇧</span>
            <span>EN</span>
          </button>
        </div>
      </div>

      {/* Main Content Area Wrapper (for accurate drawer positioning) */}
      <div className="relative flex-1 flex flex-col min-h-0 overflow-hidden">
      {/* Chat History Panel (Drawer) for Memory & Sessions */}
      {showChatHistoryDrawer && (
        <div className="absolute inset-0 z-40 bg-slate-950/98 backdrop-blur-xl p-4 flex flex-col animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-purple-400" />
              <h4 className="text-xs font-bold text-white">
                {assistantLang === 'uk' ? 'Минулі діалоги Астри' : assistantLang === 'en' ? 'Past Astra Chats' : 'Прошлые диалоги Астры'}
              </h4>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30">
                {chatSessions.length}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleStartNewChat}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-purple-600 hover:bg-purple-500 text-white transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-3 h-3" />
                <span>{assistantLang === 'uk' ? 'Створити чат' : assistantLang === 'en' ? 'Create Chat' : 'Создать чат'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowChatHistoryDrawer(false)}
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                title="Закрыть список чатов"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Chats list */}
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {chatSessions.map((chat) => {
              const isActive = chat.id === currentSession?.id;
              const lastMsg = chat.messages[chat.messages.length - 1];
              return (
                <div
                  key={chat.id}
                  onClick={() => handleSwitchChat(chat.id)}
                  className={`group w-full flex items-center justify-between p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                    isActive
                      ? 'bg-purple-600/20 border-purple-500/50 shadow-sm'
                      : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-900 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isActive ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400 group-hover:text-purple-300'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h5 className={`text-xs font-semibold truncate ${isActive ? 'text-white' : 'text-slate-200'}`}>
                          {chat.title}
                        </h5>
                        <span className="text-[10px] text-slate-500 shrink-0 font-mono">
                          {new Date(chat.updatedAt).toLocaleDateString([], { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {lastMsg?.text?.slice(0, 50) || 'Нет сообщений'}
                      </p>
                      <span className="text-[9px] text-purple-400/80 font-mono">
                        {chat.messages.length} {assistantLang === 'uk' ? 'повідомлень' : assistantLang === 'en' ? 'messages' : 'сообщений'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleDeleteChat(e, chat.id)}
                    className="p-1.5 ml-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/20 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Удалить диалог"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Voice Status Alert if present */}
      {speechError && (
        <div className="px-3 py-2 bg-rose-950/85 border-b border-rose-800/80 text-[11px] text-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-inner">
          <div className="flex items-center gap-1.5 flex-1">
            <Mic className="w-4 h-4 text-rose-400 shrink-0 animate-pulse" />
            <span className="leading-snug">{speechError}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
            <button
              type="button"
              onClick={async () => {
                const granted = await requestMicrophonePermission();
                if (granted) {
                  startListeningWithStream();
                }
              }}
              disabled={isRequestingMic}
              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] flex items-center gap-1 shadow transition-all cursor-pointer disabled:opacity-50"
              title="Надіслати запит доступу до мікрофона"
            >
              <Mic className="w-3 h-3 text-white" />
              <span>{isRequestingMic ? 'Запитую...' : 'Надати доступ 🎙️'}</span>
            </button>
            <button
              type="button"
              onClick={() => setSpeechError(null)}
              className="text-rose-400 hover:text-white p-1 rounded-md hover:bg-rose-900/50 transition-colors"
              title="Закрити повідомлення"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Listening Banner with Real Sound Wave Meter */}
      {isListening && (
        <div className="px-3 py-2 bg-gradient-to-r from-purple-950 via-indigo-950 to-slate-950 border-b border-purple-500/40 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2.5 text-xs text-purple-200">
            {/* Live Audio Visualizer Bars */}
            <div className="flex items-end gap-1 h-5 px-1 bg-black/40 rounded-md py-0.5">
              <span
                className="w-1 bg-rose-500 rounded-full transition-all duration-75"
                style={{ height: `${Math.max(4, Math.min(18, audioVolume * 0.4))}px` }}
              />
              <span
                className="w-1 bg-purple-400 rounded-full transition-all duration-75"
                style={{ height: `${Math.max(6, Math.min(18, audioVolume * 0.7))}px` }}
              />
              <span
                className="w-1 bg-amber-400 rounded-full transition-all duration-75"
                style={{ height: `${Math.max(8, Math.min(18, audioVolume * 1.0))}px` }}
              />
              <span
                className="w-1 bg-purple-400 rounded-full transition-all duration-75"
                style={{ height: `${Math.max(6, Math.min(18, audioVolume * 0.7))}px` }}
              />
              <span
                className="w-1 bg-rose-500 rounded-full transition-all duration-75"
                style={{ height: `${Math.max(4, Math.min(18, audioVolume * 0.4))}px` }}
              />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-white text-[11px] flex items-center gap-1.5">
                {audioVolume > 10 ? 'Мікрофон уловлює голос... 🎙️' : 'Слухаю вас... Говоріть у мікрофон'}
              </span>
              <span className="text-[10px] text-purple-300/80">
                Авто-вимкнення після паузи або натисніть «Готово»
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={autoFinishAndSendSpeech}
            className="text-[11px] font-bold px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white shadow transition-all cursor-pointer"
          >
            Готово ✓
          </button>
        </div>
      )}

      {/* Transcribing indicator */}
      {isTranscribing && (
        <div className="px-4 py-1.5 bg-indigo-950/90 border-b border-indigo-700/50 text-[11px] text-indigo-200 flex items-center gap-2 shrink-0">
          <div className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
          <span className="font-semibold">Астра розпізнає мову...</span>
        </div>
      )}

      {/* Suggestion Chips */}
      <div className="px-4 py-2.5 bg-slate-950/40 border-b border-slate-850 flex items-center gap-2 overflow-x-auto no-scrollbar text-[11px] shrink-0">
        {/* Ukrainian Prompts */}
        <button
          onClick={() => handleSend('Яка версія браузера?')}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-purple-600/30 hover:border-purple-500/40 border border-slate-700 text-slate-300 hover:text-white whitespace-nowrap transition-colors cursor-pointer"
        >
          <span>🇺🇦 Версія (14.0 / 26.0)</span>
        </button>

        <button
          onClick={() => handleSend('Розкажи історію браузера')}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-amber-600/30 hover:border-amber-500/40 border border-slate-700 text-slate-300 hover:text-white whitespace-nowrap transition-colors cursor-pointer"
        >
          <BookOpen className="w-3 h-3 text-amber-400" />
          <span>🇺🇦 Історія браузера 📜</span>
        </button>

        <button
          onClick={() => handleSend('Розкажи жарт')}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-purple-600/30 hover:border-purple-500/40 border border-slate-700 text-slate-300 hover:text-white whitespace-nowrap transition-colors cursor-pointer"
        >
          <Smile className="w-3 h-3 text-amber-400" />
          <span>🇺🇦 Жарт 😄</span>
        </button>

        <button
          onClick={() => handleSend('Відкрий YouTube')}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-rose-600/30 hover:border-rose-500/40 border border-slate-700 text-slate-300 hover:text-white whitespace-nowrap transition-colors cursor-pointer"
        >
          <Play className="w-3 h-3 text-rose-400" />
          <span>🇺🇦 YouTube ▶️</span>
        </button>

        {/* English Prompts */}
        <button
          onClick={() => handleSend('What version are you running?')}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-indigo-600/30 hover:border-indigo-500/40 border border-slate-700 text-slate-300 hover:text-white whitespace-nowrap transition-colors cursor-pointer"
        >
          <span>🇬🇧 Version info</span>
        </button>

        <button
          onClick={() => handleSend('Tell me a funny joke')}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-sky-600/30 hover:border-sky-500/40 border border-slate-700 text-slate-300 hover:text-white whitespace-nowrap transition-colors cursor-pointer"
        >
          <Smile className="w-3 h-3 text-sky-400" />
          <span>🇬🇧 Joke 😄</span>
        </button>

        <button
          onClick={() => handleSend('Tell me an interesting fact')}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-emerald-600/30 hover:border-emerald-500/40 border border-slate-700 text-slate-300 hover:text-white whitespace-nowrap transition-colors cursor-pointer"
        >
          <Lightbulb className="w-3 h-3 text-yellow-300" />
          <span>🇬🇧 Fact 💡</span>
        </button>

        {/* Russian Prompts */}
        <button
          onClick={() => handleSend('Расскажи шутку')}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-purple-600/30 hover:border-purple-500/40 border border-slate-700 text-slate-300 hover:text-white whitespace-nowrap transition-colors cursor-pointer"
        >
          <Smile className="w-3 h-3 text-amber-400" />
          <span>🇷🇺 Шутка 😄</span>
        </button>

        <button
          onClick={() => handleSend('История создания браузера')}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-amber-600/30 hover:border-amber-500/40 border border-slate-700 text-slate-300 hover:text-white whitespace-nowrap transition-colors cursor-pointer"
        >
          <BookOpen className="w-3 h-3 text-amber-400" />
          <span>🇷🇺 История 📜</span>
        </button>

        <button
          onClick={() => handleSend('Открой Steam')}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-sky-600/30 hover:border-sky-500/40 border border-slate-700 text-slate-300 hover:text-white whitespace-nowrap transition-colors cursor-pointer"
        >
          <ExternalLink className="w-3 h-3 text-sky-400" />
          <span>Steam 🎮</span>
        </button>

        <button
          onClick={() => handleSend('Какая сейчас погода?')}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-purple-600/30 hover:border-purple-500/40 border border-slate-700 text-slate-300 hover:text-white whitespace-nowrap transition-colors cursor-pointer"
        >
          <CloudSun className="w-3 h-3 text-amber-400" />
          <span>Погода 🌤️</span>
        </button>
      </div>

      {/* Chat Messages */}
      <div
        className={`flex-1 overflow-y-auto p-4 space-y-3.5 text-[13px] ${
          isExpanded ? 'min-h-[400px]' : 'min-h-[340px] max-h-[56vh]'
        }`}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.sender === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`max-w-[90%] rounded-2xl px-4 py-3 leading-relaxed relative group ${
                msg.sender === 'user'
                  ? 'bg-purple-600 text-white rounded-br-xs'
                  : 'bg-slate-800/90 text-slate-200 border border-slate-700 rounded-bl-xs'
              }`}
            >
              <div className="text-[13px] leading-relaxed">
                {renderFormattedText(msg.text)}
              </div>

              {/* Action Banner (e.g. Website Opened) */}
              {msg.actionTaken && (
                <div className="mt-2 p-2 rounded-xl bg-emerald-950/60 border border-emerald-500/40 flex items-center gap-2 text-emerald-300 text-[11px] font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>{msg.actionTaken}</span>
                </div>
              )}

              {/* Speaker button on assistant message with live voice audio */}
              {msg.sender === 'assistant' && (
                <div className="mt-2 flex items-center justify-between pt-1.5 border-t border-slate-700/50">
                  <button
                    onClick={() => speakResponse(msg.text, msg.lang, true)}
                    className="inline-flex items-center gap-1.5 text-[10px] text-purple-300 hover:text-white bg-slate-900/80 hover:bg-purple-600/30 px-2.5 py-1 rounded-md border border-slate-700/70 transition-colors cursor-pointer font-medium"
                    title="Озвучити відповідь живим голосом"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-purple-400" />
                    <span>
                      {msg.lang === 'uk'
                        ? 'Озвучити вголос 🔊'
                        : msg.lang === 'en'
                        ? 'Speak aloud 🔊'
                        : 'Озвучить ответ 🔊'}
                    </span>
                  </button>
                  <span className="text-[9px] text-slate-400 font-mono px-1.5 py-0.5 rounded bg-slate-950/60 border border-slate-800">
                    {msg.lang === 'uk' ? '🇺🇦 UA' : msg.lang === 'en' ? '🇬🇧 EN' : '🇷🇺 RU'}
                  </span>
                </div>
              )}

              {/* Weather Visual Card if present */}
              {msg.weatherData && (
                <div className="mt-2.5 p-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <CloudSun className="w-5 h-5 text-amber-400" />
                      <span className="font-bold text-white text-xs">
                        {msg.weatherData.city}
                      </span>
                    </div>
                    <span className="text-base font-black text-amber-300">
                      {msg.weatherData.tempC}°C
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[10px] text-slate-300 pt-1 border-t border-slate-800">
                    <div className="flex items-center gap-1">
                      <Thermometer className="w-3 h-3 text-rose-400" />
                      <span>Ощущается: {msg.weatherData.feelsLikeC}°C</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Droplets className="w-3 h-3 text-cyan-400" />
                      <span>Влажность: {msg.weatherData.humidity}</span>
                    </div>
                    <div className="flex items-center gap-1 col-span-2">
                      <Wind className="w-3 h-3 text-slate-400" />
                      <span>Ветер: {msg.weatherData.windSpeed}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Link Box if present */}
              {msg.link && (
                <div className="mt-2.5 p-2 rounded-xl bg-slate-900 border border-slate-750 flex flex-col gap-1.5">
                  <span className="text-[10px] font-mono text-cyan-300 truncate block">
                    {msg.link}
                  </span>
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      onClick={() => {
                        onNavigate(msg.link!);
                      }}
                      className="flex-1 py-1 px-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Открыть в браузере</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleCopyLink(msg.link!)}
                      className="p-1 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[10px] flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      {copiedLink === msg.link ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">Скопировано</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Копировать</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <span className="text-[9px] text-slate-500 mt-0.5 px-1">
              {new Date(msg.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        ))}

        {interimTranscript && (
          <div className="flex flex-col items-end">
            <div className="max-w-[85%] rounded-2xl p-2.5 bg-purple-700/60 text-purple-200 border border-purple-500/40 text-xs italic">
              <span className="animate-pulse">🎙️ {interimTranscript}...</span>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="flex items-center gap-2 p-2 text-slate-400 text-xs animate-pulse">
            <div className="w-2 h-2 rounded-full bg-purple-500 animate-ping" />
            <span>Астра думает и готовит ответ...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
      </div>

      {/* Input bar */}
      <div className="px-4 py-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2.5 shrink-0">
        {/* Microphone Button */}
        <button
          type="button"
          onClick={toggleSpeechRecognition}
          title={isListening ? 'Остановить запись голоса' : 'Сказать голосом Астре'}
          className={`p-2.5 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
            isListening
              ? 'bg-rose-600 text-white animate-pulse ring-4 ring-rose-400/40 shadow-lg shadow-rose-600/30'
              : 'bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-500/30'
          }`}
        >
          {isListening ? (
            <Mic className="w-4 h-4 text-white" />
          ) : (
            <Mic className="w-4 h-4" />
          )}
        </button>

        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={
            isListening
              ? 'Слушаю вас... Говорите'
              : 'Задайте Астре буквально любой вопрос...'
          }
          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-[13px] text-white placeholder-slate-500 outline-none focus:border-purple-500 transition-colors"
        />

        <button
          type="button"
          onClick={() => handleSend()}
          disabled={!input.trim() || isLoading}
          className="p-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white transition-colors cursor-pointer"
          title="Отправить сообщение"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
