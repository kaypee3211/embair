/* ==========================================================================
   Quizlet — Wspólna logika danych, parsera .txt (tabulator / myślnik) i stanu
   ========================================================================== */

(function () {
    const STORAGE_CARDS = 'quizlet_custom_cards_v1';
    const STORAGE_PROGRESS = 'quizlet_progress_v1';
    const STORAGE_THEME = 'quizlet_theme_v1';

    let cachedCards = null;
    let dataSourceLabel = 'quzilet.txt';

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function makeCardId(term, usedIds) {
        const base = term
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 48) || 'karta';

        let id = base;
        let counter = 2;
        while (usedIds.has(id)) {
            id = `${base}-${counter++}`;
        }
        usedIds.add(id);
        return id;
    }

    /**
     * Parsuje tekst pliku .txt na tablicę fiszek.
     * Obsługuje przede wszystkim separator TAB (\t), a jako fallback także " - " / " – " / " — ".
     */
    function parseQuizletText(rawText) {
        const lines = String(rawText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
        const cards = [];
        const usedIds = new Set();
        let tabCount = 0;
        let dashCount = 0;
        let skipped = 0;

        for (const rawLine of lines) {
            const trimmed = rawLine.trim();
            if (!trimmed) continue;

            let term = '';
            let definition = '';
            let separator = '';

            if (rawLine.includes('\t')) {
                const idx = rawLine.indexOf('\t');
                term = rawLine.slice(0, idx).trim();
                definition = rawLine.slice(idx + 1).replace(/^\t+/, '').trim();
                separator = 'tab';
                if (term && definition) tabCount++;
            } else {
                const dashMatch = trimmed.match(/\s+[-–—]\s+/);
                if (dashMatch) {
                    const idx = dashMatch.index;
                    term = trimmed.slice(0, idx).trim();
                    definition = trimmed.slice(idx + dashMatch[0].length).trim();
                    separator = 'dash';
                    if (term && definition) dashCount++;
                }
            }

            if (term && definition) {
                cards.push({
                    id: makeCardId(term, usedIds),
                    term,
                    definition,
                    separator
                });
            } else {
                skipped++;
            }
        }

        return {
            cards,
            stats: { tabCount, dashCount, skipped, total: cards.length }
        };
    }

    async function fetchDefaultTxt() {
        try {
            const response = await fetch('quzilet.txt', { cache: 'no-store' });
            if (response.ok) {
                const text = await response.text();
                if (text && text.trim().length > 0) {
                    dataSourceLabel = 'quzilet.txt';
                    return text;
                }
            }
        } catch (_) {
            // Oczekiwane przy otwarciu pliku bezpośrednio z dysku (file://)
        }

        if (typeof window.DEFAULT_QUIZLET_TXT === 'string' && window.DEFAULT_QUIZLET_TXT.trim().length > 0) {
            dataSourceLabel = 'quzilet.txt (tryb lokalny)';
            return window.DEFAULT_QUIZLET_TXT;
        }
        return '';
    }

    async function loadCards(forceRefresh = false) {
        if (cachedCards && !forceRefresh) {
            return cachedCards;
        }

        const savedRaw = localStorage.getItem(STORAGE_CARDS);
        if (savedRaw) {
            try {
                const parsed = JSON.parse(savedRaw);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    cachedCards = parsed;
                    dataSourceLabel = 'Własna baza (zapisana lokalnie)';
                    return cachedCards;
                }
            } catch (_) {
                localStorage.removeItem(STORAGE_CARDS);
            }
        }

        const rawTxt = await fetchDefaultTxt();
        const { cards } = parseQuizletText(rawTxt);
        cachedCards = cards;
        return cachedCards;
    }

    function saveCustomCards(cards) {
        const usedIds = new Set();
        const normalized = cards.map((c) => {
            const id = c.id && !usedIds.has(c.id) ? (usedIds.add(c.id), c.id) : makeCardId(c.term || 'karta', usedIds);
            return {
                id,
                term: String(c.term || '').trim(),
                definition: String(c.definition || '').trim(),
                separator: c.separator || 'tab'
            };
        }).filter((c) => c.term && c.definition);

        cachedCards = normalized;
        dataSourceLabel = 'Własna baza (zapisana lokalnie)';
        localStorage.setItem(STORAGE_CARDS, JSON.stringify(normalized));
        updateNavBadge(normalized.length);
        return normalized;
    }

    async function resetToDefaultTxt() {
        localStorage.removeItem(STORAGE_CARDS);
        cachedCards = null;
        const cards = await loadCards(true);
        updateNavBadge(cards.length);
        return cards;
    }

    function getDataSourceLabel() {
        return dataSourceLabel;
    }

    function isUsingCustomCards() {
        return Boolean(localStorage.getItem(STORAGE_CARDS));
    }

    /* ---------------- Postęp nauki i gwiazdki ---------------- */

    function getProgressMap() {
        try {
            const raw = localStorage.getItem(STORAGE_PROGRESS);
            return raw ? JSON.parse(raw) : {};
        } catch (_) {
            return {};
        }
    }

    function saveProgressMap(map) {
        localStorage.setItem(STORAGE_PROGRESS, JSON.stringify(map));
    }

    function getCardState(id) {
        const map = getProgressMap();
        return map[id] || {
            status: 'new', // 'new' | 'learning' | 'known'
            starred: false,
            correct: 0,
            wrong: 0
        };
    }

    function setCardStatus(id, status) {
        const map = getProgressMap();
        const curr = map[id] || { status: 'new', starred: false, correct: 0, wrong: 0 };
        curr.status = status;
        if (status === 'known') curr.correct = Math.max(curr.correct, 1);
        map[id] = curr;
        saveProgressMap(map);
        return curr;
    }

    function toggleStar(id) {
        const map = getProgressMap();
        const curr = map[id] || { status: 'new', starred: false, correct: 0, wrong: 0 };
        curr.starred = !curr.starred;
        map[id] = curr;
        saveProgressMap(map);
        return curr.starred;
    }

    function recordAnswer(id, isCorrect) {
        const map = getProgressMap();
        const curr = map[id] || { status: 'new', starred: false, correct: 0, wrong: 0 };
        if (isCorrect) {
            curr.correct = (curr.correct || 0) + 1;
            curr.status = curr.correct >= 2 || curr.status === 'learning' ? 'known' : 'learning';
        } else {
            curr.wrong = (curr.wrong || 0) + 1;
            curr.status = 'learning';
        }
        map[id] = curr;
        saveProgressMap(map);
        return curr;
    }

    function resetProgress() {
        localStorage.removeItem(STORAGE_PROGRESS);
    }

    function getSummary(cards) {
        const map = getProgressMap();
        let known = 0;
        let learning = 0;
        let fresh = 0;
        let starred = 0;

        for (const c of cards) {
            const st = map[c.id];
            if (!st) {
                fresh++;
            } else {
                if (st.starred) starred++;
                if (st.status === 'known') known++;
                else if (st.status === 'learning') learning++;
                else fresh++;
            }
        }

        const total = cards.length;
        const percent = total > 0 ? Math.round((known / total) * 100) : 0;
        return { total, known, learning, fresh, starred, percent };
    }

    /* ---------------- Pomocniki ---------------- */

    function shuffleArray(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    function normalizeText(str) {
        return String(str || '')
            .toLowerCase()
            .trim()
            .replace(/\s+/g, ' ')
            .replace(/[.,;:!?]+$/g, '');
    }

    function stripParentheses(str) {
        return String(str || '')
            .replace(/\([^)]*\)/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    /**
     * Tolerancyjne sprawdzanie odpowiedzi pisemnej (jak w Quizlet):
     * - ignoruje wielkość liter i nadmiarowe spacje
     * - akceptuje samą nazwę bez nawiasu, np. "HSI" zamiast "HSI (High Speed Internal)"
     * - dopuszcza drobną literówkę dla dłuższych terminów (odległość Levenshteina <= 1)
     */
    function isAnswerMatch(userInput, expected) {
        const u = normalizeText(userInput);
        const e = normalizeText(expected);
        if (!u) return false;
        if (u === e) return true;

        const eShort = normalizeText(stripParentheses(expected));
        if (eShort && eShort.length >= 2 && u === eShort) return true;

        // Jeśli oczekiwany termin zawiera alternatywę oddzieloną "/" (np. "RCC->AHB1ENR / APB1ENR / APB2ENR")
        if (e.includes('/')) {
            const parts = e.split('/').map((p) => normalizeText(p)).filter((p) => p.length >= 3);
            if (parts.some((p) => p === u)) return true;
        }

        // Drobna literówka dla dłuższych słów (>= 6 znaków)
        if (e.length >= 6 && Math.abs(u.length - e.length) <= 1 && levenshtein(u, e) <= 1) {
            return true;
        }
        if (eShort.length >= 6 && Math.abs(u.length - eShort.length) <= 1 && levenshtein(u, eShort) <= 1) {
            return true;
        }

        return false;
    }

    function levenshtein(a, b) {
        const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
        for (let i = 0; i <= a.length; i++) dp[i][0] = i;
        for (let j = 0; j <= b.length; j++) dp[0][j] = j;
        for (let i = 1; i <= a.length; i++) {
            for (let j = 1; j <= b.length; j++) {
                const cost = a[i - 1] === b[j - 1] ? 0 : 1;
                dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
            }
        }
        return dp[a.length][b.length];
    }

    function exportToTxt(cards) {
        return cards.map((c) => `${c.term}\t${c.definition}`).join('\n');
    }

    function downloadTextFile(filename, content) {
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }

    /* ---------------- Motyw (Jasny / Ciemny) i Nawigacja ---------------- */

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const btn = document.getElementById('theme-toggle');
        if (btn) {
            btn.setAttribute('aria-label', theme === 'dark' ? 'Przełącz na jasny motyw' : 'Przełącz na ciemny motyw');
            btn.title = theme === 'dark' ? 'Jasny motyw' : 'Ciemny motyw';
            btn.textContent = theme === 'dark' ? '☀️' : '🌙';
        }
    }

    function initTheme() {
        const saved = localStorage.getItem(STORAGE_THEME) || 'dark';
        applyTheme(saved);
        const btn = document.getElementById('theme-toggle');
        if (btn) {
            btn.addEventListener('click', () => {
                const current = document.documentElement.getAttribute('data-theme') || 'dark';
                const next = current === 'dark' ? 'light' : 'dark';
                localStorage.setItem(STORAGE_THEME, next);
                applyTheme(next);
            });
        }
    }

    function updateNavBadge(count) {
        const el = document.getElementById('nav-card-count');
        if (el) el.textContent = `${count} fiszek`;
    }

    function showToast(message, type = 'info') {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        container.appendChild(toast);

        requestAnimationFrame(() => toast.classList.add('show'));
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 250);
        }, 2800);
    }

    window.QuizletApp = {
        escapeHtml,
        parseQuizletText,
        loadCards,
        saveCustomCards,
        resetToDefaultTxt,
        getDataSourceLabel,
        isUsingCustomCards,
        getProgressMap,
        getCardState,
        setCardStatus,
        toggleStar,
        recordAnswer,
        resetProgress,
        getSummary,
        shuffleArray,
        isAnswerMatch,
        exportToTxt,
        downloadTextFile,
        initTheme,
        updateNavBadge,
        showToast
    };
})();
