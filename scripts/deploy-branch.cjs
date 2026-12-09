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
    if (process.env.GITHUB_ACTIONS === 'true') {
        execSync('git config user.name "github-actions[bot]"', { cwd: distDir, stdio: 'inherit' });
        execSync('git config user.email "41898282+github-actions[bot]@users.noreply.github.com"', { cwd: distDir, stdio: 'inherit' });
    }
    execSync('git checkout -B deploy', { cwd: distDir, stdio: 'inherit' });
    execSync('git add -A', { cwd: distDir, stdio: 'inherit' });
    execSync('git commit -m "Deploy static build to Hostinger public_html"', { cwd: distDir, stdio: 'inherit' });
    // Avoid printing authenticated URL if token is present
    execSync(`git push -f "${repoUrl}" deploy`, {
        cwd: distDir,
        stdio: token ? ['ignore', 'pipe', 'pipe'] : 'inherit'
    });
    console.log('✅ Successfully pushed dist/ to origin/deploy branch!');
} catch (err) {
    const msg = (err.stderr ? err.stderr.toString() : err.message || 'Deploy push failed')
        .replace(/x-access-token:[^@]+@/g, 'x-access-token:***@');
    console.error('❌ Failed to push deploy branch:', msg);
    process.exit(1);
} finally {
    if (fs.existsSync(gitDir)) {
        fs.rmSync(gitDir, { recursive: true, force: true });
    }
}
