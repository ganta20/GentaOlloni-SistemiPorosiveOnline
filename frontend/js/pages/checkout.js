function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

document.addEventListener("DOMContentLoaded", async () => {
    const itemsList = document.getElementById("checkout-items-list");
    const subtotalEl = document.getElementById("checkout-subtotal");
    const totalEl = document.getElementById("checkout-total");
    const checkoutForm = document.getElementById("checkout-form");
    const messageEl = document.getElementById("checkout-message");
    const submitBtn = document.getElementById("place-order-btn");
    const cardDetailsEl = document.getElementById("card-details");
    const paymentRadios = document.querySelectorAll('input[name="payment_method"]');

    try {
        const user = await getCurrentUser();
        localStorage.setItem("user", JSON.stringify(user));
    } catch (error) {
        localStorage.removeItem("user");
        window.location.href = "login.html";
        return;
    }

    const addressSelect = document.getElementById("saved-address");
    let savedAddresses = [];
    try {
        const addressResult = await apiRequest("addresses");
        savedAddresses = addressResult.data || [];
        addressSelect.innerHTML += savedAddresses.map(address => `<option value="${escapeHtml(address.id)}">${escapeHtml(address.street)}, ${escapeHtml(address.city)} (${escapeHtml(address.postal_code)})</option>`).join("");
        if (savedAddresses.length) addressSelect.value = String(savedAddresses[0].id);
    } catch (error) { console.warn("Adresat e ruajtura nuk u ngarkuan", error); }
    const addressFields = ["city", "postal_code", "street", "phone"].map(id => document.getElementById(id));
    const updateAddressFields = () => {
        const address = savedAddresses.find(item => String(item.id) === addressSelect.value);
        addressFields.forEach(field => { field.closest(".col-12, .col-md-6").classList.toggle("d-none", !!address); field.required = !address; });
        if (address) {
            document.getElementById("city").value = address.city;
            document.getElementById("postal_code").value = address.postal_code;
            document.getElementById("street").value = address.street;
            document.getElementById("phone").value = address.phone;
        }
    };
    addressSelect.addEventListener("change", updateAddressFields);
    updateAddressFields();

    // Shfaq / fsheh fushat e kartelës sipas metodës së zgjedhur
    paymentRadios.forEach(radio => {
        radio.addEventListener("change", () => {
            if (!cardDetailsEl) return;
            const isCard = radio.value === "card" && radio.checked;
            cardDetailsEl.classList.toggle("d-none", !isCard);
        });
    });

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
        if (submitBtn) submitBtn.disabled = true;
        checkoutForm?.querySelectorAll("input, select, button").forEach(control => { if (control.id !== "place-order-btn") control.disabled = true; });
        return;
    } else {
        itemsList.innerHTML = cartItems.map(item => {
            const safeName = escapeHtml(item.name || "Produkt");
            const qty = Number(item.quantity || 1);
            const price = Number(item.price || 0);
            totalAmount += price * qty;

            return `
                <div class="d-flex justify-content-between align-items-center mb-2 small">
                    <span>${safeName} <strong>x${escapeHtml(qty)}</strong></span>
                    <span>€${escapeHtml((price * qty).toFixed(2))}</span>
                </div>
            `;
        }).join("");
    }

    subtotalEl.textContent = `€${totalAmount.toFixed(2)}`;
    totalEl.textContent = `€${totalAmount.toFixed(2)}`;

    // 2. Dërgo adresën, metodën e pagesës dhe porosinë te API ("orders")
    checkoutForm?.addEventListener("submit", async (e) => {
        e.preventDefault();

        const city = document.getElementById("city").value.trim();
        const postalCode = document.getElementById("postal_code").value.trim();
        const streetRaw = document.getElementById("street").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const selectedPayment = document.querySelector('input[name="payment_method"]:checked')?.value || "cash_on_delivery";

        if (selectedPayment === "card") {
            const cardNumber = (document.getElementById("card_number")?.value || "").replace(/\s+/g, "");
            const cardExpiry = (document.getElementById("card_expiry")?.value || "").trim();
            const cardCvv = (document.getElementById("card_cvv")?.value || "").trim();

            if (!/^\d{13,19}$/.test(cardNumber)) {
                messageEl.style.color = "var(--pink-dark)";
                messageEl.textContent = "Ju lutem vendosni një numër të vlefshëm kartele (13–19 shifra).";
                return;
            }
            if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
                messageEl.style.color = "var(--pink-dark)";
                messageEl.textContent = "Data e skadimit duhet të jetë në formatin MM/YY.";
                return;
            }
            if (!/^\d{3,4}$/.test(cardCvv)) {
                messageEl.style.color = "var(--pink-dark)";
                messageEl.textContent = "CVV duhet të ketë 3 ose 4 shifra.";
                return;
            }
        }

        const addressId = addressSelect.value;

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Duke procesuar porosinë...";
        }

        try {
            await apiRequest("orders", {
                method: "POST",
                body: JSON.stringify({
                    ...(addressId ? { address_id: Number(addressId) } : { street: streetRaw, city, postal_code: postalCode, phone }),
                    payment_method: selectedPayment
                })
            });

            messageEl.style.color = "var(--sage-dark)";
            messageEl.textContent = selectedPayment === "card"
                ? "Pagesa me kartelë u simulua dhe porosia u krye me sukses! Po ridrejtoheni..."
                : "Porosia u krye me sukses! Po ridrejtoheni te profili...";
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
