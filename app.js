/**
 * Retro Nintendo Vault - Application Logic
 * Integrates Web Audio API, LocalStorage CRUD, Search, Filters, and Modals
 */

// ==========================================================================
// CONSTANTS & DATABASE
// ==========================================================================

const CONSOLES = [
    { id: 'all', name: 'Todos', icon: '🎮', color: 'var(--nintendo-red)' },
    { id: 'nes', name: 'NES', icon: '🕹️', color: '#ff2b38' },
    { id: 'snes', name: 'SNES', icon: '🎮', color: '#8855ff' },
    { id: 'n64', name: 'Nintendo 64', icon: '💎', color: '#33cc55' },
    { id: 'gb', name: 'Game Boy', icon: '📟', color: '#8b956d' },
    { id: 'gba', name: 'GBA', icon: '⚡', color: '#e69900' },
    { id: 'nds', name: 'Nintendo DS', icon: '📱', color: '#00c3e3' },
    { id: 'ngc', name: 'GameCube', icon: '👾', color: '#5b1da3' },
    { id: 'wii', name: 'Wii', icon: '🪄', color: '#00a6f0' },
    { id: 'switch', name: 'Switch', icon: '🔴', color: 'var(--nintendo-red)' }
];

const DEFAULT_GAMES = [
    {
        id: 'smb-nes',
        title: 'Super Mario Bros.',
        type: 'roms',
        system: 'nes',
        region: 'USA',
        size: '40 KB',
        rating: 5,
        cover: 'assets/covers/super_mario_bros.png',
        description: 'El clásico legendario que revolucionó los juegos de plataformas. Guía a Mario a través del Reino Champiñón para rescatar a la Princesa Peach del malvado Bowser.'
    },
    {
        id: 'zelda-snes',
        title: 'The Legend of Zelda: A Link to the Past',
        type: 'roms',
        system: 'snes',
        region: 'USA',
        size: '1.02 MB',
        rating: 5,
        cover: 'assets/covers/zelda_link_past.png',
        description: 'Una de las mayores aventuras de acción y rol de todos los tiempos. Viaja entre el Mundo de la Luz y el Mundo de la Oscuridad para detener al hechicero Agahnim y derrotar a Ganon.'
    },
    {
        id: 'sm64-n64',
        title: 'Super Mario 64',
        type: 'roms',
        system: 'n64',
        region: 'USA',
        size: '8 MB',
        rating: 5,
        cover: 'assets/covers/super_mario_64.png',
        description: 'La obra maestra en 3D que definió el movimiento tridimensional en los videojuegos. Explora los mundos dentro de los cuadros mágicos en el castillo de Peach.'
    },
    {
        id: 'metroid-fusion-gba',
        title: 'Metroid Fusion',
        type: 'roms',
        system: 'gba',
        region: 'Global',
        size: '8.3 MB',
        rating: 5,
        cover: 'assets/covers/metroid_fusion.png',
        description: 'Samus Aran es infectada por el parásito X en el planeta SR388. Salvada por una vacuna creada con el ADN de una cría de Metroid, ahora deberá cazar al letal parásito X a bordo de una estación espacial.'
    },
    {
        id: 'pkmn-red-gb',
        title: 'Pokémon Edición Roja',
        type: 'roms',
        system: 'gb',
        region: 'EUR',
        size: '512 KB',
        rating: 5,
        cover: 'assets/covers/pokemon_red.jpg',
        description: 'El inicio del fenómeno mundial. Elige a Bulbasaur, Charmander o Squirtle y viaja por toda la región de Kanto derrotando a líderes de gimnasio para convertirte en el Campeón de la Liga Pokémon.'
    },
    {
        id: 'mariokart-nds',
        title: 'Mario Kart DS',
        type: 'roms',
        system: 'nds',
        region: 'Global',
        size: '32 MB',
        rating: 4.8,
        cover: 'assets/covers/mario_kart_ds.jpg',
        description: 'La aclamada entrega portátil de la serie Mario Kart. Incluye juego local inalámbrico, increíbles pistas retro y la incorporación del modo Misiones.'
    },
    {
        id: 'smash-melee-ngc',
        title: 'Super Smash Bros. Melee',
        type: 'roms',
        system: 'ngc',
        region: 'USA',
        size: '1.2 GB',
        rating: 5,
        cover: 'assets/covers/smash_melee.jpg',
        description: 'El pilar de los juegos de pelea competitivos de Nintendo. Lucha con tus personajes icónicos a velocidades extremas en una gran variedad de escenarios.'
    },
    {
        id: 'zelda-tp-wii',
        title: 'The Legend of Zelda: Twilight Princess',
        type: 'roms',
        system: 'wii',
        region: 'USA',
        size: '4.37 GB',
        rating: 4.7,
        cover: 'assets/covers/zelda_twilight.jpg',
        description: 'Link debe salvar Hyrule de la invasión del Reino Crepuscular. Transfórmate en lobo, alíate con la misteriosa Midna y devuelve la luz al reino.'
    },
    {
        id: 'zelda-botw-switch',
        title: 'The Legend of Zelda: Breath of the Wild',
        type: 'roms',
        system: 'switch',
        region: 'Global',
        size: '14.4 GB',
        rating: 5,
        cover: 'assets/covers/zelda_botw.png',
        description: 'Un viaje de mundo abierto verdaderamente revolucionario. Despierta después de un siglo de letargo y explora Hyrule a tu propio ritmo para derrotar a Ganon, el Cataclismo.'
    }
];

const DEFAULT_EMULATORS = [
    {
        id: 'dolphin-emu',
        title: 'Dolphin Emulator v5.0',
        type: 'emulators',
        system: 'ngc', // runs Gamecube and Wii
        region: 'Multi',
        size: '18 MB',
        rating: 5,
        cover: '',
        description: 'El mejor emulador para Nintendo GameCube y Wii. Ofrece compatibilidad casi perfecta, renderizado en alta definición, soporte para controles reales de Wii, y carga de texturas HD.'
    },
    {
        id: 'mgba-emu',
        title: 'mGBA v0.10.2',
        type: 'emulators',
        system: 'gba', // GBA, GB, GBC
        region: 'Multi',
        size: '12 MB',
        rating: 4.9,
        cover: '',
        description: 'Un emulador extremadamente rápido y preciso de Game Boy, Game Boy Color y Game Boy Advance. Diseñado para ser ligero sin comprometer características avanzadas.'
    },
    {
        id: 'retroarch-emu',
        title: 'RetroArch v1.16',
        type: 'emulators',
        system: 'all',
        region: 'Multi',
        size: '95 MB',
        rating: 4.7,
        cover: '',
        description: 'La interfaz definitiva para emuladores, motores de juego y reproductores multimedia. Te permite ejecutar clásicos de NES, SNES, N64, DS y más a través de sus Cores (núcleos).'
    },
    {
        id: 'ryujinx-emu',
        title: 'Ryujinx v1.1.1200',
        type: 'emulators',
        system: 'switch',
        region: 'Multi',
        size: '48 MB',
        rating: 4.8,
        cover: '',
        description: 'Emulador experimental de Nintendo Switch de código abierto, escrito en C#. Proporciona una excelente precisión y rendimiento en la renderización de juegos de Switch en PC.'
    }
];

const DEFAULT_BIOS = [
    {
        id: 'gba-bios',
        title: 'GBA BIOS (gba_bios.bin)',
        type: 'bios',
        system: 'gba',
        region: 'Global',
        size: '16 KB',
        rating: 5,
        cover: '',
        description: 'Archivo BIOS oficial del sistema Game Boy Advance. Requerido por ciertos emuladores para habilitar la pantalla de inicio clásica animada y mejorar la compatibilidad de juegos específicos.'
    },
    {
        id: 'nds-bios',
        title: 'Nintendo DS BIOS & Firmware Set',
        type: 'bios',
        system: 'nds',
        region: 'Global',
        size: '264 KB',
        rating: 4.8,
        cover: '',
        description: 'Set completo de archivos BIOS (bios7.bin, bios9.bin) y firmware (firmware.bin) para emuladores de Nintendo DS como DeSmuME y MelonDS.'
    },
    {
        id: 'switch-prod-keys',
        title: 'Switch Production Keys v17.0.0',
        type: 'bios',
        system: 'switch',
        region: 'Global',
        size: '12 KB',
        rating: 5,
        cover: '',
        description: 'Claves de descifrado prod.keys requeridas por los emuladores de Switch para leer archivos ROM oficiales de juegos en formato XCI o NSP.'
    }
];

// ==========================================================================
// STATE MANAGEMENT
// ==========================================================================

const AppState = {
    items: [],
    theme: 'dark', // 'dark' | 'light'
    soundEnabled: true,
    activeTab: 'roms', // 'roms' | 'emulators' | 'bios'
    activeConsole: 'all', // 'all' | 'nes' | 'snes' ...
    searchQuery: '',
    selectedItem: null,
    downloadInterval: null
};

// ==========================================================================
// SOUND EFFECT GENERATOR (Web Audio API)
// ==========================================================================

const SoundFX = {
    ctx: null,

    init() {
        if (!this.ctx) {
            // AudioContext is initialized lazily upon first user interaction
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) {
                this.ctx = new AudioContextClass();
            }
        }
    },

    playClick() {
        if (!AppState.soundEnabled) return;
        this.init();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        // Crisp Switch click style sound
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(650, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + 0.08);

        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.08);
    },

    playSweep() {
        if (!AppState.soundEnabled) return;
        this.init();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        // Retro console filter sweep
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(900, this.ctx.currentTime + 0.15);

        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.15);
    },

    playInsert() {
        if (!AppState.soundEnabled) return;
        this.init();
        if (!this.ctx) return;

        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        // Sound 1: Mechanical cartridge slide down (noise-like rumble)
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(80, this.ctx.currentTime);
        osc1.frequency.linearRampToValueAtTime(40, this.ctx.currentTime + 0.25);

        // Sound 2: Success 'ding' when fully inserted
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(523.25, this.ctx.currentTime + 0.25); // C5
        osc2.frequency.setValueAtTime(659.25, this.ctx.currentTime + 0.35); // E5
        osc2.frequency.setValueAtTime(1046.50, this.ctx.currentTime + 0.45); // C6

        gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.25);
        
        gain.gain.setValueAtTime(0.15, this.ctx.currentTime + 0.25);
        gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.85);

        osc1.start();
        osc2.start(this.ctx.currentTime + 0.25);

        osc1.stop(this.ctx.currentTime + 0.25);
        osc2.stop(this.ctx.currentTime + 0.85);
    },

    playSuccess() {
        if (!AppState.soundEnabled) return;
        this.init();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        // Super Mario coin-like tone
        osc.type = 'sine';
        osc.frequency.setValueAtTime(987.77, this.ctx.currentTime); // B5
        osc.frequency.setValueAtTime(1318.51, this.ctx.currentTime + 0.08); // E6

        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.35);
    }
};

// ==========================================================================
// UTILITIES & DATA CONVERTERS
// ==========================================================================

// Prepares fallback covers when images fail
function getFallbackCover(systemName) {
    const sys = (systemName || '').toLowerCase();
    
    // Distinct retro styling depending on console system
    switch(sys) {
        case 'nes':
            return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect width="200" height="300" fill="%232b2b2b"/><rect x="15" y="15" width="170" height="150" fill="%23ff2b38" rx="8"/><text x="100" y="220" font-family="'Share Tech Mono', monospace" font-size="28" fill="%23ffffff" font-weight="bold" text-anchor="middle">NES</text><text x="100" y="250" font-family="'Outfit', sans-serif" font-size="14" fill="%23888888" text-anchor="middle">8-BIT CARTRIDGE</text></svg>`;
        case 'snes':
            return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect width="200" height="300" fill="%238855ff"/><rect x="15" y="15" width="170" height="180" fill="%23e1e1ea" rx="8"/><text x="100" y="240" font-family="'Share Tech Mono', monospace" font-size="24" fill="%23ffffff" font-weight="bold" text-anchor="middle">SUPER NINTENDO</text></svg>`;
        case 'n64':
            return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect width="200" height="300" fill="%23223344"/><rect x="20" y="20" width="160" height="160" fill="%2333cc55" rx="10"/><text x="100" y="235" font-family="'Share Tech Mono', monospace" font-size="28" fill="%23ffffff" font-weight="bold" text-anchor="middle">N64</text><text x="100" y="260" font-family="'Outfit', sans-serif" font-size="12" fill="%23aaaaaa" text-anchor="middle">ULTRA 64 ARCHIVE</text></svg>`;
        case 'gb':
        case 'gbc':
            return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect width="200" height="300" fill="%238b956d"/><rect x="25" y="25" width="150" height="130" fill="%232b2b2b" rx="4"/><text x="100" y="220" font-family="'Share Tech Mono', monospace" font-size="24" fill="%23111111" font-weight="bold" text-anchor="middle">GAME BOY</text></svg>`;
        case 'gba':
            return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect width="200" height="300" fill="%23e69900"/><rect x="15" y="15" width="170" height="160" fill="%230f0f15" rx="6"/><text x="100" y="230" font-family="'Outfit', sans-serif" font-size="26" fill="%23ffffff" font-weight="800" text-anchor="middle">GBA</text><text x="100" y="260" font-family="'Share Tech Mono', monospace" font-size="12" fill="%23ffcc00" text-anchor="middle">ADVANCE VAULT</text></svg>`;
        case 'nds':
            return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect width="200" height="300" fill="%2300c3e3"/><rect x="20" y="20" width="160" height="110" fill="%23111" rx="4"/><rect x="20" y="145" width="160" height="110" fill="%23111" rx="4"/><text x="100" y="280" font-family="'Outfit', sans-serif" font-size="20" fill="%23ffffff" font-weight="bold" text-anchor="middle">NINTENDO DS</text></svg>`;
        case 'ngc':
            return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect width="200" height="300" fill="%235b1da3"/><circle cx="100" cy="110" r="70" fill="%231a0933"/><text x="100" y="230" font-family="'Share Tech Mono', monospace" font-size="26" fill="%23ffffff" font-weight="bold" text-anchor="middle">GAMECUBE</text></svg>`;
        case 'wii':
            return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect width="200" height="300" fill="%23eeeeee"/><rect x="15" y="15" width="170" height="190" fill="%2300a6f0" rx="8"/><text x="100" y="245" font-family="'Outfit', sans-serif" font-size="28" fill="%23333333" font-weight="800" text-anchor="middle">Wii</text></svg>`;
        case 'switch':
            return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect width="200" height="300" fill="%231a1a1a"/><rect x="20" y="20" width="160" height="180" fill="%23ff3c46" rx="10"/><text x="100" y="240" font-family="'Outfit', sans-serif" font-size="22" fill="%23ffffff" font-weight="bold" text-anchor="middle">SWITCH</text></svg>`;
        default:
            return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect width="200" height="300" fill="%232e2e30"/><text x="100" y="150" font-family="'Outfit', sans-serif" font-size="20" fill="%23aaaaaa" text-anchor="middle">RETRO GAME</text></svg>`;
    }
}

// Generate stars HTML strings
function getStarsHTML(ratingCount) {
    const max = 5;
    let stars = '';
    const rounded = Math.round(ratingCount);
    for (let i = 1; i <= max; i++) {
        if (i <= rounded) {
            stars += '<i class="fas fa-star"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    return stars;
}

// Get clean name for consoles
function getConsoleName(consoleId) {
    const c = CONSOLES.find(item => item.id === consoleId);
    return c ? c.name : consoleId.toUpperCase();
}

// ==========================================================================
// CORE APP METHODS
// ==========================================================================

function initApp() {
    // 1. Gather all default data
    const localData = JSON.parse(localStorage.getItem('vault_custom_items')) || [];
    AppState.items = [...DEFAULT_GAMES, ...DEFAULT_EMULATORS, ...DEFAULT_BIOS, ...localData];
    
    // 2. Initialize settings from LocalStorage
    initThemeSettings();
    initSoundSettings();

    // 3. Render HTML components
    renderConsoleSelector();
    renderCards();
    updateFooterStats();

    // 4. Register Event Listeners
    registerEventListeners();
}

function initThemeSettings() {
    const savedTheme = localStorage.getItem('vault_theme') || 'dark';
    AppState.theme = savedTheme;
    
    const themeBtn = document.getElementById('theme-toggle');
    if (savedTheme === 'light') {
        document.body.classList.remove('dark-theme');
        themeBtn.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        document.body.classList.add('dark-theme');
        themeBtn.innerHTML = '<i class="fas fa-moon"></i>';
    }
}

function initSoundSettings() {
    const savedSound = localStorage.getItem('vault_sound_enabled');
    if (savedSound !== null) {
        AppState.soundEnabled = (savedSound === 'true');
    }
    const soundBtn = document.getElementById('sound-toggle');
    if (AppState.soundEnabled) {
        soundBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
    } else {
        soundBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
    }
}

// Render consoles slide list
function renderConsoleSelector() {
    const track = document.getElementById('console-track');
    track.innerHTML = '';

    CONSOLES.forEach(c => {
        // Skip specific items depending on Tab (e.g. emulators tab might not need NES vs SNES separation unless desired, but we keep it generic)
        const activeClass = AppState.activeConsole === c.id ? 'active' : '';
        const itemHtml = `
            <div class="console-card ${activeClass}" data-console="${c.id}">
                <span class="console-icon">${c.icon}</span>
                <span>${c.name}</span>
            </div>
        `;
        track.insertAdjacentHTML('beforeend', itemHtml);
    });

    // Add click listeners to console items
    document.querySelectorAll('.console-card').forEach(el => {
        el.addEventListener('click', () => {
            SoundFX.playSweep();
            const consoleId = el.getAttribute('data-console');
            
            document.querySelectorAll('.console-card').forEach(c => c.classList.remove('active'));
            el.classList.add('active');
            
            AppState.activeConsole = consoleId;
            updateFilterStatus();
            renderCards(true); // render cards with skeleton load effect
        });
    });
}

// Update Active Filter Bar Info
function updateFilterStatus() {
    const bar = document.getElementById('filter-status-bar');
    const label = document.getElementById('active-filter-name');

    if (AppState.activeConsole !== 'all') {
        bar.style.display = 'flex';
        label.innerText = getConsoleName(AppState.activeConsole);
    } else {
        bar.style.display = 'none';
    }
}

// Render items into main layout card-grid
async function renderCards(showSkeleton = false) {
    const grid = document.getElementById('card-grid');
    const skeleton = document.getElementById('skeleton-grid');
    const noResults = document.getElementById('no-results');

    // Remove any previous spinners
    const existingSpinner = document.getElementById('api-loader-spinner');
    if (existingSpinner) existingSpinner.remove();

    // Check if we are loading from API source (Only for ROMs tab)
    const isOnlineActive = RetroGamesService.config.activeSource !== 'offline' && AppState.activeTab === 'roms';

    if (isOnlineActive) {
        // Show Switch loading spinner
        grid.style.display = 'none';
        skeleton.style.display = 'none';
        noResults.style.display = 'none';

        grid.insertAdjacentHTML('beforebegin', `
            <div class="spinner-container" id="api-loader-spinner">
                <div class="switch-spinner"></div>
                <span class="spinner-text">CONECTANDO A ${RetroGamesService.config.activeSource.toUpperCase()}...</span>
            </div>
        `);

        try {
            const onlineItems = await RetroGamesService.fetchGamesByPlatform(AppState.activeConsole, AppState.searchQuery);
            
            // Remove spinner
            const spinner = document.getElementById('api-loader-spinner');
            if (spinner) spinner.remove();

            grid.style.display = 'grid';
            displayFilteredItems(onlineItems, grid, noResults);
            
            // Temporary cache for modal detail lookup
            AppState.onlineCache = onlineItems;
        } catch (e) {
            const spinner = document.getElementById('api-loader-spinner');
            if (spinner) spinner.remove();

            grid.style.display = 'none';
            noResults.style.display = 'block';
            noResults.innerHTML = `
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error de Conexión API</h3>
                <p>${e.message}</p>
                <p style="font-size:0.8rem; margin-top:12px; color:var(--text-secondary)">Haz clic en el icono de llave (<i class="fas fa-key"></i>) en el menú superior para revisar tus credenciales.</p>
            `;
        }
        return;
    }

    // Restore standard noResults content if modified by error
    noResults.innerHTML = `
        <i class="fas fa-exclamation-triangle"></i>
        <h3>No se encontraron resultados</h3>
        <p>Intenta ajustar tu búsqueda o filtros, o añade tu propio ROM usando el botón de Añadir.</p>
    `;

    // 1. Filter items
    const filtered = AppState.items.filter(item => {
        // Filter by Tab (ROMs, Emulators, BIOS)
        if (item.type !== AppState.activeTab) return false;

        // Filter by Console Selector
        if (AppState.activeConsole !== 'all' && item.system !== AppState.activeConsole) return false;

        // Search text matching
        if (AppState.searchQuery.trim() !== '') {
            const query = AppState.searchQuery.toLowerCase();
            const matchesTitle = item.title.toLowerCase().includes(query);
            const matchesDesc = (item.description || '').toLowerCase().includes(query);
            const matchesSys = getConsoleName(item.system).toLowerCase().includes(query);
            if (!matchesTitle && !matchesDesc && !matchesSys) return false;
        }

        return true;
    });

    // 2. Perform skeleton loader simulation
    if (showSkeleton) {
        grid.style.display = 'none';
        skeleton.style.display = 'grid';
        noResults.style.display = 'none';

        setTimeout(() => {
            skeleton.style.display = 'none';
            grid.style.display = 'grid';
            displayFilteredItems(filtered, grid, noResults);
        }, 350); // Fast realistic animation
    } else {
        skeleton.style.display = 'none';
        grid.style.display = 'grid';
        displayFilteredItems(filtered, grid, noResults);
    }
}

function displayFilteredItems(items, gridElement, noResultsElement) {
    gridElement.innerHTML = '';

    if (items.length === 0) {
        noResultsElement.style.display = 'block';
        return;
    }

    noResultsElement.style.display = 'none';

    items.forEach(item => {
        const coverSrc = item.cover || getFallbackCover(item.system);
        const starsHtml = getStarsHTML(item.rating || 5);
        
        // Cartridge/box style card layout
        const cardHtml = `
            <article class="vault-card" data-id="${item.id}">
                <div class="card-cover-container">
                    <span class="card-spine-tag">${getConsoleName(item.system)}</span>
                    <span class="card-region-tag">${item.region || 'USA'}</span>
                    <img src="${coverSrc}" alt="${item.title}" onerror="this.src='${getFallbackCover(item.system)}'">
                </div>
                <div class="card-info">
                    <div>
                        <div class="card-meta">
                            <span class="card-system">${getConsoleName(item.system)}</span>
                            <span class="card-stars">${starsHtml}</span>
                        </div>
                        <h3 class="card-title">${item.title}</h3>
                    </div>
                    <div class="card-action-bar">
                        <span class="card-size">${item.size}</span>
                        <button class="card-btn" title="Ver Detalles"><i class="fas fa-arrow-right"></i></button>
                    </div>
                </div>
            </article>
        `;

        gridElement.insertAdjacentHTML('beforeend', cardHtml);
    });

    // Add card click listeners
    document.querySelectorAll('.vault-card').forEach(card => {
        card.addEventListener('click', () => {
            const id = card.getAttribute('data-id');
            openDetailsModal(id);
        });
    });
}

// Modal handling
async function openDetailsModal(id) {
    // Search in local list first, then online cache
    let item = AppState.items.find(x => x.id === id);
    if (!item && AppState.onlineCache) {
        item = AppState.onlineCache.find(x => x.id === id);
    }
    
    if (!item) return;

    AppState.selectedItem = item;

    // Trigger Nintendo Insertion sound
    SoundFX.playInsert();

    // Elements
    const modal = document.getElementById('details-modal');
    const systemBadge = document.getElementById('modal-game-system');
    const title = document.getElementById('modal-game-title');
    const rating = document.getElementById('modal-game-rating');
    const size = document.getElementById('modal-game-size');
    const desc = document.getElementById('modal-game-description');
    const cover = document.getElementById('modal-game-cover');
    const region = document.getElementById('modal-game-region');
    const cartridgeLabel = document.getElementById('cartridge-label-img');
    const downloadBtn = document.getElementById('download-btn');
    const progressContainer = document.getElementById('progress-container');

    // Reset download progress state
    clearInterval(AppState.downloadInterval);
    progressContainer.style.display = 'none';
    downloadBtn.style.display = 'flex';
    downloadBtn.innerHTML = `<i class="fas fa-download"></i> Descargar ${AppState.activeTab === 'roms' ? 'ROM' : AppState.activeTab === 'emulators' ? 'Emulador' : 'BIOS'}`;

    // Fill data
    systemBadge.innerText = getConsoleName(item.system);
    title.innerText = item.title;
    rating.innerHTML = getStarsHTML(item.rating || 5);
    size.innerText = item.size;
    desc.innerText = item.description || 'Cargando descripción...';
    region.innerText = item.region || 'USA';

    const finalCover = item.cover || getFallbackCover(item.system);
    cover.src = finalCover;

    // Custom background cover for cart label
    cartridgeLabel.style.backgroundImage = `url('${finalCover}')`;
    if (!item.cover) {
        cartridgeLabel.style.backgroundImage = `linear-gradient(135deg, #e60012, #8855ff)`;
    }

    // Toggle active state
    modal.classList.add('active');

    // If it is an online game and has no detailed summary, fetch it in background
    if (item.isOnline && item.source === 'rawg' && item.rawId) {
        try {
            const details = await RetroGamesService.fetchRawgGameDetails(item.rawId);
            if (details && AppState.selectedItem && AppState.selectedItem.id === id) {
                desc.innerText = details.description || item.description;
                if (details.rating) {
                    rating.innerHTML = getStarsHTML(details.rating);
                }
            }
        } catch (e) {
            console.error("Error al cargar detalles de la API en modal", e);
        }
    }
}

function closeDetailsModal() {
    SoundFX.playClick();
    const modal = document.getElementById('details-modal');
    modal.classList.remove('active');
    
    // Stop simulated downloads if running
    clearInterval(AppState.downloadInterval);
    AppState.selectedItem = null;
}

// Simulate download with responsive steps
function handleDownloadSimulation() {
    if (!AppState.selectedItem) return;

    SoundFX.playClick();

    const downloadBtn = document.getElementById('download-btn');
    const progressContainer = document.getElementById('progress-container');
    const progressBar = document.getElementById('progress-bar');
    const progressPercent = document.getElementById('download-percentage');
    const progressSpeed = document.getElementById('download-speed');

    downloadBtn.style.display = 'none';
    progressContainer.style.display = 'block';

    let percent = 0;
    progressBar.style.width = '0%';
    progressPercent.innerText = '0%';
    progressSpeed.innerText = 'Buscando servidores...';

    clearInterval(AppState.downloadInterval);

    AppState.downloadInterval = setInterval(() => {
        percent += Math.floor(Math.random() * 8) + 3; // 3-10 percent increment
        if (percent >= 100) {
            percent = 100;
            clearInterval(AppState.downloadInterval);
            progressBar.style.width = '100%';
            progressPercent.innerText = '100%';
            progressSpeed.innerText = 'Completado!';
            
            // Play Mario Coin Sound on finish
            SoundFX.playSuccess();

            // Trigger real download of dummy file
            setTimeout(() => {
                triggerDummyFileDownload(AppState.selectedItem);
            }, 500);
        } else {
            progressBar.style.width = `${percent}%`;
            progressPercent.innerText = `${percent}%`;
            // Dynamic speeds
            const speed = (Math.random() * 8 + 2).toFixed(1);
            progressSpeed.innerText = `Descargando... ${speed} MB/s`;
        }
    }, 150);
}

// Creates an actual local mock file download for the user to enjoy
function triggerDummyFileDownload(item) {
    const filename = `${item.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${item.type === 'roms' ? 'zip' : 'exe'}`;
    const dummyContent = `Vault Nintendo Download\nItem: ${item.title}\nSystem: ${item.system}\nSize: ${item.size}\nThis is a mock repository item file.`;
    
    const blob = new Blob([dummyContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    
    // Clean up
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 0);
}

// Form logic to dynamically change Console/Systems list depending on selection
function updateFormSystemDropdown() {
    const typeSelect = document.getElementById('item-type');
    const systemSelect = document.getElementById('game-system');
    
    systemSelect.innerHTML = '';
    const selectedType = typeSelect.value;

    if (selectedType === 'roms') {
        // Show console platforms
        CONSOLES.forEach(c => {
            if (c.id === 'all') return;
            systemSelect.insertAdjacentHTML('beforeend', `<option value="${c.id}">${c.name}</option>`);
        });
    } else if (selectedType === 'emulators') {
        // Show operating systems/platforms
        systemSelect.insertAdjacentHTML('beforeend', `
            <option value="all">Soporte Multi-sistema</option>
            <option value="nes">NES / SNES Core</option>
            <option value="gba">Game Boy series</option>
            <option value="nds">NDS Core</option>
            <option value="ngc">Gamecube & Wii (Dolphin)</option>
            <option value="switch">Switch Core</option>
        `);
    } else {
        // BIOS options
        systemSelect.insertAdjacentHTML('beforeend', `
            <option value="gba">Game Boy Advance</option>
            <option value="nds">Nintendo DS</option>
            <option value="switch">Nintendo Switch (Keys)</option>
            <option value="snes">SNES Special Chip</option>
        `);
    }
}

// Save custom items into LocalStorage
function handleAddCustomItemSubmit(e) {
    e.preventDefault();

    const type = document.getElementById('item-type').value;
    const system = document.getElementById('game-system').value;
    const title = document.getElementById('game-title').value.trim();
    const desc = document.getElementById('game-description').value.trim();
    const size = document.getElementById('game-size').value.trim();
    const region = document.getElementById('game-region').value;
    const coverUrl = document.getElementById('game-cover-url').value.trim();

    if (!title || !size) return;

    // Make new entity
    const newItem = {
        id: `custom-${Date.now()}`,
        title,
        type,
        system,
        region,
        size,
        rating: 5,
        cover: coverUrl || '',
        description: desc
    };

    // Save
    const customList = JSON.parse(localStorage.getItem('vault_custom_items')) || [];
    customList.push(newItem);
    localStorage.setItem('vault_custom_items', JSON.stringify(customList));

    // Update global state
    AppState.items.push(newItem);

    // Play coin success sound
    SoundFX.playSuccess();

    // UI Updates
    closeAddModal();
    renderCards(true);
    updateFooterStats();

    // Reset Form
    document.getElementById('add-game-form').reset();
}

function openAddModal() {
    SoundFX.playClick();
    updateFormSystemDropdown();
    document.getElementById('add-game-modal').classList.add('active');
}

function closeAddModal() {
    SoundFX.playClick();
    document.getElementById('add-game-modal').classList.remove('active');
}

// API settings modal handlers
function openApiSettingsModal() {
    SoundFX.playClick();
    
    // Fill values from service config
    document.getElementById('api-source-select').value = RetroGamesService.config.activeSource;
    document.getElementById('rawg-api-key').value = RetroGamesService.config.rawgKey || '';
    document.getElementById('igdb-client-id').value = RetroGamesService.config.igdbClientId || '';
    document.getElementById('igdb-client-secret').value = RetroGamesService.config.igdbClientSecret || '';
    document.getElementById('igdb-cors-proxy').value = RetroGamesService.config.corsProxy || 'https://cors-anywhere.herokuapp.com/';

    toggleApiConfigVisibility();

    document.getElementById('api-settings-modal').classList.add('active');
}

function closeApiSettingsModal() {
    SoundFX.playClick();
    document.getElementById('api-settings-modal').classList.remove('active');
}

function toggleApiConfigVisibility() {
    const active = document.getElementById('api-source-select').value;
    document.getElementById('rawg-config-box').style.display = active === 'rawg' ? 'flex' : 'none';
    document.getElementById('igdb-config-box').style.display = active === 'igdb' ? 'flex' : 'none';
}

function handleApiSettingsSubmit(e) {
    e.preventDefault();

    const activeSource = document.getElementById('api-source-select').value;
    const rawgKey = document.getElementById('rawg-api-key').value.trim();
    const igdbClientId = document.getElementById('igdb-client-id').value.trim();
    const igdbClientSecret = document.getElementById('igdb-client-secret').value.trim();
    const corsProxy = document.getElementById('igdb-cors-proxy').value.trim();

    // Save configuration
    RetroGamesService.saveSettings({
        activeSource,
        rawgKey,
        igdbClientId,
        igdbClientSecret,
        corsProxy
    });

    SoundFX.playSuccess();
    closeApiSettingsModal();
    renderCards(true); // reload cards with loading spinner!
}

// Update counts at the bottom
function updateFooterStats() {
    const romsCount = AppState.items.filter(i => i.type === 'roms').length;
    const emusCount = AppState.items.filter(i => i.type === 'emulators').length;
    const biosCount = AppState.items.filter(i => i.type === 'bios').length;

    document.getElementById('stat-roms').innerText = romsCount;
    document.getElementById('stat-emus').innerText = emusCount;
    document.getElementById('stat-bios').innerText = biosCount;
}

// ==========================================================================
// EVENT LISTENERS & ROUTING
// ==========================================================================

function registerEventListeners() {
    // Search inputs
    const searchInput = document.getElementById('search-input');
    const clearSearch = document.getElementById('clear-search');

    searchInput.addEventListener('input', (e) => {
        AppState.searchQuery = e.target.value;
        if (AppState.searchQuery.trim() !== '') {
            clearSearch.style.display = 'block';
        } else {
            clearSearch.style.display = 'none';
        }
        renderCards();
    });

    clearSearch.addEventListener('click', () => {
        SoundFX.playClick();
        searchInput.value = '';
        AppState.searchQuery = '';
        clearSearch.style.display = 'none';
        renderCards();
    });

    // Theme toggling
    document.getElementById('theme-toggle').addEventListener('click', () => {
        AppState.theme = AppState.theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('vault_theme', AppState.theme);
        initThemeSettings();
        SoundFX.playClick();
    });

    // Sounds toggling
    document.getElementById('sound-toggle').addEventListener('click', () => {
        AppState.soundEnabled = !AppState.soundEnabled;
        localStorage.setItem('vault_sound_enabled', AppState.soundEnabled);
        initSoundSettings();
        // Play click if it was enabled
        if (AppState.soundEnabled) {
            SoundFX.playClick();
        }
    });

    // Add buttons
    document.getElementById('add-game-btn').addEventListener('click', openAddModal);
    document.getElementById('cancel-add-btn').addEventListener('click', closeAddModal);
    document.getElementById('item-type').addEventListener('change', updateFormSystemDropdown);
    document.getElementById('add-game-form').addEventListener('submit', handleAddCustomItemSubmit);

    // API settings controls
    document.getElementById('api-settings-btn').addEventListener('click', openApiSettingsModal);
    document.getElementById('cancel-api-btn').addEventListener('click', closeApiSettingsModal);
    document.getElementById('api-source-select').addEventListener('change', toggleApiConfigVisibility);
    document.getElementById('api-settings-form').addEventListener('submit', handleApiSettingsSubmit);

    // Modal Close
    document.querySelectorAll('.close-modal-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            closeDetailsModal();
            closeAddModal();
            closeApiSettingsModal();
        });
    });

    // Click outside to close modals
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeDetailsModal();
                closeAddModal();
                closeApiSettingsModal();
            }
        });
    });

    // Tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            SoundFX.playClick();
            
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const tab = btn.getAttribute('data-tab');
            AppState.activeTab = tab;

            // Reset search queries and console filters on tab change for cleaner feel
            AppState.activeConsole = 'all';
            document.querySelectorAll('.console-card').forEach(c => {
                c.classList.remove('active');
                if (c.getAttribute('data-console') === 'all') {
                    c.classList.add('active');
                }
            });
            updateFilterStatus();

            renderCards(true);
        });
    });

    // Clean up filters
    document.getElementById('reset-filters').addEventListener('click', () => {
        SoundFX.playClick();
        AppState.activeConsole = 'all';
        document.querySelectorAll('.console-card').forEach(c => {
            c.classList.remove('active');
            if (c.getAttribute('data-console') === 'all') {
                c.classList.add('active');
            }
        });
        updateFilterStatus();
        renderCards(true);
    });

    // Download trigger
    document.getElementById('download-btn').addEventListener('click', handleDownloadSimulation);

    // Initialize click listeners to document for AudioContext unlocking on touch
    const unlockAudio = () => {
        SoundFX.init();
        document.removeEventListener('click', unlockAudio);
        document.removeEventListener('touchstart', unlockAudio);
    };
    document.addEventListener('click', unlockAudio);
    document.addEventListener('touchstart', unlockAudio);
}

// Initialize on window load
window.addEventListener('DOMContentLoaded', initApp);
