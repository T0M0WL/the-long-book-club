/**
 * Shared Node 22 REST client for the Google Gemini API (v1beta) with Google Search Grounding.
 * Uses the x-goog-api-key header so API keys never appear in URLs or logs.
 */

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

const DEFAULT_MODEL_CANDIDATES = [
    'gemini-2.5-flash',
    'gemini-3-flash',
    'gemini-3.8-flash',
    'gemini-2.5-flash-lite'
];

async function discoverFlashModel(apiKey) {
    const res = await fetch(`${GEMINI_BASE_URL}/models`, {
        headers: { 'x-goog-api-key': apiKey }
    });
    if (!res.ok) {
        throw new Error(`Gemini models list failed (${res.status}): ${await res.text()}`);
    }
    const data = await res.json();
    const models = Array.isArray(data.models) ? data.models : [];
    const flashModels = models.filter(m => {
        const name = (m.name || '').toLowerCase();
        const methods = m.supportedGenerationMethods || [];
        return name.includes('flash') && methods.includes('generateContent');
    });
    if (flashModels.length === 0) {
        throw new Error('No flash model supporting generateContent was returned by the Gemini API.');
    }
    // Prefer non-preview/latest stable flash model name
    const preferred = flashModels.find(m => !m.name.includes('thinking') && !m.name.includes('exp')) || flashModels[0];
    return preferred.name.replace(/^models\//, '');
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
    let lastError = '';

    for (const model of candidates) {
        const result = await callGenerateContent(model, apiKey, payload);
        if (result.ok && result.json) {
            chosenModel = model;
            responseData = result.json;
            break;
        }
        lastError = `${model} -> HTTP ${result.status}: ${result.rawText.slice(0, 400)}`;
        if (result.status !== 404) {
            throw new Error(`Gemini API error on ${lastError}`);
        }
    }

    if (!responseData) {
        const discovered = await discoverFlashModel(apiKey);
        const result = await callGenerateContent(discovered, apiKey, payload);
        if (!result.ok || !result.json) {
            throw new Error(`Gemini API error on discovered model ${discovered} (${result.status}): ${result.rawText.slice(0, 400)}`);
        }
        chosenModel = discovered;
        responseData = result.json;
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

    // 1. Direct JSON parse
    try {
        return JSON.parse(trimmed);
    } catch {
        // Fall through
    }

    // 2. Fenced ```json ... ``` or ``` ... ``` block
    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenceMatch) {
        try {
            return JSON.parse(fenceMatch[1].trim());
        } catch {
            // Fall through
        }
    }

    // 3. Substring from first { to last }
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
        const sliced = trimmed.slice(firstBrace, lastBrace + 1);
        return JSON.parse(sliced);
    }

    throw new Error(`Could not extract valid JSON from Gemini response:\n${trimmed.slice(0, 600)}`);
}
