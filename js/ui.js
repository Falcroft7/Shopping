function updateCounter(count) {
    const counterEl = document.getElementById('results-counter');
    if (count === 0) {
        counterEl.textContent = "Aucun produit trouvé.";
    } else {
        counterEl.textContent = `${count} produit${count > 1 ? 's' : ''} trouvé${count > 1 ? 's' : ''}.`;
    }
}

function render(data) {
    const grid = document.getElementById('wishlist-grid');
    grid.setAttribute('aria-busy', 'false');
    grid.replaceChildren();
    if (data.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'empty-state';
        empty.textContent = 'Aucun produit ne correspond à ces filtres.';
        grid.appendChild(empty);
        return;
    }

    data.forEach(item => {
        const name = item['Nom Produit'] || 'Produit sans nom';
        const isSpecial = item.Magasin === SPECIAL_STORE;
        const comment = String(item.Commentaire || '').trim();
        const hasComment = comment.length > 0;
        const productUrl = WishlistData.safeUrl(item.Lien);
        const imageUrl = WishlistData.safeImageSource(item.Image);
        const article = document.createElement('article');
        article.className = `wish-item glass${isSpecial ? ' special-store' : ''}${hasComment ? ' has-comment' : ''}${productUrl ? '' : ' no-product-link'}`;

        const mainRow = document.createElement('div');
        mainRow.className = 'item-main-row';

        const position = document.createElement('div');
        position.className = 'item-pos';
        position.textContent = item.Position || '';

        const imageContainer = document.createElement('div');
        imageContainer.className = 'item-img-container';
        const image = document.createElement('img');
        image.width = 200;
        image.height = 200;
        image.loading = 'lazy';
        image.decoding = 'async';
        image.alt = `Image de ${name}`;
        image.src = imageUrl || 'Images/placeholder.svg';
        image.addEventListener('error', () => {
            if (!image.src.endsWith('/Images/placeholder.svg')) image.src = 'Images/placeholder.svg';
        }, { once: true });

        if (productUrl) {
            const imageLink = document.createElement('a');
            imageLink.href = productUrl;
            imageLink.target = '_blank';
            imageLink.rel = 'noopener noreferrer';
            imageLink.setAttribute('aria-label', `Voir ${name}`);
            imageLink.appendChild(image);
            imageContainer.appendChild(imageLink);
        } else {
            imageContainer.appendChild(image);
        }

        const info = document.createElement('div');
        info.className = 'item-info';
        const heading = document.createElement('h2');
        heading.className = 'product-name';
        heading.textContent = name;
        const store = document.createElement('span');
        store.className = 'store-name';
        store.textContent = `📍 ${item.Magasin || 'Magasin inconnu'}`;
        info.append(heading, store);

        if (isSpecial) {
            const warning = document.createElement('span');
            warning.className = 'shipping-warning';
            warning.textContent = '⚠️ Frais de livraison à prévoir';
            info.appendChild(document.createElement('br'));
            info.appendChild(warning);
        }

        const price = document.createElement('div');
        price.className = 'item-price';
        const priceTag = document.createElement('span');
        priceTag.className = 'price-tag';
        priceTag.textContent = item.Prix ? `${item.Prix}€` : 'Prix indisponible';
        price.appendChild(priceTag);

        if (productUrl) {
            const viewLink = document.createElement('a');
            viewLink.href = productUrl;
            viewLink.target = '_blank';
            viewLink.rel = 'noopener noreferrer';
            viewLink.className = 'view-btn';
            viewLink.textContent = 'Voir le produit';
            viewLink.setAttribute('aria-label', `Voir ${name} chez ${item.Magasin || 'le vendeur'}`);
            price.appendChild(viewLink);
        }

        mainRow.append(position, imageContainer, info, price);
        article.appendChild(mainRow);

        if (hasComment) {
            const footer = document.createElement('div');
            footer.className = 'item-footer';
            const commentText = document.createElement('p');
            commentText.className = 'comment';
            commentText.textContent = comment;
            footer.appendChild(commentText);
            article.appendChild(footer);
        }

        grid.appendChild(article);
    });
}
