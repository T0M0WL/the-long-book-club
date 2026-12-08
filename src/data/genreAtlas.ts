import { books, type Book } from './books';
import { collections, type Collection } from './collections';
import { journalPosts, type JournalPost } from './journal';
import { slugify } from '../utils/slugify';

export type AtlasFamilyId = 'fantasy' | 'gothic' | 'scifi' | 'mystery' | 'literary';
export type AudioFormatFilter = 'all' | 'fullcast' | 'cinematic' | 'solo';

export interface AtlasFamily {
    id: AtlasFamilyId;
    number: string;
    title: string;
    shortTitle: string;
    subtitle: string;
}

export interface DnaBookSpec {
    role: 'Origin Foundation' | 'Genre Pillar' | 'Epic Audio Marathon' | 'Origin + Marathon';
    title: string;
    author: string;
    length: string;
    bookSlug?: string;
    amazonAsin?: string;
}

export interface ResolvedDnaBook {
    role: string;
    title: string;
    author: string;
    length: string;
    coverUrl?: string;
    internalUrl?: string;
    externalUrl?: string;
    isOnSite: boolean;
}

export interface AtlasBridge {
    targetId: string;
    family: AtlasFamilyId;
    label: string;
}

export interface AtlasNodeSpec {
    id: string;
    family: AtlasFamilyId;
    col: number;
    row: number;
    x: number;
    y: number;
    title: string;
    era: string;
    coinedBy?: string;
    genreTags: string[];
    collectionSlug?: string;
    genreSlug?: string;
    journalTag?: string;
    originStory: string;
    divergenceNote: string;
    parents: string[];
    children: string[];
    bridges: AtlasBridge[];
    dnaBooks: DnaBookSpec[];
    defaultFormats: AudioFormatFilter[];
}

export interface ResolvedAtlasNode extends AtlasNodeSpec {
    bookCount: number;
    matchingBooks: Book[];
    matchedCollection?: Collection;
    matchedJournal?: JournalPost;
    isLiveCollection: boolean;
    isPipeline: boolean;
    targetUrl: string;
    resolvedDnaBooks: ResolvedDnaBook[];
    activeFormats: Set<AudioFormatFilter>;
}

export const ATLAS_FAMILIES: AtlasFamily[] = [
    {
        id: 'fantasy',
        number: '01',
        title: 'Myth, Chivalry & The Fantasy Tree',
        shortTitle: 'Myth & Fantasy',
        subtitle: 'From Homer’s oral epics and Tolkien’s Fellowship to Hard Magic, Grimdark, Silkpunk, and LitRPG.'
    },
    {
        id: 'gothic',
        number: '02',
        title: '19th-Century Gothic, Horror & Dark Academia',
        shortTitle: 'Gothic & Academia',
        subtitle: 'How Shelley, Stoker, and Poe birthed Dark Academia (Purist vs. Expansionist), Cosmic Horror, Folk Horror, and Romantasy.'
    },
    {
        id: 'scifi',
        number: '03',
        title: 'Scientific Romance, Future & The Punk Tree',
        shortTitle: 'Sci-Fi & Punk Futures',
        subtitle: 'From Verne and Wells to galaxy-spanning Space Operas, Cyberpunk sprawls, Post-Apocalyptic silos, and hopeful Solarpunk.'
    },
    {
        id: 'mystery',
        number: '04',
        title: 'Classic Detective, Noir & Espionage',
        shortTitle: 'Mystery, Noir & Spy',
        subtitle: 'How Golden Age whodunnits split into light Village Cozy Crime, frozen Nordic Noir, Cold War mole-hunts, and Tudor mysteries.'
    },
    {
        id: 'literary',
        number: '05',
        title: 'Literary Titans, Historical & Generational Sagas',
        shortTitle: 'Literary & Historical',
        subtitle: 'The 40-to-60-hour nineteenth-century monuments and their modern heirs in Magical Realism, Court Intrigue, and Long Life Stories.'
    }
];

export const AUDIO_FORMAT_FILTERS: { id: AudioFormatFilter; label: string; description: string }[] = [
    { id: 'all', label: 'All Audio Formats', description: 'Showing all 32 literary roots, branches, and pipeline subgenres' },
    { id: 'fullcast', label: 'Full-Cast & Multi-Narrator', description: 'Highlighting genres with ensemble casts, duet narration, and multi-voice epics' },
    { id: 'cinematic', label: 'GraphicAudio & Cinematic', description: 'Highlighting genres with full soundstages, original scoring, and dramatized audio' },
    { id: 'solo', label: 'Solo Virtuoso Marathons', description: 'Highlighting genres anchored by single-voice stamina across 20 to 60+ hours' }
];

export const GENRE_ATLAS_NODES: AtlasNodeSpec[] = [
    // ==================== FAMILY 1: MYTH & FANTASY ====================
    {
        id: 'mythology',
        family: 'fantasy',
        col: 0,
        row: 1.2,
        x: 430,
        y: 65,
        title: 'Mythology & Folklore',
        era: 'Ancient Oral Epic → Modern Retelling',
        coinedBy: 'Homer, Hesiod & Vedic Bards',
        genreTags: ['Mythology', 'Ancient World', 'Greek Mythology'],
        collectionSlug: 'mythology-epics',
        genreSlug: 'mythology',
        originStory: 'Long before the printing press, stories were composed to be sung and performed aloud. Modern mythological retellings reclaim those ancient voices—turning forgotten queens, witches, and titans into intimate headphone drama.',
        divergenceNote: 'Provided the foundational DNA for Classic Epic Fantasy, and cross-pollinated with Gothic dread to birth Folk Horror.',
        parents: [],
        children: ['epic-fantasy'],
        bridges: [{ targetId: 'folk-horror', family: 'gothic', label: 'Folk Horror' }],
        defaultFormats: ['solo', 'fullcast'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'Odyssey', author: 'Stephen Fry', length: '15h 40m', bookSlug: 'odyssey-stephen-fry' },
            { role: 'Genre Pillar', title: 'Circe', author: 'Madeline Miller', length: '12h 08m', bookSlug: 'circe' },
            { role: 'Epic Audio Marathon', title: 'Mythos', author: 'Stephen Fry', length: '15h 25m', bookSlug: 'mythos' }
        ]
    },
    {
        id: 'epic-fantasy',
        family: 'fantasy',
        col: 1,
        row: 1.6,
        x: 430,
        y: 175,
        title: 'Classic Epic Fantasy',
        era: '1954 Tolkien Blueprint',
        coinedBy: 'J.R.R. Tolkien & Robert Jordan',
        genreTags: ['Fantasy', 'Epic Fantasy', 'High Fantasy'],
        collectionSlug: 'longest-ever',
        genreSlug: 'fantasy',
        originStory: 'Tolkien’s Middle-earth and Robert Jordan’s Wheel of Time established the secondary-world quest and proved that listeners will happily inhabit an imaginary continent for 30 to 50 hours per volume.',
        divergenceNote: 'In the 21st century, authors rebelled against soft, noble magic in five distinct directions: Grimdark, Hard Magic, Silkpunk, Flintlock, and Cozy Fantasy.',
        parents: ['mythology'],
        children: ['grimdark', 'hard-magic', 'silkpunk', 'flintlock', 'cozy-fantasy'],
        bridges: [{ targetId: 'romantasy', family: 'gothic', label: 'Romantasy' }],
        defaultFormats: ['solo', 'fullcast', 'cinematic'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'The Fellowship of the Ring', author: 'J.R.R. Tolkien', length: '19h 07m', bookSlug: 'the-fellowship-of-the-ring-jrr-tolkien' },
            { role: 'Genre Pillar', title: 'The Name of the Wind', author: 'Patrick Rothfuss', length: '28h', bookSlug: 'the-name-of-the-wind-patrick-rothfuss' },
            { role: 'Epic Audio Marathon', title: 'The Eye of the World', author: 'Robert Jordan', length: '29h 56m', bookSlug: 'the-eye-of-the-world-robert-jordan' }
        ]
    },
    {
        id: 'grimdark',
        family: 'fantasy',
        col: 2.1,
        row: 0.2,
        x: 110,
        y: 305,
        title: 'Grimdark',
        era: '1990s–2000s Anti-Tolkien Rebellion',
        coinedBy: 'Warhammer 40K / Joe Abercrombie',
        genreTags: ['Grimdark'],
        collectionSlug: 'grimdark-fantasy',
        genreSlug: 'grimdark',
        originStory: 'Stripped away shining paladins and noble prophecies to plunge morally compromised mercenaries, torturers, and schemers into mud-soaked, cynical warfare.',
        divergenceNote: 'After two decades of escalating bleakness, Grimdark’s dominance directly triggered the 2020s Cozy Fantasy counter-movement.',
        parents: ['epic-fantasy'],
        children: [],
        bridges: [{ targetId: 'cozy-fantasy', family: 'fantasy', label: 'Cozy Counter-Wave' }],
        defaultFormats: ['solo'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'The Black Company', author: 'Glen Cook', length: '10h 52m', bookSlug: 'the-black-company-glen-cook' },
            { role: 'Genre Pillar', title: 'The Blade Itself', author: 'Joe Abercrombie', length: '22h 15m', bookSlug: 'the-blade-itself-joe-abercrombie' },
            { role: 'Epic Audio Marathon', title: 'A Game of Thrones', author: 'George R.R. Martin', length: '33h 53m', bookSlug: 'a-game-of-thrones-george-rr-martin' }
        ]
    },
    {
        id: 'hard-magic',
        family: 'fantasy',
        col: 2.1,
        row: 1.0,
        x: 430,
        y: 295,
        title: 'Hard Magic Systems',
        era: '2006 Sanderson’s First Law',
        coinedBy: 'Brandon Sanderson (2006)',
        genreTags: ['Hard Magic', 'Magic Systems'],
        collectionSlug: 'hard-magic-systems',
        genreSlug: 'hard-magic',
        journalTag: 'Hard Magic Systems',
        originStory: 'Treats sorcery like an undiscovered branch of physics, chemistry, or computer code—where every spell obeys conservation of energy and every climax works like a fair-play whodunnit.',
        divergenceNote: 'Pushed further into explicit rank tiers to birth Progression Fantasy and LitRPG, while cross-pollinating with Dark Academia.',
        parents: ['epic-fantasy'],
        children: ['progression', 'litrpg'],
        bridges: [{ targetId: 'expansionist-da', family: 'gothic', label: 'Expansionist DA' }],
        defaultFormats: ['solo', 'cinematic'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'The Final Empire', author: 'Brandon Sanderson', length: '24h 39m', bookSlug: 'the-final-empire-brandon-sanderson' },
            { role: 'Genre Pillar', title: 'The Will of the Many', author: 'James Islington', length: '28h 14m', bookSlug: 'the-will-of-the-many-james-islington' },
            { role: 'Epic Audio Marathon', title: 'The Way of Kings', author: 'Brandon Sanderson', length: '45h 37m', bookSlug: 'the-way-of-kings-brandon-sanderson' }
        ]
    },
    {
        id: 'progression',
        family: 'fantasy',
        col: 3.2,
        row: 0.5,
        x: 365,
        y: 540,
        title: 'Progression & Cultivation',
        era: '2010s Xianxia & Web-Serial Bridge',
        coinedBy: 'Andrew Rowe & Will Wight (2019)',
        genreTags: ['Progression Fantasy', 'Cultivation'],
        genreSlug: 'progression-fantasy',
        originStory: 'Focuses relentlessly on measurable skill mastery, core-advancement tiers, and martial meditation without full video-game HUDs—serving as the vital evolutionary bridge between Hard Magic and LitRPG.',
        divergenceNote: 'Merged with tabletop RPG stat sheets and MMORPG mechanics to birth LitRPG.',
        parents: ['hard-magic'],
        children: ['litrpg'],
        bridges: [],
        defaultFormats: ['solo'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'Unsouled (Cradle #1)', author: 'Will Wight', length: '8h 47m', amazonAsin: 'B07FT7K413' },
            { role: 'Genre Pillar', title: 'Sufficiently Advanced Magic', author: 'Andrew Rowe', length: '21h 58m', bookSlug: 'sufficiently-advanced-magic-andrew-rowe' },
            { role: 'Epic Audio Marathon', title: 'Mother of Learning: Arc 1', author: 'Domagoj Kurmaic', length: '25h 55m', bookSlug: 'mother-of-learning-arc-1-domagoj-kurmaic' }
        ]
    },
    {
        id: 'litrpg',
        family: 'fantasy',
        col: 3.2,
        row: 1.5,
        x: 535,
        y: 615,
        title: 'LitRPG & GameLit',
        era: '2010s Video-Game Graft',
        coinedBy: 'D&D / MMORPG Web Serials',
        genreTags: ['LitRPG', 'GameLit'],
        collectionSlug: 'litrpg-gamelit',
        genreSlug: 'litrpg',
        originStory: 'Half its DNA comes from Hard Magic Fantasy; the other half comes from outside literature entirely—grafting tabletop D&D stat sheets, loot boxes, and snarky AI announcers onto high-stakes survival.',
        divergenceNote: 'Arguably the most "audio-first" genre in modern publishing, driven by vocal chameleons like Jeff Hays and Andrea Parsneau.',
        parents: ['hard-magic', 'progression'],
        children: [],
        bridges: [{ targetId: 'cyberpunk', family: 'scifi', label: 'VR Cyberpunk' }],
        defaultFormats: ['solo', 'fullcast', 'cinematic'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'He Who Fights with Monsters', author: 'Shirtaloon', length: '28h 53m', bookSlug: 'he-who-fights-with-monsters-shirtaloon-travis-deverell' },
            { role: 'Genre Pillar', title: 'Dungeon Crawler Carl', author: 'Matt Dinniman', length: '13h 31m', bookSlug: 'dungeon-crawler-carl-matt-dinniman' },
            { role: 'Epic Audio Marathon', title: 'The Wandering Inn', author: 'Pirateaba', length: '43h 10m', bookSlug: 'the-wandering-inn-book-1-pirateaba' }
        ]
    },
    {
        id: 'silkpunk',
        family: 'fantasy',
        col: 2.1,
        row: 2.0,
        x: 240,
        y: 415,
        title: 'Silkpunk',
        era: 'Coined by Ken Liu (2015)',
        coinedBy: 'Ken Liu (2015)',
        genreTags: ['Silkpunk'],
        collectionSlug: 'silkpunk',
        genreSlug: 'silkpunk',
        originStory: 'Rejects Eurocentric medieval castles and Victorian brass in favour of East Asian antiquity—building war machines from bamboo, silk, paper, battle kites, and biomechanics.',
        divergenceNote: 'Contrast with Solarpunk: Silkpunk looks backward to dynastic engineering and martial rebellion, whereas Solarpunk looks forward to ecological utopia.',
        parents: ['epic-fantasy'],
        children: [],
        bridges: [{ targetId: 'steampunk', family: 'scifi', label: 'Steampunk Sibling' }],
        defaultFormats: ['solo'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'The Grace of Kings', author: 'Ken Liu', length: '27h 47m', bookSlug: 'the-grace-of-kings-ken-liu' },
            { role: 'Genre Pillar', title: 'The Sword of Kaigen', author: 'M.L. Wang', length: '26h 06m', bookSlug: 'the-sword-of-kaigen-ml-wang' },
            { role: 'Epic Audio Marathon', title: 'The Grace of Kings', author: 'Ken Liu', length: '27h 47m', bookSlug: 'the-grace-of-kings-ken-liu' }
        ]
    },
    {
        id: 'flintlock',
        family: 'fantasy',
        col: 2.1,
        row: 2.8,
        x: 590,
        y: 425,
        title: 'Flintlock Fantasy',
        era: '2013 Gunpowder & Sorcery Wave',
        coinedBy: 'Brian McClellan & Django Wexler',
        genreTags: ['Flintlock Fantasy', 'Military Fantasy'],
        genreSlug: 'flintlock-fantasy',
        originStory: 'Pushes fantasy out of the Middle Ages and straight into the age of muskets, bayonets, artillery smoke, and guillotine revolutions—where old gods face gunpowder.',
        divergenceNote: 'Bridges Epic Fantasy with Napoleonic military history.',
        parents: ['epic-fantasy'],
        children: [],
        bridges: [],
        defaultFormats: ['solo'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'Promise of Blood', author: 'Brian McClellan', length: '19h 26m', bookSlug: 'promise-of-blood-brian-mcclellan' },
            { role: 'Genre Pillar', title: 'Guns of the Dawn', author: 'Adrian Tchaikovsky', length: '21h 08m', bookSlug: 'guns-of-the-dawn-adrian-tchaikovsky' },
            { role: 'Epic Audio Marathon', title: 'A Little Hatred', author: 'Joe Abercrombie', length: '22h 32m', bookSlug: 'a-little-hatred-joe-abercrombie' }
        ]
    },
    {
        id: 'cozy-fantasy',
        family: 'fantasy',
        col: 3.2,
        row: 2.7,
        x: 750,
        y: 305,
        title: 'Cozy Fantasy & Slice of Life',
        era: '2020s Low-Stakes Comfort Boom',
        coinedBy: 'Travis Baldree & BookTok',
        genreTags: ['Cozy Fantasy', 'Slice of Life'],
        collectionSlug: 'cozy-fantasy',
        genreSlug: 'cozy-fantasy',
        originStory: 'Born as a direct psychological sanctuary from Grimdark brutality and real-world burnout—trading dark lords for retired orc baristas, found families, and seaside spellshops.',
        divergenceNote: 'Cross-pollinated with Cozy Crime and Eco-Sci-Fi (Solarpunk).',
        parents: ['epic-fantasy'],
        children: [],
        bridges: [
            { targetId: 'solarpunk', family: 'scifi', label: 'Solarpunk' },
            { targetId: 'cozy-crime', family: 'mystery', label: 'Cozy Crime' }
        ],
        defaultFormats: ['solo', 'cinematic'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'Legends & Lattes', author: 'Travis Baldree', length: '7h 03m', bookSlug: 'legends-and-lattes-travis-baldree' },
            { role: 'Genre Pillar', title: 'The House in the Cerulean Sea', author: 'TJ Klune', length: '12h 06m', bookSlug: 'the-house-in-the-cerulean-sea-tj-klune' },
            { role: 'Epic Audio Marathon', title: 'The Wandering Inn', author: 'Pirateaba', length: '43h 10m', bookSlug: 'the-wandering-inn-book-1-pirateaba' }
        ]
    },

    // ==================== FAMILY 2: GOTHIC, HORROR & ACADEMIA ====================
    {
        id: 'gothic-root',
        family: 'gothic',
        col: 0,
        row: 1.5,
        x: 430,
        y: 65,
        title: '19th-Century Gothic',
        era: '1764–1897 Ancestor Root',
        coinedBy: 'Walpole, Shelley, Stoker & Poe',
        genreTags: ['Gothic', 'Horror'],
        collectionSlug: 'graphic-audio',
        genreSlug: 'gothic',
        originStory: 'Decaying estates, ancestral curses, and Romantic obsession made 19th-century Gothic the single most fertile root in fiction—birthing Horror, Detective Fiction, Sci-Fi, and Dark Academia.',
        divergenceNote: 'Branched into Dark Academia, Cosmic Horror, Folk Horror, and Romantasy.',
        parents: [],
        children: ['dark-academia', 'cosmic-horror', 'folk-horror', 'romantasy'],
        bridges: [{ targetId: 'post-apoc', family: 'scifi', label: 'Shelley’s Last Man' }],
        defaultFormats: ['solo', 'fullcast'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'Frankenstein', author: 'Mary Shelley', length: '8h 37m', bookSlug: 'frankenstein-mary-shelley' },
            { role: 'Genre Pillar', title: 'Dracula (Audible Edition)', author: 'Bram Stoker', length: '15h 27m', bookSlug: 'dracula-audible-edition-bram-stoker' },
            { role: 'Epic Audio Marathon', title: 'The Historian', author: 'Elizabeth Kostova', length: '26h 05m', bookSlug: 'the-historian-elizabeth-kostova' }
        ]
    },
    {
        id: 'dark-academia',
        family: 'gothic',
        col: 1.2,
        row: 0.6,
        x: 200,
        y: 205,
        title: 'Dark Academia (The Hub)',
        era: '1992 Blueprint / 2015 Tumblr',
        coinedBy: 'Donna Tartt (1992) / Tumblr (2015)',
        genreTags: ['Dark Academia', 'Magic School'],
        collectionSlug: 'dark-academia',
        genreSlug: 'dark-academia',
        journalTag: 'Dark Academia',
        originStory: 'Cloistered Gothic campuses, ancient languages, and lethal scholarly ambition. What began with Donna Tartt’s Vermont classic exploded online in 2015 before splitting into two rival camps.',
        divergenceNote: 'Divides fiercely between The Purist Camp (grounded psychological realism) and The Expansionist Camp (occult & rule-based magic).',
        parents: ['gothic-root'],
        children: ['purist-da', 'expansionist-da'],
        bridges: [],
        defaultFormats: ['solo', 'fullcast'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'The Secret History', author: 'Donna Tartt', length: '22h 04m', bookSlug: 'the-secret-history-donna-tartt' },
            { role: 'Genre Pillar', title: 'Babel', author: 'R.F. Kuang', length: '21h 38m', bookSlug: 'babel-rf-kuang' },
            { role: 'Epic Audio Marathon', title: 'Jonathan Strange & Mr Norrell', author: 'Susanna Clarke', length: '32h 30m', bookSlug: 'jonathan-strange-mr-norrell-susanna-clarke' }
        ]
    },
    {
        id: 'purist-da',
        family: 'gothic',
        col: 2.7,
        row: 0.2,
        x: 115,
        y: 375,
        title: 'Purist Dark Academia',
        era: 'Strict Psychological Realism',
        coinedBy: 'The Tartt & Eco Blueprint',
        genreTags: ['Dark Academia'],
        collectionSlug: 'dark-academia',
        genreSlug: 'dark-academia',
        journalTag: 'Dark Academia',
        originStory: 'For Purists, the monsters must be 100% human. Introducing magic provides a supernatural escape hatch that dilutes the tragedy of intellectual hubris, elitism, and guilt.',
        divergenceNote: 'Stays strictly grounded in literary mystery, conservatory rivalry, and archival obsession.',
        parents: ['dark-academia'],
        children: [],
        bridges: [{ targetId: 'hist-mystery', family: 'mystery', label: 'Medieval Mystery' }],
        defaultFormats: ['solo', 'fullcast'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'The Name of the Rose', author: 'Umberto Eco', length: '21h 05m', bookSlug: 'the-name-of-the-rose-umberto-eco' },
            { role: 'Genre Pillar', title: 'If We Were Villains', author: 'M. L. Rio', length: '12h 50m', bookSlug: 'if-we-were-villains-ml-rio' },
            { role: 'Epic Audio Marathon', title: 'The Historian', author: 'Elizabeth Kostova', length: '26h 05m', bookSlug: 'the-historian-elizabeth-kostova' }
        ]
    },
    {
        id: 'expansionist-da',
        family: 'gothic',
        col: 2.7,
        row: 1.0,
        x: 320,
        y: 375,
        title: 'Expansionist Dark Academia',
        era: '2020s Occult & Magical Campuses',
        coinedBy: 'Kuang, Bardugo, Wang & Girma',
        genreTags: ['Dark Academia', 'Magic School'],
        collectionSlug: 'dark-academia',
        genreSlug: 'dark-academia',
        journalTag: 'Dark Academia',
        originStory: 'Treats rule-based magic, silver translation, and vampire bloodlines as an amplified metaphor for institutional power, colonialism, and elitist gatekeeping.',
        divergenceNote: 'Cross-pollinates Dark Academia with Hard Magic Systems and Vampire Romantasy.',
        parents: ['dark-academia'],
        children: [],
        bridges: [{ targetId: 'hard-magic', family: 'fantasy', label: 'Hard Magic' }],
        defaultFormats: ['solo', 'fullcast'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'Ninth House', author: 'Leigh Bardugo', length: '16h 21m', bookSlug: 'ninth-house-leigh-bardugo' },
            { role: 'Genre Pillar', title: 'Blood Over Bright Haven', author: 'M.L. Wang', length: '15h 21m', bookSlug: 'blood-over-bright-haven-ml-wang' },
            { role: 'Epic Audio Marathon', title: 'The Strength of the Few', author: 'James Islington', length: '31h 10m', bookSlug: 'the-strength-of-the-few-james-islington' }
        ]
    },
    {
        id: 'cosmic-horror',
        family: 'gothic',
        col: 1.5,
        row: 1.8,
        x: 430,
        y: 225,
        title: 'Cosmic Horror & The Weird',
        era: '1920s Weird Tales → Modern Sci-Horror',
        coinedBy: 'H.P. Lovecraft & Algernon Blackwood',
        genreTags: ['Cosmic Horror', 'Horror'],
        genreSlug: 'cosmic-horror',
        originStory: 'Replaced Victorian ghosts with the terrifying insignificance of humanity facing ancient, indifferent extra-dimensional entities and non-Euclidean architecture.',
        divergenceNote: 'Merges with Hard Sci-Fi in First Contact and Space Survival thrillers.',
        parents: ['gothic-root'],
        children: [],
        bridges: [],
        defaultFormats: ['solo', 'fullcast'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'At the Mountains of Madness', author: 'H.P. Lovecraft', length: '4h 35m', amazonAsin: 'B004S6P6MG' },
            { role: 'Genre Pillar', title: 'The Terror', author: 'Dan Simmons', length: '28h 26m', bookSlug: 'the-terror-dan-simmons' },
            { role: 'Epic Audio Marathon', title: 'IT', author: 'Stephen King', length: '44h 55m', bookSlug: 'it-stephen-king' }
        ]
    },
    {
        id: 'folk-horror',
        family: 'gothic',
        col: 1.5,
        row: 2.5,
        x: 640,
        y: 205,
        title: 'Folk Horror',
        era: 'Pagan Rituals & Rural Dread',
        coinedBy: '1970s British Cinema & Thomas Tryon',
        genreTags: ['Folk Horror'],
        genreSlug: 'folk-horror',
        originStory: 'Trades haunted castles for sun-drenched meadows, isolated rural parishes, ancient woodland spirits, and communities that still keep the old pagan bargains.',
        divergenceNote: 'Spikes every October/November in the UK; bridges Gothic Horror with Ancient Folklore.',
        parents: ['gothic-root'],
        children: [],
        bridges: [{ targetId: 'mythology', family: 'fantasy', label: 'Mythology' }],
        defaultFormats: ['solo'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'Harvest Home', author: 'Thomas Tryon', length: '15h 18m', bookSlug: 'harvest-home-thomas-tryon' },
            { role: 'Genre Pillar', title: 'Slewfoot: A Tale of Bewitchery', author: 'Brom', length: '14h 11m', bookSlug: 'slewfoot-brom' },
            { role: 'Epic Audio Marathon', title: 'Blackwater: The Complete Saga', author: 'Michael McDowell', length: '30h 15m', bookSlug: 'blackwater-the-complete-saga-michael-mcdowell' }
        ]
    },
    {
        id: 'romantasy',
        family: 'gothic',
        col: 2.7,
        row: 2.7,
        x: 755,
        y: 345,
        title: 'Romantasy',
        era: '2020s Global Publishing Juggernaut',
        coinedBy: 'Maas, Yarros & Carey',
        genreTags: ['Romantasy', 'Romance'],
        collectionSlug: 'romantasy',
        genreSlug: 'romantasy',
        originStory: 'A true 50/50 collision of two classic roots: the brooding enemies-to-lovers tension of Gothic/Regency Romance grafted onto the world-ending stakes of High Fantasy.',
        divergenceNote: 'Pioneered the explosion of Duet Narration and GraphicAudio dramatizations.',
        parents: ['gothic-root'],
        children: [],
        bridges: [{ targetId: 'epic-fantasy', family: 'fantasy', label: 'High Fantasy' }],
        defaultFormats: ['solo', 'fullcast', 'cinematic'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'Kushiel’s Dart', author: 'Jacqueline Carey', length: '32h 12m', bookSlug: 'kushiels-dart-jacqueline-carey' },
            { role: 'Genre Pillar', title: 'Fourth Wing', author: 'Rebecca Yarros', length: '20h 43m', bookSlug: 'fourth-wing-rebecca-yarros' },
            { role: 'Epic Audio Marathon', title: 'Kushiel’s Dart', author: 'Jacqueline Carey', length: '32h 12m', bookSlug: 'kushiels-dart-jacqueline-carey' }
        ]
    },

    // ==================== FAMILY 3: SCI-FI & PUNK FUTURES ====================
    {
        id: 'hard-scifi',
        family: 'scifi',
        col: 0,
        row: 1.5,
        x: 430,
        y: 65,
        title: 'Hard Sci-Fi & First Contact',
        era: '1870s Verne/Wells → Modern Physics',
        coinedBy: 'Jules Verne, H.G. Wells & Clarke',
        genreTags: ['Hard Sci-Fi', 'First Contact', 'Space Survival', 'Science Fiction'],
        genreSlug: 'hard-sci-fi',
        originStory: 'Built on rigorous physics, orbital mechanics, evolutionary biology, and humanity’s first encounters with the unknown.',
        divergenceNote: 'Expanded outward into Space Opera, Time Travel, Cyberpunk, Steampunk, and Post-Apocalyptic.',
        parents: [],
        children: ['space-opera', 'time-travel', 'cyberpunk', 'steampunk', 'post-apoc'],
        bridges: [],
        defaultFormats: ['solo', 'fullcast'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'The Three-Body Problem', author: 'Cixin Liu', length: '13h 26m', bookSlug: 'the-three-body-problem-cixin-liu' },
            { role: 'Genre Pillar', title: 'Children of Time', author: 'Adrian Tchaikovsky', length: '16h 31m', bookSlug: 'children-of-time' },
            { role: 'Epic Audio Marathon', title: 'Seveneves', author: 'Neal Stephenson', length: '31h 57m', bookSlug: 'seveneves-neal-stephenson' }
        ]
    },
    {
        id: 'space-opera',
        family: 'scifi',
        col: 1.5,
        row: 0.2,
        x: 110,
        y: 205,
        title: 'Space Opera & Galactic Empire',
        era: '1951 Foundation & 1965 Dune',
        coinedBy: 'Asimov, Herbert & Corey',
        genreTags: ['Space Opera', 'Galactic Empire', 'Military Sci-Fi'],
        collectionSlug: 'space-opera',
        genreSlug: 'space-opera',
        originStory: 'Warring interstellar dynasties, wormhole gates, sentient warships, and galaxy-spanning succession crises.',
        divergenceNote: 'Shares political DNA with Epic Fantasy and Court Intrigue.',
        parents: ['hard-scifi'],
        children: [],
        bridges: [],
        defaultFormats: ['solo', 'fullcast'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'Foundation', author: 'Isaac Asimov', length: '8h 37m', amazonAsin: 'B003I84I6O' },
            { role: 'Genre Pillar', title: 'Dune', author: 'Frank Herbert', length: '21h 02m', bookSlug: 'dune-frank-herbert' },
            { role: 'Epic Audio Marathon', title: 'Pandora’s Star', author: 'Peter F. Hamilton', length: '37h 24m', bookSlug: 'pandoras-star-peter-f-hamilton' }
        ]
    },
    {
        id: 'time-travel',
        family: 'scifi',
        col: 1.5,
        row: 0.95,
        x: 255,
        y: 295,
        title: 'Time Travel & Temporal Loops',
        era: '1895 H.G. Wells → Time-Loop Thrillers',
        coinedBy: 'H.G. Wells (1895)',
        genreTags: ['Time Travel'],
        collectionSlug: 'time-travel',
        genreSlug: 'time-travel',
        originStory: 'From Victorian time machines to Groundhog Day-style reincarnation loops and desperate attempts to rewrite twentieth-century history.',
        divergenceNote: 'Crosses seamlessly into Historical Romance (Outlander) and Puzzle Thrillers.',
        parents: ['hard-scifi'],
        children: [],
        bridges: [],
        defaultFormats: ['solo'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'The Time Machine (1895)', author: 'H.G. Wells', length: '3h 55m', amazonAsin: 'B075827QN1' },
            { role: 'Genre Pillar', title: 'The First Fifteen Lives of Harry August', author: 'Claire North', length: '12h 21m', bookSlug: 'the-first-fifteen-lives-of-harry-august-claire-north' },
            { role: 'Epic Audio Marathon', title: '11.22.63', author: 'Stephen King', length: '30h 44m', bookSlug: '112263-stephen-king' }
        ]
    },
    {
        id: 'cyberpunk',
        family: 'scifi',
        col: 1.5,
        row: 1.75,
        x: 445,
        y: 205,
        title: 'Cyberpunk & Virtual Reality',
        era: '1984 "High Tech, Low Life"',
        coinedBy: 'Bruce Bethke & William Gibson',
        genreTags: ['Cyberpunk'],
        genreSlug: 'cyberpunk',
        originStory: 'Neon-rain megacities, rogue AIs, corporate zaibatsus, and full-dive neural jacks.',
        divergenceNote: 'Spawned the entire "-punk" naming family: Steampunk, Silkpunk, and its hopeful opposite, Solarpunk.',
        parents: ['hard-scifi'],
        children: ['steampunk', 'solarpunk'],
        bridges: [{ targetId: 'litrpg', family: 'fantasy', label: 'VR GameLit' }],
        defaultFormats: ['solo'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'Neuromancer', author: 'William Gibson', length: '10h 31m', amazonAsin: 'B005477C6C' },
            { role: 'Genre Pillar', title: 'Reamde', author: 'Neal Stephenson', length: '38h 38m', bookSlug: 'reamde-neal-stephenson' },
            { role: 'Epic Audio Marathon', title: 'Cryptonomicon', author: 'Neal Stephenson', length: '42h 54m', bookSlug: 'cryptonomicon-neal-stephenson' }
        ]
    },
    {
        id: 'steampunk',
        family: 'scifi',
        col: 2.9,
        row: 1.35,
        x: 465,
        y: 365,
        title: 'Steampunk & Gaslamp',
        era: '1987–2000s Retro-Futurism',
        coinedBy: 'K.W. Jeter (1987)',
        genreTags: ['Steampunk'],
        genreSlug: 'steampunk',
        originStory: 'Reimagines the Victorian industrial revolution through brass clockwork, dirigible airships, difference engines, and gaslit alchemy.',
        divergenceNote: 'The Western industrial parent that Ken Liu rebelled against when coining East Asian Silkpunk.',
        parents: ['hard-scifi', 'cyberpunk'],
        children: [],
        bridges: [{ targetId: 'silkpunk', family: 'fantasy', label: 'Silkpunk' }],
        defaultFormats: ['solo'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'The Difference Engine', author: 'William Gibson & Bruce Sterling', length: '14h 53m', bookSlug: 'the-difference-engine-william-gibson-bruce-sterling' },
            { role: 'Genre Pillar', title: 'Senlin Ascends', author: 'Josiah Bancroft', length: '14h 37m', bookSlug: 'senlin-ascends-josiah-bancroft' },
            { role: 'Epic Audio Marathon', title: 'Perdido Street Station', author: 'China Miéville', length: '25h 52m', bookSlug: 'perdido-street-station-china-mieville' }
        ]
    },
    {
        id: 'post-apoc',
        family: 'scifi',
        col: 1.5,
        row: 2.6,
        x: 755,
        y: 205,
        title: 'Post-Apocalyptic Survival',
        era: '1826 Shelley → Silo & Wastelands',
        coinedBy: 'Mary Shelley (The Last Man, 1826)',
        genreTags: ['Post-Apocalyptic', 'Dystopian'],
        collectionSlug: 'post-apocalyptic-survival',
        genreSlug: 'post-apocalyptic',
        journalTag: 'Post-Apocalyptic',
        originStory: 'Wastelands, underground silos, and pandemic survivors testing the limits of human morality after civilization falls.',
        divergenceNote: 'Reader fatigue with endless grim wastelands directly inspired Solarpunk’s focus on planetary reconstruction.',
        parents: ['hard-scifi'],
        children: ['solarpunk'],
        bridges: [],
        defaultFormats: ['solo', 'fullcast'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'The Last Man (1826)', author: 'Mary Shelley', length: '17h 50m', bookSlug: 'the-last-man-mary-shelley' },
            { role: 'Genre Pillar', title: 'Wool', author: 'Hugh Howey', length: '14h 57m', bookSlug: 'wool-hugh-howey' },
            { role: 'Epic Audio Marathon', title: 'The Stand', author: 'Stephen King', length: '47h 47m', bookSlug: 'the-stand-stephen-king' }
        ]
    },
    {
        id: 'solarpunk',
        family: 'scifi',
        col: 2.9,
        row: 2.6,
        x: 700,
        y: 395,
        title: 'Solarpunk & Eco-Future',
        era: '2014 Eco-Optimism Movement',
        coinedBy: '2014 Eco-Speculative Movement',
        genreTags: ['Solarpunk'],
        genreSlug: 'solarpunk',
        originStory: 'Asks what happens AFTER the crisis when communities use solar architecture, rewilded cities, and cooperative governance to heal the biosphere.',
        divergenceNote: 'Bridges the "Tea Shops vs. Wastelands" divide by fusing Post-Apocalyptic stakes with Cozy Fantasy warmth.',
        parents: ['cyberpunk', 'post-apoc'],
        children: [],
        bridges: [{ targetId: 'cozy-fantasy', family: 'fantasy', label: 'Cozy Fantasy' }],
        defaultFormats: ['solo', 'fullcast'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'A Half-Built Garden', author: 'Ruthanna Emrys', length: '15h 50m', bookSlug: 'a-half-built-garden-ruthanna-emrys' },
            { role: 'Genre Pillar', title: 'Walkaway', author: 'Cory Doctorow', length: '19h 15m', bookSlug: 'walkaway-cory-doctorow' },
            { role: 'Epic Audio Marathon', title: 'The Ministry for the Future', author: 'Kim Stanley Robinson', length: '20h 42m', bookSlug: 'the-ministry-for-the-future-kim-stanley-robinson' }
        ]
    },

    // ==================== FAMILY 4: DETECTIVE, NOIR & ESPIONAGE ====================
    {
        id: 'whodunnit',
        family: 'mystery',
        col: 0,
        row: 1.4,
        x: 430,
        y: 70,
        title: 'Classic Whodunnit & Mystery',
        era: '1887 Sherlock Holmes & Golden Age',
        coinedBy: 'Poe, Conan Doyle & Agatha Christie',
        genreTags: ['Whodunnit', 'Mystery', 'Police Procedural'],
        genreSlug: 'whodunnit',
        originStory: 'Locked-room puzzles, consulting detectives, and fair-play clue trails that invite the listener to solve the crime before the final chapter.',
        divergenceNote: 'Split into light village puzzles (Cozy Crime), bleak social realism (Nordic Noir), Cold War tradecraft (Espionage), and Tudor history.',
        parents: [],
        children: ['cozy-crime', 'nordic-noir', 'espionage', 'hist-mystery'],
        bridges: [],
        defaultFormats: ['solo', 'fullcast'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'Sherlock Holmes: The Definitive Collection', author: 'Arthur Conan Doyle', length: '58h 05m', bookSlug: 'sherlock-holmes-the-definitive-collection-arthur-conan-doyle' },
            { role: 'Genre Pillar', title: 'Magpie Murders', author: 'Anthony Horowitz', length: '15h 15m', bookSlug: 'magpie-murders-anthony-horowitz' },
            { role: 'Epic Audio Marathon', title: 'An Instance of the Fingerpost', author: 'Iain Pears', length: '28h 54m', bookSlug: 'an-instance-of-the-fingerpost-iain-pears' }
        ]
    },
    {
        id: 'cozy-crime',
        family: 'mystery',
        col: 2.0,
        row: 0.3,
        x: 115,
        y: 225,
        title: 'Cozy Crime & Village Mystery',
        era: '1930 Miss Marple → Osman Boom',
        coinedBy: 'Agatha Christie & Richard Osman',
        genreTags: ['Cozy Crime', 'Village Mystery'],
        collectionSlug: 'cozy-crime',
        genreSlug: 'cozy-crime',
        originStory: 'Trades gruesome forensics for eccentric pensioners, country-house tea, vicarage secrets, and razor-sharp amateur sleuths.',
        divergenceNote: 'Directly inspired the low-stakes comfort ethos of Cozy Fantasy.',
        parents: ['whodunnit'],
        children: [],
        bridges: [{ targetId: 'cozy-fantasy', family: 'fantasy', label: 'Cozy Fantasy' }],
        defaultFormats: ['solo', 'fullcast'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'The Murder at the Vicarage', author: 'Agatha Christie', length: '7h 50m', amazonAsin: 'B002V017GC' },
            { role: 'Genre Pillar', title: 'The Thursday Murder Club', author: 'Richard Osman', length: '12h 25m', bookSlug: 'the-thursday-murder-club-richard-osman' },
            { role: 'Epic Audio Marathon', title: 'Magpie Murders', author: 'Anthony Horowitz', length: '16h 14m', bookSlug: 'magpie-murders-anthony-horowitz' }
        ]
    },
    {
        id: 'nordic-noir',
        family: 'mystery',
        col: 2.0,
        row: 1.1,
        x: 325,
        y: 290,
        title: 'Nordic Noir & Scandi Crime',
        era: '1965 Stockholm → 2005 Millennium Boom',
        coinedBy: 'Sjöwall & Wahlöö / Mankell / Larsson',
        genreTags: ['Nordic Noir', 'Scandi Crime'],
        collectionSlug: 'nordic-noir',
        genreSlug: 'nordic-noir',
        originStory: 'Sub-zero landscapes, welfare-state rot, flawed detectives, and slow-burn psychological dread built for dark winter evenings.',
        divergenceNote: 'Stands as the bleak, atmospheric counterweight to Cozy Crime.',
        parents: ['whodunnit'],
        children: [],
        bridges: [],
        defaultFormats: ['solo'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'Faceless Killers', author: 'Henning Mankell', length: '10h 04m', bookSlug: 'faceless-killers-henning-mankell' },
            { role: 'Genre Pillar', title: 'The Girl with the Dragon Tattoo', author: 'Stieg Larsson', length: '16h 18m', bookSlug: 'the-girl-with-the-dragon-tattoo-stieg-larsson' },
            { role: 'Epic Audio Marathon', title: 'The Bat', author: 'Jo Nesbø', length: '11h 47m', bookSlug: 'the-bat-jo-nesbo' }
        ]
    },
    {
        id: 'espionage',
        family: 'mystery',
        col: 2.0,
        row: 1.9,
        x: 535,
        y: 290,
        title: 'British Espionage & Cold War',
        era: '1963 Le Carré Anti-Bond Revolution',
        coinedBy: 'John le Carré & Mick Herron',
        genreTags: ['British Espionage', 'Espionage', 'Cold War', 'Spy Thriller'],
        collectionSlug: 'british-espionage',
        genreSlug: 'british-espionage',
        originStory: 'Replaced martinis and gadgets with damp London alleys, Berlin checkpoints, bureaucratic infighting, and quiet mole-hunts.',
        divergenceNote: 'Reinvented for the 21st century by Mick Herron’s Slough House outcasts.',
        parents: ['whodunnit'],
        children: [],
        bridges: [],
        defaultFormats: ['solo'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'Tinker Tailor Soldier Spy', author: 'John le Carré', length: '13h 15m', bookSlug: 'tinker-tailor-soldier-spy' },
            { role: 'Genre Pillar', title: 'A Perfect Spy', author: 'John le Carré', length: '21h 25m', bookSlug: 'a-perfect-spy' },
            { role: 'Epic Audio Marathon', title: 'I Am Pilgrim', author: 'Terry Hayes', length: '22h 41m', bookSlug: 'i-am-pilgrim-terry-hayes' }
        ]
    },
    {
        id: 'hist-mystery',
        family: 'mystery',
        col: 2.0,
        row: 2.7,
        x: 745,
        y: 225,
        title: 'Historical & Tudor Mystery',
        era: '1977 Cadfael & 1980 Name of the Rose',
        coinedBy: 'Ellis Peters, Umberto Eco & C.J. Sansom',
        genreTags: ['Historical Mystery'],
        genreSlug: 'historical-mystery',
        originStory: 'Transplants forensic deduction into 14th-century monasteries and Henry VIII’s Tudor dissolution courts.',
        divergenceNote: 'Bridges Classic Whodunnits with Purist Dark Academia.',
        parents: ['whodunnit'],
        children: [],
        bridges: [{ targetId: 'purist-da', family: 'gothic', label: 'Purist DA' }],
        defaultFormats: ['solo'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'The Name of the Rose', author: 'Umberto Eco', length: '21h 05m', bookSlug: 'the-name-of-the-rose-umberto-eco' },
            { role: 'Genre Pillar', title: 'Dissolution', author: 'C.J. Sansom', length: '15h 43m', bookSlug: 'dissolution-cj-sansom' },
            { role: 'Epic Audio Marathon', title: 'Tombland', author: 'C.J. Sansom', length: '27h 58m', bookSlug: 'tombland-cj-sansom' }
        ]
    },

    // ==================== FAMILY 5: LITERARY & HISTORICAL SAGAS ====================
    {
        id: 'classics-root',
        family: 'literary',
        col: 0,
        row: 1.3,
        x: 430,
        y: 70,
        title: 'Classic Literary Titans',
        era: '1605–1880s Unabridged Monuments',
        coinedBy: 'Cervantes, Tolstoy, Dumas & Dickens',
        genreTags: ['Classics', 'Classic', 'Literary Fiction'],
        collectionSlug: 'bucket-list',
        genreSlug: 'classic',
        originStory: 'The original 40-to-65-hour serialized masterpieces that proved sprawling human canvases are even more vivid when performed aloud.',
        divergenceNote: 'Branched into Magical Realism, Historical Court Epics, and Modern Generational Life Stories.',
        parents: [],
        children: ['magical-realism', 'hist-epics', 'life-stories'],
        bridges: [],
        defaultFormats: ['solo', 'fullcast'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'Don Quixote', author: 'Miguel de Cervantes', length: '39h 42m', bookSlug: 'don-quixote-miguel-de-cervantes' },
            { role: 'Genre Pillar', title: 'The Count of Monte Cristo', author: 'Alexandre Dumas', length: '52h 41m', bookSlug: 'the-count-of-monte-cristo-alexandre-dumas' },
            { role: 'Epic Audio Marathon', title: 'War and Peace', author: 'Leo Tolstoy', length: '61h 07m', bookSlug: 'war-and-peace-leo-tolstoy' }
        ]
    },
    {
        id: 'magical-realism',
        family: 'literary',
        col: 2.0,
        row: 0.4,
        x: 175,
        y: 235,
        title: 'Magical Realism',
        era: '1967 Latin American Boom → Global',
        coinedBy: 'Gabriel García Márquez & Jorge Luis Borges',
        genreTags: ['Magical Realism', 'Books About Books'],
        collectionSlug: 'magical-realism',
        genreSlug: 'magical-realism',
        originStory: 'Weaves the mythic and impossible seamlessly into everyday political and domestic life without ever leaving the real world.',
        divergenceNote: 'Bridges Literary Fiction with Speculative Fantasy and Gothic Mystery.',
        parents: ['classics-root'],
        children: [],
        bridges: [],
        defaultFormats: ['solo'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'One Hundred Years of Solitude', author: 'Gabriel García Márquez', length: '14h 11m', bookSlug: 'one-hundred-years-of-solitude-gabriel-garcia-marquez' },
            { role: 'Genre Pillar', title: 'The Shadow of the Wind', author: 'Carlos Ruiz Zafón', length: '17h 13m', bookSlug: 'the-shadow-of-the-wind-carlos-ruiz-zafon' },
            { role: 'Epic Audio Marathon', title: '1Q84', author: 'Haruki Murakami', length: '46h 50m', bookSlug: '1q84-haruki-murakami' }
        ]
    },
    {
        id: 'hist-epics',
        family: 'literary',
        col: 2.0,
        row: 1.3,
        x: 430,
        y: 255,
        title: 'Historical Sagas & Court Intrigue',
        era: 'Dynastic & Cathedral Builders',
        coinedBy: 'Graves, Clavell, Follett & Mantel',
        genreTags: ['Historical Fiction', 'Court Intrigue'],
        genreSlug: 'historical-fiction',
        originStory: 'Multi-decade historical canvases where cathedrals rise, shogunates collide, and palace whispers cut deeper than swords.',
        divergenceNote: 'Direct historical inspiration for Grimdark and Silkpunk.',
        parents: ['classics-root'],
        children: [],
        bridges: [],
        defaultFormats: ['solo'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'I, Claudius', author: 'Robert Graves', length: '16h 32m', amazonAsin: 'B002V0K4I2' },
            { role: 'Genre Pillar', title: 'The Pillars of the Earth', author: 'Ken Follett', length: '40h 55m', bookSlug: 'the-pillars-of-the-earth-ken-follett' },
            { role: 'Epic Audio Marathon', title: 'Shōgun', author: 'James Clavell', length: '53h 33m', bookSlug: 'shogun-james-clavell' }
        ]
    },
    {
        id: 'life-stories',
        family: 'literary',
        col: 2.0,
        row: 2.2,
        x: 685,
        y: 235,
        title: 'Long Life Stories & Family Sagas',
        era: '1850 Bildungsroman → Modern Titans',
        coinedBy: 'Dickens, Kingsolver & Murray',
        genreTags: ['Coming of Age', 'Family Saga', 'Biography'],
        collectionSlug: 'long-life-stories',
        genreSlug: 'literary-fiction',
        originStory: 'Follows an unforgettable protagonist or family from childhood to adulthood across 20 to 40+ hours of deeply intimate narration.',
        divergenceNote: 'The ultimate showcase for solo vocal character evolution.',
        parents: ['classics-root'],
        children: [],
        bridges: [],
        defaultFormats: ['solo', 'fullcast'],
        dnaBooks: [
            { role: 'Origin Foundation', title: 'David Copperfield', author: 'Charles Dickens', length: '36h 31m', bookSlug: 'david-copperfield-charles-dickens' },
            { role: 'Genre Pillar', title: 'Demon Copperhead', author: 'Barbara Kingsolver', length: '21h 03m', bookSlug: 'demon-copperhead-barbara-kingsolver' },
            { role: 'Epic Audio Marathon', title: 'The Copperhead / A Little Life', author: 'Hanya Yanagihara', length: '32h 51m', bookSlug: 'a-little-life-hanya-yanagihara' }
        ]
    }
];

/**
 * THE INTERNAL BRAIN:
 * Dynamically binds static historical Genre DNA to live books.ts, collections.ts, and journal.ts.
 */
export function resolveAtlasNode(node: AtlasNodeSpec): ResolvedAtlasNode {
    const matchedCollection = node.collectionSlug
        ? collections.find(c => c.slug === node.collectionSlug)
        : undefined;

    // Find all books matching this node's genreTags OR collection bookIds
    const tagSet = new Set(node.genreTags.map(t => t.toLowerCase()));
    const collectionBookIdSet = new Set(matchedCollection?.bookIds || []);

    const matchingBooks = books.filter(b => {
        if (collectionBookIdSet.has(b.id)) return true;
        const bGenres = Array.isArray(b.genre) ? b.genre : [b.genre];
        return bGenres.some(g => g && tagSet.has(g.toLowerCase()));
    });

    // Auto-detect active audio formats from matchingBooks + defaultFormats
    const activeFormats = new Set<AudioFormatFilter>(['all', ...node.defaultFormats]);
    matchingBooks.forEach(b => {
        const n = (b.narrator || '').toLowerCase();
        const g = (Array.isArray(b.genre) ? b.genre : [b.genre]).map(x => (x || '').toLowerCase());
        if (n.includes('full cast') || n.includes(',') || n.includes('&') || g.includes('full-cast')) {
            activeFormats.add('fullcast');
        }
        if (n.includes('graphicaudio') || g.includes('graphic audio') || g.includes('cinematic audio')) {
            activeFormats.add('cinematic');
        }
        if (!n.includes('full cast') && !n.includes(',')) {
            activeFormats.add('solo');
        }
    });

    // Auto-resolve and auto-deduplicate the 3-Book Genre DNA Trio
    const cleanTitle = (s: string) =>
        s.replace(/\([^)]*\)/g, '').split(':')[0].toLowerCase().replace(/[^a-z0-9]/g, '');

    const rawResolved: (ResolvedDnaBook & { key: string })[] = node.dnaBooks.map(spec => {
        const specClean = cleanTitle(spec.title);
        const liveBook = books.find(b => {
            if (spec.bookSlug && b.slug === spec.bookSlug) return true;
            const bClean = cleanTitle(b.title);
            if (bClean === specClean && bClean.length >= 3) return true;
            return false;
        });
        if (liveBook) {
            return {
                key: liveBook.slug || liveBook.title.toLowerCase(),
                role: spec.role,
                title: liveBook.title,
                author: liveBook.author,
                length: liveBook.length,
                coverUrl: liveBook.coverUrl,
                internalUrl: `/book/${liveBook.slug}/`,
                isOnSite: true
            };
        }
        return {
            key: spec.title.toLowerCase(),
            role: spec.role,
            title: spec.title,
            author: spec.author,
            length: spec.length,
            externalUrl: spec.amazonAsin
                ? `https://www.amazon.co.uk/dp/${spec.amazonAsin}?tag=thelongbookclub-21`
                : `https://www.amazon.co.uk/s?k=${encodeURIComponent(spec.title + ' ' + spec.author + ' audiobook')}&tag=thelongbookclub-21`,
            isOnSite: false
        };
    });

    // Auto-merge if Origin Foundation and Epic Audio Marathon are the exact same book
    const deduplicated: ResolvedDnaBook[] = [];
    const byKey = new Map<string, ResolvedDnaBook>();
    for (const item of rawResolved) {
        const existing = byKey.get(item.key);
        if (existing) {
            existing.role = 'Origin + Epic Marathon';
        } else {
            const copy: ResolvedDnaBook = { ...item };
            byKey.set(item.key, copy);
            deduplicated.push(copy);
        }
    }

    const matchedJournal = node.journalTag
        ? journalPosts.find(j => j.tags?.some(t => t.toLowerCase().includes(node.journalTag!.toLowerCase())))
        : undefined;

    const isLiveCollection = Boolean(matchedCollection);
    const isPipeline = !isLiveCollection && matchingBooks.length < 5;

    const targetUrl = matchedCollection
        ? `/collections/${matchedCollection.slug}/`
        : node.genreSlug
            ? `/genre/${node.genreSlug}/`
            : '/collections/';

    return {
        ...node,
        bookCount: matchingBooks.length,
        matchingBooks,
        matchedCollection,
        matchedJournal,
        isLiveCollection,
        isPipeline,
        targetUrl,
        resolvedDnaBooks: deduplicated,
        activeFormats
    };
}

export function getAllResolvedAtlasNodes(): Record<string, ResolvedAtlasNode> {
    const map: Record<string, ResolvedAtlasNode> = {};
    for (const spec of GENRE_ATLAS_NODES) {
        map[spec.id] = resolveAtlasNode(spec);
    }
    return map;
}

export function findAtlasNodeForCollection(collectionSlug: string): ResolvedAtlasNode | undefined {
    const spec = GENRE_ATLAS_NODES.find(n => n.collectionSlug === collectionSlug);
    return spec ? resolveAtlasNode(spec) : undefined;
}

export function findAtlasNodeForGenreSlug(genreSlug: string): ResolvedAtlasNode | undefined {
    const spec = GENRE_ATLAS_NODES.find(
        n => n.genreSlug === genreSlug || n.genreTags.some(t => slugify(t) === genreSlug)
    );
    return spec ? resolveAtlasNode(spec) : undefined;
}
