import type { GenreDnaStep } from './index';

export interface DnaMoodPalette {
    id: string;
    isDark: boolean;
    themeColor: string;
    bgBase: string;
    orbA: string;
    orbB: string;
    orbC: string;
    ink: string;
    bodyInk: string;
    mutedInk: string;
    hairline: string;
    watermarkInk: string;
    accent: string;
    accentHover: string;
    focusRing: string;
}

export interface DnaGenreTheme {
    heroMoodId: string;
    payoffMoodId: string;
    moods: DnaMoodPalette[];
    resolveStepMoodId: (step: GenreDnaStep) => string;
}

const SOLARPUNK_MOODS: DnaMoodPalette[] = [
    {
        // Hero & Phase 1 (1980–1993): Warm archival cream + muted pastel sage & soft butter-yellow horizon
        id: 'solarpunk-phase-1',
        isDark: false,
        themeColor: '#F4F1EA',
        bgBase: '#F4F1EA',
        orbA: 'rgba(180, 204, 166, 0.56)',
        orbB: 'rgba(244, 224, 166, 0.54)',
        orbC: 'rgba(220, 228, 198, 0.42)',
        ink: '#244236',
        bodyInk: '#343D3B',
        mutedInk: 'rgba(36, 66, 54, 0.64)',
        hairline: 'rgba(36, 66, 54, 0.16)',
        watermarkInk: 'rgba(36, 66, 54, 0.065)',
        accent: '#FF6B4A',
        accentHover: '#E55A3B',
        focusRing: '#FF6B4A'
    },
    {
        // Hiatus 1 (1994–2004, Cyberpunk Dominance): Full dark-mode inversion
        id: 'solarpunk-cyberpunk-dark',
        isDark: true,
        themeColor: '#111619',
        bgBase: '#111619',
        orbA: 'rgba(42, 118, 132, 0.44)',
        orbB: 'rgba(148, 72, 116, 0.36)',
        orbC: 'rgba(28, 56, 72, 0.48)',
        ink: '#F2EFE6',
        bodyInk: '#D8D4C9',
        mutedInk: 'rgba(242, 239, 230, 0.6)',
        hairline: 'rgba(242, 239, 230, 0.18)',
        watermarkInk: 'rgba(242, 239, 230, 0.07)',
        accent: '#FF7B5C',
        accentHover: '#FF6340',
        focusRing: '#F2EFE6'
    },
    {
        // Phase 2 (2005–2015): Warm parchment + soft botanical mint & muted misty-lavender glow
        id: 'solarpunk-phase-2',
        isDark: false,
        themeColor: '#F3F2EC',
        bgBase: '#F3F2EC',
        orbA: 'rgba(170, 212, 191, 0.50)',
        orbB: 'rgba(196, 184, 216, 0.45)',
        orbC: 'rgba(214, 226, 214, 0.38)',
        ink: '#244236',
        bodyInk: '#353D3D',
        mutedInk: 'rgba(36, 66, 54, 0.64)',
        hairline: 'rgba(36, 66, 54, 0.16)',
        watermarkInk: 'rgba(36, 66, 54, 0.065)',
        accent: '#FF6B4A',
        accentHover: '#E55A3B',
        focusRing: '#FF6B4A'
    },
    {
        // Phase 3 (2017–2023) & Payoff: Sunlit warm cream + pastel apricot, soft terracotta & botanical sage
        id: 'solarpunk-phase-3',
        isDark: false,
        themeColor: '#F6F1E7',
        bgBase: '#F6F1E7',
        orbA: 'rgba(245, 198, 166, 0.54)',
        orbB: 'rgba(229, 156, 134, 0.34)',
        orbC: 'rgba(186, 208, 168, 0.44)',
        ink: '#244236',
        bodyInk: '#343D3B',
        mutedInk: 'rgba(36, 66, 54, 0.64)',
        hairline: 'rgba(36, 66, 54, 0.16)',
        watermarkInk: 'rgba(36, 66, 54, 0.068)',
        accent: '#FF6B4A',
        accentHover: '#E55A3B',
        focusRing: '#FF6B4A'
    }
];

const DEFAULT_MOODS: DnaMoodPalette[] = [
    SOLARPUNK_MOODS[0],
    SOLARPUNK_MOODS[2],
    SOLARPUNK_MOODS[3]
];

export const DNA_GENRE_THEMES: Record<string, DnaGenreTheme> = {
    solarpunk: {
        heroMoodId: 'solarpunk-phase-1',
        payoffMoodId: 'solarpunk-phase-3',
        moods: SOLARPUNK_MOODS,
        resolveStepMoodId: (step: GenreDnaStep) => {
            if (step.node_type === 'hiatus' && step.phase_id === 'phase-1') {
                return 'solarpunk-cyberpunk-dark';
            }
            if (step.phase_id === 'phase-2') return 'solarpunk-phase-2';
            if (step.phase_id === 'phase-3') return 'solarpunk-phase-3';
            return 'solarpunk-phase-1';
        }
    }
};

export function getGenreDnaTheme(genreSlug: string): DnaGenreTheme {
    const existing = DNA_GENRE_THEMES[genreSlug.toLowerCase()];
    if (existing) return existing;

    return {
        heroMoodId: DEFAULT_MOODS[0].id,
        payoffMoodId: DEFAULT_MOODS[2].id,
        moods: DEFAULT_MOODS,
        resolveStepMoodId: (step: GenreDnaStep) => {
            if (step.phase_id === 'phase-2') return DEFAULT_MOODS[1].id;
            if (step.phase_id === 'phase-3') return DEFAULT_MOODS[2].id;
            return DEFAULT_MOODS[0].id;
        }
    };
}
