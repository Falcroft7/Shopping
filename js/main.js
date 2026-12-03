async function init() {
    const grid = document.getElementById('wishlist-grid');
    const counter = document.getElementById('results-counter');
    const retry = document.getElementById('retryLoad');
    grid.setAttribute('aria-busy', 'true');
    retry.hidden = true;
    counter.textContent = 'Chargement...';

    try {
        const response = await fetch(CSV_URL, { cache: 'no-store', credentials: 'omit' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const text = await response.text();
        wishlistData = WishlistData.parseCsv(text);
        if (wishlistData.length === 0) throw new Error('CSV vide ou format inattendu');

        const lastCheck = WishlistData.latestCheckDate(wishlistData);
        const lastCheckedEl = document.getElementById('last-checked');
        lastCheckedEl.textContent = lastCheck
            ? `Disponibilité vérifiée le ${new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${lastCheck}T00:00:00Z`))}`
            : 'Date de vérification indisponible';

        setupFilters();
        applyFilters();
    } catch (error) {
        console.error('Erreur lors du chargement des données :', error);
        grid.replaceChildren();
        grid.setAttribute('aria-busy', 'false');
        counter.textContent = 'Impossible de charger les données.';
        retry.hidden = false;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('retryLoad').addEventListener('click', init);
    init();
});
