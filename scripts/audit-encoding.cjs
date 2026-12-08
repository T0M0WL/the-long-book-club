const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../src/data');

/**
 * Audits all data files under src/data/ for escaped Unicode sequences (\\uXXXX or \uXXXX >= U+0080)
 * and UTF-8 replacement characters (\uFFFD). Double-escaped literals render verbatim in the UI,
 * and single-escaped Unicode literals are not decoded by scripts/prerender.cjs regex extraction.
 */
function auditEncoding() {
    const files = fs.readdirSync(DATA_DIR).filter(name => /\.(ts|tsx|js|cjs|json)$/.test(name));
    const issues = [];

    for (const name of files) {
        const filePath = path.join(DATA_DIR, name);
        const content = fs.readFileSync(filePath, 'utf8');
        const lines = content.split('\n');

        lines.forEach((line, idx) => {
            if (line.includes('\uFFFD')) {
                issues.push(`${name}:${idx + 1}: contains UTF-8 replacement character (U+FFFD)`);
            }

            const escapeRegex = /\\\\?u([0-9a-fA-F]{4})/g;
            let match;
            while ((match = escapeRegex.exec(line)) !== null) {
                const code = parseInt(match[1], 16);
                if (code >= 0x0080) {
                    issues.push(`${name}:${idx + 1}: escaped Unicode literal "${match[0]}" (use plain UTF-8 "${String.fromCharCode(code)}")`);
                }
            }
        });
    }

    if (issues.length > 0) {
        console.error(`❌ Encoding audit failed with ${issues.length} issue(s):`);
        issues.slice(0, 25).forEach(msg => console.error(`   - ${msg}`));
        if (issues.length > 25) {
            console.error(`   ... and ${issues.length - 25} more.`);
        }
        process.exit(1);
    }

    console.log(`✅ Encoding audit passed (${files.length} data files clean UTF-8).`);
}

auditEncoding();
