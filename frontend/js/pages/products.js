let allProducts = [];
let activeCategory = "";

const PRODUCT_IMAGES = {
    1: "assets/kufje me tel.png",
    2: "assets/Powerbank.png",
    3: "assets/Bluze.png",
    4: "assets/Xhakete dimri.png",
    5: "assets/Llambe tavoline.png",
    6: "assets/Set Filxhanesh.png"
};

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function isTextileProduct(product) {
    const text = `${product.name || ""} ${product.category || ""} ${product.category_name || ""}`.toLowerCase();
    return (
        text.includes("tekstil") ||
        text.includes("veshj") ||
        text.includes("bluz") ||
        text.includes("xhaket") ||
        text.includes("maic") ||
        text.includes("setr")
    );
}

function getDiscountInfo(product) {
    const originalPrice = Number(product.price || 0);
    if (isTextileProduct(product)) {
        const discountedPrice = Number((originalPrice * 0.85).toFixed(2));
        return {
            hasDiscount: true,
            discountPercent: 15,
            originalPrice: originalPrice.toFixed(2),
            finalPrice: discountedPrice.toFixed(2)
        };
    }
    return {
        hasDiscount: false,
        discountPercent: 0,
        originalPrice: originalPrice.toFixed(2),
        finalPrice: originalPrice.toFixed(2)
    };
}

function getProductImage(product) {
    if (product.image || product.image_url) {
        return product.image || product.image_url;
    }
    if (PRODUCT_IMAGES[product.id]) {
        return PRODUCT_IMAGES[product.id];
    }
    const name = (product.name || "").toLowerCase();
    if (name.includes("kufje")) return "assets/kufje me tel.png";
    if (name.includes("powerbank")) return "assets/Powerbank.png";
    if (name.includes("bluz")) return "assets/Bluze.png";
    if (name.includes("xhaket")) return "assets/Xhakete dimri.png";
    if (name.includes("llamb")) return "assets/Llambe tavoline.png";
    if (name.includes("filxhan")) return "assets/Set Filxhanesh.png";

    return "https://via.placeholder.com/300x260/fdf2f5/d96b8a?text=porosi.";
}

function matchesCategory(product, catKey) {
    const text = `${product.name || ""} ${product.description || ""} ${product.category || ""} ${product.category_name || ""}`.toLowerCase();

    if (catKey.includes("ofertat")) {
        return isTextileProduct(product);
    }
    if (catKey.includes("kufje")) {
        return text.includes("kufje") || text.includes("dëgjuese") || text.includes("degjuese") || text.includes("audio");
    }
    if (catKey.includes("çant") || catKey.includes("cant")) {
        return text.includes("çant") || text.includes("cant") || text.includes("çante") || text.includes("cante");
    }
    if (catKey.includes("shtëpi") || catKey.includes("shtepi")) {
        return (
            text.includes("shtëpi") ||
            text.includes("shtepi") ||
            text.includes("filxhan") ||
            text.includes("llamb") ||
            text.includes("tavolin") ||
            text.includes("dekor")
        );
    }
    if (catKey.includes("telefon")) {
        return text.includes("telefon") || text.includes("iphone") || text.includes("samsung") || text.includes("powerbank");
    }
    if (catKey.includes("orë") || catKey.includes("ore")) {
        return text.includes("orë") || text.includes("ore") || text.includes("smartwatch");
    }
    if (catKey.includes("laptop")) {
        return text.includes("laptop") || text.includes("kompjuter") || text.includes("macbook");
    }

    return text.includes(catKey);
}

async function loadProducts() {
    const container = document.getElementById("products-container");
    if (!container) return;

    container.innerHTML = `
        <div class="col-12 text-center py-5">
            <p class="text-muted">Po ngarkohen produktet...</p>
        </div>
    `;

    try {
        const response = await apiRequest("products");
        allProducts = response.data || response || [];
        renderProducts(allProducts);
    } catch (error) {
        container.innerHTML = `
            <div class="col-12 text-center py-4">
                <p class="text-danger">Nuk u arrit të ngarkohen produktet.</p>
            </div>
        `;
        console.error(error);
    }
}

function renderProducts(products) {
    const container = document.getElementById("products-container");
    if (!container) return;

    if (!products.length) {
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <p class="text-muted mb-2">Nuk ka ende produkte në këtë kategori.</p>
                <button type="button" class="btn btn-sm text-white px-3 py-2" style="background-color: var(--pink-dark);" id="reset-category-btn">
                    Shfaq të gjitha produktet
                </button>
            </div>
        `;
        document.getElementById("reset-category-btn")?.addEventListener("click", resetCategoryFilter);
        return;
    }

    container.innerHTML = products.map((product, index) => {
        const pricing = getDiscountInfo(product);
        const safeImage = escapeHtml(getProductImage(product));
        const safeName = escapeHtml(product.name);
        const safeDescription = escapeHtml(product.description || "Produkt cilësor nga koleksioni i ri porosi.");
        const safeId = escapeHtml(product.id);

        const badgeText = pricing.hasDiscount
            ? `-${pricing.discountPercent}% OFERTË`
            : (index % 2 === 0 ? "NEW" : "FAVORITE");

        const badgeStyle = pricing.hasDiscount
            ? "background-color: #d96b8a; color: #fff;"
            : (index % 2 === 0
                ? "background-color: var(--sage-green); color: #fff;"
                : "background-color: var(--pink-primary); color: #fff;");

        const priceHtml = pricing.hasDiscount
            ? `<div>
                   <small class="text-muted text-decoration-line-through d-block" style="font-size: 0.8rem; line-height: 1;">€${escapeHtml(pricing.originalPrice)}</small>
                   <span class="fw-extrabold fs-5" style="color: #d96b8a;">€${escapeHtml(pricing.finalPrice)}</span>
               </div>`
            : `<span class="fw-extrabold fs-5" style="color: var(--text-main);">€${escapeHtml(pricing.finalPrice)}</span>`;

        return `
            <div class="col-12 col-sm-6 col-md-4 col-lg-3">
                <div class="card h-100 position-relative p-2">
                    <span class="badge rounded-pill position-absolute top-0 start-0 m-3 px-3 py-1" style="${badgeStyle} font-size: 0.7rem; letter-spacing: 0.05em; z-index: 2;">
                        ${escapeHtml(badgeText)}
                    </span>

                    <button type="button" class="btn btn-sm position-absolute top-0 end-0 m-2 border-0 bg-transparent fs-5 btn-favorite-toggle" style="color: var(--pink-dark); z-index: 2;">
                        <i class="bi bi-heart"></i>
                    </button>

                    <div style="height: 210px; overflow: hidden; border-radius: 16px; background: var(--pink-soft);">
                        <img src="${safeImage}" alt="${safeName}" class="w-100 h-100" style="object-fit: cover;">
                    </div>

                    <div class="card-body d-flex flex-column justify-content-between pt-3 px-2 pb-2">
                        <div>
                            <h5 class="card-title fw-bold mb-1" style="font-size: 1rem;">${safeName}</h5>
                            <p class="card-text text-muted small mb-2" style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                                ${safeDescription}
                            </p>
                        </div>

                        <div class="d-flex align-items-center justify-content-between mt-2 pt-2 border-top" style="border-color: #f3eaec !important;">
                            ${priceHtml}
                            <button type="button" class="btn btn-sm text-white px-3 py-2 btn-add-to-cart" data-product-id="${safeId}">
                                <i class="bi bi-bag-plus me-1"></i> Shto
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join("");

    container.querySelectorAll(".btn-add-to-cart").forEach(btn => {
        btn.addEventListener("click", () => {
            const productId = Number(btn.dataset.productId);
            const product = allProducts.find(p => Number(p.id) === productId);
            if (product) {
                handleAddToCart(product);
            }
        });
    });

    container.querySelectorAll(".btn-favorite-toggle").forEach(btn => {
        btn.addEventListener("click", () => {
            btn.classList.toggle("text-danger");
        });
    });
}

function resetCategoryFilter() {
    activeCategory = "";
    document.querySelectorAll(".cat-card").forEach(c => c.classList.remove("active"));
    renderProducts(allProducts);
}

async function handleAddToCart(product) {
    try {
        await apiRequest("cart", {
            method: "POST",
            body: JSON.stringify({
                product_id: Number(product.id),
                quantity: 1
            })
        });

        updateCartBadge();
        alert(`"${product.name}" u shtua në shportë!`);
    } catch (error) {
        alert(error.message || "Produkti nuk mund të shtohet në shportë.");
    }
}

async function updateCartBadge() {
    const badge = document.getElementById("cart-badge");
    if (!badge) return;

    try {
        const res = await apiRequest("cart");
        const items = res.data || [];
        const totalQty = items.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
        badge.textContent = totalQty;
    } catch (e) {
        // Injoro nëse përdoruesi nuk është i kyçur
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadProducts();
    updateCartBadge();

    const searchForm = document.getElementById("search-form");
    const searchInput = document.getElementById("search-input");

    const filterBySearch = () => {
        const term = (searchInput?.value || "").toLowerCase().trim();
        const filtered = allProducts.filter(p =>
            (p.name || "").toLowerCase().includes(term) ||
            (p.description || "").toLowerCase().includes(term)
        );
        renderProducts(filtered);
    };

    searchForm?.addEventListener("submit", (e) => {
        e.preventDefault();
        filterBySearch();
    });
    searchInput?.addEventListener("input", filterBySearch);

    document.querySelectorAll(".cat-card").forEach(btn => {
        btn.addEventListener("click", () => {
            const cat = (btn.dataset.category || btn.textContent || "").trim().toLowerCase();

            if (activeCategory === cat) {
                resetCategoryFilter();
                return;
            }

            activeCategory = cat;
            document.querySelectorAll(".cat-card").forEach(c => c.classList.remove("active"));
            btn.classList.add("active");

            const filtered = allProducts.filter(p => matchesCategory(p, cat));
            renderProducts(filtered);
        });
    });
});