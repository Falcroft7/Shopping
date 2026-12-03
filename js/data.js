(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.WishlistData = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    function normalizeText(value) {
        return String(value || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim()
            .replace(/\s+/g, ' ');
    }

    function parsePrice(value) {
        if (typeof value === 'number') return Number.isFinite(value) ? value : null;
        const normalized = String(value || '')
            .replace(/\s/g, '')
            .replace(/[^\d,.-]/g, '')
            .replace(',', '.');
        if (!normalized) return null;
        const price = Number(normalized);
        return Number.isFinite(price) ? price : null;
    }

    function parsePosition(value) {
        const match = String(value || '').match(/\d+/);
        return match ? Number(match[0]) : Number.MAX_SAFE_INTEGER;
    }

    function parseCheckDate(value) {
        const text = String(value || '').trim();
        if (!text) return null;

        let year;
        let month;
        let day;
        let match = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s].*)?$/);
        if (match) {
            year = Number(match[1]);
            month = Number(match[2]);
            day = Number(match[3]);
        } else {
            match = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
            if (!match) return null;
            day = Number(match[1]);
            month = Number(match[2]);
            year = Number(match[3]);
        }

        const date = new Date(Date.UTC(year, month - 1, day));
        if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
            return null;
        }
        return date.toISOString().slice(0, 10);
    }

    function latestCheckDate(data) {
        return data.reduce((latest, item) => {
            const date = parseCheckDate(item['Dernier check']);
            return date && (!latest || date > latest) ? date : latest;
        }, null);
    }

    function safeUrl(value) {
        if (!value) return null;
        try {
            const url = new URL(String(value).trim());
            return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
        } catch (_) {
            return null;
        }
    }

    function safeImageSource(value) {
        if (!value) return null;
        const source = String(value).trim();
        if (!source) return null;

        const externalUrl = safeUrl(source);
        if (externalUrl) return externalUrl;

        if (source.includes('\\') || source.startsWith('/')) return null;
        if (source.startsWith('Images/')) {
            return source;
        }

        if (/^[a-zA-Z0-9_. -]+\.(png|jpe?g|webp|gif|svg)$/i.test(source)) {
            return `Images/Produits/${source}`;
        }
        if (/^(?:\.\.?\/)?Images\/Produits\/[a-zA-Z0-9_. /-]+\.(png|jpe?g|webp|gif|svg)$/i.test(source)) {
            return source.replace(/^(?:\.\/)?/, '');
        }
        return null;
    }

    function parseCsv(text) {
        const rows = [];
        let row = [];
        let field = '';
        let quoted = false;

        for (let i = 0; i < text.length; i += 1) {
            const char = text[i];
            if (char === '"') {
                if (quoted && text[i + 1] === '"') {
                    field += '"';
                    i += 1;
                } else {
                    quoted = !quoted;
                }
            } else if (char === ',' && !quoted) {
                row.push(field);
                field = '';
            } else if ((char === '\n' || char === '\r') && !quoted) {
                if (char === '\r' && text[i + 1] === '\n') i += 1;
                row.push(field);
                if (row.some(cell => cell.trim() !== '')) rows.push(row);
                row = [];
                field = '';
            } else {
                field += char;
            }
        }

        row.push(field);
        if (row.some(cell => cell.trim() !== '')) rows.push(row);
        if (rows.length < 2) return [];

        const headers = rows[0].map(header => header.trim());
        return rows.slice(1).map(cells => {
            const item = {};
            headers.forEach((header, index) => {
                item[header] = (cells[index] || '').trim();
            });
            return item;
        });
    }

    function filterAndSort(data, filters) {
        const search = normalizeText(filters.search);
        const maxPrice = parsePrice(filters.priceMax);
        const store = filters.store || '';

        const result = data.filter(item => {
            const name = normalizeText(item['Nom Produit']);
            const comment = normalizeText(item.Commentaire);
            const nameMatch = !search || name.includes(search) || comment.includes(search);
            const storeMatch = !store || item.Magasin === store;
            const price = parsePrice(item.Prix);
            const priceMatch = maxPrice === null || (price !== null && price <= maxPrice);
            return nameMatch && storeMatch && priceMatch;
        });

        result.sort((a, b) => {
            if (filters.sort === 'asc' || filters.sort === 'desc') {
                const aPrice = parsePrice(a.Prix);
                const bPrice = parsePrice(b.Prix);
                if (aPrice === null && bPrice === null) {
                    return parsePosition(a.Position) - parsePosition(b.Position);
                }
                if (aPrice === null) return 1;
                if (bPrice === null) return -1;
                const difference = filters.sort === 'asc' ? aPrice - bPrice : bPrice - aPrice;
                return difference || parsePosition(a.Position) - parsePosition(b.Position);
            }
            if (filters.sort === 'name') {
                return normalizeText(a['Nom Produit']).localeCompare(normalizeText(b['Nom Produit']), 'fr');
            }
            if (filters.sort === 'store') {
                return normalizeText(a.Magasin).localeCompare(normalizeText(b.Magasin), 'fr');
            }
            return parsePosition(a.Position) - parsePosition(b.Position);
        });

        return result;
    }

    return {
        normalizeText,
        parsePrice,
        parsePosition,
        parseCheckDate,
        latestCheckDate,
        safeUrl,
        safeImageSource,
        parseCsv,
        filterAndSort
    };
});
