/* ==========================================================================
   SECRET TREEHOUSE DIARY — APPLICATION LOGIC & LOCAL ENCRYPTION
   ========================================================================== */
(() => {
  'use strict';

  const STORAGE_META_KEY = 'std_vault_meta_v1';
  const STORAGE_ENTRIES_KEY = 'std_vault_entries_v1';
  const VERIFIER_TOKEN = 'TREEHOUSE_VERIFIED_V1';
  const IDLE_TIMEOUT_MS = 2 * 60 * 1000; // 2 minutes

  /* ------------------------------------------------------------------------
     CATALOGS: MOODS, WEATHER, WASHI TAPES, THEMES, STORY PROMPTS, DECOY DATA
     ------------------------------------------------------------------------ */
  const MOODS = [
    {
      id: 'happy-sun',
      label: 'Happy Sun',
      svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
        <g stroke="#2B2D42" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <line x1="32" y1="4" x2="32" y2="11"/><line x1="32" y1="53" x2="32" y2="60"/>
          <line x1="4" y1="32" x2="11" y2="32"/><line x1="53" y1="32" x2="60" y2="32"/>
          <line x1="12" y1="12" x2="17" y2="17"/><line x1="47" y1="47" x2="52" y2="52"/>
          <line x1="52" y1="12" x2="47" y2="17"/><line x1="17" y1="47" x2="12" y2="52"/>
          <circle cx="32" cy="32" r="16" fill="#FFD166"/>
          <circle cx="26.5" cy="29.5" r="2" fill="#2B2D42" stroke="none"/>
          <circle cx="37.5" cy="29.5" r="2" fill="#2B2D42" stroke="none"/>
          <circle cx="23" cy="34" r="2.4" fill="#FF6B6B" stroke="none" opacity="0.7"/>
          <circle cx="41" cy="34" r="2.4" fill="#FF6B6B" stroke="none" opacity="0.7"/>
          <path d="M26 35 Q32 41 38 35" fill="none"/>
        </g>
      </svg>`
    },
    {
      id: 'grumpy-cloud',
      label: 'Grumpy Cloud',
      svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
        <g stroke="#2B2D42" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <path d="M16 42 H48 C54 42 58 37 58 31 C58 25 53 20 47 20 C45 13 38 9 31 9 C24 9 18 14 16 21 C10 22 6 27 6 33 C6 38 10 42 16 42 Z" fill="#9BB1FF"/>
          <line x1="22" y1="24" x2="28" y2="27"/><line x1="42" y1="24" x2="36" y2="27"/>
          <circle cx="25" cy="30" r="2" fill="#2B2D42" stroke="none"/>
          <circle cx="39" cy="30" r="2" fill="#2B2D42" stroke="none"/>
          <path d="M27 37 Q32 33 37 37" fill="none"/>
          <polygon points="31,42 25,52 31,52 28,60 39,48 33,48" fill="#FFD166"/>
        </g>
      </svg>`
    },
    {
      id: 'starry-eyed',
      label: 'Starry-Eyed',
      svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
        <g stroke="#2B2D42" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
          <polygon points="32,5 39,22 58,24 44,36 48,55 32,46 16,55 20,36 6,24 25,22" fill="#FFD166"/>
          <polygon points="24,25 26,29 30,29 27,32 28,36 24,34 20,36 21,32 18,29 22,29" fill="#FF6B6B" stroke-width="1.8"/>
          <polygon points="40,25 42,29 46,29 43,32 44,36 40,34 36,36 37,32 34,29 38,29" fill="#4ECDC4" stroke-width="1.8"/>
          <path d="M26 39 Q32 44 38 39" fill="none"/>
        </g>
      </svg>`
    },
    {
      id: 'sleepy-moon',
      label: 'Sleepy Moon',
      svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
        <g stroke="#2B2D42" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <path d="M41 12 C27 12 16 23 16 37 C16 49 26 57 38 57 C45 57 51 54 54 49 C42 50 32 41 32 29 C32 21 35 16 41 12 Z" fill="#A06CD5"/>
          <path d="M24 31 Q27 34 30 31" fill="none"/>
          <circle cx="29" cy="40" r="2.2" fill="#FF6B6B" stroke="none"/>
          <path d="M44 18 L51 18 L44 25 L51 25" fill="none" stroke-width="2.4"/>
          <path d="M51 11 L56 11 L51 16 L56 16" fill="none" stroke-width="2"/>
        </g>
      </svg>`
    },
    {
      id: 'silly-monster',
      label: 'Silly Monster',
      svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
        <g stroke="#2B2D42" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 14 L15 6" /><circle cx="14" cy="6" r="3" fill="#FFD166"/>
          <path d="M44 14 L49 6" /><circle cx="50" cy="6" r="3" fill="#FFD166"/>
          <rect x="14" y="14" width="36" height="40" rx="16" fill="#4ECDC4"/>
          <circle cx="32" cy="27" r="8" fill="#FFFDF7"/>
          <circle cx="34" cy="27" r="3.5" fill="#2B2D42" stroke="none"/>
          <path d="M22 40 Q32 48 42 40" fill="#2B2D42"/>
          <path d="M29 43 V49 C29 52 35 52 35 49 V43 Z" fill="#FF6B6B"/>
        </g>
      </svg>`
    },
    {
      id: 'rainbow',
      label: 'Rainbow',
      svg: `<svg viewBox="0 0 64 64" aria-hidden="true">
        <g stroke="#2B2D42" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M10 42 A22 22 0 0 1 54 42" fill="none" stroke="#FF6B6B" stroke-width="7"/>
          <path d="M16 42 A16 16 0 0 1 48 42" fill="none" stroke="#FFD166" stroke-width="6"/>
          <path d="M22 42 A10 10 0 0 1 42 42" fill="none" stroke="#4ECDC4" stroke-width="5"/>
          <path d="M10 42 A22 22 0 0 1 54 42" fill="none" stroke="#2B2D42" stroke-width="2.5"/>
          <path d="M8 50 H24 C27 50 29 47 29 44 C29 41 26 39 23 39 C22 36 18 35 15 37 C11 37 8 40 8 44 C6 45 6 50 8 50 Z" fill="#FFFDF7"/>
          <path d="M38 50 H54 C57 50 59 47 59 44 C59 41 56 39 53 39 C52 36 48 35 45 37 C41 37 38 40 38 44 C36 45 36 50 38 50 Z" fill="#FFFDF7"/>
        </g>
      </svg>`
    }
  ];

  const WEATHERS = [
    { id: 'sunny', label: 'Sunny', icon: '☀️' },
    { id: 'breezy', label: 'Breezy', icon: '🍃' },
    { id: 'rainy', label: 'Rainy', icon: '🌧️' },
    { id: 'snowy', label: 'Snowy', icon: '❄️' },
    { id: 'starry', label: 'Starry Night', icon: '✨' },
    { id: 'rainbow', label: 'Rainbow Sky', icon: '🌈' }
  ];

  const WASHI_STYLES = [
    { id: 'stripes', label: 'Rainbow', cls: 'washi-stripes' },
    { id: 'dots', label: 'Polka', cls: 'washi-dots' },
    { id: 'stars', label: 'Mint Stripes', cls: 'washi-stars' },
    { id: 'gingham', label: 'Picnic', cls: 'washi-gingham' },
    { id: 'hearts', label: 'Berry', cls: 'washi-hearts' },
    { id: 'zigzag', label: 'Zigzag', cls: 'washi-zigzag' }
  ];

  const PAGE_THEMES = [
    {
      id: 'forest',
      label: 'Magical Forest',
      cover: '#6BCB77',
      doodle: `<svg viewBox="0 0 64 64" width="54" height="54"><g stroke="#2B2D42" stroke-width="2.6" stroke-linejoin="round"><circle cx="32" cy="24" r="16" fill="#6BCB77"/><rect x="28" y="36" width="8" height="20" rx="3" fill="#D99B66"/><circle cx="24" cy="21" r="3" fill="#FFD166"/><circle cx="39" cy="27" r="2.5" fill="#FF6B6B"/></g></svg>`
    },
    {
      id: 'space',
      label: 'Space Adventure',
      cover: '#A06CD5',
      doodle: `<svg viewBox="0 0 64 64" width="54" height="54"><g stroke="#2B2D42" stroke-width="2.6" stroke-linejoin="round"><circle cx="32" cy="32" r="14" fill="#4ECDC4"/><ellipse cx="32" cy="32" rx="25" ry="7" transform="rotate(-18 32 32)" fill="none" stroke="#FFD166" stroke-width="4"/><ellipse cx="32" cy="32" rx="25" ry="7" transform="rotate(-18 32 32)" fill="none"/></g></svg>`
    },
    {
      id: 'candy',
      label: 'Candy Land',
      cover: '#FF8FAB',
      doodle: `<svg viewBox="0 0 64 64" width="54" height="54"><g stroke="#2B2D42" stroke-width="2.6" stroke-linecap="round"><line x1="32" y1="36" x2="32" y2="58" stroke-width="4"/><circle cx="32" cy="24" r="15" fill="#FF6B6B"/><path d="M24 24 A8 8 0 0 1 40 24 A5 5 0 0 1 30 24" fill="none" stroke="#FFFDF7" stroke-width="3.5"/></g></svg>`
    },
    {
      id: 'rainy',
      label: 'Cozy Rainy Day',
      cover: '#4ECDC4',
      doodle: `<svg viewBox="0 0 64 64" width="54" height="54"><g stroke="#2B2D42" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 32 H46 C50 32 52 29 52 25 C52 21 48 18 44 18 C42 12 36 9 30 9 C24 9 19 13 18 19 C13 20 10 23 10 27 C10 30 12 32 16 32 Z" fill="#FFFDF7"/><path d="M20 40 L17 48 M31 40 L28 48 M42 40 L39 48" stroke="#4ECDC4" stroke-width="3.5"/></g></svg>`
    }
  ];

  const STORY_PROMPTS = [
    'If my backpack could talk today, what secret would it spill?',
    'I found a tiny glowing key tucked under a treehouse floorboard...',
    'Three things that made me smile or giggle today were...',
    'If I could invent a brand-new ice cream flavor, what would be inside?',
    'Today I felt like a brave explorer because...',
    'If a friendly dragon landed in my backyard right now, we would...'
  ];

  const SPACE_FACTS = [
    {
      title: "Saturn's Giant Rings",
      body: "Saturn's famous rings are made of billions of chunks of ice and rock—some as tiny as grains of sand and others as big as houses!"
    },
    {
      title: 'A Day on Venus',
      body: 'Venus spins so slowly that one single day on Venus is actually longer than an entire year on Venus!'
    },
    {
      title: 'Footprints on the Moon',
      body: 'Because the Moon has no wind or rain, astronaut footprints left there over 50 years ago are still completely preserved!'
    },
    {
      title: 'Olympus Mons on Mars',
      body: 'Mars is home to Olympus Mons, a giant volcano that is nearly three times taller than Mount Everest!'
    },
    {
      title: 'Floating in Jupiter’s Clouds',
      body: 'Jupiter is the biggest planet in our solar system—more than 1,300 Earths could fit inside it!'
    }
  ];

  const MATH_PUZZLES = [
    { q: 'If a rocket flies 12 miles per second for 3 seconds, how many miles does it travel?', options: ['24 miles', '36 miles', '48 miles', '15 miles'], answer: 1 },
    { q: 'An astronaut packs 28 space snacks and shares 9 with her crew. How many are left?', options: ['17 snacks', '19 snacks', '21 snacks', '18 snacks'], answer: 1 },
    { q: 'There are 7 stars in each constellation. How many stars are in 6 constellations?', options: ['35 stars', '42 stars', '49 stars', '36 stars'], answer: 1 },
    { q: 'A moon rover drives 15 meters north and then 27 meters east. How far did it drive in total?', options: ['42 meters', '32 meters', '52 meters', '44 meters'], answer: 0 },
    { q: 'If 48 aliens board 8 flying saucers equally, how many aliens are in each saucer?', options: ['5 aliens', '6 aliens', '7 aliens', '8 aliens'], answer: 1 }
  ];

  /* ------------------------------------------------------------------------
     APPLICATION STATE
     ------------------------------------------------------------------------ */
  const state = {
    unlocked: false,
    decoyActive: false,
    isPickingFile: false,
    setupMode: false,
    setupStep: 1, // 1 = enter first code, 2 = confirm code
    setupFirstPin: '',
    pinBuffer: '',
    sessionSecret: null, // Derived or verified secret kept only while unlocked
    nickname: 'Diary Keeper',
    entries: [],
    activeEntryId: null,
    draft: createFreshDraft(),
    activeTab: 'write',
    favFilterOnly: false,
    idleTimerId: null,
    spaceFactIndex: 0,
    mathPuzzleIndex: 0,
    decoyScore: 0,
    mathAnswered: false
  };

  function createFreshDraft() {
    return {
      date: getTodayISO(),
      title: '',
      body: '',
      mood: 'happy-sun',
      weather: 'sunny',
      washi: 'stripes',
      theme: 'forest',
      favorite: false
    };
  }

  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /* ------------------------------------------------------------------------
     DOM REFERENCES
     ------------------------------------------------------------------------ */
  const el = {
    lockScreen: document.getElementById('lockScreen'),
    decoyScreen: document.getElementById('decoyScreen'),
    diaryApp: document.getElementById('diaryApp'),
    treehouseDoor: document.getElementById('treehouseDoor'),
    padlockCharacter: document.getElementById('padlockCharacter'),
    lockSubtitle: document.getElementById('lockSubtitle'),
    lockNoticeBanner: document.getElementById('lockNoticeBanner'),
    setupBanner: document.getElementById('setupBanner'),
    setupStepText: document.getElementById('setupStepText'),
    setupNameRow: document.getElementById('setupNameRow'),
    keeperNameInput: document.getElementById('keeperNameInput'),
    pinDots: Array.from(document.querySelectorAll('#pinDots .pin-dot')),
    pinFeedback: document.getElementById('pinFeedback'),
    pinClearBtn: document.getElementById('pinClearBtn'),
    pinBackBtn: document.getElementById('pinBackBtn'),
    restartSetupBtn: document.getElementById('restartSetupBtn'),
    lockedRestoreBtn: document.getElementById('lockedRestoreBtn'),

    decoyScore: document.getElementById('decoyScore'),
    decoyReturnBtn: document.getElementById('decoyReturnBtn'),
    spaceFactTitle: document.getElementById('spaceFactTitle'),
    spaceFactBody: document.getElementById('spaceFactBody'),
    nextSpaceFactBtn: document.getElementById('nextSpaceFactBtn'),
    mathQuestionText: document.getElementById('mathQuestionText'),
    mathOptions: document.getElementById('mathOptions'),
    mathFeedback: document.getElementById('mathFeedback'),
    nextMathBtn: document.getElementById('nextMathBtn'),

    keeperGreeting: document.getElementById('keeperGreeting'),
    lockNowBtn: document.getElementById('lockNowBtn'),
    quickHideBtn: document.getElementById('quickHideBtn'),

    bookTabs: Array.from(document.querySelectorAll('.book-tab')),
    entryCountBadge: document.getElementById('entryCountBadge'),
    panelWrite: document.getElementById('panelWrite'),
    panelBookshelf: document.getElementById('panelBookshelf'),
    panelBackup: document.getElementById('panelBackup'),

    hardcoverShell: document.querySelector('.hardcover-shell'),
    openBook: document.getElementById('openBook'),
    editorWashiTL: document.getElementById('editorWashiTL'),
    editorWashiTR: document.getElementById('editorWashiTR'),
    themeDoodleBadge: document.getElementById('themeDoodleBadge'),
    entryDateDisplay: document.getElementById('entryDateDisplay'),
    entryDateInput: document.getElementById('entryDateInput'),
    favoriteBtn: document.getElementById('favoriteBtn'),
    entryTitleInput: document.getElementById('entryTitleInput'),
    stampedMoodSlot: document.getElementById('stampedMoodSlot'),
    stampedMoodSvg: document.getElementById('stampedMoodSvg'),
    stampedMoodLabel: document.getElementById('stampedMoodLabel'),
    weatherPicker: document.getElementById('weatherPicker'),
    moodPicker: document.getElementById('moodPicker'),
    washiPicker: document.getElementById('washiPicker'),
    themePicker: document.getElementById('themePicker'),
    promptSparkBtn: document.getElementById('promptSparkBtn'),
    promptBubble: document.getElementById('promptBubble'),
    promptBubbleText: document.getElementById('promptBubbleText'),
    usePromptBtn: document.getElementById('usePromptBtn'),
    entryBodyInput: document.getElementById('entryBodyInput'),
    wordCountDisplay: document.getElementById('wordCountDisplay'),
    editingBadge: document.getElementById('editingBadge'),
    newPageBtn: document.getElementById('newPageBtn'),
    saveEntryBtn: document.getElementById('saveEntryBtn'),

    searchInput: document.getElementById('searchInput'),
    moodFilterSelect: document.getElementById('moodFilterSelect'),
    themeFilterSelect: document.getElementById('themeFilterSelect'),
    favFilterBtn: document.getElementById('favFilterBtn'),
    bookshelfGrid: document.getElementById('bookshelfGrid'),
    emptyShelfState: document.getElementById('emptyShelfState'),
    goWriteFromEmptyBtn: document.getElementById('goWriteFromEmptyBtn'),

    exportPwdInput: document.getElementById('exportPwdInput'),
    exportPwdConfirmInput: document.getElementById('exportPwdConfirmInput'),
    exportBackupBtn: document.getElementById('exportBackupBtn'),
    restoreFileInput: document.getElementById('restoreFileInput'),
    restorePwdInput: document.getElementById('restorePwdInput'),
    restoreModeSelect: document.getElementById('restoreModeSelect'),
    restoreBackupBtn: document.getElementById('restoreBackupBtn'),
    oldPinInput: document.getElementById('oldPinInput'),
    newPinInput: document.getElementById('newPinInput'),
    changePinBtn: document.getElementById('changePinBtn'),
    eraseAllBtn: document.getElementById('eraseAllBtn'),

    storybookModal: document.getElementById('storybookModal'),
    modalTitle: document.getElementById('modalTitle'),
    modalMessage: document.getElementById('modalMessage'),
    modalExtraContent: document.getElementById('modalExtraContent'),
    modalActions: document.getElementById('modalActions'),
    toastContainer: document.getElementById('toastContainer')
  };

  /* ------------------------------------------------------------------------
     CRYPTO ENGINE (AES-GCM VIA WEBCRYPTO + PURE-JS FALLBACK FOR FILE://)
     ------------------------------------------------------------------------ */
  const textEncoder = new TextEncoder();
  const textDecoder = new TextDecoder();

  function toBase64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin);
  }

  function fromBase64(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  }

  function randomBytes(len) {
    const arr = new Uint8Array(len);
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < len; i++) {
        arr[i] = Math.floor(Math.random() * 256);
      }
    }
    return arr;
  }

  // Pure-JS SHA-256 fallback so local encryption works even on non-secure file:// contexts
  function sha256Bytes(dataBytes) {
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const len = dataBytes.length;
    const bitLen = len * 8;
    const paddedLen = Math.ceil((len + 9) / 64) * 64;
    const msg = new Uint8Array(paddedLen);
    msg.set(dataBytes);
    msg[len] = 0x80;
    const dv = new DataView(msg.buffer);
    dv.setUint32(paddedLen - 4, bitLen >>> 0, false);
    dv.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);

    const w = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));

    for (let offset = 0; offset < paddedLen; offset += 64) {
      for (let i = 0; i < 16; i++) {
        w[i] = dv.getUint32(offset + i * 4, false);
      }
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ ((~e) & g);
        const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e;
        e = (d + temp1) >>> 0;
        d = c; c = b; b = a;
        a = (temp1 + temp2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
      H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
      H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }

    const out = new Uint8Array(32);
    const outDv = new DataView(out.buffer);
    H.forEach((val, idx) => outDv.setUint32(idx * 4, val, false));
    return out;
  }

  function deriveFallbackKey(secret, saltBytes, rounds = 1500) {
    const secretBytes = textEncoder.encode(secret);
    let block = new Uint8Array(secretBytes.length + saltBytes.length);
    block.set(secretBytes);
    block.set(saltBytes, secretBytes.length);
    let digest = sha256Bytes(block);
    for (let i = 0; i < rounds; i++) {
      const next = new Uint8Array(digest.length + saltBytes.length);
      next.set(digest);
      next.set(saltBytes, digest.length);
      digest = sha256Bytes(next);
    }
    return digest;
  }

  function fallbackXorTransform(dataBytes, keyBytes, ivBytes) {
    const out = new Uint8Array(dataBytes.length);
    let counter = 0;
    for (let pos = 0; pos < dataBytes.length; pos += 32) {
      const seed = new Uint8Array(keyBytes.length + ivBytes.length + 4);
      seed.set(keyBytes);
      seed.set(ivBytes, keyBytes.length);
      seed[seed.length - 4] = (counter >>> 24) & 0xff;
      seed[seed.length - 3] = (counter >>> 16) & 0xff;
      seed[seed.length - 2] = (counter >>> 8) & 0xff;
      seed[seed.length - 1] = counter & 0xff;
      const keystream = sha256Bytes(seed);
      const chunkLen = Math.min(32, dataBytes.length - pos);
      for (let j = 0; j < chunkLen; j++) {
        out[pos + j] = dataBytes[pos + j] ^ keystream[j];
      }
      counter++;
    }
    return out;
  }

  function fallbackComputeMac(keyBytes, ivBytes, cipherBytes) {
    const payload = new Uint8Array(keyBytes.length + ivBytes.length + cipherBytes.length);
    payload.set(keyBytes);
    payload.set(ivBytes, keyBytes.length);
    payload.set(cipherBytes, keyBytes.length + ivBytes.length);
    return sha256Bytes(payload);
  }

  async function deriveAesKey(secret, saltBytes) {
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      textEncoder.encode(secret),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );
    return window.crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: saltBytes, iterations: 90000, hash: 'SHA-256' },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function encryptString(plainText, secret) {
    const salt = randomBytes(16);
    const iv = randomBytes(12);
    const plainBytes = textEncoder.encode(plainText);

    if (window.crypto && window.crypto.subtle) {
      const key = await deriveAesKey(secret, salt);
      const cipherBuffer = await window.crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        plainBytes
      );
      return {
        mode: 'aes-gcm',
        salt: toBase64(salt),
        iv: toBase64(iv),
        ct: toBase64(new Uint8Array(cipherBuffer))
      };
    }

    const key = deriveFallbackKey(secret, salt);
    const ctBytes = fallbackXorTransform(plainBytes, key, iv);
    const mac = fallbackComputeMac(key, iv, ctBytes);
    return {
      mode: 'js-ctr',
      salt: toBase64(salt),
      iv: toBase64(iv),
      ct: toBase64(ctBytes),
      mac: toBase64(mac)
    };
  }

  async function decryptString(envelope, secret) {
    if (!envelope || !envelope.salt || !envelope.iv || !envelope.ct) {
      throw new Error('Malformed encrypted payload.');
    }
    const salt = fromBase64(envelope.salt);
    const iv = fromBase64(envelope.iv);
    const ct = fromBase64(envelope.ct);

    if (envelope.mode === 'aes-gcm') {
      if (!window.crypto || !window.crypto.subtle) {
        throw new Error('WebCrypto is unavailable in this browser context.');
      }
      const key = await deriveAesKey(secret, salt);
      const plainBuffer = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        key,
        ct
      );
      return textDecoder.decode(plainBuffer);
    }

    if (envelope.mode === 'js-ctr') {
      const key = deriveFallbackKey(secret, salt);
      const expectedMac = toBase64(fallbackComputeMac(key, iv, ct));
      if (expectedMac !== envelope.mac) {
        throw new Error('Invalid code or password.');
      }
      const plainBytes = fallbackXorTransform(ct, key, iv);
      return textDecoder.decode(plainBytes);
    }

    throw new Error('Unsupported encryption mode.');
  }

  /* ------------------------------------------------------------------------
     VAULT PERSISTENCE HELPERS
     ------------------------------------------------------------------------ */
  function readMeta() {
    try {
      const raw = localStorage.getItem(STORAGE_META_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  async function saveMetaAndEntries(secret, nickname, entries) {
    const verifierEnvelope = await encryptString(VERIFIER_TOKEN, secret);
    const entriesEnvelope = await encryptString(JSON.stringify(entries), secret);
    localStorage.setItem(
      STORAGE_META_KEY,
      JSON.stringify({
        version: 1,
        nickname: nickname || 'Diary Keeper',
        verifier: verifierEnvelope
      })
    );
    localStorage.setItem(STORAGE_ENTRIES_KEY, JSON.stringify(entriesEnvelope));
  }

  async function saveEntriesOnly() {
    if (!state.unlocked || !state.sessionSecret) return;
    const entriesEnvelope = await encryptString(JSON.stringify(state.entries), state.sessionSecret);
    localStorage.setItem(STORAGE_ENTRIES_KEY, JSON.stringify(entriesEnvelope));
  }

  async function verifyAndLoadVault(pin) {
    const meta = readMeta();
    if (!meta || !meta.verifier) {
      throw new Error('Vault not initialized.');
    }
    const token = await decryptString(meta.verifier, pin);
    if (token !== VERIFIER_TOKEN) {
      throw new Error('Incorrect code.');
    }
    let entries = [];
    const rawEntries = localStorage.getItem(STORAGE_ENTRIES_KEY);
    if (rawEntries) {
      const decoded = await decryptString(JSON.parse(rawEntries), pin);
      const parsed = JSON.parse(decoded);
      if (Array.isArray(parsed)) entries = parsed;
    }
    return { nickname: meta.nickname || 'Diary Keeper', entries };
  }

  /* ------------------------------------------------------------------------
     UI UTILITIES: TOASTS, MODALS, SAFE HTML ESCAPING
     ------------------------------------------------------------------------ */
  function showToast(message, variant = 'yellow') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${variant}`;
    toast.textContent = message;
    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 2800);
  }

  function openModal({ title, message, extraHtml = '', buttons = [] }) {
    el.modalTitle.textContent = title;
    el.modalMessage.textContent = message;
    el.modalExtraContent.innerHTML = extraHtml;
    el.modalActions.innerHTML = '';

    buttons.forEach((btnCfg) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn btn-sm ${btnCfg.cls || 'btn-cream'}`;
      btn.textContent = btnCfg.label;
      btn.addEventListener('click', () => {
        if (btnCfg.onClick) btnCfg.onClick();
      });
      el.modalActions.appendChild(btn);
    });

    el.storybookModal.classList.remove('hidden');
  }

  function closeModal() {
    el.storybookModal.classList.add('hidden');
    el.modalExtraContent.innerHTML = '';
    el.modalActions.innerHTML = '';
  }

  function formatDisplayDate(iso) {
    if (!iso) return 'Today';
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    return dt.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function findMood(id) {
    return MOODS.find((m) => m.id === id) || MOODS[0];
  }

  function findWeather(id) {
    return WEATHERS.find((w) => w.id === id) || WEATHERS[0];
  }

  function findWashi(id) {
    return WASHI_STYLES.find((w) => w.id === id) || WASHI_STYLES[0];
  }

  function findTheme(id) {
    return PAGE_THEMES.find((t) => t.id === id) || PAGE_THEMES[0];
  }

  /* ------------------------------------------------------------------------
     LOCK SCREEN & PIN FLOW
     ------------------------------------------------------------------------ */
  function refreshLockScreenUI(noticeMsg = '') {
    const meta = readMeta();
    state.pinBuffer = '';
    updatePinDots();
    el.padlockCharacter.classList.remove('unlocked', 'shake');
    el.treehouseDoor.classList.remove('unlocking');

    if (noticeMsg) {
      el.lockNoticeBanner.textContent = noticeMsg;
      el.lockNoticeBanner.classList.remove('hidden');
    } else {
      el.lockNoticeBanner.classList.add('hidden');
    }

    if (!meta) {
      state.setupMode = true;
      state.setupStep = 1;
      state.setupFirstPin = '';
      el.setupBanner.classList.remove('hidden');
      el.setupNameRow.classList.remove('hidden');
      el.restartSetupBtn.classList.add('hidden');
      el.lockSubtitle.textContent = 'Welcome! Create your own 4-digit secret code';
      el.setupStepText.textContent = 'Step 1 of 2: Pick a 4-digit code only you know!';
      setPinFeedback('Tap 4 numbers to create your code!', '');
    } else {
      state.setupMode = false;
      el.setupBanner.classList.add('hidden');
      el.restartSetupBtn.classList.add('hidden');
      el.lockSubtitle.textContent = `Hi ${meta.nickname || 'Diary Keeper'}! Enter your secret code`;
      setPinFeedback('Tap 4 magic numbers!', '');
    }
  }

  function updatePinDots() {
    el.pinDots.forEach((dot, idx) => {
      dot.classList.toggle('filled', idx < state.pinBuffer.length);
    });
  }

  function setPinFeedback(text, type) {
    el.pinFeedback.textContent = text;
    el.pinFeedback.className = `pin-feedback${type ? ' ' + type : ''}`;
  }

  function triggerPadlockShake(msg) {
    el.padlockCharacter.classList.remove('shake');
    void el.padlockCharacter.offsetWidth;
    el.padlockCharacter.classList.add('shake');
    setPinFeedback(msg, 'error');
    state.pinBuffer = '';
    setTimeout(updatePinDots, 260);
  }

  async function handlePinComplete(pin) {
    if (state.setupMode) {
      if (state.setupStep === 1) {
        state.setupFirstPin = pin;
        state.setupStep = 2;
        state.pinBuffer = '';
        updatePinDots();
        el.setupNameRow.classList.add('hidden');
        el.restartSetupBtn.classList.remove('hidden');
        el.setupStepText.textContent = 'Step 2 of 2: Type that same 4-digit code again!';
        setPinFeedback('Now confirm your secret code!', '');
        return;
      }

      if (pin !== state.setupFirstPin) {
        triggerPadlockShake("Oops! Those codes didn't match. Try Step 2 again!");
        return;
      }

      const nickname = (el.keeperNameInput.value || '').trim() || 'Diary Keeper';
      try {
        await saveMetaAndEntries(pin, nickname, []);
        state.nickname = nickname;
        state.entries = [];
        state.sessionSecret = pin;
        animateUnlockAndEnter(true);
      } catch (err) {
        triggerPadlockShake('Could not initialize local vault: ' + err.message);
      }
      return;
    }

    // Normal unlock
    try {
      const result = await verifyAndLoadVault(pin);
      state.nickname = result.nickname;
      state.entries = result.entries;
      state.sessionSecret = pin;
      animateUnlockAndEnter(false);
    } catch {
      triggerPadlockShake('Oops! Wrong magic code! Try again!');
    }
  }

  function animateUnlockAndEnter(isFirstSetup) {
    setPinFeedback('Magic code accepted! Opening treehouse...', 'success');
    el.padlockCharacter.classList.add('unlocked');
    el.treehouseDoor.classList.add('unlocking');

    setTimeout(() => {
      state.unlocked = true;
      state.decoyActive = false;
      state.pinBuffer = '';
      el.lockScreen.classList.add('hidden');
      el.decoyScreen.classList.add('hidden');
      el.diaryApp.classList.remove('hidden');

      el.keeperGreeting.textContent = `Welcome back, ${state.nickname}!`;
      startNewBlankPage(true);
      switchBookTab('write');
      renderBookshelf();
      updateEntryBadge();
      resetIdleTimer();

      showToast(
        isFirstSetup
          ? 'Treehouse unlocked! Write your very first secret story!'
          : 'Welcome inside your Secret Treehouse!',
        'yellow'
      );
    }, 420);
  }

  function lockDiary(reasonNotice = '', showDecoy = false) {
    clearTimeout(state.idleTimerId);
    state.idleTimerId = null;

    // Purge decrypted state & DOM immediately
    state.unlocked = false;
    state.sessionSecret = null;
    state.entries = [];
    state.activeEntryId = null;
    state.draft = createFreshDraft();

    el.entryTitleInput.value = '';
    el.entryBodyInput.value = '';
    el.bookshelfGrid.innerHTML = '';
    el.exportPwdInput.value = '';
    el.exportPwdConfirmInput.value = '';
    el.restorePwdInput.value = '';
    el.oldPinInput.value = '';
    el.newPinInput.value = '';
    closeModal();

    document.body.className = 'theme-forest';
    el.diaryApp.classList.add('hidden');

    if (showDecoy) {
      state.decoyActive = true;
      el.lockScreen.classList.add('hidden');
      el.decoyScreen.classList.remove('hidden');
      renderDecoyContent();
    } else {
      state.decoyActive = false;
      el.decoyScreen.classList.add('hidden');
      el.lockScreen.classList.remove('hidden');
      refreshLockScreenUI(reasonNotice);
    }
  }

  function appendPinDigit(digit) {
    if (state.unlocked || state.decoyActive) return;
    if (state.pinBuffer.length >= 4) return;
    state.pinBuffer += digit;
    updatePinDots();
    if (state.pinBuffer.length === 4) {
      handlePinComplete(state.pinBuffer);
    }
  }

  /* ------------------------------------------------------------------------
     AUTO-LOCK (2 MIN IDLE & TAB SWITCH) + QUICK HIDE
     ------------------------------------------------------------------------ */
  function resetIdleTimer() {
    if (!state.unlocked) return;
    clearTimeout(state.idleTimerId);
    state.idleTimerId = setTimeout(() => {
      if (state.unlocked) {
        lockDiary('Auto-locked after 2 minutes of quiet time!', false);
      }
    }, IDLE_TIMEOUT_MS);
  }

  ['pointerdown', 'keydown', 'input', 'scroll', 'touchstart'].forEach((evt) => {
    document.addEventListener(
      evt,
      () => {
        if (state.unlocked) resetIdleTimer();
      },
      { passive: true }
    );
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && state.unlocked && !state.isPickingFile) {
      lockDiary('Auto-locked when you switched tabs!', false);
    }
  });

  /* ------------------------------------------------------------------------
     DECOY SPACE FACTS & MATH QUIZ
     ------------------------------------------------------------------------ */
  function renderDecoyContent() {
    const fact = SPACE_FACTS[state.spaceFactIndex % SPACE_FACTS.length];
    el.spaceFactTitle.textContent = fact.title;
    el.spaceFactBody.textContent = fact.body;

    const puzzle = MATH_PUZZLES[state.mathPuzzleIndex % MATH_PUZZLES.length];
    el.mathQuestionText.textContent = puzzle.q;
    el.mathFeedback.textContent = '';
    el.mathOptions.innerHTML = '';
    state.mathAnswered = false;

    puzzle.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'decoy-option-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        if (state.mathAnswered) return;
        state.mathAnswered = true;
        if (idx === puzzle.answer) {
          btn.classList.add('correct');
          state.decoyScore += 10;
          el.decoyScore.textContent = String(state.decoyScore);
          el.mathFeedback.textContent = 'Awesome job! +10 space points!';
          el.mathFeedback.style.color = '#15803D';
        } else {
          btn.classList.add('wrong');
          el.mathOptions.children[puzzle.answer].classList.add('correct');
          el.mathFeedback.textContent = 'Good try! Check the green answer above.';
          el.mathFeedback.style.color = '#B91C1C';
        }
      });
      el.mathOptions.appendChild(btn);
    });
  }

  /* ------------------------------------------------------------------------
     STORYBOOK EDITOR CONTROLS & RENDERING
     ------------------------------------------------------------------------ */
  function buildPickers() {
    // Mood Stickers
    el.moodPicker.innerHTML = '';
    el.moodFilterSelect.innerHTML = '<option value="all">All Moods</option>';
    MOODS.forEach((mood) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mood-btn';
      btn.dataset.mood = mood.id;
      btn.innerHTML = `${mood.svg}<span>${mood.label}</span>`;
      btn.addEventListener('click', () => {
        state.draft.mood = mood.id;
        syncEditorUI(true);
      });
      el.moodPicker.appendChild(btn);

      const opt = document.createElement('option');
      opt.value = mood.id;
      opt.textContent = mood.label;
      el.moodFilterSelect.appendChild(opt);
    });

    // Weather Chips
    el.weatherPicker.innerHTML = '';
    WEATHERS.forEach((w) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      btn.dataset.weather = w.id;
      btn.textContent = `${w.icon} ${w.label}`;
      btn.addEventListener('click', () => {
        state.draft.weather = w.id;
        syncEditorUI(false);
      });
      el.weatherPicker.appendChild(btn);
    });

    // Washi Tapes
    el.washiPicker.innerHTML = '';
    WASHI_STYLES.forEach((washi) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'washi-swatch-btn';
      btn.dataset.washi = washi.id;
      btn.innerHTML = `<span class="washi-preview-strip ${washi.cls}"></span><span>${washi.label}</span>`;
      btn.addEventListener('click', () => {
        state.draft.washi = washi.id;
        syncEditorUI(false);
      });
      el.washiPicker.appendChild(btn);
    });

    // Page Themes
    el.themePicker.innerHTML = '';
    el.themeFilterSelect.innerHTML = '<option value="all">All Themes</option>';
    PAGE_THEMES.forEach((theme) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theme-pill-btn';
      btn.dataset.theme = theme.id;
      btn.innerHTML = `<span class="washi-preview-strip" style="background:${theme.cover}"></span><span>${theme.label}</span>`;
      btn.addEventListener('click', () => {
        state.draft.theme = theme.id;
        syncEditorUI(false);
      });
      el.themePicker.appendChild(btn);

      const opt = document.createElement('option');
      opt.value = theme.id;
      opt.textContent = theme.label;
      el.themeFilterSelect.appendChild(opt);
    });
  }

  function syncEditorUI(animateMoodStamp = false) {
    const d = state.draft;
    el.entryDateInput.value = d.date;
    el.entryDateDisplay.textContent = formatDisplayDate(d.date);
    el.entryTitleInput.value = d.title;
    el.entryBodyInput.value = d.body;

    // Favorite toggle
    el.favoriteBtn.classList.toggle('active', Boolean(d.favorite));
    el.favoriteBtn.setAttribute('aria-pressed', String(Boolean(d.favorite)));

    // Mood stamp preview
    const moodObj = findMood(d.mood);
    el.stampedMoodSvg.innerHTML = moodObj.svg;
    el.stampedMoodLabel.textContent = moodObj.label;
    if (animateMoodStamp) {
      el.stampedMoodSlot.classList.remove('stamp-pop');
      void el.stampedMoodSlot.offsetWidth;
      el.stampedMoodSlot.classList.add('stamp-pop');
    }

    // Active picker highlights
    el.moodPicker.querySelectorAll('.mood-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.mood === d.mood);
    });
    el.weatherPicker.querySelectorAll('.chip-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.weather === d.weather);
    });
    el.washiPicker.querySelectorAll('.washi-swatch-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.washi === d.washi);
    });
    el.themePicker.querySelectorAll('.theme-pill-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.theme === d.theme);
    });

    // Washi tape corners on the open book
    const washiObj = findWashi(d.washi);
    el.editorWashiTL.className = `washi-tape washi-top-left ${washiObj.cls}`;
    el.editorWashiTR.className = `washi-tape washi-top-right ${washiObj.cls}`;

    // Theme on open book + hardcover + page backdrop
    const themeObj = findTheme(d.theme);
    el.openBook.className = `open-book world-${themeObj.id}`;
    el.hardcoverShell.style.backgroundColor = themeObj.cover;
    el.themeDoodleBadge.innerHTML = themeObj.doodle;
    document.body.className = `theme-${themeObj.id}`;

    // Editing indicator & word count
    el.editingBadge.classList.toggle('hidden', !state.activeEntryId);
    updateWordCount();
  }

  function updateWordCount() {
    const txt = el.entryBodyInput.value.trim();
    const words = txt ? txt.split(/\s+/).length : 0;
    el.wordCountDisplay.textContent = `${words} ${words === 1 ? 'word' : 'words'}`;
  }

  function startNewBlankPage(silent = false) {
    state.activeEntryId = null;
    state.draft = createFreshDraft();
    el.promptBubble.classList.add('hidden');
    syncEditorUI(false);
    if (!silent) showToast('Opened a fresh blank page!', 'sky');
  }

  async function saveCurrentEntry() {
    if (!state.unlocked) return;
    const title = el.entryTitleInput.value.trim();
    const body = el.entryBodyInput.value.trim();

    if (!title && !body) {
      showToast('Write a title or a little story before saving!', 'coral');
      el.entryBodyInput.focus();
      return;
    }

    const nowIso = new Date().toISOString();
    const entryTitle = title || `Treehouse Note (${formatDisplayDate(state.draft.date)})`;

    if (state.activeEntryId) {
      const idx = state.entries.findIndex((e) => e.id === state.activeEntryId);
      if (idx !== -1) {
        state.entries[idx] = {
          ...state.entries[idx],
          date: state.draft.date,
          title: entryTitle,
          body,
          mood: state.draft.mood,
          weather: state.draft.weather,
          washi: state.draft.washi,
          theme: state.draft.theme,
          favorite: state.draft.favorite,
          updatedAt: nowIso
        };
      }
    } else {
      const newEntry = {
        id: 'ent_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        date: state.draft.date,
        title: entryTitle,
        body,
        mood: state.draft.mood,
        weather: state.draft.weather,
        washi: state.draft.washi,
        theme: state.draft.theme,
        favorite: state.draft.favorite,
        createdAt: nowIso,
        updatedAt: nowIso
      };
      state.entries.unshift(newEntry);
      state.activeEntryId = newEntry.id;
    }

    await saveEntriesOnly();
    updateEntryBadge();
    renderBookshelf();
    syncEditorUI(false);
    showToast('Saved safely into your encrypted diary!', 'yellow');
  }

  function openEntryInEditor(entryId) {
    const entry = state.entries.find((e) => e.id === entryId);
    if (!entry) return;
    state.activeEntryId = entry.id;
    state.draft = {
      date: entry.date || getTodayISO(),
      title: entry.title || '',
      body: entry.body || '',
      mood: entry.mood || 'happy-sun',
      weather: entry.weather || 'sunny',
      washi: entry.washi || 'stripes',
      theme: entry.theme || 'forest',
      favorite: Boolean(entry.favorite)
    };
    syncEditorUI(true);
    switchBookTab('write');
  }

  function requestDeleteEntry(entryId) {
    const entry = state.entries.find((e) => e.id === entryId);
    if (!entry) return;
    openModal({
      title: 'Recycle This Page?',
      message: `Are you sure you want to delete "${entry.title}"? Once deleted, it cannot be recovered unless you have a backup.`,
      buttons: [
        { label: 'Keep It', cls: 'btn-cream', onClick: closeModal },
        {
          label: 'Yes, Delete',
          cls: 'btn-coral',
          onClick: async () => {
            state.entries = state.entries.filter((e) => e.id !== entryId);
            if (state.activeEntryId === entryId) {
              startNewBlankPage(true);
            }
            await saveEntriesOnly();
            updateEntryBadge();
            renderBookshelf();
            closeModal();
            showToast('Page removed from bookshelf.', 'sky');
          }
        }
      ]
    });
  }

  /* ------------------------------------------------------------------------
     BOOKSHELF RENDERING & SEARCH
     ------------------------------------------------------------------------ */
  function updateEntryBadge() {
    el.entryCountBadge.textContent = String(state.entries.length);
  }

  function renderBookshelf() {
    if (!state.unlocked) return;
    const query = (el.searchInput.value || '').trim().toLowerCase();
    const moodFilter = el.moodFilterSelect.value;
    const themeFilter = el.themeFilterSelect.value;

    const sorted = [...state.entries].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return (b.updatedAt || '').localeCompare(a.updatedAt || '');
    });

    const filtered = sorted.filter((entry) => {
      if (moodFilter !== 'all' && entry.mood !== moodFilter) return false;
      if (themeFilter !== 'all' && entry.theme !== themeFilter) return false;
      if (state.favFilterOnly && !entry.favorite) return false;
      if (query) {
        const moodLabel = findMood(entry.mood).label.toLowerCase();
        const hay = `${entry.title} ${entry.body} ${entry.date} ${moodLabel}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    el.bookshelfGrid.innerHTML = '';
    if (filtered.length === 0) {
      el.emptyShelfState.classList.remove('hidden');
      return;
    }
    el.emptyShelfState.classList.add('hidden');

    filtered.forEach((entry) => {
      const mood = findMood(entry.mood);
      const weather = findWeather(entry.weather);
      const washi = findWashi(entry.washi);
      const theme = findTheme(entry.theme);

      const card = document.createElement('article');
      card.className = `story-card card-${theme.id}`;

      const washiL = document.createElement('div');
      washiL.className = `story-card-washi-l ${washi.cls}`;
      const washiR = document.createElement('div');
      washiR.className = `story-card-washi-r ${washi.cls}`;

      const top = document.createElement('div');
      top.className = 'story-card-top';
      const dateSpan = document.createElement('span');
      dateSpan.className = 'story-date-pill';
      dateSpan.textContent = formatDisplayDate(entry.date);
      const moodSpan = document.createElement('span');
      moodSpan.className = 'story-mood-mini';
      moodSpan.title = mood.label;
      moodSpan.innerHTML = mood.svg;
      top.append(dateSpan, moodSpan);

      const h3 = document.createElement('h3');
      h3.className = 'story-card-title';
      h3.textContent = (entry.favorite ? '⭐ ' : '') + (entry.title || 'Untitled Page');

      const p = document.createElement('p');
      p.className = 'story-card-snippet';
      p.textContent = entry.body || 'No text written on this page yet...';

      const badges = document.createElement('div');
      badges.className = 'story-card-badges';
      const bWeather = document.createElement('span');
      bWeather.className = 'mini-badge';
      bWeather.textContent = `${weather.icon} ${weather.label}`;
      const bTheme = document.createElement('span');
      bTheme.className = 'mini-badge';
      bTheme.textContent = theme.label;
      badges.append(bWeather, bTheme);

      const actions = document.createElement('div');
      actions.className = 'story-card-actions';
      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'btn btn-sky btn-xs';
      openBtn.textContent = 'Open Story';
      openBtn.addEventListener('click', () => openEntryInEditor(entry.id));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-cream btn-xs';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => requestDeleteEntry(entry.id));

      actions.append(openBtn, delBtn);
      card.append(washiL, washiR, top, h3, p, badges, actions);
      el.bookshelfGrid.appendChild(card);
    });
  }

  function switchBookTab(tabName) {
    state.activeTab = tabName;
    el.bookTabs.forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.tab === tabName);
    });
    el.panelWrite.classList.toggle('hidden', tabName !== 'write');
    el.panelBookshelf.classList.toggle('hidden', tabName !== 'bookshelf');
    el.panelBackup.classList.toggle('hidden', tabName !== 'backup');

    if (tabName === 'bookshelf') {
      renderBookshelf();
    }
  }

  /* ------------------------------------------------------------------------
     SECRET BACKUP EXPORT, RESTORE, PIN CHANGE & RESET
     ------------------------------------------------------------------------ */
  async function exportSecretBackup() {
    const pwd = el.exportPwdInput.value;
    const confirmPwd = el.exportPwdConfirmInput.value;

    if (!pwd || pwd.length < 4) {
      showToast('Pick a backup password with at least 4 characters!', 'coral');
      return;
    }
    if (pwd !== confirmPwd) {
      showToast('Your backup passwords do not match!', 'coral');
      return;
    }

    const payload = {
      app: 'SecretTreehouseDiary',
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      nickname: state.nickname,
      entries: state.entries
    };

    try {
      const envelope = await encryptString(JSON.stringify(payload), pwd);
      const fileContent = JSON.stringify(
        {
          treehouseBackup: true,
          formatVersion: 1,
          envelope
        },
        null,
        2
      );
      const blob = new Blob([fileContent], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `secret-treehouse-backup-${getTodayISO()}.treehouse`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      el.exportPwdInput.value = '';
      el.exportPwdConfirmInput.value = '';
      showToast('Encrypted .treehouse backup downloaded!', 'sky');
    } catch (err) {
      showToast('Backup export failed: ' + err.message, 'coral');
    }
  }

  async function parseBackupFile(file, password) {
    const rawText = await file.text();
    const parsed = JSON.parse(rawText);
    if (!parsed || !parsed.envelope) {
      throw new Error('This does not look like a Secret Treehouse backup file.');
    }
    const decryptedText = await decryptString(parsed.envelope, password);
    const data = JSON.parse(decryptedText);
    if (!data || !Array.isArray(data.entries)) {
      throw new Error('Backup contents were invalid.');
    }
    return data;
  }

  async function restoreBackupUnlocked() {
    const file = el.restoreFileInput.files && el.restoreFileInput.files[0];
    const pwd = el.restorePwdInput.value;
    const mode = el.restoreModeSelect.value;

    if (!file) {
      showToast('Choose a .treehouse backup file first!', 'coral');
      return;
    }
    if (!pwd) {
      showToast('Enter the password for this backup file!', 'coral');
      return;
    }

    try {
      const data = await parseBackupFile(file, pwd);
      if (mode === 'replace') {
        state.entries = data.entries;
      } else {
        const byId = new Map(state.entries.map((e) => [e.id, e]));
        data.entries.forEach((incoming) => {
          const existing = byId.get(incoming.id);
          if (!existing || (incoming.updatedAt || '') > (existing.updatedAt || '')) {
            byId.set(incoming.id, incoming);
          }
        });
        state.entries = Array.from(byId.values());
      }

      await saveEntriesOnly();
      updateEntryBadge();
      renderBookshelf();
      el.restoreFileInput.value = '';
      el.restorePwdInput.value = '';
      showToast(`Restored ${data.entries.length} secret memories!`, 'yellow');
    } catch {
      showToast('Wrong backup password or unreadable file.', 'coral');
    }
  }

  function openLockedRestoreModal() {
    openModal({
      title: 'Restore from Secret Backup',
      message: 'Choose your .treehouse backup file, enter its backup password, and set a 4-digit PIN for this device.',
      extraHtml: `
        <div class="field-group" style="margin-bottom:10px">
          <label class="storybook-label" for="lockedFile">Backup File</label>
          <input type="file" id="lockedFile" accept=".treehouse,.json" class="storybook-file-input" />
        </div>
        <div class="field-group" style="margin-bottom:10px">
          <label class="storybook-label" for="lockedPwd">Backup Password</label>
          <input type="password" id="lockedPwd" class="storybook-input" placeholder="Backup password" />
        </div>
        <div class="field-group">
          <label class="storybook-label" for="lockedPin">4-Digit Diary PIN for This Device</label>
          <input type="password" inputmode="numeric" maxlength="4" id="lockedPin" class="storybook-input" placeholder="e.g. 1234" />
        </div>
        <p id="lockedRestoreErr" style="color:#D62828;font-weight:800;margin-top:8px;margin-bottom:0;"></p>
      `,
      buttons: [
        { label: 'Cancel', cls: 'btn-cream', onClick: closeModal },
        {
          label: 'Restore & Unlock',
          cls: 'btn-yellow',
          onClick: async () => {
            const fileEl = document.getElementById('lockedFile');
            const pwdEl = document.getElementById('lockedPwd');
            const pinEl = document.getElementById('lockedPin');
            const errEl = document.getElementById('lockedRestoreErr');

            const file = fileEl.files && fileEl.files[0];
            const pwd = pwdEl.value;
            const pin = pinEl.value.trim();

            if (!file) { errEl.textContent = 'Please select a backup file.'; return; }
            if (!pwd) { errEl.textContent = 'Please enter the backup password.'; return; }
            if (!/^\d{4}$/.test(pin)) { errEl.textContent = 'PIN must be exactly 4 digits.'; return; }

            try {
              const data = await parseBackupFile(file, pwd);
              await saveMetaAndEntries(pin, data.nickname || 'Diary Keeper', data.entries);
              state.nickname = data.nickname || 'Diary Keeper';
              state.entries = data.entries;
              state.sessionSecret = pin;
              closeModal();
              animateUnlockAndEnter(false);
            } catch {
              errEl.textContent = 'Could not decrypt backup. Check your password and file.';
            }
          }
        }
      ]
    });
  }

  async function handleChangePin() {
    const oldPin = el.oldPinInput.value.trim();
    const newPin = el.newPinInput.value.trim();

    if (!/^\d{4}$/.test(oldPin) || !/^\d{4}$/.test(newPin)) {
      showToast('Both current and new codes must be 4 digits!', 'coral');
      return;
    }

    try {
      await verifyAndLoadVault(oldPin);
      await saveMetaAndEntries(newPin, state.nickname, state.entries);
      state.sessionSecret = newPin;
      el.oldPinInput.value = '';
      el.newPinInput.value = '';
      showToast('Secret code updated & diary re-encrypted!', 'yellow');
    } catch {
      showToast('Current 4-digit code is incorrect.', 'coral');
    }
  }

  function handleEraseDiary() {
    openModal({
      title: 'Erase Everything?',
      message: 'This will permanently erase all saved diary entries and your 4-digit secret code from this browser. Download a backup first if you want to keep your stories!',
      buttons: [
        { label: 'Keep My Diary', cls: 'btn-sky', onClick: closeModal },
        {
          label: 'Erase Forever',
          cls: 'btn-coral',
          onClick: () => {
            localStorage.removeItem(STORAGE_META_KEY);
            localStorage.removeItem(STORAGE_ENTRIES_KEY);
            lockDiary('Diary erased. Set a fresh secret code anytime!', false);
            showToast('Diary reset complete.', 'sky');
          }
        }
      ]
    });
  }

  /* ------------------------------------------------------------------------
     EVENT LISTENERS & KEYBOARD SHORTCUTS
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Keypad buttons
    document.querySelectorAll('.key-btn[data-digit]').forEach((btn) => {
      btn.addEventListener('click', () => appendPinDigit(btn.dataset.digit));
    });

    el.pinClearBtn.addEventListener('click', () => {
      state.pinBuffer = '';
      updatePinDots();
      setPinFeedback('Cleared! Tap 4 magic numbers.', '');
    });

    el.pinBackBtn.addEventListener('click', () => {
      state.pinBuffer = state.pinBuffer.slice(0, -1);
      updatePinDots();
    });

    el.restartSetupBtn.addEventListener('click', () => {
      refreshLockScreenUI();
    });

    el.lockedRestoreBtn.addEventListener('click', openLockedRestoreModal);

    // Physical keyboard support for Lock Screen + Escape Quick Hide
    document.addEventListener('keydown', (e) => {
      if (!el.storybookModal.classList.contains('hidden')) {
        if (e.key === 'Escape') closeModal();
        return;
      }

      if (state.unlocked) {
        if (e.key === 'Escape') {
          e.preventDefault();
          lockDiary('', true);
        }
        return;
      }

      if (!state.decoyActive && document.activeElement !== el.keeperNameInput) {
        if (/^\d$/.test(e.key)) {
          appendPinDigit(e.key);
        } else if (e.key === 'Backspace') {
          state.pinBuffer = state.pinBuffer.slice(0, -1);
          updatePinDots();
        }
      }
    });

    // Decoy controls
    el.nextSpaceFactBtn.addEventListener('click', () => {
      state.spaceFactIndex++;
      renderDecoyContent();
    });

    el.nextMathBtn.addEventListener('click', () => {
      state.mathPuzzleIndex++;
      renderDecoyContent();
    });

    el.decoyReturnBtn.addEventListener('click', () => {
      lockDiary('', false);
    });

    // Topbar lock & panic hide
    el.lockNowBtn.addEventListener('click', () => {
      lockDiary('Treehouse locked safely!', false);
    });

    el.quickHideBtn.addEventListener('click', () => {
      lockDiary('', true);
    });

    // Tabs
    el.bookTabs.forEach((tab) => {
      tab.addEventListener('click', () => switchBookTab(tab.dataset.tab));
    });

    // Editor inputs
    el.entryDateInput.addEventListener('change', () => {
      state.draft.date = el.entryDateInput.value || getTodayISO();
      el.entryDateDisplay.textContent = formatDisplayDate(state.draft.date);
    });

    el.entryTitleInput.addEventListener('input', () => {
      state.draft.title = el.entryTitleInput.value;
    });

    el.entryBodyInput.addEventListener('input', () => {
      state.draft.body = el.entryBodyInput.value;
      updateWordCount();
    });

    el.favoriteBtn.addEventListener('click', () => {
      state.draft.favorite = !state.draft.favorite;
      syncEditorUI(false);
    });

    el.promptSparkBtn.addEventListener('click', () => {
      const pick = STORY_PROMPTS[Math.floor(Math.random() * STORY_PROMPTS.length)];
      el.promptBubbleText.textContent = pick;
      el.promptBubble.classList.remove('hidden');
    });

    el.usePromptBtn.addEventListener('click', () => {
      const prompt = el.promptBubbleText.textContent;
      const existing = el.entryBodyInput.value.trim();
      el.entryBodyInput.value = existing ? `${existing}\n\n${prompt}\n` : `${prompt}\n`;
      state.draft.body = el.entryBodyInput.value;
      updateWordCount();
      el.promptBubble.classList.add('hidden');
      el.entryBodyInput.focus();
    });

    el.newPageBtn.addEventListener('click', () => startNewBlankPage(false));
    el.saveEntryBtn.addEventListener('click', saveCurrentEntry);

    // Bookshelf filters
    el.searchInput.addEventListener('input', renderBookshelf);
    el.moodFilterSelect.addEventListener('change', renderBookshelf);
    el.themeFilterSelect.addEventListener('change', renderBookshelf);
    el.favFilterBtn.addEventListener('click', () => {
      state.favFilterOnly = !state.favFilterOnly;
      el.favFilterBtn.classList.toggle('btn-yellow', state.favFilterOnly);
      el.favFilterBtn.classList.toggle('btn-cream', !state.favFilterOnly);
      el.favFilterBtn.setAttribute('aria-pressed', String(state.favFilterOnly));
      renderBookshelf();
    });

    el.goWriteFromEmptyBtn.addEventListener('click', () => {
      startNewBlankPage(true);
      switchBookTab('write');
    });

    // Vault & file dialog visibility guard
    el.restoreFileInput.addEventListener('click', () => {
      state.isPickingFile = true;
      setTimeout(() => { state.isPickingFile = false; }, 15000);
    });
    el.restoreFileInput.addEventListener('change', () => {
      state.isPickingFile = false;
    });

    el.exportBackupBtn.addEventListener('click', exportSecretBackup);
    el.restoreBackupBtn.addEventListener('click', restoreBackupUnlocked);
    el.changePinBtn.addEventListener('click', handleChangePin);
    el.eraseAllBtn.addEventListener('click', handleEraseDiary);
  }

  /* ------------------------------------------------------------------------
     INITIALIZE APP
     ------------------------------------------------------------------------ */
  function init() {
    buildPickers();
    bindEvents();
    refreshLockScreenUI();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
