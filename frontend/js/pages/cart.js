const CART_PRODUCT_IMAGES = {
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

function getCartProductImage(product) {
    if (product.image || product.image_url) {
        return product.image || product.image_url;
    }
    const id = Number(product.product_id || product.id);
    if (CART_PRODUCT_IMAGES[id]) {
        return CART_PRODUCT_IMAGES[id];
    }
    const name = (product.name || "").toLowerCase();
    if (name.includes("kufje")) return "assets/kufje me tel.png";
    if (name.includes("powerbank")) return "assets/Powerbank.png";
    if (name.includes("bluz")) return "assets/Bluze.png";
    if (name.includes("xhaket")) return "assets/Xhakete dimri.png";
    if (name.includes("llamb")) return "assets/Llambe tavoline.png";
    if (name.includes("filxhan")) return "assets/Set Filxhanesh.png";

    return "https://via.placeholder.com/120x120/fdf2f5/d96b8a?text=porosi.";
}

async function getCart() {
    const response = await apiRequest("cart");
    return response.data || [];
}

async function addToCart(product) {
    try {
        await apiRequest("cart", {
            method: "POST",
            body: JSON.stringify({
                product_id: Number(product.id),
                quantity: 1
            })
        });

        alert("Produkti u shtua në shportë!");
    } catch (error) {
        alert(error.message || "Produkti nuk mund të shtohet në shportë.");
    }
}

async function displayCart() {
    const container = document.getElementById("cart-container");
    const totalElement = document.getElementById("cart-total");
    const subtotalElement = document.getElementById("cart-subtotal");

    container.textContent = "";
    const loadingMsg = document.createElement("p");
    loadingMsg.className = "text-muted py-3";
    loadingMsg.textContent = "Duke u ngarkuar shporta...";
    container.appendChild(loadingMsg);

    if (totalElement) totalElement.textContent = "0.00 €";
    if (subtotalElement) subtotalElement.textContent = "€0.00";

    try {
        const cart = await getCart();

        if (!cart.length) {
            container.innerHTML = `
                <div class="text-center py-4">
                    <p class="text-muted mb-3">Shporta juaj është bosh.</p>
                    <a href="index.html" class="btn text-white px-4 py-2 rounded-pill" style="background-color: var(--pink-primary);">
                        Shiko produktet
                    </a>
                </div>
            `;
            if (totalElement) totalElement.textContent = "0.00 €";
            if (subtotalElement) subtotalElement.textContent = "€0.00";
            return;
        }

        let total = 0;

        container.innerHTML = cart.map(product => {
            const price = Number(product.price);
            const quantity = Number(product.quantity);
            const stock = Number(product.stock || 99);
            const productId = Number(product.product_id);
            const subtotal = price * quantity;
            const safeImage = escapeHtml(getCartProductImage(product));
            const safeName = escapeHtml(product.name);
            const safeProductId = escapeHtml(productId);

            total += subtotal;

            return `
                <div class="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 p-3 mb-3 rounded-4 border" style="background-color: #fff; border-color: #f3eaec !important; font-family: inherit;">
                    <div class="d-flex align-items-center gap-3">
                        <div style="width: 82px; height: 82px; flex-shrink: 0; border-radius: 14px; overflow: hidden; background: var(--pink-soft);">
                            <img src="${safeImage}" alt="${safeName}" class="w-100 h-100" style="object-fit: cover;">
                        </div>
                        <div>
                            <h6 class="fw-bold mb-1" style="color: var(--text-main); font-size: 1.05rem;">${safeName}</h6>
                            <div class="text-muted small mb-1">Çmimi njësi: <span class="fw-semibold" style="color: var(--text-main);">€${escapeHtml(price.toFixed(2))}</span></div>
                            <span class="badge rounded-pill px-2 py-1" style="background-color: var(--pink-soft); color: var(--pink-dark); font-weight: 600; font-size: 0.78rem;">
                                Nëntotali: €${escapeHtml(subtotal.toFixed(2))}
                            </span>
                        </div>
                    </div>

                    <div class="d-flex align-items-center justify-content-between justify-content-sm-end gap-3">
                        <div class="d-inline-flex align-items-center rounded-pill p-1" style="background-color: var(--pink-soft); border: 1px solid #f0dce2;">
                            <button type="button" class="btn btn-sm rounded-circle fw-bold d-flex align-items-center justify-content-center btn-qty-minus"
                                data-product-id="${safeProductId}" data-new-qty="${quantity - 1}"
                                style="width: 30px; height: 30px; background: #fff; color: var(--text-main); border: none;">−</button>
                            <span class="px-3 fw-bold" style="color: var(--text-main); font-size: 0.95rem;">${escapeHtml(quantity)}</span>
                            <button type="button" class="btn btn-sm rounded-circle fw-bold d-flex align-items-center justify-content-center btn-qty-plus"
                                data-product-id="${safeProductId}" data-new-qty="${quantity + 1}" data-stock="${escapeHtml(stock)}"
                                style="width: 30px; height: 30px; background: #fff; color: var(--text-main); border: none;">+</button>
                        </div>

                        <button type="button" class="btn btn-sm rounded-pill px-3 py-2 fw-semibold btn-remove-item"
                            data-product-id="${safeProductId}"
                            style="background-color: #fde8ed; color: var(--pink-dark); border: 1px solid #f7cdd8;">
                            <i class="bi bi-trash3 me-1"></i> Hiq
                        </button>
                    </div>
                </div>
            `;
        }).join("");

        container.querySelectorAll(".btn-qty-minus").forEach(btn => {
            btn.addEventListener("click", () => {
                changeQuantity(Number(btn.dataset.productId), Number(btn.dataset.newQty));
            });
        });

        container.querySelectorAll(".btn-qty-plus").forEach(btn => {
            btn.addEventListener("click", () => {
                changeQuantity(
                    Number(btn.dataset.productId),
                    Number(btn.dataset.newQty),
                    Number(btn.dataset.stock)
                );
            });
        });

        container.querySelectorAll(".btn-remove-item").forEach(btn => {
            btn.addEventListener("click", () => {
                removeProduct(Number(btn.dataset.productId));
            });
        });

        if (totalElement) totalElement.textContent = total.toFixed(2) + " €";
        if (subtotalElement) subtotalElement.textContent = "€" + total.toFixed(2);

    } catch (error) {
        container.textContent = "";
        const errMsg = document.createElement("p");
        errMsg.className = "text-danger";
        errMsg.textContent = "Nuk mund të ngarkohet shporta.";
        container.appendChild(errMsg);
        console.error(error);
    }
}

async function changeQuantity(productId, newQuantity, stock = Infinity) {
    if (newQuantity < 1) {
        await removeProduct(productId);
        return;
    }

    if (newQuantity > stock) {
        alert("Nuk ka mjaftueshëm produkte në stok!");
        return;
    }

    try {
        await apiRequest("cart", {
            method: "PUT",
            body: JSON.stringify({
                product_id: Number(productId),
                quantity: Number(newQuantity)
            })
        });

        await displayCart();

    } catch (error) {
        alert(error.message || "Sasia nuk mund të përditësohet.");
    }
}

async function removeProduct(productId) {
    try {
        await apiRequest("cart", {
            method: "DELETE",
            body: JSON.stringify({
                product_id: Number(productId)
            })
        });

        await displayCart();

    } catch (error) {
        alert(error.message || "Produkti nuk mund të largohet.");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    displayCart();

    const checkoutButton = document.getElementById("checkout-button");
    if (checkoutButton) {
        checkoutButton.addEventListener("click", () => {
            window.location.href = "checkout.html";
        });
    }

    const clearButton = document.getElementById("clear-cart");
    if (clearButton) {
        clearButton.addEventListener("click", async () => {
            try {
                await apiRequest("cart", {
                    method: "DELETE",
                    body: JSON.stringify({})
                });

                await displayCart();

            } catch (error) {
                alert(error.message || "Shporta nuk mund të zbrazet.");
            }
        });
    }
});