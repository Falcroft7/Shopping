const test = require('node:test');
const assert = require('node:assert/strict');
const {
    normalizeText,
    parsePrice,
    parsePosition,
    parseCheckDate,
    latestCheckDate,
    safeUrl,
    safeImageSource,
    parseCsv,
    filterAndSort
} = require('../js/data.js');

test('normalizeText removes accents and repeated spaces', () => {
    assert.equal(normalizeText('  Étoile   dorée  '), 'etoile doree');
});

test('parsePrice supports French and international formats', () => {
    assert.equal(parsePrice('12,99 €'), 12.99);
    assert.equal(parsePrice('1 250 €'), 1250);
    assert.equal(parsePrice('not available'), null);
});

test('parsePosition ignores missing positions', () => {
    assert.equal(parsePosition('#12'), 12);
    assert.equal(parsePosition('inconnu'), Number.MAX_SAFE_INTEGER);
});

test('parseCheckDate supports ISO and French dates, rejecting invalid dates', () => {
    assert.equal(parseCheckDate('2026-12-03'), '2026-12-03');
    assert.equal(parseCheckDate('03/12/2026'), '2026-12-03');
    assert.equal(parseCheckDate('31/02/2026'), null);
});

test('latestCheckDate returns the most recent valid check date', () => {
    assert.equal(latestCheckDate([
        { 'Dernier check': '03/12/2026' },
        { 'Dernier check': '2026-11-30' },
        { 'Dernier check': '' }
    ]), '2026-12-03');
    assert.equal(latestCheckDate([{ 'Dernier check': 'invalid' }]), null);
});

test('safeUrl accepts only HTTP(S) URLs', () => {
    assert.equal(safeUrl('https://example.com/a'), 'https://example.com/a');
    assert.equal(safeUrl('javascript:alert(1)'), null);
    assert.equal(safeUrl('not a url'), null);
});

test('safeImageSource resolves GitHub-style filenames to the products folder', () => {
    assert.equal(safeImageSource('after_tarot.png'), 'Images/Produits/after_tarot.png');
    assert.equal(safeImageSource('https://example.com/a.jpg'), 'https://example.com/a.jpg');
    assert.equal(safeImageSource('../private/image.png'), null);
});

test('parseCsv supports quoted commas', () => {
    const csv = 'Nom Produit,Commentaire,Prix\n"Oracle, rêve","Très beau, livré rapidement","29,90 €"';
    assert.deepEqual(parseCsv(csv), [{
        'Nom Produit': 'Oracle, rêve',
        Commentaire: 'Très beau, livré rapidement',
        Prix: '29,90 €'
    }]);
});

test('filterAndSort supports accent-insensitive search and French prices', () => {
    const data = [
        { 'Nom Produit': 'Tarot Étoilé', Magasin: 'Ada', Prix: '25,50 €', Position: '#2', Commentaire: '' },
        { 'Nom Produit': 'Oracle Lunaire', Magasin: 'Autre', Prix: '12,00 €', Position: '#1', Commentaire: '' }
    ];
    assert.equal(filterAndSort(data, { search: 'etoile', priceMax: '', store: '', sort: '' }).length, 1);
    assert.equal(filterAndSort(data, { search: '', priceMax: '15', store: '', sort: 'asc' })[0]['Nom Produit'], 'Oracle Lunaire');
});
