import rawLedgerNews from './ledgerNews.json';

export interface LedgerNewsItem {
    id: string;
    categoryTag: string;
    headline: string;
    publishedDate: string; // ISO YYYY-MM-DD for exact chronological grouping & schema
    dateString: string;    // Display badge, e.g. "MON DEC 7th | 2026"
    subHeadline: string;
    paragraph: string;
    ctaText: string;
    ctaLink: string;
    isExternal?: boolean;
    pinned?: boolean;      // Optional spotlight pin — floats story to slot #1 above daily dispatches
    sources?: string[];    // Optional verification links from daily editorial scout
}

export interface LedgerBacklogItem extends Omit<LedgerNewsItem, 'publishedDate' | 'dateString'> {
    timeliness?: 'breaking' | 'evergreen';
    expiresAfter?: string; // Optional YYYY-MM-DD cutoff so time-sensitive stories never publish stale
    addedAt?: string;      // ISO YYYY-MM-DD when queued
}

export type LedgerTopic =
    | 'All'
    | 'Industry & Tech'
    | 'New Releases'
    | 'Adaptations'
    | 'Awards'
    | 'Offers & Value'
    | 'Club Spotlights';

export const LEDGER_TOPICS: readonly LedgerTopic[] = [
    'All',
    'Industry & Tech',
    'New Releases',
    'Adaptations',
    'Awards',
    'Offers & Value',
    'Club Spotlights'
] as const;

export const LEDGER_ITEMS_PER_PAGE = 12;

export function getLedgerTopic(categoryTag: string): Exclude<LedgerTopic, 'All'> {
    const tag = categoryTag.toUpperCase();
    if (tag.includes('ADAPT') || tag.includes('SCREEN') || tag.includes('STAGE') || tag.includes('TV') || tag.includes('FILM')) {
        return 'Adaptations';
    }
    if (tag.includes('AWARD') || tag.includes('PRIZE')) {
        return 'Awards';
    }
    if (tag.includes('RELEASE') || tag.includes('FINALE') || tag.includes('UPCOMING') || tag.includes('PRE-ORDER') || tag.includes('SERIES NEWS')) {
        return 'New Releases';
    }
    if (tag.includes('CREDIT') || tag.includes('OFFER') || tag.includes('DEAL') || tag.includes('VALUE') || tag.includes('SALE')) {
        return 'Offers & Value';
    }
    if (tag.includes('SPOTLIGHT') || tag.includes('SPECIAL') || tag.includes('COLLECTION') || tag.includes('CLUB') || tag.includes('MEMORIAM') || tag.includes('TRIBUTE') || tag.includes('CULTURAL') || tag.includes('ANNIVERSARY')) {
        return 'Club Spotlights';
    }
    return 'Industry & Tech';
}

export function formatLedgerDateHeading(isoDate: string): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
    if (!match) return isoDate;
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month, day));
    return new Intl.DateTimeFormat('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
    }).format(date);
}

export const ledgerNewsItems: LedgerNewsItem[] = (rawLedgerNews as LedgerNewsItem[])
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => {
        const pinCmp = (b.item.pinned ? 1 : 0) - (a.item.pinned ? 1 : 0);
        if (pinCmp !== 0) return pinCmp;
        const dateCmp = (b.item.publishedDate || '').localeCompare(a.item.publishedDate || '');
        return dateCmp !== 0 ? dateCmp : a.idx - b.idx;
    })
    .map(({ item }) => item);
