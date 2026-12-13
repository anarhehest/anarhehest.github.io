const USERNAME = 'anarhehest';

const CACHE_TTL_HOURS = 1;

function getCached(key) {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const { timestamp, data } = JSON.parse(raw);
        const ageMs = Date.now() - timestamp;
        if (ageMs < CACHE_TTL_HOURS * 60 * 60 * 1000) {
            return data;
        }
        // Cache expired
        localStorage.removeItem(key);
        return null;
    } catch {
        return null;
    }
}

function setCache(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), data }));
    } catch {
        // localStorage might be full or disabled — ignore
    }
}

// --- Generic fetch with cache ---
async function fetchWithCache(url, cacheKey) {
    // 1. Try cache first
    const cached = getCached(cacheKey);
    if (cached) {
        console.log(`[Cache hit] ${cacheKey}`);
        return cached;
    }

    // 2. Fetch from API
    console.log(`[Network fetch] ${cacheKey}`);
    const res = await fetch(url, {
        headers: { 'Accept': 'application/vnd.github.v3+json' }
    });

    if (!res.ok) {
        const errorText = await res.text();
        console.error(`GitHub API Error (${cacheKey}):`, res.status, errorText);
        throw new Error(`API error ${res.status} for ${cacheKey}`);
    }

    const data = await res.json();
    setCache(cacheKey, data);
    return data;
}

// --- Random color cycling for username and accent ---
function startColorCycle() {
    const nameEl = document.getElementById('user-name');
    if (!nameEl) return;

    setInterval(() => {
        const hue = Math.floor(Math.random() * 360);
        const newColor = `hsl(${hue}, 70%, 65%)`;
        nameEl.style.color = newColor;
        document.documentElement.style.setProperty('--accent', newColor);
    }, 500);
}

// --- Main loader ---
async function loadProfile() {
    try {
        // 1. Fetch user profile (cached)
        const userData = await fetchWithCache(
            `https://api.github.com/users/${USERNAME}`,
            `gh_user_${USERNAME}`
        );

        document.getElementById('user-name').textContent = userData.name || userData.login;
        document.getElementById('user-avatar').src = userData.avatar_url;
        document.getElementById('gh-link').href = userData.html_url;

        // 2. Fetch repositories (cached)
        const repos = await fetchWithCache(
            `https://api.github.com/users/${USERNAME}/repos?sort=pushed&per_page=6`,
            `gh_repos_${USERNAME}`
        );

        renderRepos(repos);

    } catch (error) {
        console.error('Error loading data:', error);
        document.getElementById('repos-container').innerHTML =
            '<p class="error">Failed to load data. Please try again later.</p>';
    }
}

function renderRepos(repos) {
    const container = document.getElementById('repos-container');
    container.innerHTML = '';

    if (repos.length === 0) {
        container.innerHTML = '<p class="loading">No repositories found.</p>';
        return;
    }

    repos.forEach(repo => {
        const lastActivity = repo.pushed_at || repo.updated_at;
        const date = new Date(lastActivity).toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
        const lang = repo.language || 'Not specified';

        const card = document.createElement('div');
        card.className = 'repo-card';
        card.innerHTML = `
            <h3><a href="${repo.html_url}" target="_blank">${repo.name}</a></h3>
            <p>${repo.description || 'No description provided.'}</p>
            <div class="repo-meta">
                <span>📅 ${date}</span>
                <span>💻 ${lang}</span>
            </div>
        `;
        container.appendChild(card);
    });
}

loadProfile();
startColorCycle();
