/**
 * Shared Node 22 REST client for the Google Gemini API (v1beta) with Google Search Grounding.
 * Uses the x-goog-api-key header so API keys never appear in URLs or logs.
 */

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

const DEFAULT_MODEL_CANDIDATES = [
    'gemini-3.8-flash',
    'gemini-3.5-flash-lite',
    'gemini-4-hydrogen'
];

const RETRYABLE_STATUSES = new Set([404, 429, 503]);

async function discoverFlashModels(apiKey, alreadyTried) {
    const res = await fetch(`${GEMINI_BASE_URL}/models`, {
        headers: { 'x-goog-api-key': apiKey }
    });
    if (!res.ok) {
        throw new Error(`Gemini models list failed (${res.status}): ${await res.text()}`);
    }
    const data = await res.json();
    const models = Array.isArray(data.models) ? data.models : [];
    const candidates = models
        .filter(m => {
            const name = (m.name || '').toLowerCase();
            const methods = m.supportedGenerationMethods || [];
            const isSpecializedNonText = /(image|audio|tts|video|embedding|live)/.test(name);
            return !isSpecializedNonText && (name.includes('flash') || name.includes('hydrogen')) && methods.includes('generateContent');
        })
        .map(m => m.name.replace(/^models\//, ''))
        .filter(name => !alreadyTried.has(name));

    // Prefer lite / stable flash variants before exp/thinking variants
    candidates.sort((a, b) => {
        const score = n => {
            let s = 0;
            if (n.includes('lite')) s -= 2;
            if (n.includes('2.5')) s -= 1;
            if (n.includes('exp') || n.includes('thinking') || n.includes('preview')) s += 3;
            return s;
        };
        return score(a) - score(b);
    });

    return candidates;
}

function summarizeError(rawText) {
    try {
        const parsed = JSON.parse(rawText);
        const err = parsed.error || parsed;
        const msg = (err.message || '').split('\n')[0].slice(0, 140);
        const details = Array.isArray(err.details) ? err.details : [];
        const quotaInfo = details
            .flatMap(d => Array.isArray(d.violations) ? d.violations : [])
            .map(v => `${v.quotaMetric || 'quota'}=${v.quotaValue ?? '?'}`)
            .join(', ');
        return quotaInfo ? `${msg} [${quotaInfo}]` : msg;
    } catch {
        return String(rawText || '').slice(0, 160);
    }
}

async function callGenerateContent(model, apiKey, payload) {
    const url = `${GEMINI_BASE_URL}/models/${encodeURIComponent(model)}:generateContent`;
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
        },
        body: JSON.stringify(payload)
    });
    const text = await res.text();
    let json = null;
    try {
        json = JSON.parse(text);
    } catch {
        // Keep raw text for diagnostics
    }
    return { ok: res.ok, status: res.status, json, rawText: text };
}

export async function generateWithGemini({
    systemInstruction,
    prompt,
    useSearchGrounding = true,
    temperature = 0.4
}) {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY environment variable is missing.');
    }

    const candidates = [];
    if (process.env.GEMINI_MODEL && process.env.GEMINI_MODEL.trim()) {
        candidates.push(process.env.GEMINI_MODEL.trim());
    }
    for (const m of DEFAULT_MODEL_CANDIDATES) {
        if (!candidates.includes(m)) candidates.push(m);
    }

    const payload = {
        contents: [
            {
                role: 'user',
                parts: [{ text: prompt }]
            }
        ],
        generationConfig: {
            temperature
        }
    };

    if (systemInstruction) {
        payload.systemInstruction = {
            parts: [{ text: systemInstruction }]
        };
    }

    if (useSearchGrounding) {
        payload.tools = [{ google_search: {} }];
    }

    let chosenModel = null;
    let responseData = null;
    const tried = new Set();
    const errorNotes = [];
    let lastRawError = '';

    for (const model of candidates) {
        tried.add(model);
        const result = await callGenerateContent(model, apiKey, payload);
        if (result.ok && result.json) {
            chosenModel = model;
            responseData = result.json;
            break;
        }
        lastRawError = result.rawText.slice(0, 1500);
        const note = `${model} (HTTP ${result.status}): ${summarizeError(result.rawText)}`;
        errorNotes.push(note);
        console.log(`⚠️ Skipping ${note}`);
        if (!RETRYABLE_STATUSES.has(result.status)) {
            throw new Error(`Gemini API error on ${note}\n${lastRawError}`);
        }
    }

    if (!responseData) {
        const discovered = await discoverFlashModels(apiKey, tried);
        for (const model of discovered.slice(0, 3)) {
            tried.add(model);
            const result = await callGenerateContent(model, apiKey, payload);
            if (result.ok && result.json) {
                chosenModel = model;
                responseData = result.json;
                break;
            }
            lastRawError = result.rawText.slice(0, 1500);
            const note = `${model} (HTTP ${result.status}): ${summarizeError(result.rawText)}`;
            errorNotes.push(note);
            console.log(`⚠️ Skipping ${note}`);
            if (!RETRYABLE_STATUSES.has(result.status)) {
                throw new Error(`Gemini API error on ${note}\n${lastRawError}`);
            }
        }
    }

    if (!responseData) {
        throw new Error(
            `All Gemini Flash candidates failed:\n- ${errorNotes.join('\n- ')}\n\nLast API response:\n${lastRawError}`
        );
    }

    const candidate = responseData.candidates?.[0];
    if (!candidate) {
        throw new Error(`Gemini returned no candidates (${chosenModel}): ${JSON.stringify(responseData).slice(0, 400)}`);
    }

    const parts = candidate.content?.parts || [];
    const text = parts
        .map(p => (typeof p.text === 'string' ? p.text : ''))
        .join('')
        .trim();

    const groundingChunks = candidate.groundingMetadata?.groundingChunks || [];
    const seenUris = new Set();
    const sources = [];
    for (const chunk of groundingChunks) {
        const web = chunk.web;
        if (web && web.uri && !seenUris.has(web.uri)) {
            seenUris.add(web.uri);
            sources.push({
                title: (web.title || web.uri).trim(),
                uri: web.uri.trim()
            });
        }
    }

    const webSearchQueries = candidate.groundingMetadata?.webSearchQueries || [];

    return {
        model: chosenModel,
        text,
        sources,
        webSearchQueries
    };
}

export function extractJsonFromText(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) {
        throw new Error('Empty response text from Gemini.');
    }

    try {
        return JSON.parse(trimmed);
    } catch {
        // Fall through
    }

    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenceMatch) {
        try {
            return JSON.parse(fenceMatch[1].trim());
        } catch {
            // Fall through
        }
    }

    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
        const sliced = trimmed.slice(firstBrace, lastBrace + 1);
        return JSON.parse(sliced);
    }

    throw new Error(`Could not extract valid JSON from Gemini response:\n${trimmed.slice(0, 600)}`);
}
