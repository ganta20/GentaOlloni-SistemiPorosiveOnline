const CART_PRODUCT_IMAGES = {
    1: "assets/kufje me tel.png",
    2: "assets/Powerbank.png",
    3: "assets/Bluze.png",
    4: "assets/Xhakete dimri.png",
    5: "assets/Llambe tavoline.png",
    6: "assets/Set Filxhanesh.png"
};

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

    container.innerHTML = `<p class="text-muted py-3">Duke u ngarkuar shporta...</p>`;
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
            const image = getCartProductImage(product);

            total += subtotal;

            return `
                <div class="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 p-3 mb-3 rounded-4 border" style="background-color: #fff; border-color: #f3eaec !important; font-family: inherit;">
                    <div class="d-flex align-items-center gap-3">
                        <div style="width: 82px; height: 82px; flex-shrink: 0; border-radius: 14px; overflow: hidden; background: var(--pink-soft);">
                            <img src="${image}" alt="${product.name}" class="w-100 h-100" style="object-fit: cover;">
                        </div>
                        <div>
                            <h6 class="fw-bold mb-1" style="color: var(--text-main); font-size: 1.05rem;">${product.name}</h6>
                            <div class="text-muted small mb-1">Çmimi njësi: <span class="fw-semibold" style="color: var(--text-main);">€${price.toFixed(2)}</span></div>
                            <span class="badge rounded-pill px-2 py-1" style="background-color: var(--pink-soft); color: var(--pink-dark); font-weight: 600; font-size: 0.78rem;">
                                Nëntotali: €${subtotal.toFixed(2)}
                            </span>
                        </div>
                    </div>

                    <div class="d-flex align-items-center justify-content-between justify-content-sm-end gap-3">
                        <div class="d-inline-flex align-items-center rounded-pill p-1" style="background-color: var(--pink-soft); border: 1px solid #f0dce2;">
                            <button type="button" class="btn btn-sm rounded-circle fw-bold d-flex align-items-center justify-content-center"
                                style="width: 30px; height: 30px; background: #fff; color: var(--text-main); border: none;"
                                onclick="changeQuantity(${productId}, ${quantity - 1})">−</button>
                            <span class="px-3 fw-bold" style="color: var(--text-main); font-size: 0.95rem;">${quantity}</span>
                            <button type="button" class="btn btn-sm rounded-circle fw-bold d-flex align-items-center justify-content-center"
                                style="width: 30px; height: 30px; background: #fff; color: var(--text-main); border: none;"
                                onclick="changeQuantity(${productId}, ${quantity + 1}, ${stock})">+</button>
                        </div>

                        <button type="button" class="btn btn-sm rounded-pill px-3 py-2 fw-semibold"
                            style="background-color: #fde8ed; color: var(--pink-dark); border: 1px solid #f7cdd8;"
                            onclick="removeProduct(${productId})">
                            <i class="bi bi-trash3 me-1"></i> Hiq
                        </button>
                    </div>
                </div>
            `;
        }).join("");

        if (totalElement) totalElement.textContent = total.toFixed(2) + " €";
        if (subtotalElement) subtotalElement.textContent = "€" + total.toFixed(2);

    } catch (error) {
        container.innerHTML = `<p class="text-danger">Nuk mund të ngarkohet shporta.</p>`;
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