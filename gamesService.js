/**
 * Retro Games Service
 * Handles interaction with RAWG and IGDB external APIs.
 * Translates platforms, handles credentials, maps response to unified format,
 * and handles mock rom sizes.
 */

const RetroGamesService = {
    // API Configurations (Stored in localStorage)
    config: {
        activeSource: 'offline', // 'offline' | 'rawg' | 'igdb'
        rawgKey: '',
        igdbClientId: '',
        igdbClientSecret: '',
        corsProxy: 'https://cors-anywhere.herokuapp.com/' // Useful for IGDB client-side queries
    },

    // IGDB OAuth Token in-memory cache
    igdbToken: null,
    igdbTokenExpiry: 0,

    // Platform mapping tables
    mappings: {
        rawg: {
            'nes': 49,
            'snes': 79,
            'n64': 83,
            'gb': 26,
            'gba': 24,
            'nds': 8,
            'ngc': 105,
            'wii': 11,
            'switch': 7
        },
        igdb: {
            'nes': 18,
            'snes': 19,
            'n64': 4,
            'gb': 33,
            'gba': 24,
            'nds': 20,
            'ngc': 21,
            'wii': 5,
            'switch': 130
        }
    },

    init() {
        this.loadSettings();
    },

    loadSettings() {
        const saved = localStorage.getItem('vault_api_settings');
        if (saved) {
            try {
                this.config = { ...this.config, ...JSON.parse(saved) };
            } catch (e) {
                console.error("Error al cargar configuraciones de API", e);
            }
        }
    },

    saveSettings(newConfig) {
        this.config = { ...this.config, ...newConfig };
        localStorage.setItem('vault_api_settings', JSON.stringify(this.config));
    },

    // Helper to generate realistic ROM size depending on the system
    simulateRomSize(system) {
        const sys = (system || '').toLowerCase();
        const randRange = (min, max) => (Math.random() * (max - min) + min);
        
        switch (sys) {
            case 'nes':
                return `${Math.floor(randRange(40, 256))} KB`;
            case 'snes':
                return `${(randRange(0.5, 4)).toFixed(2)} MB`;
            case 'gb':
                return `${Math.floor(randRange(128, 512))} KB`;
            case 'gba':
                return `${Math.floor(randRange(4, 32))} MB`;
            case 'nds':
                return `${Math.floor(randRange(8, 128))} MB`;
            case 'n64':
                return `${Math.floor(randRange(8, 64))} MB`;
            case 'ngc':
                return `${(randRange(1.1, 1.45)).toFixed(2)} GB`;
            case 'wii':
                return `${(randRange(4.1, 8.2)).toFixed(2)} GB`;
            case 'switch':
                return `${(randRange(1.8, 15.5)).toFixed(1)} GB`;
            default:
                return '15 MB';
        }
    },

    // Unified service to fetch games by console & query
    async fetchGamesByPlatform(system, query = '') {
        const source = this.config.activeSource;

        if (source === 'offline') {
            return []; // Handled by app.js local items filtering
        }

        if (source === 'rawg') {
            return await this.fetchFromRawg(system, query);
        }

        if (source === 'igdb') {
            return await this.fetchFromIgdb(system, query);
        }

        return [];
    },

    // RAWG API Implementation
    async fetchFromRawg(system, query = '') {
        if (!this.config.rawgKey) {
            throw new Error("Clave API de RAWG no configurada.");
        }

        // IDs de las consolas retro de Nintendo en RAWG
        // (NES: 49, SNES: 79, N64: 83, GBA: 24, NDS: 9, 3DS: 8, GameCube: 105, Wii: 11, Wii U: 10)
        const nintendoPlatforms = '49,79,83,24,9,8,105,11,10';

        const rawgId = this.mappings.rawg[system];

        if (!rawgId && system !== 'all') {
            return []; // Platform not supported by RAWG in our list
        }

        // Build URL
        let url = `https://api.rawg.io/api/games?key=${this.config.rawgKey}&page_size=24`;

        if (system === 'all') {
            // Si eligen 'all', forzamos a que solo busque consolas Nintendo
            url += `&platforms=${nintendoPlatforms}`;
        } else if (rawgId) {
            // Si eligen una consola específica (ej: Wii, GBA, etc.)
            url += `&platforms=${rawgId}`;
        }

        try {
            const response = await fetch(url);
            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || `Error RAWG: ${response.statusText}`);
            }
            const data = await response.json();
            
            // Map results to unified interface
            return data.results.map(g => {
                const year = g.released ? new Date(g.released).getFullYear() : 'Desconocido';
                const genres = g.genres ? g.genres.slice(0, 2).map(gen => gen.name).join(', ') : 'Acción';
                
                return {
                    id: `rawg-${g.id}`,
                    rawId: g.id, // reference to fetch full details later
                    title: g.name,
                    type: 'roms',
                    system: system === 'all' ? this.reverseMapPlatform('rawg', g.platforms) : system,
                    region: 'Global',
                    size: this.simulateRomSize(system === 'all' ? this.reverseMapPlatform('rawg', g.platforms) : system),
                    rating: g.rating || 4.5,
                    cover: g.background_image || '',
                    description: `Año: ${year} | Género: ${genres}\n\nJuego catalogado dinámicamente desde la base de datos de RAWG. Abre detalles para más información.`,
                    isOnline: true,
                    source: 'rawg'
                };
            });
        } catch (e) {
            console.error("RAWG Fetch Error:", e);
            throw e;
        }
    },

    // Fetch full game details from RAWG for the details modal
    async fetchRawgGameDetails(rawId) {
        if (!this.config.rawgKey) return null;
        const url = `https://api.rawg.io/api/games/${rawId}?key=${this.config.rawgKey}`;
        try {
            const response = await fetch(url);
            if (response.ok) {
                const data = await response.json();
                // strip html tags from description
                const cleanDesc = data.description.replace(/<\/?[^>]+(>|$)/g, "");
                return {
                    description: cleanDesc,
                    rating: data.rating,
                    released: data.released,
                    website: data.website
                };
            }
        } catch (e) {
            console.error("Error fetching detailed description from RAWG", e);
        }
        return null;
    },

    // Helper to map platform ID back to our local system ID
    reverseMapPlatform(apiSource, platformObjects) {
        if (!platformObjects || !Array.isArray(platformObjects)) return 'switch';
        
        const sourceMap = this.mappings[apiSource];
        for (let item of platformObjects) {
            const pId = apiSource === 'rawg' ? item.platform.id : item.id;
            for (let localSys in sourceMap) {
                if (sourceMap[localSys] === pId) {
                    return localSys;
                }
            }
        }
        return 'switch'; // default fallback
    },

    // IGDB OAuth Token fetcher
    async getIgdbToken() {
        // If token is still valid, return it
        if (this.igdbToken && Date.now() < this.igdbTokenExpiry) {
            return this.igdbToken;
        }

        const clientId = this.config.igdbClientId;
        const clientSecret = this.config.igdbClientSecret;

        if (!clientId || !clientSecret) {
            throw new Error("ID de Cliente o Secreto de IGDB no configurados.");
        }

        // Fetch token via CORS proxy (as Twitch OAuth has CORS policies blocking browsers)
        const tokenUrl = `${this.config.corsProxy}https://id.twitch.tv/oauth2/token?client_id=${clientId}&client_secret=${clientSecret}&grant_type=client_credentials`;

        try {
            const response = await fetch(tokenUrl, {
                method: 'POST',
                headers: {
                    'Origin': window.location.origin,
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });

            if (!response.ok) {
                throw new Error(`Twitch Auth Error: ${response.statusText}`);
            }

            const data = await response.json();
            this.igdbToken = data.access_token;
            // set expiry with 60 second buffer
            this.igdbTokenExpiry = Date.now() + (data.expires_in * 1000) - 60000;
            return this.igdbToken;
        } catch (e) {
            console.error("IGDB Token Generation Failed:", e);
            throw new Error("No se pudo obtener el token de IGDB. Asegúrate de que las claves son correctas y el proxy CORS está activo.");
        }
    },

    // IGDB API Implementation
    async fetchFromIgdb(system, query = '') {
        const token = await this.getIgdbToken();
        const igdbId = this.mappings.igdb[system];

        if (!igdbId && system !== 'all') {
            return []; // Platform not supported in mapping
        }

        const queryUrl = `${this.config.corsProxy}https://api.igdb.com/v4/games`;

        // Construct Query Body for IGDB Apicalypse query language
        let queryBody = `fields name, cover.url, first_release_date, genres.name, summary, platforms;`;
        
        if (query.trim() !== '') {
            queryBody += ` search "${query}";`;
            if (igdbId) {
                queryBody += ` where platforms = (${igdbId});`;
            }
        } else {
            if (igdbId) {
                queryBody += ` where platforms = (${igdbId});`;
            }
            queryBody += ` sort popularity desc;`;
        }
        
        queryBody += ` limit 24;`;

        try {
            const response = await fetch(queryUrl, {
                method: 'POST',
                headers: {
                    'Client-ID': this.config.igdbClientId,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'text/plain',
                    'Origin': window.location.origin,
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: queryBody
            });

            if (!response.ok) {
                const errText = await response.text();
                throw new Error(`IGDB API Query Error: ${response.statusText}. ${errText}`);
            }

            const data = await response.json();

            // Map response to unified interface
            return data.map(g => {
                const date = g.first_release_date ? new Date(g.first_release_date * 1000) : null;
                const year = date ? date.getFullYear() : 'Desconocido';
                const genres = g.genres ? g.genres.slice(0, 2).map(gen => gen.name).join(', ') : 'Acción';

                // IGDB cover mapping to high-resolution
                let coverUrl = '';
                if (g.cover && g.cover.url) {
                    // convert thumbnail to big cover
                    coverUrl = 'https:' + g.cover.url.replace('t_thumb', 't_cover_big');
                }

                return {
                    id: `igdb-${g.id}`,
                    rawId: g.id,
                    title: g.name,
                    type: 'roms',
                    system: system === 'all' ? this.reverseMapPlatform('igdb', g.platforms) : system,
                    region: 'Global',
                    size: this.simulateRomSize(system === 'all' ? this.reverseMapPlatform('igdb', g.platforms) : system),
                    rating: 5, // IGDB doesn't return simplified ratings easily in base lists
                    cover: coverUrl,
                    description: `Año: ${year} | Género: ${genres}\n\n${g.summary || 'Sin descripción disponible.'}`,
                    isOnline: true,
                    source: 'igdb'
                };
            });
        } catch (e) {
            console.error("IGDB Fetch Error:", e);
            throw e;
        }
    }
};

// Initialize configuration
RetroGamesService.init();
