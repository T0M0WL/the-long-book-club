const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const distDir = path.resolve(__dirname, '../dist');
const gitDir = path.join(distDir, '.git');
const repoSlug = process.env.GITHUB_REPOSITORY || 'T0M0WL/the-long-book-club';
const token = process.env.GITHUB_TOKEN;
const repoUrl = token
    ? `https://x-access-token:${token}@github.com/${repoSlug}.git`
    : `https://github.com/${repoSlug}.git`;

function sleepSync(ms) {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function redactToken(text) {
    return String(text || '').replace(/x-access-token:[^@]+@/g, 'x-access-token:***@');
}

if (!fs.existsSync(distDir)) {
    console.error('❌ dist/ directory does not exist. Run npm run build first.');
    process.exit(1);
}

try {
    if (fs.existsSync(gitDir)) {
        fs.rmSync(gitDir, { recursive: true, force: true });
    }
    // Exclude DEV-only Genre DNA preview assets from production deploy
    const devDnaCoversDir = path.join(distDir, 'covers', 'dna');
    if (fs.existsSync(devDnaCoversDir)) {
        fs.rmSync(devDnaCoversDir, { recursive: true, force: true });
    }

    console.log('📦 Preparing deploy branch from dist/ (including .htaccess)...');
    execSync('git init', { cwd: distDir, stdio: 'inherit' });
    // Large static dist/ packfiles push much more reliably over HTTP/1.1 with a generous buffer
    execSync('git config http.postBuffer 524288000', { cwd: distDir, stdio: 'inherit' });
    execSync('git config http.version HTTP/1.1', { cwd: distDir, stdio: 'inherit' });
    if (process.env.GITHUB_ACTIONS === 'true') {
        execSync('git config user.name "github-actions[bot]"', { cwd: distDir, stdio: 'inherit' });
        execSync('git config user.email "41898282+github-actions[bot]@users.noreply.github.com"', { cwd: distDir, stdio: 'inherit' });
    }
    execSync('git checkout -B deploy', { cwd: distDir, stdio: 'inherit' });
    execSync('git add -A', { cwd: distDir, stdio: 'inherit' });
    execSync('git commit -m "Deploy static build to Hostinger public_html"', { cwd: distDir, stdio: 'inherit' });

    const maxAttempts = 3;
    const retryDelaysMs = [5000, 15000];
    let lastError = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            // Avoid printing authenticated URL if token is present
            execSync(`git push -f "${repoUrl}" deploy`, {
                cwd: distDir,
                stdio: token ? ['ignore', 'pipe', 'pipe'] : 'inherit'
            });
            lastError = null;
            break;
        } catch (pushErr) {
            lastError = pushErr;
            const errMsg = redactToken(pushErr.stderr ? pushErr.stderr.toString() : pushErr.message);
            if (attempt < maxAttempts) {
                const delayMs = retryDelaysMs[attempt - 1] || 10000;
                console.warn(`⚠️ Deploy push attempt ${attempt}/${maxAttempts} failed (${errMsg.trim()}). Retrying in ${delayMs / 1000}s...`);
                sleepSync(delayMs);
            }
        }
    }

    if (lastError) {
        throw lastError;
    }

    console.log('✅ Successfully pushed dist/ to origin/deploy branch!');
} catch (err) {
    const msg = redactToken(err.stderr ? err.stderr.toString() : err.message || 'Deploy push failed');
    console.error('❌ Failed to push deploy branch:', msg);
    process.exit(1);
} finally {
    if (fs.existsSync(gitDir)) {
        fs.rmSync(gitDir, { recursive: true, force: true });
    }
}
