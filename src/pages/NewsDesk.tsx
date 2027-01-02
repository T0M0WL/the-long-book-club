import React, { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { LedgerRichParagraph } from '../components/LedgerRichParagraph';
import type { LedgerBacklogItem, LedgerNewsItem } from '../data/ledgerNews';
import './NewsDesk.css';

const REPO_OWNER = 'T0M0WL';
const REPO_NAME = 'the-long-book-club';
const API_BASE = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}`;
const TOKEN_STORAGE_KEY = 'tlbc_news_desk_token';

const DRAFTS_PATH = 'src/data/ledgerDrafts.json';
const NEWS_PATH = 'src/data/ledgerNews.json';
const BACKLOG_PATH = 'src/data/ledgerBacklog.json';

const ALLOWED_TAGS = [
    'NEW RELEASE',
    'SCREEN ADAPTATION',
    'ADAPTATION WATCH',
    'STAGE & SCREEN',
    'SERIES NEWS',
    'SERIES FINALE',
    'SERIES SPOTLIGHT',
    'UPCOMING FINALE',
    'INDUSTRY SHIFT',
    'AWARDS RESULT',
    'AWARDS WATCH',
    'AUDIO TECH',
    'AUDIO NEWS',
    'CREDIT HACK',
    'IN MEMORIAM',
    'CULTURAL MOMENT',
    'CURATOR SPOTLIGHT',
    'WINTER SPECIAL',
    'YEAR-END SPECIAL'
] as const;

interface LedgerDraftItem extends LedgerBacklogItem {
    suggestedPlacement?: 'live' | 'backlog';
    sourcePublishedDate?: string;
}

interface LedgerDraftStore {
    drafts: LedgerDraftItem[];
    dismissedIds: string[];
}

interface EditableStoryFields {
    categoryTag: string;
    headline: string;
    subHeadline: string;
    paragraph: string;
    ctaText: string;
    ctaLink: string;
    expiresAfter: string;
}

type DeskTab = 'inbox' | 'backlog' | 'live';

const DAY_LABELS = ['SUN', 'MON', 'TUES', 'WED', 'THURS', 'FRI', 'SAT'];
const MONTH_LABELS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEPT', 'OCT', 'NOV', 'DEC'];

function getUkTodayIso(date = new Date()): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/London',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(date);
}

function getOrdinalSuffix(day: number): string {
    if (day >= 11 && day <= 13) return 'th';
    switch (day % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
    }
}

function formatDateString(isoDate: string): string {
    const [year, month, day] = isoDate.split('-').map(Number);
    const utcDate = new Date(Date.UTC(year, month - 1, day));
    return `${DAY_LABELS[utcDate.getUTCDay()]} ${MONTH_LABELS[month - 1]} ${day}${getOrdinalSuffix(day)} | ${year}`;
}

function decodeBase64Utf8(base64Content: string): string {
    const cleaned = base64Content.replace(/\s+/g, '');
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder('utf-8').decode(bytes);
}

function normalizeInternalLink(rawHref: string): string {
    const clean = rawHref.trim();
    if (!clean) return '/long-book-finder/';
    if (!clean.startsWith('/')) return clean;
    const [base, hashPart] = clean.split('#');
    const [pathOnly, queryPart] = base.split('?');
    const withSlash = pathOnly.endsWith('/') ? pathOnly : `${pathOnly}/`;
    return `${withSlash}${queryPart ? `?${queryPart}` : ''}${hashPart ? `#${hashPart}` : ''}`;
}

function ensureArrow(ctaText: string): string {
    const trimmed = ctaText.trim();
    if (!trimmed) return 'Explore on The Long Book Club →';
    return trimmed.endsWith('→') ? trimmed : `${trimmed.replace(/[.\s]+$/, '')} →`;
}

function slugifyId(raw: string, year: string): string {
    const base = raw
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/--+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 62);
    return `${base || 'ledger-dispatch'}-${year}`;
}

function hostLabel(url: string): string {
    try {
        return new URL(url).hostname.replace(/^www\./, '');
    } catch {
        return 'source';
    }
}

async function ghFetch<T>(token: string, endpoint: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(`${API_BASE}${endpoint}`, {
        ...init,
        headers: {
            Accept: 'application/vnd.github+json',
            Authorization: `Bearer ${token}`,
            'X-GitHub-Api-Version': '2022-11-28',
            ...(init.body ? { 'Content-Type': 'application/json' } : {}),
            ...(init.headers || {})
        }
    });

    if (!res.ok) {
        let message = `GitHub API error (${res.status})`;
        try {
            const errJson = await res.json();
            if (errJson?.message) message = `${errJson.message} (${res.status})`;
        } catch {
            // ignore parse error
        }
        throw new Error(message);
    }
    return res.json() as Promise<T>;
}

async function fetchJsonFile<T>(token: string, filePath: string, fallback: T): Promise<T> {
    try {
        const res = await ghFetch<{ content?: string }>(
            token,
            `/contents/${filePath}?ref=main&_t=${Date.now()}`
        );
        if (!res.content) return fallback;
        const decoded = decodeBase64Utf8(res.content).trim();
        return decoded ? (JSON.parse(decoded) as T) : fallback;
    } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg.includes('(404)')) return fallback;
        throw err;
    }
}

async function commitFilesAtomically(
    token: string,
    files: Array<{ path: string; content: string }>,
    message: string
): Promise<string> {
    // 1. Get latest main ref
    const refData = await ghFetch<{ object: { sha: string } }>(
        token,
        `/git/ref/heads/main?_t=${Date.now()}`
    );
    const headSha = refData.object.sha;

    // 2. Get base tree from HEAD commit
    const commitData = await ghFetch<{ tree: { sha: string } }>(token, `/git/commits/${headSha}`);
    const baseTreeSha = commitData.tree.sha;

    // 3. Create UTF-8 blobs for each modified file
    const treeEntries = await Promise.all(
        files.map(async file => {
            const blob = await ghFetch<{ sha: string }>(token, '/git/blobs', {
                method: 'POST',
                body: JSON.stringify({
                    content: file.content,
                    encoding: 'utf-8'
                })
            });
            return {
                path: file.path,
                mode: '100644',
                type: 'blob',
                sha: blob.sha
            };
        })
    );

    // 4. Create new tree
    const newTree = await ghFetch<{ sha: string }>(token, '/git/trees', {
        method: 'POST',
        body: JSON.stringify({
            base_tree: baseTreeSha,
            tree: treeEntries
        })
    });

    // 5. Create commit
    const newCommit = await ghFetch<{ sha: string }>(token, '/git/commits', {
        method: 'POST',
        body: JSON.stringify({
            message,
            tree: newTree.sha,
            parents: [headSha]
        })
    });

    // 6. Advance main fast-forward
    await ghFetch(token, '/git/refs/heads/main', {
        method: 'PATCH',
        body: JSON.stringify({
            sha: newCommit.sha,
            force: false
        })
    });

    return newCommit.sha.slice(0, 7);
}

function normalizeDraftStore(raw: unknown): LedgerDraftStore {
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        const obj = raw as Partial<LedgerDraftStore>;
        return {
            drafts: Array.isArray(obj.drafts) ? obj.drafts : [],
            dismissedIds: Array.isArray(obj.dismissedIds) ? obj.dismissedIds : []
        };
    }
    if (Array.isArray(raw)) {
        return { drafts: raw as LedgerDraftItem[], dismissedIds: [] };
    }
    return { drafts: [], dismissedIds: [] };
}

export const NewsDesk: React.FC = () => {
    const [token, setToken] = useState<string>(() => {
        try {
            return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
        } catch {
            return '';
        }
    });
    const [tokenInput, setTokenInput] = useState('');
    const [authLoading, setAuthLoading] = useState(false);
    const [authError, setAuthError] = useState<string | null>(null);

    const [activeTab, setActiveTab] = useState<DeskTab>('inbox');
    const [draftStore, setDraftStore] = useState<LedgerDraftStore>({ drafts: [], dismissedIds: [] });
    const [backlog, setBacklog] = useState<LedgerBacklogItem[]>([]);
    const [liveNews, setLiveNews] = useState<LedgerNewsItem[]>([]);

    const [loading, setLoading] = useState(false);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<EditableStoryFields | null>(null);

    const [composerOpen, setComposerOpen] = useState(false);
    const [composerForm, setComposerForm] = useState<EditableStoryFields>({
        categoryTag: 'AUDIO NEWS',
        headline: '',
        subHeadline: '',
        paragraph: '',
        ctaText: 'Explore the Long Book Finder →',
        ctaLink: '/long-book-finder/',
        expiresAfter: ''
    });

    const loadAllData = useCallback(async (activeToken: string) => {
        setLoading(true);
        try {
            const [rawDrafts, rawBacklog, rawNews] = await Promise.all([
                fetchJsonFile<unknown>(activeToken, DRAFTS_PATH, { drafts: [], dismissedIds: [] }),
                fetchJsonFile<LedgerBacklogItem[]>(activeToken, BACKLOG_PATH, []),
                fetchJsonFile<LedgerNewsItem[]>(activeToken, NEWS_PATH, [])
            ]);
            setDraftStore(normalizeDraftStore(rawDrafts));
            setBacklog(Array.isArray(rawBacklog) ? rawBacklog : []);
            setLiveNews(Array.isArray(rawNews) ? rawNews : []);
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Failed to load Ledger data from GitHub';
            setToast({ kind: 'error', text: msg });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (token) {
            void loadAllData(token);
        }
    }, [token, loadAllData]);

    const handleUnlock = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = tokenInput.trim();
        if (!trimmed) return;

        setAuthLoading(true);
        setAuthError(null);
        try {
            const repo = await ghFetch<{ permissions?: { push?: boolean } }>(trimmed, '');
            if (!repo.permissions?.push) {
                throw new Error('This token has read-only access. Please grant "Contents: Read and write" to the-long-book-club.');
            }
            localStorage.setItem(TOKEN_STORAGE_KEY, trimmed);
            setToken(trimmed);
            setTokenInput('');
        } catch (err) {
            setAuthError(err instanceof Error ? err.message : 'Could not verify GitHub token.');
        } finally {
            setAuthLoading(false);
        }
    };

    const handleSignOut = () => {
        try {
            localStorage.removeItem(TOKEN_STORAGE_KEY);
        } catch {
            // ignore
        }
        setToken('');
        setEditingId(null);
        setEditForm(null);
        setToast(null);
    };

    const startEditing = (item: LedgerDraftItem | LedgerBacklogItem | LedgerNewsItem) => {
        setEditingId(item.id);
        setEditForm({
            categoryTag: item.categoryTag || 'AUDIO NEWS',
            headline: item.headline || '',
            subHeadline: item.subHeadline || '',
            paragraph: item.paragraph || '',
            ctaText: item.ctaText || '',
            ctaLink: item.ctaLink || '/long-book-finder/',
            expiresAfter: 'expiresAfter' in item && item.expiresAfter ? item.expiresAfter : ''
        });
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditForm(null);
    };

    const applyEdits = <T extends LedgerDraftItem | LedgerBacklogItem | LedgerNewsItem>(item: T): T => {
        if (editingId !== item.id || !editForm) return item;
        const cleanLink = normalizeInternalLink(editForm.ctaLink);
        const updated: Record<string, unknown> = {
            ...item,
            categoryTag: editForm.categoryTag.trim().toUpperCase() || 'AUDIO NEWS',
            headline: editForm.headline.trim(),
            subHeadline: editForm.subHeadline.trim(),
            paragraph: editForm.paragraph.trim(),
            ctaText: ensureArrow(editForm.ctaText),
            ctaLink: cleanLink
        };
        if (cleanLink.startsWith('/')) {
            delete updated.isExternal;
        } else {
            updated.isExternal = true;
        }
        if ('expiresAfter' in item || editForm.expiresAfter.trim()) {
            const exp = editForm.expiresAfter.trim();
            if (/^\d{4}-\d{2}-\d{2}$/.test(exp)) {
                updated.expiresAfter = exp;
            } else {
                delete updated.expiresAfter;
            }
        }
        return updated as T;
    };

    // --- Inbox Actions ---
    const handleInboxAction = async (
        draft: LedgerDraftItem,
        action: 'publish' | 'backlog' | 'skip'
    ) => {
        if (!token) return;
        const edited = applyEdits(draft);
        if (action !== 'skip' && (!edited.headline || !edited.paragraph)) {
            setToast({ kind: 'error', text: 'Headline and paragraph cannot be empty.' });
            return;
        }

        setBusyId(draft.id);
        setToast(null);

        try {
            // Re-fetch fresh state right before committing so we never conflict with 6 AM Backlog Publisher or desktop pushes
            const [freshDraftRaw, freshBacklog, freshNews] = await Promise.all([
                fetchJsonFile<unknown>(token, DRAFTS_PATH, { drafts: [], dismissedIds: [] }),
                fetchJsonFile<LedgerBacklogItem[]>(token, BACKLOG_PATH, []),
                fetchJsonFile<LedgerNewsItem[]>(token, NEWS_PATH, [])
            ]);
            const freshDraftStore = normalizeDraftStore(freshDraftRaw);
            const remainingDrafts = freshDraftStore.drafts.filter(d => d.id !== draft.id);

            const today = getUkTodayIso();
            const dateString = formatDateString(today);
            const filesToCommit: Array<{ path: string; content: string }> = [];
            let commitMessage = '';
            let successMessage = '';

            if (action === 'publish') {
                const {
                    suggestedPlacement: _sp,
                    sourcePublishedDate: _sd,
                    timeliness: _t,
                    expiresAfter: _e,
                    addedAt: _a,
                    ...cleanBase
                } = edited;
                const liveItem: LedgerNewsItem = {
                    ...cleanBase,
                    publishedDate: today,
                    dateString
                };
                const updatedNews = [liveItem, ...freshNews.filter(n => n.id !== liveItem.id)];
                const updatedDraftStore: LedgerDraftStore = {
                    drafts: remainingDrafts,
                    dismissedIds: freshDraftStore.dismissedIds
                };

                filesToCommit.push(
                    { path: NEWS_PATH, content: `${JSON.stringify(updatedNews, null, 2)}\n` },
                    { path: DRAFTS_PATH, content: `${JSON.stringify(updatedDraftStore, null, 2)}\n` }
                );
                commitMessage = `News Desk: publish "${liveItem.headline}"`;
                successMessage = `Published live! Hostinger auto-deploying (~60s).`;
                setLiveNews(updatedNews);
                setDraftStore(updatedDraftStore);
            } else if (action === 'backlog') {
                const {
                    suggestedPlacement: _sp,
                    sourcePublishedDate: _sd,
                    ...cleanBacklog
                } = edited;
                const backlogItem: LedgerBacklogItem = {
                    ...cleanBacklog,
                    addedAt: cleanBacklog.addedAt || today
                };
                const updatedBacklog = [...freshBacklog.filter(b => b.id !== backlogItem.id), backlogItem];
                const updatedDraftStore: LedgerDraftStore = {
                    drafts: remainingDrafts,
                    dismissedIds: freshDraftStore.dismissedIds
                };

                filesToCommit.push(
                    { path: BACKLOG_PATH, content: `${JSON.stringify(updatedBacklog, null, 2)}\n` },
                    { path: DRAFTS_PATH, content: `${JSON.stringify(updatedDraftStore, null, 2)}\n` }
                );
                commitMessage = `News Desk: queue "${backlogItem.headline}" in backlog`;
                successMessage = `Queued in Backlog (auto-publishes at 6:00 AM UTC).`;
                setBacklog(updatedBacklog);
                setDraftStore(updatedDraftStore);
            } else {
                const updatedDismissed = Array.from(new Set([draft.id, ...freshDraftStore.dismissedIds])).slice(0, 150);
                const updatedDraftStore: LedgerDraftStore = {
                    drafts: remainingDrafts,
                    dismissedIds: updatedDismissed
                };
                filesToCommit.push({
                    path: DRAFTS_PATH,
                    content: `${JSON.stringify(updatedDraftStore, null, 2)}\n`
                });
                commitMessage = `News Desk: skip draft "${draft.id}"`;
                successMessage = `Skipped — won’t be re-suggested by the scout.`;
                setDraftStore(updatedDraftStore);
            }

            await commitFilesAtomically(token, filesToCommit, commitMessage);
            cancelEditing();
            setToast({ kind: 'success', text: successMessage });
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Commit failed';
            setToast({ kind: 'error', text: msg });
        } finally {
            setBusyId(null);
        }
    };

    // --- Backlog Actions ---
    const handleBacklogAction = async (
        item: LedgerBacklogItem,
        action: 'publish' | 'save' | 'remove'
    ) => {
        if (!token) return;
        const edited = applyEdits(item);
        setBusyId(item.id);
        setToast(null);

        try {
            const [freshDraftRaw, freshBacklog, freshNews] = await Promise.all([
                fetchJsonFile<unknown>(token, DRAFTS_PATH, { drafts: [], dismissedIds: [] }),
                fetchJsonFile<LedgerBacklogItem[]>(token, BACKLOG_PATH, []),
                fetchJsonFile<LedgerNewsItem[]>(token, NEWS_PATH, [])
            ]);
            const freshDraftStore = normalizeDraftStore(freshDraftRaw);
            const today = getUkTodayIso();
            const dateString = formatDateString(today);

            if (action === 'publish') {
                const { timeliness: _t, expiresAfter: _e, addedAt: _a, ...cleanBase } = edited;
                const liveItem: LedgerNewsItem = { ...cleanBase, publishedDate: today, dateString };
                const updatedNews = [liveItem, ...freshNews.filter(n => n.id !== liveItem.id)];
                const updatedBacklog = freshBacklog.filter(b => b.id !== item.id);
                await commitFilesAtomically(
                    token,
                    [
                        { path: NEWS_PATH, content: `${JSON.stringify(updatedNews, null, 2)}\n` },
                        { path: BACKLOG_PATH, content: `${JSON.stringify(updatedBacklog, null, 2)}\n` }
                    ],
                    `News Desk: promote backlog story "${liveItem.headline}"`
                );
                setLiveNews(updatedNews);
                setBacklog(updatedBacklog);
                setToast({ kind: 'success', text: 'Promoted to Live! Deploying (~60s).' });
            } else if (action === 'save') {
                const updatedBacklog = freshBacklog.map(b => (b.id === item.id ? edited : b));
                await commitFilesAtomically(
                    token,
                    [{ path: BACKLOG_PATH, content: `${JSON.stringify(updatedBacklog, null, 2)}\n` }],
                    `News Desk: edit backlog story "${edited.headline}"`
                );
                setBacklog(updatedBacklog);
                setToast({ kind: 'success', text: 'Backlog story updated.' });
            } else {
                const updatedBacklog = freshBacklog.filter(b => b.id !== item.id);
                const updatedDraftStore: LedgerDraftStore = {
                    drafts: freshDraftStore.drafts,
                    dismissedIds: Array.from(new Set([item.id, ...freshDraftStore.dismissedIds])).slice(0, 150)
                };
                await commitFilesAtomically(
                    token,
                    [
                        { path: BACKLOG_PATH, content: `${JSON.stringify(updatedBacklog, null, 2)}\n` },
                        { path: DRAFTS_PATH, content: `${JSON.stringify(updatedDraftStore, null, 2)}\n` }
                    ],
                    `News Desk: remove backlog story "${item.id}"`
                );
                setBacklog(updatedBacklog);
                setDraftStore(updatedDraftStore);
                setToast({ kind: 'success', text: 'Removed from Backlog.' });
            }
            cancelEditing();
        } catch (err) {
            setToast({ kind: 'error', text: err instanceof Error ? err.message : 'Update failed' });
        } finally {
            setBusyId(null);
        }
    };

    // --- Live Edit Action ---
    const handleSaveLiveEdit = async (item: LedgerNewsItem) => {
        if (!token) return;
        const edited = applyEdits(item);
        setBusyId(item.id);
        setToast(null);
        try {
            const freshNews = await fetchJsonFile<LedgerNewsItem[]>(token, NEWS_PATH, []);
            const updatedNews = freshNews.map(n => (n.id === item.id ? edited : n));
            await commitFilesAtomically(
                token,
                [{ path: NEWS_PATH, content: `${JSON.stringify(updatedNews, null, 2)}\n` }],
                `News Desk: edit live story "${edited.headline}"`
            );
            setLiveNews(updatedNews);
            cancelEditing();
            setToast({ kind: 'success', text: 'Live story updated! Deploying (~60s).' });
        } catch (err) {
            setToast({ kind: 'error', text: err instanceof Error ? err.message : 'Save failed' });
        } finally {
            setBusyId(null);
        }
    };

    // --- Live Pin / Unpin Action (Max 1 pinned story at a time) ---
    const handleTogglePin = async (item: LedgerNewsItem) => {
        if (!token) return;
        const nextPinned = !item.pinned;
        setBusyId(item.id);
        setToast(null);
        try {
            const freshNews = await fetchJsonFile<LedgerNewsItem[]>(token, NEWS_PATH, []);
            const updatedNews = freshNews.map(n => {
                if (n.id === item.id) {
                    if (nextPinned) {
                        return { ...n, pinned: true };
                    }
                    const { pinned: _removed, ...rest } = n;
                    return rest;
                }
                if (nextPinned && n.pinned) {
                    const { pinned: _removed, ...rest } = n;
                    return rest;
                }
                return n;
            });
            await commitFilesAtomically(
                token,
                [{ path: NEWS_PATH, content: `${JSON.stringify(updatedNews, null, 2)}\n` }],
                `News Desk: ${nextPinned ? 'pin' : 'unpin'} live story "${item.headline}"`
            );
            setLiveNews(updatedNews);
            setToast({
                kind: 'success',
                text: nextPinned
                    ? 'Pinned to slot #1! Deploying (~60s).'
                    : 'Unpinned from top! Deploying (~60s).'
            });
        } catch (err) {
            setToast({ kind: 'error', text: err instanceof Error ? err.message : 'Pin update failed' });
        } finally {
            setBusyId(null);
        }
    };

    // --- Quick Composer Action ---
    const handleCreateManual = async (target: 'publish' | 'backlog') => {
        if (!token) return;
        if (!composerForm.headline.trim() || !composerForm.subHeadline.trim() || !composerForm.paragraph.trim()) {
            setToast({ kind: 'error', text: 'Please fill in Headline, Subhead, and Paragraph.' });
            return;
        }
        setBusyId('__composer__');
        setToast(null);
        try {
            const today = getUkTodayIso();
            const dateString = formatDateString(today);
            const id = slugifyId(composerForm.headline, today.slice(0, 4));
            const cleanLink = normalizeInternalLink(composerForm.ctaLink);
            const baseStory = {
                id,
                categoryTag: composerForm.categoryTag,
                headline: composerForm.headline.trim(),
                subHeadline: composerForm.subHeadline.trim(),
                paragraph: composerForm.paragraph.trim(),
                ctaText: ensureArrow(composerForm.ctaText),
                ctaLink: cleanLink,
                ...(!cleanLink.startsWith('/') ? { isExternal: true } : {})
            };

            if (target === 'publish') {
                const freshNews = await fetchJsonFile<LedgerNewsItem[]>(token, NEWS_PATH, []);
                const liveItem: LedgerNewsItem = { ...baseStory, publishedDate: today, dateString };
                const updatedNews = [liveItem, ...freshNews];
                await commitFilesAtomically(
                    token,
                    [{ path: NEWS_PATH, content: `${JSON.stringify(updatedNews, null, 2)}\n` }],
                    `News Desk: publish "${liveItem.headline}"`
                );
                setLiveNews(updatedNews);
                setToast({ kind: 'success', text: 'Published live! Deploying (~60s).' });
                setActiveTab('live');
            } else {
                const freshBacklog = await fetchJsonFile<LedgerBacklogItem[]>(token, BACKLOG_PATH, []);
                const exp = composerForm.expiresAfter.trim();
                const backlogItem: LedgerBacklogItem = {
                    ...baseStory,
                    timeliness: 'evergreen',
                    addedAt: today,
                    ...(/^\d{4}-\d{2}-\d{2}$/.test(exp) ? { expiresAfter: exp } : {})
                };
                const updatedBacklog = [...freshBacklog, backlogItem];
                await commitFilesAtomically(
                    token,
                    [{ path: BACKLOG_PATH, content: `${JSON.stringify(updatedBacklog, null, 2)}\n` }],
                    `News Desk: queue "${backlogItem.headline}" in backlog`
                );
                setBacklog(updatedBacklog);
                setToast({ kind: 'success', text: 'Queued in Backlog.' });
                setActiveTab('backlog');
            }

            setComposerOpen(false);
            setComposerForm({
                categoryTag: 'AUDIO NEWS',
                headline: '',
                subHeadline: '',
                paragraph: '',
                ctaText: 'Explore the Long Book Finder →',
                ctaLink: '/long-book-finder/',
                expiresAfter: ''
            });
        } catch (err) {
            setToast({ kind: 'error', text: err instanceof Error ? err.message : 'Could not save story.' });
        } finally {
            setBusyId(null);
        }
    };

    const renderEditFields = (
        form: EditableStoryFields,
        setForm: React.Dispatch<React.SetStateAction<EditableStoryFields | null>> | ((next: EditableStoryFields) => void),
        showExpiry: boolean
    ) => {
        const update = (patch: Partial<EditableStoryFields>) => {
            setForm({ ...form, ...patch });
        };
        return (
            <div className="desk-editor">
                <div className="desk-field-row">
                    <div className="desk-field">
                        <label>Category Tag</label>
                        <select
                            className="desk-select"
                            value={form.categoryTag}
                            onChange={e => update({ categoryTag: e.target.value })}
                        >
                            {ALLOWED_TAGS.map(tag => (
                                <option key={tag} value={tag}>{tag}</option>
                            ))}
                        </select>
                    </div>
                    {showExpiry && (
                        <div className="desk-field">
                            <label>Expires After (optional)</label>
                            <input
                                className="desk-input"
                                type="text"
                                placeholder="YYYY-MM-DD"
                                value={form.expiresAfter}
                                onChange={e => update({ expiresAfter: e.target.value })}
                            />
                        </div>
                    )}
                </div>

                <div className="desk-field">
                    <label>Headline</label>
                    <input
                        className="desk-input"
                        type="text"
                        value={form.headline}
                        onChange={e => update({ headline: e.target.value })}
                    />
                </div>

                <div className="desk-field">
                    <label>Subhead</label>
                    <input
                        className="desk-input"
                        type="text"
                        value={form.subHeadline}
                        onChange={e => update({ subHeadline: e.target.value })}
                    />
                </div>

                <div className="desk-field">
                    <label>Copy (inline links use [Label](/path/))</label>
                    <textarea
                        className="desk-textarea"
                        value={form.paragraph}
                        onChange={e => update({ paragraph: e.target.value })}
                    />
                </div>

                <div className="desk-field-row">
                    <div className="desk-field">
                        <label>CTA Label</label>
                        <input
                            className="desk-input"
                            type="text"
                            value={form.ctaText}
                            onChange={e => update({ ctaText: e.target.value })}
                        />
                    </div>
                    <div className="desk-field">
                        <label>CTA Link (trailing / auto-added)</label>
                        <input
                            className="desk-input"
                            type="text"
                            value={form.ctaLink}
                            onChange={e => update({ ctaLink: e.target.value })}
                        />
                    </div>
                </div>
            </div>
        );
    };

    // --- Locked State ---
    if (!token) {
        return (
            <div className="desk-lock-shell">
                <Helmet>
                    <title>TLBC News Desk</title>
                    <meta name="robots" content="noindex, nofollow" />
                    <meta name="apple-mobile-web-app-capable" content="yes" />
                    <meta name="apple-mobile-web-app-title" content="TLBC Desk" />
                </Helmet>
                <div className="desk-lock-card">
                    <div className="desk-lock-icon" aria-hidden="true" />
                    <h1 className="desk-lock-title">TLBC News Desk</h1>
                    <p className="desk-lock-subtitle">
                        Private editorial inbox for The Long Book Ledger. Sign in once with your scoped GitHub token—stored locally on this device only.
                    </p>

                    <form onSubmit={handleUnlock}>
                        <input
                            type="password"
                            className="desk-token-input"
                            placeholder="github_pat_..."
                            value={tokenInput}
                            onChange={e => setTokenInput(e.target.value)}
                            autoComplete="off"
                            spellCheck={false}
                            required
                        />
                        {authError && (
                            <div className="desk-toast desk-toast-error" style={{ marginBottom: '0.85rem' }}>
                                <span>{authError}</span>
                            </div>
                        )}
                        <button
                            type="submit"
                            className="desk-btn desk-btn-publish"
                            style={{ width: '100%' }}
                            disabled={authLoading}
                        >
                            {authLoading ? 'Verifying access…' : 'Unlock News Desk'}
                        </button>
                    </form>

                    <details className="desk-setup-help">
                        <summary>How to create your 30-second token</summary>
                        <ol>
                            <li>
                                Open{' '}
                                <a
                                    href="https://github.com/settings/personal-access-tokens/new"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ color: '#2c5143', fontWeight: 700 }}
                                >
                                    GitHub Fine-Grained Tokens
                                </a>
                                .
                            </li>
                            <li>Name it <strong>TLBC News Desk</strong> and choose expiration (e.g. 1 year).</li>
                            <li>Under <strong>Repository access</strong>, pick <em>Only select repositories</em> → <strong>the-long-book-club</strong>.</li>
                            <li>Under <strong>Repository permissions → Contents</strong>, set <strong>Read and write</strong>, generate, and paste above.</li>
                        </ol>
                    </details>
                </div>
            </div>
        );
    }

    return (
        <div className="desk-page">
            <Helmet>
                <title>TLBC News Desk</title>
                <meta name="robots" content="noindex, nofollow" />
                <meta name="apple-mobile-web-app-capable" content="yes" />
                <meta name="apple-mobile-web-app-title" content="TLBC Desk" />
                <meta name="theme-color" content="#f4f2e8" />
            </Helmet>

            <header className="desk-header">
                <div className="desk-header-inner">
                    <div className="desk-header-top">
                        <div className="desk-brand">
                            <div className="desk-brand-icon" aria-hidden="true" />
                            <h1 className="desk-brand-title">TLBC News Desk</h1>
                        </div>
                        <div className="desk-header-actions">
                            <button
                                type="button"
                                className="desk-icon-btn desk-icon-btn-accent"
                                onClick={() => setComposerOpen(o => !o)}
                            >
                                {composerOpen ? 'Close' : '+ New'}
                            </button>
                            <button
                                type="button"
                                className="desk-icon-btn"
                                onClick={() => void loadAllData(token)}
                                disabled={loading}
                            >
                                {loading ? '…' : 'Refresh'}
                            </button>
                            <button
                                type="button"
                                className="desk-icon-btn"
                                onClick={handleSignOut}
                            >
                                Lock
                            </button>
                        </div>
                    </div>

                    <div className="desk-tabs" role="tablist" aria-label="News Desk queues">
                        <button
                            type="button"
                            role="tab"
                            className="desk-tab"
                            aria-selected={activeTab === 'inbox'}
                            onClick={() => { setActiveTab('inbox'); cancelEditing(); }}
                        >
                            <span>Inbox</span>
                            <span className="desk-tab-badge">{draftStore.drafts.length}</span>
                        </button>
                        <button
                            type="button"
                            role="tab"
                            className="desk-tab"
                            aria-selected={activeTab === 'backlog'}
                            onClick={() => { setActiveTab('backlog'); cancelEditing(); }}
                        >
                            <span>Backlog</span>
                            <span className="desk-tab-badge">{backlog.length}</span>
                        </button>
                        <button
                            type="button"
                            role="tab"
                            className="desk-tab"
                            aria-selected={activeTab === 'live'}
                            onClick={() => { setActiveTab('live'); cancelEditing(); }}
                        >
                            <span>Live</span>
                            <span className="desk-tab-badge">{liveNews.length}</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="desk-main">
                {toast && (
                    <div className={`desk-toast ${toast.kind === 'success' ? 'desk-toast-success' : 'desk-toast-error'}`}>
                        <span>{toast.text}</span>
                        <button
                            type="button"
                            className="desk-toast-close"
                            onClick={() => setToast(null)}
                            aria-label="Dismiss notification"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Quick Manual Composer */}
                {composerOpen && (
                    <section className="desk-card" aria-label="Compose new Ledger dispatch">
                        <div className="desk-card-meta">
                            <span className="desk-pill desk-pill-live">Quick Dispatch</span>
                        </div>
                        {renderEditFields(composerForm, (next: EditableStoryFields) => setComposerForm(next), true)}
                        <div className="desk-actions desk-actions-2">
                            <button
                                type="button"
                                className="desk-btn desk-btn-publish"
                                disabled={busyId !== null}
                                onClick={() => void handleCreateManual('publish')}
                            >
                                {busyId === '__composer__' ? 'Publishing…' : 'Publish Now'}
                            </button>
                            <button
                                type="button"
                                className="desk-btn desk-btn-backlog"
                                disabled={busyId !== null}
                                onClick={() => void handleCreateManual('backlog')}
                            >
                                Queue Backlog
                            </button>
                        </div>
                    </section>
                )}

                {/* TAB 1: INBOX DRAFTS */}
                {activeTab === 'inbox' && (
                    <>
                        {!loading && draftStore.drafts.length === 0 && (
                            <div className="desk-empty">
                                <h2 className="desk-empty-title">Inbox Zero</h2>
                                <p className="desk-empty-text">
                                    All caught up! The Daily Scout adds fresh audiobook news here every morning at 7:00 AM UTC.
                                </p>
                            </div>
                        )}

                        {draftStore.drafts.map(draft => {
                            const isEditing = editingId === draft.id && editForm !== null;
                            const isBusy = busyId === draft.id;
                            return (
                                <article key={draft.id} className="desk-card">
                                    <div className="desk-card-meta">
                                        <span className="desk-pill desk-pill-tag">{draft.categoryTag}</span>
                                        {draft.sourcePublishedDate && (
                                            <span className="desk-pill desk-pill-date">
                                                Source: {draft.sourcePublishedDate}
                                            </span>
                                        )}
                                        {draft.suggestedPlacement === 'live' && (
                                            <span className="desk-pill desk-pill-live">Scout: Live</span>
                                        )}
                                        {draft.expiresAfter && (
                                            <span className="desk-pill desk-pill-warn">
                                                Expires {draft.expiresAfter}
                                            </span>
                                        )}
                                        <button
                                            type="button"
                                            className="desk-btn-edit-link"
                                            onClick={() => (isEditing ? cancelEditing() : startEditing(draft))}
                                        >
                                            {isEditing ? 'Cancel edit' : 'Edit copy'}
                                        </button>
                                    </div>

                                    {isEditing ? (
                                        renderEditFields(editForm, setEditForm, true)
                                    ) : (
                                        <>
                                            <h2 className="desk-card-headline">{draft.headline}</h2>
                                            <p className="desk-card-subhead">{draft.subHeadline}</p>
                                            <LedgerRichParagraph text={draft.paragraph} className="desk-card-copy" />
                                            <div className="desk-card-cta-preview">
                                                <strong>{draft.ctaText}</strong>
                                                <code>{draft.ctaLink}</code>
                                            </div>
                                        </>
                                    )}

                                    {Array.isArray(draft.sources) && draft.sources.length > 0 && (
                                        <div className="desk-sources">
                                            <span>Verify:</span>
                                            {draft.sources.map(src => (
                                                <a
                                                    key={src}
                                                    href={src}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="desk-source-link"
                                                >
                                                    {hostLabel(src)} ↗
                                                </a>
                                            ))}
                                        </div>
                                    )}

                                    <div className="desk-actions">
                                        <button
                                            type="button"
                                            className="desk-btn desk-btn-publish"
                                            disabled={busyId !== null}
                                            onClick={() => void handleInboxAction(draft, 'publish')}
                                        >
                                            {isBusy ? 'Saving…' : 'Publish Now'}
                                        </button>
                                        <button
                                            type="button"
                                            className="desk-btn desk-btn-backlog"
                                            disabled={busyId !== null}
                                            onClick={() => void handleInboxAction(draft, 'backlog')}
                                        >
                                            Queue Backlog
                                        </button>
                                        <button
                                            type="button"
                                            className="desk-btn desk-btn-skip"
                                            disabled={busyId !== null}
                                            onClick={() => void handleInboxAction(draft, 'skip')}
                                        >
                                            Skip
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </>
                )}

                {/* TAB 2: APPROVED BACKLOG */}
                {activeTab === 'backlog' && (
                    <>
                        {!loading && backlog.length === 0 && (
                            <div className="desk-empty">
                                <h2 className="desk-empty-title">Backlog is Empty</h2>
                                <p className="desk-empty-text">
                                    Tap “Queue Backlog” on Inbox stories to let the 6:00 AM publisher drip-feed 2–3 dispatches per day automatically.
                                </p>
                            </div>
                        )}

                        {backlog.map(item => {
                            const isEditing = editingId === item.id && editForm !== null;
                            const isBusy = busyId === item.id;
                            return (
                                <article key={item.id} className="desk-card">
                                    <div className="desk-card-meta">
                                        <span className="desk-pill desk-pill-tag">{item.categoryTag}</span>
                                        {item.addedAt && (
                                            <span className="desk-pill desk-pill-date">Queued {item.addedAt}</span>
                                        )}
                                        {item.expiresAfter && (
                                            <span className="desk-pill desk-pill-warn">Expires {item.expiresAfter}</span>
                                        )}
                                        <button
                                            type="button"
                                            className="desk-btn-edit-link"
                                            onClick={() => (isEditing ? cancelEditing() : startEditing(item))}
                                        >
                                            {isEditing ? 'Cancel edit' : 'Edit copy'}
                                        </button>
                                    </div>

                                    {isEditing ? (
                                        renderEditFields(editForm, setEditForm, true)
                                    ) : (
                                        <>
                                            <h2 className="desk-card-headline">{item.headline}</h2>
                                            <p className="desk-card-subhead">{item.subHeadline}</p>
                                            <LedgerRichParagraph text={item.paragraph} className="desk-card-copy" />
                                            <div className="desk-card-cta-preview">
                                                <strong>{item.ctaText}</strong>
                                                <code>{item.ctaLink}</code>
                                            </div>
                                        </>
                                    )}

                                    <div className={`desk-actions ${isEditing ? '' : 'desk-actions-2'}`}>
                                        {isEditing && (
                                            <button
                                                type="button"
                                                className="desk-btn desk-btn-backlog"
                                                disabled={busyId !== null}
                                                onClick={() => void handleBacklogAction(item, 'save')}
                                            >
                                                {isBusy ? 'Saving…' : 'Save Edit'}
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            className="desk-btn desk-btn-publish"
                                            disabled={busyId !== null}
                                            onClick={() => void handleBacklogAction(item, 'publish')}
                                        >
                                            {isBusy ? 'Saving…' : 'Publish Now'}
                                        </button>
                                        <button
                                            type="button"
                                            className="desk-btn desk-btn-skip"
                                            disabled={busyId !== null}
                                            onClick={() => void handleBacklogAction(item, 'remove')}
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </>
                )}

                {/* TAB 3: RECENT LIVE STORIES */}
                {activeTab === 'live' && (
                    <>
                        {[...liveNews]
                            .sort((a, b) => {
                                const pinCmp = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
                                if (pinCmp !== 0) return pinCmp;
                                return (b.publishedDate || '').localeCompare(a.publishedDate || '');
                            })
                            .slice(0, 12)
                            .map(item => {
                                const isEditing = editingId === item.id && editForm !== null;
                                const isBusy = busyId === item.id;
                                return (
                                    <article key={item.id} className="desk-card">
                                        <div className="desk-card-meta">
                                            {item.pinned && (
                                                <span className="desk-pill desk-pill-pinned">Pinned</span>
                                            )}
                                            <span className="desk-pill desk-pill-tag">{item.categoryTag}</span>
                                            <span className="desk-pill desk-pill-date">{item.dateString}</span>
                                            <div className="desk-card-meta-actions">
                                                <button
                                                    type="button"
                                                    className={`desk-btn-pin-link${item.pinned ? ' is-pinned' : ''}`}
                                                    disabled={busyId !== null}
                                                    onClick={() => void handleTogglePin(item)}
                                                >
                                                    {isBusy ? 'Saving…' : item.pinned ? 'Unpin' : 'Pin to top'}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="desk-btn-edit-link"
                                                    onClick={() => (isEditing ? cancelEditing() : startEditing(item))}
                                                >
                                                    {isEditing ? 'Cancel edit' : 'Edit live'}
                                                </button>
                                            </div>
                                        </div>

                                    {isEditing ? (
                                        <>
                                            {renderEditFields(editForm, setEditForm, false)}
                                            <div className="desk-actions desk-actions-2">
                                                <button
                                                    type="button"
                                                    className="desk-btn desk-btn-publish"
                                                    disabled={busyId !== null}
                                                    onClick={() => void handleSaveLiveEdit(item)}
                                                >
                                                    {isBusy ? 'Saving…' : 'Save & Deploy'}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="desk-btn desk-btn-backlog"
                                                    onClick={cancelEditing}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <h2 className="desk-card-headline">{item.headline}</h2>
                                            <p className="desk-card-subhead">{item.subHeadline}</p>
                                            <LedgerRichParagraph text={item.paragraph} className="desk-card-copy" />
                                            <div className="desk-card-cta-preview">
                                                <strong>{item.ctaText}</strong>
                                                <code>{item.ctaLink}</code>
                                            </div>
                                        </>
                                    )}
                                </article>
                            );
                        })}
                    </>
                )}

                <p className="desk-footer-note">
                    Tip: Add this page to your phone’s Home Screen ·{' '}
                    <a href="/ledger/" target="_blank" rel="noopener noreferrer">
                        Open Live Ledger ↗
                    </a>
                </p>
            </main>
        </div>
    );
};
