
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

    container.innerHTML = "Duke u ngarkuar shporta...";
    totalElement.textContent = "0.00 €";

    try {
        const cart = await getCart();

        container.innerHTML = "";

        if (!cart.length) {
            container.textContent = "Shporta juaj është bosh.";
            totalElement.textContent = "0.00 €";
            return;
        }

        let total = 0;

        cart.forEach(product => {
            const price = Number(product.price);
            const quantity = Number(product.quantity);
            const stock = Number(product.stock);
            const productId = Number(product.product_id);
            const subtotal = price * quantity;

            total += subtotal;

            const item = document.createElement("div");
            item.className = "product-card mb-3";

            const name = document.createElement("h5");
            name.textContent = product.name;

            const priceElement = document.createElement("p");
            priceElement.textContent = `Çmimi: ${price.toFixed(2)} €`;

            const quantityElement = document.createElement("p");
            quantityElement.textContent = `Sasia: ${quantity}`;

            const subtotalElement = document.createElement("p");
            subtotalElement.textContent = `Nëntotali: ${subtotal.toFixed(2)} €`;

            const decrease = document.createElement("button");
            decrease.className = "btn btn-secondary me-2";
            decrease.textContent = "-";
            decrease.onclick = () => changeQuantity(productId, quantity - 1);

            const increase = document.createElement("button");
            increase.className = "btn btn-secondary me-2";
            increase.textContent = "+";
            increase.onclick = () => changeQuantity(productId, quantity + 1, stock);

            const remove = document.createElement("button");
            remove.className = "btn btn-danger";
            remove.textContent = "Hiq";
            remove.onclick = () => removeProduct(productId);

            item.append(
                name,
                priceElement,
                quantityElement,
                subtotalElement,
                decrease,
                increase,
                remove
            );

            container.appendChild(item);
        });

        totalElement.textContent = total.toFixed(2) + " €";

    } catch (error) {
        container.innerHTML = "Nuk mund të ngarkohet shporta.";
        console.error(error);
    }
}

async function changeQuantity(productId, newQuantity, stock = Infinity) {
    if (newQuantity < 1) return;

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
