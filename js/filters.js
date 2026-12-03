function setupFilters() {
    const storeSelect = document.getElementById('storeFilter');
    const stores = [...new Set(wishlistData.map(p => p.Magasin).filter(Boolean))].sort();
    storeSelect.replaceChildren();
    const allOption = document.createElement('option');
    allOption.value = '';
    allOption.textContent = 'Tous les magasins';
    storeSelect.appendChild(allOption);

    stores.forEach(s => {
        const op = document.createElement('option');
        op.value = s;
        op.textContent = s;
        storeSelect.appendChild(op);
    });

    const params = new URLSearchParams(window.location.search);
    document.getElementById('search').value = params.get('q') || '';
    document.getElementById('priceMax').value = params.get('prix') || '';
    document.getElementById('storeFilter').value = stores.includes(params.get('magasin')) ? params.get('magasin') : '';
    document.getElementById('sortPrice').value = params.get('tri') || '';

    let debounceId;
    document.querySelectorAll('.filters-bar input, .filters-bar select').forEach(el => {
        el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
            window.clearTimeout(debounceId);
            debounceId = window.setTimeout(applyFilters, el.id === 'search' ? 180 : 0);
        });
    });

    document.getElementById('clearSearch').addEventListener('click', () => {
        const search = document.getElementById('search');
        search.value = '';
        search.focus();
        applyFilters();
    });
    document.getElementById('resetFilters').addEventListener('click', resetFilters);
}

function applyFilters() {
    const filters = {
        search: document.getElementById('search').value,
        priceMax: document.getElementById('priceMax').value,
        store: document.getElementById('storeFilter').value,
        sort: document.getElementById('sortPrice').value
    };
    const clearSearch = document.getElementById('clearSearch');
    clearSearch.hidden = filters.search.length === 0;
    const result = WishlistData.filterAndSort(wishlistData, filters);
    updateUrl(filters);
    updateCounter(result.length);
    render(result);
}

function updateUrl(filters) {
    const params = new URLSearchParams();
    if (filters.search) params.set('q', filters.search);
    if (filters.priceMax) params.set('prix', filters.priceMax);
    if (filters.store) params.set('magasin', filters.store);
    if (filters.sort) params.set('tri', filters.sort);
    const query = params.toString();
    window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
}

function resetFilters() {
    document.getElementById('search').value = '';
    document.getElementById('priceMax').value = '';
    document.getElementById('storeFilter').value = '';
    document.getElementById('sortPrice').value = '';
    applyFilters();
}
