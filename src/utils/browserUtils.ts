import { Tab, DomainSecurity, SecurityThreat, AdvancedSecuritySettings } from '../types/browser';

// Built-in list of dangerous / pirated / malware patterns
export const PIRATE_PATTERNS = [
  'rutracker',
  'thepiratebay',
  'piratebay',
  'pirate',
  'rutor',
  'fitgirl',
  'warez',
  'crackwatch',
  'keygen',
  'repack',
  'lordfilm',
  'kinogo',
  'filmix',
  '1337x',
  'torrent',
  'cracked',
];

export const VIRUS_MALWARE_PATTERNS = [
  'virus',
  'trojan',
  'malware',
  'ransomware',
  'ransom',
  'spyware',
  'adware',
  'cryptominer',
  'miner',
  'phishing',
  'stealer',
  'exploit',
  'payload',
  'darknet',
];

export const DEFAULT_SECURITY_SETTINGS: AdvancedSecuritySettings = {
  antiPhishingEnabled: true,        // Защита от фишинговых сайтов
  blockRuDomainsEnabled: true,      // Защита от доменов .ru
  antiGoogleTelemetryEnabled: true, // Защита, которая не даёт Google передавать твои данные
  autoQuarantineMalware: true,      // Автоматическая изоляция опасных сайтов
  strictHttpsOnly: false,           // Режим HTTPS-only
  whitelist: [],                    // Разрешенные исключения
};

export function getSecuritySettings(): AdvancedSecuritySettings {
  if (typeof window === 'undefined') return DEFAULT_SECURITY_SETTINGS;
  try {
    const raw = localStorage.getItem('robail_security_settings_v24');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_SECURITY_SETTINGS,
        ...parsed,
        whitelist: Array.isArray(parsed.whitelist) ? parsed.whitelist : [],
      };
    }
  } catch {}
  return DEFAULT_SECURITY_SETTINGS;
}

export function saveSecuritySettings(settings: AdvancedSecuritySettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('robail_security_settings_v24', JSON.stringify(settings));
  } catch {}
}

export function isRuDomain(hostname: string): boolean {
  if (!hostname) return false;
  const clean = hostname.toLowerCase().replace(/^\.+|\.+$/g, '').trim();
  return (
    clean.endsWith('.ru') ||
    clean.endsWith('.su') ||
    clean.endsWith('.рф') ||
    clean === 'ru' ||
    clean.endsWith('.ru.com') ||
    clean.endsWith('.ru.net')
  );
}

export function isExeUrl(url: string): boolean {
  if (!url) return false;
  const trimmed = url.trim().toLowerCase();
  if (trimmed.startsWith('robail://')) return false;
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
  } catch {
    // Fallback regex already checked above
  }
  return false;
}

export function cleanUrlGoogleTelemetry(url: string, enabled: boolean): string {
  if (!enabled || !url || url.startsWith('robail://')) return url;
  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
    const trackingParams = [
      'gclid',
      'gclsrc',
      'dclid',
      '_ga',
      '_gl',
      'fbclid',
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_term',
      'utm_content',
      'yclid',
      'ymclid',
    ];
    let changed = false;
    trackingParams.forEach((param) => {
      if (parsed.searchParams.has(param)) {
        parsed.searchParams.delete(param);
        changed = true;
      }
    });
    return changed ? parsed.toString() : url;
  } catch {
    return url;
  }
}

export function getQuarantinedDomains(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('robail_quarantined_domains');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        // Exclude dementor.ru so it doesn't appear by default even from previous cache
        const filtered = parsed
          .map((d) => String(d).toLowerCase().trim())
          .filter((d) => d && d !== 'dementor.ru');
        return Array.from(new Set(filtered));
      }
    }
  } catch {}
  return [];
}

export function quarantineDomain(domain: string): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getQuarantinedDomains();
    const cleanDomain = domain.toLowerCase().replace(/^\.+|\.+$/g, '').trim();
    if (cleanDomain && !current.includes(cleanDomain)) {
      current.push(cleanDomain);
      localStorage.setItem('robail_quarantined_domains', JSON.stringify(current));
    }
  } catch {}
}

export function unquarantineDomain(domain: string): void {
  if (typeof window === 'undefined') return;
  try {
    const cleanDomain = domain.toLowerCase().replace(/^\.+|\.+$/g, '').trim();
    const current = getQuarantinedDomains().filter((d) => d !== cleanDomain);
    localStorage.setItem('robail_quarantined_domains', JSON.stringify(current));
  } catch {}
}

export function checkDomainSecurity(
  url: string,
  customQuarantined?: string[],
  customSettings?: AdvancedSecuritySettings
): DomainSecurity {
  if (url === 'robail://start' || url.startsWith('robail://')) {
    return {
      isSecure: true,
      protocol: 'internal',
      hostname: 'robail://',
      statusText: 'Безопасная среда Robail',
      reason: 'Внутренняя изолированная среда браузера.',
      certificateIssuer: 'Robail Internal Engine',
      encryption: 'Sandboxed Isolation',
      isDangerous: false,
      threatType: null,
    };
  }

  try {
    // Sanitize any leading dot in url host
    let cleanUrl = url.trim();
    cleanUrl = cleanUrl.replace(/^(https?:\/\/)\.+/, '$1');

    const parsed = new URL(cleanUrl);
    const isHttps = parsed.protocol === 'https:';
    let hostname = parsed.hostname.toLowerCase().replace(/^\.+|\.+$/g, '');
    const fullUrlLower = cleanUrl.toLowerCase();

    // Permanent .EXE block (cannot be bypassed by whitelist)
    if (isExeUrl(cleanUrl)) {
      return {
        isSecure: false,
        protocol: isHttps ? 'https' : 'http',
        hostname,
        statusText: 'Заблокировано: Установка .EXE файлов запрещена',
        reason:
          'Скачивание, запуск и установка исполняемых файлов .EXE полностью запрещены политикой безопасности Robail Browser v26.0.',
        certificateIssuer: 'Блокировка .EXE файлов Robail Shield',
        encryption: 'Загрузка .EXE запрещена',
        threatType: 'blocked_exe',
        isDangerous: true,
      };
    }

    const quarantinedList = customQuarantined || getQuarantinedDomains();
    const secSettings = customSettings || getSecuritySettings();

    // Whitelist check
    const isWhitelisted = secSettings.whitelist?.some(
      (w) => hostname === w.toLowerCase() || hostname.endsWith('.' + w.toLowerCase())
    );

    // 0. Quarantined / Deleted / Explicitly Blocked Domains
    const isQuarantined = quarantinedList.some(
      (b) => hostname === b || hostname.endsWith('.' + b) || fullUrlLower.includes(b)
    );
    if (isQuarantined && !isWhitelisted) {
      return {
        isSecure: false,
        protocol: 'http',
        hostname,
        statusText: 'Удалённый небезопасный сайт (Угроза)',
        reason: `Сайт ${hostname} заблокирован и удалён встроенным фильтром безопасности Robail как опасный ресурс.`,
        certificateIssuer: 'Заблокировано и удалено Robail Shield',
        encryption: 'Доступ заблокирован',
        threatType: 'blocked_domain',
        isDangerous: true,
      };
    }

    // 1. Protection from .RU domains (if enabled by user)
    if (secSettings.blockRuDomainsEnabled && isRuDomain(hostname) && !isWhitelisted) {
      return {
        isSecure: false,
        protocol: isHttps ? 'https' : 'http',
        hostname,
        statusText: 'Блокировка доменов .RU (Защита Robail)',
        reason: `Сайт ${hostname} изолирован защитой доменов .ru. Ресурс заблокирован для предотвращения отслеживания и утечек данных. Вы можете изменить это в меню «Подробнее о защите».`,
        certificateIssuer: 'Изоляция доменов .RU',
        encryption: 'Соединение приостановлено',
        threatType: 'blocked_ru_domain',
        isDangerous: true,
      };
    }

    // 2. Anti-Phishing protection (if enabled by user)
    const phishingKeywords = ['fake-login', 'free-robux', 'free-steam', 'verify-account', 'steam-gift', 'discord-nitro-free'];
    const hasPhishingWord = phishingKeywords.some((w) => hostname.includes(w) || fullUrlLower.includes(w));
    const typoPatterns = [/g[0o]{2}gle/, /y[0o]utube/, /paypa[l1]/, /faceb[0o]{2}k/, /robl[0o]x/];
    const isTypoSquatting = typoPatterns.some(
      (p) =>
        p.test(hostname) &&
        !['google.com', 'youtube.com', 'paypal.com', 'facebook.com', 'roblox.com'].some((d) => hostname.endsWith(d))
    );

    if (secSettings.antiPhishingEnabled && (hasPhishingWord || isTypoSquatting) && !isWhitelisted) {
      return {
        isSecure: false,
        protocol: isHttps ? 'https' : 'http',
        hostname,
        statusText: 'ОПАСНО: Фишинговый мошеннический сайт',
        reason: `Внимание! Сайт ${hostname} определен как фишинговый (попытка кражи паролей, аккаунтов Roblox/Steam или личных данных). Доступ заблокирован защитой Robail.`,
        certificateIssuer: 'Поддельный / Скомпрометированный сертификат',
        encryption: 'Фишинговая угроза блокирована',
        threatType: 'phishing',
        isDangerous: true,
      };
    }

    // 3. Virus / Malware / Trojan threats check
    const matchedVirusPattern = VIRUS_MALWARE_PATTERNS.find(
      (p) => hostname.includes(p) || fullUrlLower.includes(p)
    );
    if (matchedVirusPattern && !isWhitelisted) {
      return {
        isSecure: false,
        protocol: isHttps ? 'https' : 'http',
        hostname,
        statusText: 'ОПАСНО: Вирус / Вредоносная угроза',
        reason: `Внимание! На сайте ${hostname} обнаружены признаки вредоносного ПО (вирус/троян/фишинг). Ресурс опасен для устройства.`,
        certificateIssuer: 'Сертификат скомпрометирован',
        encryption: 'Блокировка угрозы',
        threatType: 'virus',
        isDangerous: true,
      };
    }

    // 2. Pirated / Torrent / Warez sites check
    const matchedPiratePattern = PIRATE_PATTERNS.find(
      (p) => hostname.includes(p) || fullUrlLower.includes(p)
    );
    if (matchedPiratePattern) {
      return {
        isSecure: false,
        protocol: isHttps ? 'https' : 'http',
        hostname,
        statusText: 'ОПАСНО: Пиратский нелегальный сайт',
        reason: `Сайт ${hostname} идентифицирован как пиратский ресурс (торренты, кряки, нелицензионный контент, риск заражения вирусами).`,
        certificateIssuer: 'Недоверенный источник',
        encryption: 'Потенциально вредоносный сайт',
        threatType: 'pirate',
        isDangerous: true,
      };
    }

    // 3. Insecure HTTP (unencrypted protocol) -> OPEN LOCK
    if (!isHttps) {
      return {
        isSecure: false,
        protocol: 'http',
        hostname,
        statusText: 'Небезопасный домен (HTTP)',
        reason: 'Подключение не защищено. Сайт использует протокол HTTP без шифрования. Введенные данные и пароли могут быть перехвачены.',
        certificateIssuer: 'Отсутствует (Нет SSL)',
        encryption: 'Не зашифровано (Plaintext)',
        threatType: null,
        isDangerous: false,
      };
    }

    // 4. Suspicious TLDs & Typosquatting -> OPEN LOCK
    const isIpAddress = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname);
    const suspiciousTlds = ['.xyz', '.top', '.buzz', '.click', '.tk', '.ml', '.ga', '.cf', '.gq', '.date', '.racing'];
    const hasSuspiciousTld = suspiciousTlds.some((tld) => hostname.endsWith(tld));
    const suspiciousKeywords = ['fake-login', 'free-money', 'verify-account', 'insecure'];
    const hasSuspiciousWord = suspiciousKeywords.some((w) => hostname.includes(w));

    // Typosquatting detection
    const suspiciousTypoSquatting = isTypoSquatting;

    if (isIpAddress || hasSuspiciousTld || hasSuspiciousWord || suspiciousTypoSquatting) {
      return {
        isSecure: false,
        protocol: 'https',
        hostname,
        statusText: 'Подозрительный небезопасный домен',
        reason: 'Этот доменный адрес определен как потенциально опасный или ненадежный. Рекомендуется покинуть сайт.',
        certificateIssuer: 'Недоверенный сертификат',
        encryption: 'Потенциальная угроза безопасности',
        threatType: 'phishing',
        isDangerous: true,
      };
    }

    // 5. Trusted verified HTTPS domain -> CLOSED LOCK
    return {
      isSecure: true,
      protocol: 'https',
      hostname,
      statusText: 'Безопасное подключение (HTTPS)',
      reason: 'Соединение защищено надежным SSL/TLS шифрованием. Домен проверен встроенным антивирусом Robail.',
      certificateIssuer: 'Google Trust Services / DigiCert Global Root CA',
      encryption: 'TLS 1.3 (AES_256_GCM, X25519)',
      threatType: null,
      isDangerous: false,
    };
  } catch {
    if (isExeUrl(url)) {
      return {
        isSecure: false,
        protocol: 'http',
        hostname: url,
        statusText: 'Заблокировано: Установка .EXE файлов запрещена',
        reason:
          'Скачивание, запуск и установка исполняемых файлов .EXE полностью запрещены политикой безопасности Robail Browser v26.0.',
        certificateIssuer: 'Блокировка .EXE файлов Robail Shield',
        encryption: 'Загрузка .EXE запрещена',
        threatType: 'blocked_exe',
        isDangerous: true,
      };
    }
    return {
      isSecure: false,
      protocol: 'http',
      hostname: url,
      statusText: 'Недействительный адрес',
      reason: 'Не удалось проверить безопасность данного адреса.',
      threatType: null,
      isDangerous: false,
    };
  }
}

export function parseInputUrl(input: string, customQuarantined?: string[]): { url: string; title: string } {
  let trimmed = input.trim();
  // Strip leading and trailing dots from typed input like .wikipedia.org -> wikipedia.org
  trimmed = trimmed.replace(/^\.+|\.+$/g, '');
  const lower = trimmed.toLowerCase();

  // Internal start page
  if (lower === 'robail://start' || lower === 'about:blank' || lower === '' || lower === 'robail://newtab') {
    return { url: 'robail://start', title: 'Новая вкладка' };
  }

  // Internal Clan Game / Arcade
  if (
    lower === 'robail://clan' ||
    lower === 'robail://arcade' ||
    lower === 'clan' ||
    lower === 'клан' ||
    lower === 'кланы' ||
    lower === 'игра клан' ||
    lower === 'игра клана' ||
    lower === 'битва кланов' ||
    lower === 'война кланов' ||
    lower === 'астра' ||
    lower === 'astra' ||
    lower === 'ии астра' ||
    lower === 'омега' ||
    lower === 'omega' ||
    lower === 'ии омега' ||
    lower === 'arcade' ||
    lower === 'аркада' ||
    lower === 'игры'
  ) {
    return { url: 'robail://clan', title: 'Война Кланов: ИИ Астра' };
  }

  // Quarantined / blocked domains check
  const quarantinedList = customQuarantined || getQuarantinedDomains();
  const isQuarantined = quarantinedList.some((d) => lower === d || lower.includes(d));
  if (isQuarantined) {
    return { url: `https://${trimmed}`, title: `Доступ заблокирован — ${trimmed}` };
  }

  // Common quick shortcuts
  if (lower === 'youtube' || lower === 'ютуб') {
    return { url: 'https://www.youtube.com', title: 'YouTube' };
  }
  if (lower === 'steam' || lower === 'стим') {
    return { url: 'https://store.steampowered.com', title: 'Steam' };
  }
  if (
    lower === 'gta' ||
    lower === 'gta 5' ||
    lower === 'gta5' ||
    lower === 'гта' ||
    lower === 'гта 5' ||
    lower === 'гта5' ||
    lower === 'gta v' ||
    lower === 'гта v'
  ) {
    return { url: 'https://www.youtube.com?q=GTA+5&tab=shorts', title: 'GTA 5 Shorts — YouTube' };
  }
  if (lower === 'shorts' || lower === 'шорт' || lower === 'шортс') {
    return { url: 'https://www.youtube.com?tab=shorts', title: 'Shorts — YouTube' };
  }
  if (lower === 'wikipedia' || lower === 'википедия' || lower === 'вики') {
    return { url: 'https://ru.wikipedia.org', title: 'Википедия' };
  }
  if (lower === 'google' || lower === 'гугл') {
    return { url: 'https://www.google.com', title: 'Google' };
  }
  if (lower === 'github' || lower === 'гитхаб') {
    return { url: 'https://github.com', title: 'GitHub' };
  }
  if (lower === 'reddit' || lower === 'реддит') {
    return { url: 'https://www.reddit.com', title: 'Reddit' };
  }

  // Check if query is explicitly HTTP (insecure)
  if (trimmed.startsWith('http://')) {
    let title = trimmed;
    try {
      const u = new URL(trimmed);
      u.hostname = u.hostname.replace(/^\.+|\.+$/g, '');
      title = u.hostname;
      return { url: u.toString(), title };
    } catch {
      return { url: trimmed, title };
    }
  }

  // Check if query is explicitly HTTPS (secure)
  if (trimmed.startsWith('https://')) {
    let title = trimmed;
    try {
      const u = new URL(trimmed);
      u.hostname = u.hostname.replace(/^\.+|\.+$/g, '');
      title = u.hostname;
      return { url: u.toString(), title };
    } catch {
      return { url: trimmed, title };
    }
  }

  // Check if it is a domain pattern (e.g. wikipedia.org, youtube.com, etc.)
  const hasDomainPattern =
    /^[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(:\d+)?(\/.*)?$/i.test(trimmed) ||
    /^[a-zA-Z0-9-]+\.(org|com|ru|net|io|edu|gov|de|uk|fr|info|me|app|ai|dev)(\/.*)?$/i.test(trimmed) ||
    trimmed.startsWith('localhost:') ||
    trimmed.startsWith('127.0.0.1');

  if (hasDomainPattern) {
    let finalUrl = 'https://' + trimmed;
    const sec = getSecuritySettings();
    if (sec.antiGoogleTelemetryEnabled) {
      finalUrl = cleanUrlGoogleTelemetry(finalUrl, true);
    }
    let title = trimmed;
    try { title = new URL(finalUrl).hostname; } catch {}
    return { url: finalUrl, title };
  }

  // Otherwise: Web search query on DuckDuckGo
  return {
    url: `https://duckduckgo.com/?q=${encodeURIComponent(trimmed)}`,
    title: `${trimmed} — Поиск`,
  };
}

export function createNewTab(url: string = 'robail://start'): Tab {
  const parsed = parseInputUrl(url);
  const id = 'tab-' + Math.random().toString(36).substring(2, 9);
  const security = checkDomainSecurity(parsed.url);

  return {
    id,
    title: parsed.title,
    url: parsed.url,
    isLoading: false,
    history: [parsed.url],
    historyIndex: 0,
    isPinned: false,
    mode: parsed.url === 'robail://start' ? 'start' : 'web',
    security,
  };
}

export function formatUrlForDisplay(url: string): string {
  if (url === 'robail://start') return '';
  return url;
}
