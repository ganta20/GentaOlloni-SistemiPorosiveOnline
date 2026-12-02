
/* =========================================
   POROSI. — PRODUCTS PAGE
   ========================================= */

let allProducts = [];
let activeCategory = "all";
let searchTerm = "";

/* CATEGORY ICONS */
function getProductIcon(product) {
    const category = String(product.category_id || "").toLowerCase();
    const name = String(product.name || product.title || "").toLowerCase();

    if (
        category === "1" ||
        name.includes("kufje") ||
        name.includes("headphone")
    ) {
        return "bi-headphones";
    }

    if (
        category === "2" ||
        name.includes("çant") ||
        name.includes("bag")
    ) {
        return "bi-bag-heart";
    }

    if (
        category === "3" ||
        name.includes("shpi") ||
        name.includes("home")
    ) {
        return "bi-house-heart";
    }

    if (
        name.includes("telefon") ||
        name.includes("phone")
    ) {
        return "bi-phone";
    }

    if (
        name.includes("orë") ||
        name.includes("watch")
    ) {
        return "bi-watch";
    }

    if (
        name.includes("laptop") ||
        name.includes("kompjuter")
    ) {
        return "bi-laptop";
    }

    return "bi-box-seam";
}

/* CATEGORY NAME */
function getProductCategory(product) {
    return (
        product.category_name ||
        product.category ||
        product.categoryName ||
        "Produkt"
    );
}

/* PRODUCT PRICE */
function getProductPrice(product) {
    const price = Number(product.price || 0);
    return price.toFixed(2);
}

/* PRODUCT STOCK */
function getProductStock(product) {
    return Number(
        product.stock ??
        product.quantity ??
        product.stock_quantity ??
        0
    );
}

/* CHECK PRODUCT AVAILABILITY */
function isProductAvailable(product) {
    return getProductStock(product) > 0;
}

/* PRODUCT BADGE */
function getProductBadge(product) {
    if (!isProductAvailable(product)) {
        return {
            text: "SOLD OUT",
            className: "out-of-stock"
        };
    }

    if (
        product.is_new ||
        product.new ||
        product.isNew
    ) {
        return {
            text: "NEW",
            className: ""
        };
    }

    if (
        product.discount ||
        product.discount_percent ||
        product.sale_price
    ) {
        return {
            text: "SALE",
            className: ""
        };
    }

    return {
        text: "FAVORITE",
        className: ""
    };
}

/* CREATE PRODUCT CARD */
function createProductCard(product) {
    const productName =
        product.name ||
        product.title ||
        "Produkt";

    const description =
        product.description ||
        "Produkt i përzgjedhur nga porosi.";

    const category = getProductCategory(product);
    const icon = getProductIcon(product);
    const price = getProductPrice(product);
    const stock = getProductStock(product);
    const badge = getProductBadge(product);
    const available = isProductAvailable(product);

    const productId = product.id || product.product_id;

    return `
        <div class="col-6 col-md-4 col-lg-3">
            <article class="product-card">

                <div class="product-visual">

                    <span class="product-badge ${badge.className}">
                        ${badge.text}
                    </span>

                    <i class="bi ${icon}"></i>

                </div>

                <div class="product-info">

                    <span class="product-category">
                        ${escapeHTML(category)}
                    </span>

                    <h3>
                        ${escapeHTML(productName)}
                    </h3>

                    <p class="product-description">
                        ${escapeHTML(description)}
                    </p>

                    <p class="product-stock ${
                        available ? "" : "unavailable"
                    }">
                        ${
                            available
                                ? `✓ ${stock} në stok`
                                : "✕ Nuk ka në stok"
                        }
                    </p>

                    <div class="product-price">
                        €${price}
                    </div>

                    <button
                        class="add-to-cart-btn"
                        data-product-id="${productId}"
                        ${available ? "" : "disabled"}
                    >
                        ${
                            available
                                ? '<i class="bi bi-bag-plus me-2"></i> Shto në shportë'
                                : "Nuk është në dispozicion"
                        }
                    </button>

                </div>

            </article>
        </div>
    `;
}

/* ESCAPE HTML */
function escapeHTML(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

/* FILTER PRODUCTS */
function getFilteredProducts() {
    return allProducts.filter(product => {
        const name = String(
            product.name ||
            product.title ||
            ""
        ).toLowerCase();

        const description = String(
            product.description || ""
        ).toLowerCase();

        const category = String(
            getProductCategory(product)
        ).toLowerCase();

        const matchesSearch =
            name.includes(searchTerm) ||
            description.includes(searchTerm) ||
            category.includes(searchTerm);

        const matchesCategory =
            activeCategory === "all" ||
            category.includes(activeCategory) ||
            name.includes(activeCategory);

        const matchesOffers =
            activeCategory !== "offers" ||
            product.discount ||
            product.discount_percent ||
            product.sale_price ||
            product.is_sale;

        return (
            matchesSearch &&
            matchesCategory &&
            matchesOffers
        );
    });
}

/* RENDER PRODUCTS */
function renderProducts() {
    const container = document.getElementById("products-container");

    if (!container) return;

    const filteredProducts = getFilteredProducts();

    if (filteredProducts.length === 0) {
        container.innerHTML = `
            <div class="col-12">
                <div class="products-empty">

                    <i class="bi bi-search"></i>

                    <h3>Nuk u gjet asnjë produkt</h3>

                    <p>
                        Provo të kërkosh me një emër tjetër
                        ose zgjidh një kategori tjetër.
                    </p>

                </div>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredProducts
        .map(createProductCard)
        .join("");

    attachAddToCartEvents();
}

/* ADD TO CART EVENTS */
function attachAddToCartEvents() {
    const buttons = document.querySelectorAll(
        ".add-to-cart-btn:not(:disabled)"
    );

    buttons.forEach(button => {
        button.addEventListener("click", async function () {
            const productId = this.dataset.productId;

            const product = allProducts.find(item =>
                String(item.id || item.product_id) ===
                String(productId)
            );

            if (!product) return;

            if (typeof addToCart === "function") {
                await addToCart(product);

                this.innerHTML =
                    '<i class="bi bi-check2"></i> U shtua!';

                this.classList.add("added");

                setTimeout(() => {
                    if (this.isConnected) {
                        this.innerHTML =
                            '<i class="bi bi-bag-plus me-2"></i> Shto në shportë';

                        this.classList.remove("added");
                    }
                }, 1500);
            } else {
                console.error("addToCart() nuk u gjet.");
            }
        });
    });
}

/* SEARCH */
function setupSearch() {
    const searchInput = document.getElementById("search-input");
    const searchButton = document.getElementById("search-button");

    if (!searchInput) return;

    searchInput.addEventListener("input", function () {
        searchTerm = this.value.trim().toLowerCase();
        renderProducts();
    });

    if (searchButton) {
        searchButton.addEventListener("click", function () {
            searchTerm = searchInput.value.trim().toLowerCase();
            renderProducts();
        });
    }

    searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            searchTerm = this.value.trim().toLowerCase();
            renderProducts();
        }
    });
}

/* CATEGORY FILTER */
function setupCategoryFilters() {
    const categoryLinks = document.querySelectorAll(
        ".category-link[data-category]"
    );

    categoryLinks.forEach(link => {
        link.addEventListener("click", function (event) {
            event.preventDefault();

            activeCategory = this.dataset.category || "all";

            categoryLinks.forEach(item => {
                item.classList.remove("active");
            });

            this.classList.add("active");

            renderProducts();

            const productsSection =
                document.getElementById("products-section");

            if (productsSection) {
                productsSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    });
}

/* LOADING */
function showProductsLoading() {
    const container = document.getElementById("products-container");

    if (!container) return;

    container.innerHTML = `
        <div class="col-12">
            <div class="products-loading">

                <div class="spinner-border" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>

                <p>Po i përgatisim produktet për ty...</p>

            </div>
        </div>
    `;
}

/* ERROR */
function showProductsError() {
    const container = document.getElementById("products-container");

    if (!container) return;

    container.innerHTML = `
        <div class="col-12">
            <div class="products-error">

                <i class="bi bi-cloud-slash"></i>

                <h3>Produktet nuk u ngarkuan</h3>

                <p>
                    Kontrollo lidhjen dhe provo përsëri.
                </p>

                <button
                    class="retry-button"
                    id="retry-products"
                >
                    <i class="bi bi-arrow-clockwise me-1"></i>
                    Provo përsëri
                </button>

            </div>
        </div>
    `;

    const retryButton = document.getElementById("retry-products");

    if (retryButton) {
        retryButton.addEventListener("click", loadProducts);
    }
}

/* LOAD PRODUCTS FROM API */
async function loadProducts() {
    showProductsLoading();

    try {
        const response = await apiRequest("products");

        if (
            response &&
            response.data &&
            Array.isArray(response.data)
        ) {
            allProducts = response.data;
        } else if (Array.isArray(response)) {
            allProducts = response;
        } else {
            allProducts = [];
        }

        renderProducts();

    } catch (error) {
        console.error("Gabim gjatë ngarkimit të produkteve:", error);
        showProductsError();
    }
}

/* INITIALIZE */
document.addEventListener("DOMContentLoaded", function () {
    setupSearch();
    setupCategoryFilters();
    loadProducts();
});
