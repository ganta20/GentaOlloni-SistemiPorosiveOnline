document.addEventListener("DOMContentLoaded", async () => {
    const itemsList = document.getElementById("checkout-items-list");
    const subtotalEl = document.getElementById("checkout-subtotal");
    const totalEl = document.getElementById("checkout-total");
    const checkoutForm = document.getElementById("checkout-form");
    const messageEl = document.getElementById("checkout-message");
    const submitBtn = document.getElementById("place-order-btn");

    let cartItems = [];
    let totalAmount = 0;

    // 1. Ngarko produktet e shportës nga API
    try {
        const res = await apiRequest("cart");
        cartItems = res.data || [];
    } catch (err) {
        console.error(err);
    }

    if (!cartItems.length) {
        itemsList.innerHTML = `<p class="text-muted small">Shporta është bosh.</p>`;
    } else {
        itemsList.innerHTML = cartItems.map(item => {
            const name = item.name || "Produkt";
            const qty = Number(item.quantity || 1);
            const price = Number(item.price || 0);
            totalAmount += price * qty;

            return `
                <div class="d-flex justify-content-between align-items-center mb-2 small">
                    <span>${name} <strong>x${qty}</strong></span>
                    <span>€${(price * qty).toFixed(2)}</span>
                </div>
            `;
        }).join("");
    }

    subtotalEl.textContent = `€${totalAmount.toFixed(2)}`;
    totalEl.textContent = `€${totalAmount.toFixed(2)}`;

    // 2. Dërgo adresën dhe porosinë direkt te API ("orders")
    checkoutForm?.addEventListener("submit", async (e) => {
        e.preventDefault();

        const city = document.getElementById("city").value.trim();
        const postalCode = document.getElementById("postal_code").value.trim();
        const streetRaw = document.getElementById("street").value.trim();
        const phone = document.getElementById("phone").value.trim();

        const street = postalCode ? `${streetRaw}, ${postalCode}` : streetRaw;

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Duke procesuar porosinë...";
        }

        try {
            await apiRequest("orders", {
                method: "POST",
                body: JSON.stringify({
                    street: street,
                    city: city,
                    phone: phone
                })
            });

            messageEl.style.color = "var(--sage-dark)";
            messageEl.textContent = "Porosia u krye me sukses! Po ridrejtoheni te profili...";
            setTimeout(() => {
                window.location.href = "profile.html";
            }, 1500);
        } catch (error) {
            messageEl.style.color = "var(--pink-dark)";
            messageEl.textContent = error.message || "Gabim gjatë dërgimit të porosisë.";
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = `Konfirmo porosinë <i class="bi bi-check2-circle ms-1"></i>`;
            }
        }
    });
});