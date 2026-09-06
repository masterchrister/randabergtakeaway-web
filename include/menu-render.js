(function () {
    const CATEGORY_CONTAINERS = {
        'Kokkens Spesial': 'menu-items-kokkens-spesial',
        'Forretter': 'menu-items-forretter',
        'Middag for flere personer': 'menu-items-middag',
        'Kylling': 'menu-items-kylling',
        'Oksekjøtt': 'menu-items-oksekjott',
        'Svinekjøtt': 'menu-items-svinekjott',
        'Nudler': 'menu-items-nudler',
        'Ris': 'menu-items-ris',
        'Fisk': 'menu-items-fisk',
        'And': 'menu-items-and',
        'Lam': 'menu-items-lam',
        'Kongereker': 'menu-items-kongereker',
        'Andre Retter': 'menu-items-andre-retter',
        'Dessert': 'menu-items-dessert',
        'Lunsj': 'menu-items-lunsj',
        'Ekstra': 'menu-items-ekstra',
        'Drikke': 'menu-items-drikke'
    };

    const ALLERGEN_CODES = {
        soy: 'A',
        egg: 'B',
        peanuts: 'C',
        'coconut-milk': 'D',
        cashews: 'E',
        fish: 'F',
        gluten: 'G',
        crustaceans: 'H',
        milk: 'I',
        sesame: 'J'
    };

    // Categories whose items never show an English description line under the name.
    const NO_DESCRIPTION_CATEGORIES = new Set(['Lunsj']);
    // Categories whose dish number is followed by ":" instead of "."
    const COLON_NUMBERED_CATEGORIES = new Set(['Middag for flere personer']);
    // Categories whose dish number is never shown.
    const NO_NUMBER_CATEGORIES = new Set(['Dessert']);
    const COMPACT_CATEGORIES = new Set(['Ekstra', 'Drikke']);

    function escapeHtml(str) {
        return String(str == null ? '' : str).replace(/[&<>"']/g, (c) => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    function allergyCodes(allergens) {
        if (!Array.isArray(allergens)) return [];
        return allergens.map((a) => ALLERGEN_CODES[a]).filter(Boolean).sort();
    }

    function priceLine(label, amount) {
        return `<p><span class="price-label">${label}:</span> <span class="price-amount">${amount},-</span></p>`;
    }

    function findWeightOption(dish) {
        if (!Array.isArray(dish.customization_options)) return null;
        return dish.customization_options.find(
            (opt) => Array.isArray(opt.options) && opt.options.some((o) => o.price_modifier)
        ) || null;
    }

    // price_modifier is either a flat number (applies equally to both prices) or
    // an object like { takeaway, dine_in } for tiers that shift each price differently.
    function modifierFor(priceModifier, key) {
        if (typeof priceModifier === 'number') return priceModifier;
        if (priceModifier && typeof priceModifier === 'object') return priceModifier[key] || 0;
        return 0;
    }

    function renderPriceBlock(dish) {
        const weightOpt = findWeightOption(dish);
        if (weightOpt) {
            return weightOpt.options.map((opt) => {
                const label = escapeHtml(opt.name.no);
                let lines = '';
                if (dish.price && dish.price.takeaway != null) {
                    lines += priceLine(`(${label}) ta med`, dish.price.takeaway + modifierFor(opt.price_modifier, 'takeaway'));
                }
                if (dish.price && dish.price.dine_in != null) {
                    lines += priceLine(`(${label}) spis her`, dish.price.dine_in + modifierFor(opt.price_modifier, 'dine_in'));
                }
                return lines;
            }).join('');
        }
        let lines = '';
        if (dish.price && dish.price.takeaway != null) lines += priceLine('ta med', dish.price.takeaway);
        if (dish.price && dish.price.dine_in != null) lines += priceLine('spis her', dish.price.dine_in);
        return lines;
    }

    function renderDescription(dish, category) {
        if (NO_DESCRIPTION_CATEGORIES.has(category)) return '';
        if (Array.isArray(dish.included_dishes)) {
            return dish.included_dishes
                .map((d) => `<p class="item-description">${escapeHtml(d.name.no)}</p>`)
                .join('');
        }
        if (dish.name && dish.name.en) {
            return `<p class="item-description">${escapeHtml(dish.name.en)}</p>`;
        }
        return '';
    }

    function renderNumberPrefix(dish, category) {
        if (NO_NUMBER_CATEGORIES.has(category) || !dish.dish_number) return '';
        const sep = COLON_NUMBERED_CATEGORIES.has(category) ? ':' : '.';
        return `${escapeHtml(dish.dish_number)}${sep} `;
    }

    function renderAllergySpan(dish, category) {
        const codes = allergyCodes(dish.allergens);
        if (codes.length === 0) return '<span class="allergy-info-inline"></span>';
        const text = COLON_NUMBERED_CATEGORIES.has(category)
            ? `(${codes.join(', ')})`
            : codes.map((c) => `(${c})`).join('');
        return `<span class="allergy-info-inline">${text}</span>`;
    }

    function renderStandardItem(dish, category) {
        return `
            <div class="menu-item">
                <div class="flex justify-between items-start">
                    <div>
                        <h5 class="font-semibold">${renderNumberPrefix(dish, category)}${escapeHtml(dish.name.no)} ${renderAllergySpan(dish, category)}</h5>
                        ${renderDescription(dish, category)}
                    </div>
                    <div class="text-right ml-2 flex-shrink-0">
                        ${renderPriceBlock(dish)}
                    </div>
                </div>
            </div>`;
    }

    function renderCompactItem(dish, category) {
        let name = dish.name.no;
        if (category === 'Ekstra') name = name.replace(/^Ekstra\s+/, '');
        const parts = [];
        if (dish.price && dish.price.takeaway != null) {
            parts.push(`<span class="price-label">ta med:</span> <span class="price-amount">${dish.price.takeaway},-</span>`);
        }
        if (dish.price && dish.price.dine_in != null) {
            parts.push(`<span class="price-label">spis her:</span> <span class="price-amount">${dish.price.dine_in},-</span>`);
        }
        return `
            <div class="menu-item">
                <div class="flex justify-between items-start">
                    <div>
                        <h5 class="font-semibold">${escapeHtml(name)}</h5>
                    </div>
                    <div class="text-right ml-2 flex-shrink-0">
                        <p>${parts.join(' | ')}</p>
                    </div>
                </div>
            </div>`;
    }

    function renderCategory(category, dishes) {
        const containerId = CATEGORY_CONTAINERS[category];
        if (!containerId) return;
        const container = document.getElementById(containerId);
        if (!container) return;
        const renderItem = COMPACT_CATEGORIES.has(category) ? renderCompactItem : renderStandardItem;
        container.innerHTML = dishes.map((dish) => renderItem(dish, category)).join('');
    }

    async function loadMenu() {
        let response;
        try {
            response = await fetch('include/menu-current.json');
        } catch (err) {
            console.error('Kunne ikke hente menu-current.json:', err);
            return;
        }
        if (!response.ok) {
            console.error('Uventet svar ved henting av meny:', response.status);
            return;
        }
        const rawText = await response.text();
        // The JSON file uses "//" line comments as category separators for readability;
        // strip them before parsing since they are not valid JSON.
        const cleaned = rawText.replace(/^[ \t]*\/\/.*$/gm, '');
        let data;
        try {
            data = JSON.parse(cleaned);
        } catch (err) {
            console.error('Kunne ikke lese menu-current.json:', err);
            return;
        }
        const byCategory = {};
        (data.menu || []).forEach((dish) => {
            if (!dish.category) return;
            (byCategory[dish.category] = byCategory[dish.category] || []).push(dish);
        });
        Object.keys(byCategory).forEach((category) => renderCategory(category, byCategory[category]));
    }

    document.addEventListener('DOMContentLoaded', loadMenu);
})();
