let allProducts = [];
let activeCategoryId = "";
let favoriteIds = new Set();

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function getDiscountInfo(product) {
    const originalPrice = Number(product.original_price ?? product.price ?? 0);
    const finalPrice = Number(product.price || 0);
    const discountPercent = Number(product.discount_percent || 0);
    return {
        hasDiscount: discountPercent > 0,
        discountPercent,
        originalPrice: originalPrice.toFixed(2),
        finalPrice: finalPrice.toFixed(2)
    };
}

function getProductImage(product) {
    if (product.image || product.image_url) {
        return product.image || product.image_url;
    }
    return "assets/product-placeholder.svg";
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
                <p class="text-danger">Nuk u arrit të ngarkohen produktet: ${escapeHtml(error.message || "Gabim i API-së")}</p>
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

        const priceHtml = pricing.hasDiscount
            ? `<div>
                   <small class="text-muted text-decoration-line-through d-block" style="font-size: 0.8rem; line-height: 1;">€${escapeHtml(pricing.originalPrice)}</small>
                   <span class="fw-extrabold fs-5" style="color: #d96b8a;">€${escapeHtml(pricing.finalPrice)}</span>
               </div>`
            : `<span class="fw-extrabold fs-5" style="color: var(--text-main);">€${escapeHtml(pricing.finalPrice)}</span>`;

        return `
            <div class="col-12 col-sm-6 col-md-4 col-lg-3">
                <div class="card h-100 position-relative p-2">
                    <button type="button" class="btn btn-sm position-absolute top-0 end-0 m-2 border-0 bg-transparent fs-5 btn-favorite-toggle" data-product-id="${safeId}" aria-label="Shto te të preferuarat" style="color: var(--pink-dark); z-index: 2;">
                        <i class="bi ${favoriteIds.has(Number(product.id)) ? "bi-heart-fill" : "bi-heart"}"></i>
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
                            <p class="small mb-1 ${Number(product.stock) > 0 ? "text-muted" : "text-danger"}">Në stok: ${escapeHtml(product.stock)}</p>
                        </div>

                        <div class="d-flex align-items-center justify-content-between mt-2 pt-2 border-top" style="border-color: #f3eaec !important;">
                            ${priceHtml}
                            <button type="button" class="btn btn-sm text-white px-3 py-2 btn-add-to-cart" data-product-id="${safeId}" ${Number(product.stock) <= 0 ? "disabled" : ""}>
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
            const id = Number(btn.dataset.productId);
            toggleFavorite(id, btn);
        });
    });
}

function resetCategoryFilter() {
    activeCategoryId = "";
    document.querySelectorAll(".cat-card").forEach(c => c.classList.remove("active"));
    applyFilters();
}

async function toggleFavorite(productId, button) {
    try {
        await getCurrentUser();
        const isFavorite = favoriteIds.has(productId);
        await apiRequest("favorites", { method: isFavorite ? "DELETE" : "POST", body: JSON.stringify({ product_id: productId }) });
        if (isFavorite) favoriteIds.delete(productId); else favoriteIds.add(productId);
        button.querySelector("i").className = `bi ${isFavorite ? "bi-heart" : "bi-heart-fill"}`;
    } catch (error) { alert(error.message || "Ky produkt nuk u ruajt te të preferuarat."); }
}

function applyFilters() {
    const term = (document.getElementById("search-input")?.value || "").toLowerCase().trim();
    const filtered = allProducts.filter(p => (!activeCategoryId || Number(p.category_id) === Number(activeCategoryId)) &&
        (!term || `${p.name || ""} ${p.description || ""} ${p.category || ""}`.toLowerCase().includes(term)));
    renderProducts(filtered);
}

async function loadCategories() {
    const container = document.getElementById("categories-container");
    if (!container) return;
    try {
        const res = await apiRequest("categories");
        container.innerHTML = (res.data || []).map(category => `<button type="button" class="cat-card" data-category-id="${escapeHtml(category.id)}"><i class="bi bi-grid"></i><span>${escapeHtml(category.name)}</span></button>`).join("");
        container.querySelectorAll(".cat-card").forEach(button => button.addEventListener("click", () => {
            activeCategoryId = activeCategoryId === button.dataset.categoryId ? "" : button.dataset.categoryId;
            container.querySelectorAll(".cat-card").forEach(item => item.classList.toggle("active", item === button && !!activeCategoryId));
            applyFilters();
        }));
    } catch (error) { container.textContent = "Kategoritë nuk u arritën të ngarkohen."; console.error(error); }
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
    loadCategories();
    getCurrentUser().then(() => apiRequest("favorites")).then(res => { favoriteIds = new Set((res.data || []).map(item => Number(item.id))); }).catch(() => {}).finally(applyFilters);
    updateCartBadge();

    document.querySelectorAll('a[href="#products-section"]').forEach(link => {
        link.addEventListener("click", event => {
            const section = document.getElementById("products-section");
            if (!section) return;
            event.preventDefault();
            history.replaceState(null, "", `${window.location.pathname}${window.location.search}#products-section`);
            section.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });

    const searchForm = document.getElementById("search-form");
    const searchInput = document.getElementById("search-input");

    const filterBySearch = applyFilters;

    searchForm?.addEventListener("submit", (e) => {
        e.preventDefault();
        filterBySearch();
    });
    searchInput?.addEventListener("input", filterBySearch);

});
