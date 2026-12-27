function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

async function updateOrderStatus(orderId, newStatus) {
    try {
        await apiRequest(`orders/${orderId}`, {
            method: "PATCH",
            body: JSON.stringify({ status: newStatus })
        });
        alert(`Statusi i porosisë #${orderId} u ndryshua në "${newStatus}".`);
    } catch (err) {
        alert(err.message || "Statusi nuk u përditësua.");
    }
}

async function showOrderDetails(orderId, container) {
    try {
        const response = await apiRequest(`orders/${orderId}`);
        const order = response.data;
        container.innerHTML = `<div class="border-top mt-3 pt-3"><strong>Artikujt</strong><ul class="mb-2">${(order.items || []).map(item => `<li>${escapeHtml(item.name)} — ${escapeHtml(item.quantity)} × €${escapeHtml(Number(item.unit_price).toFixed(2))}</li>`).join("")}</ul><div>Statusi i pagesës: <strong>${escapeHtml(order.payment_status || "pending")}</strong></div></div>`;
    } catch (error) { container.textContent = error.message || "Detajet nuk u ngarkuan."; }
}

async function loadFavoriteProducts() {
    const container = document.getElementById("favorites-container");
    if (!container) return;
    try {
        const result = await apiRequest("favorites");
        const products = result.data || [];
        container.innerHTML = products.length ? products.map(product => `<div class="col-6 col-md-4 col-lg-3"><article class="card h-100 p-2"><img src="${escapeHtml(product.image_url || "assets/product-placeholder.svg")}" class="card-img-top rounded-3" alt="${escapeHtml(product.name)}" style="height:150px;object-fit:cover"><div class="card-body p-2"><strong>${escapeHtml(product.name)}</strong><div>€${escapeHtml(product.price)}</div></div></article></div>`).join("") : `<p class="text-muted small">Nuk keni produkte të preferuara.</p>`;
    } catch (error) { container.textContent = "Kyçu për të parë produktet e preferuara."; }
}

let adminProductsCache = [];

function resetAdminProductForm() {
    const idEl = document.getElementById("admin-product-id");
    const nameEl = document.getElementById("admin-product-name");
    const catEl = document.getElementById("admin-product-category");
    const priceEl = document.getElementById("admin-product-price");
    const stockEl = document.getElementById("admin-product-stock");
    const discountEl = document.getElementById("admin-product-discount");
    const imageEl = document.getElementById("admin-product-image");
    const descEl = document.getElementById("admin-product-description");
    const saveBtn = document.getElementById("admin-product-save-btn");
    const cancelBtn = document.getElementById("admin-product-cancel-btn");
    const msgEl = document.getElementById("admin-product-msg");

    if (idEl) idEl.value = "";
    if (nameEl) nameEl.value = "";
    if (catEl) catEl.value = "";
    if (priceEl) priceEl.value = "";
    if (stockEl) stockEl.value = "";
    if (discountEl) discountEl.value = "0";
    if (imageEl) imageEl.value = "";
    if (descEl) descEl.value = "";
    if (saveBtn) saveBtn.innerHTML = `<i class="bi bi-check2-circle me-1"></i> Ruaj produktin`;
    if (cancelBtn) cancelBtn.classList.add("d-none");
    if (msgEl) msgEl.textContent = "";
}

async function loadAdminProducts() {
    const listEl = document.getElementById("admin-products-list");
    if (!listEl) return;

    listEl.innerHTML = `<p class="text-muted small">Po ngarkohen produktet...</p>`;

    try {
        const res = await apiRequest("products");
        adminProductsCache = res.data || [];

        if (!adminProductsCache.length) {
            listEl.innerHTML = `<p class="text-muted small">Nuk ka ende asnjë produkt.</p>`;
            return;
        }

        listEl.innerHTML = `
            <table class="table table-sm align-middle mb-0">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Emri</th>
                        <th>Kategoria</th>
                        <th>Çmimi</th>
                        <th>Stoku</th>
                        <th class="text-end">Veprime</th>
                    </tr>
                </thead>
                <tbody>
                    ${adminProductsCache.map(p => `
                        <tr>
                            <td>#${escapeHtml(p.id)}</td>
                            <td class="fw-semibold">${escapeHtml(p.name)}</td>
                            <td>${escapeHtml(p.category || p.category_id)}</td>
                            <td>€${escapeHtml(Number(p.price || 0).toFixed(2))}</td>
                            <td>${escapeHtml(p.stock)}</td>
                            <td class="text-end text-nowrap">
                                <button type="button" class="btn btn-sm rounded-pill px-3 me-1 btn-admin-edit"
                                    data-id="${escapeHtml(p.id)}"
                                    style="background: var(--sage-soft); color: var(--sage-dark); border: 1px solid var(--sage-border);">
                                    <i class="bi bi-pencil"></i> Edito
                                </button>
                                <button type="button" class="btn btn-sm rounded-pill px-3 btn-admin-delete"
                                    data-id="${escapeHtml(p.id)}"
                                    style="background: #fde8ed; color: var(--pink-dark); border: 1px solid #f7cdd8;">
                                    <i class="bi bi-trash3"></i> Fshi
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        `;

        listEl.querySelectorAll(".btn-admin-edit").forEach(btn => {
            btn.addEventListener("click", () => {
                const product = adminProductsCache.find(p => Number(p.id) === Number(btn.dataset.id));
                if (!product) return;

                document.getElementById("admin-product-id").value = product.id;
                document.getElementById("admin-product-name").value = product.name || "";
                document.getElementById("admin-product-category").value = product.category_id || "";
                document.getElementById("admin-product-price").value = product.original_price ?? product.price ?? "";
                document.getElementById("admin-product-stock").value = product.stock ?? 0;
                document.getElementById("admin-product-discount").value = product.discount_percent ?? 0;
                document.getElementById("admin-product-image").value = product.image_url || "";
                document.getElementById("admin-product-description").value = product.description || "";
                document.getElementById("admin-product-save-btn").innerHTML = `<i class="bi bi-check2-circle me-1"></i> Përditëso produktin`;
                document.getElementById("admin-product-cancel-btn").classList.remove("d-none");
                document.getElementById("admin-product-name").focus();
            });
        });

        listEl.querySelectorAll(".btn-admin-delete").forEach(btn => {
            btn.addEventListener("click", async () => {
                const productId = Number(btn.dataset.id);
                if (!confirm(`A jeni i sigurt që dëshironi ta fshini produktin #${productId}?`)) {
                    return;
                }
                try {
                    await apiRequest(`products/${productId}`, { method: "DELETE" });
                    alert("Produkti u fshi me sukses.");
                    await loadAdminProducts();
                } catch (err) {
                    alert(err.message || "Produkti nuk mund të fshihet.");
                }
            });
        });
    } catch (err) {
        listEl.textContent = "";
        const errMsg = document.createElement("p");
        errMsg.className = "text-danger small";
        errMsg.textContent = err.message || "Nuk u arrit të ngarkohen produktet.";
        listEl.appendChild(errMsg);
    }
}

function initAdminProductsPanel() {
    const section = document.getElementById("admin-products-section");
    if (!section) return;

    section.classList.remove("d-none");
    loadAdminProducts();

    document.getElementById("admin-product-reset-btn")?.addEventListener("click", resetAdminProductForm);
    document.getElementById("admin-product-cancel-btn")?.addEventListener("click", resetAdminProductForm);

    document.getElementById("admin-product-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();

        const id = document.getElementById("admin-product-id").value.trim();
        const msgEl = document.getElementById("admin-product-msg");
        const payload = {
            name: document.getElementById("admin-product-name").value.trim(),
            category_id: Number(document.getElementById("admin-product-category").value),
            price: Number(document.getElementById("admin-product-price").value),
            stock: Number(document.getElementById("admin-product-stock").value),
            discount_percent: Number(document.getElementById("admin-product-discount").value),
            image_url: document.getElementById("admin-product-image").value.trim() || null,
            description: document.getElementById("admin-product-description").value.trim() || null
        };

        try {
            if (id) {
                await apiRequest(`products/${id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload)
                });
                msgEl.style.color = "var(--sage-dark)";
                msgEl.textContent = "Produkti u përditësua me sukses!";
            } else {
                await apiRequest("products", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });
                msgEl.style.color = "var(--sage-dark)";
                msgEl.textContent = "Produkti i ri u shtua me sukses!";
            }
            resetAdminProductForm();
            await loadAdminProducts();
        } catch (err) {
            msgEl.style.color = "var(--pink-dark)";
            msgEl.textContent = err.message || "Veprimi dështoi.";
        }
    });
}

document.addEventListener("DOMContentLoaded", async () => {
    const ordersContainer = document.getElementById("orders-container");
    const sectionTitle = document.querySelector(".cart-section-title h2");
    let user;
    try {
        user = await getCurrentUser();
        localStorage.setItem("user", JSON.stringify(user));
    } catch (error) {
        localStorage.removeItem("user");
        window.location.href = "login.html";
        return;
    }
    const isAdmin = user.role === "admin";
    const fullName = user.full_name || user.name || "";

    // Inicializojmë butonin e çkyçjes menjëherë (edhe nëse përdoruesi s'ka porosi).
    document.getElementById("logout-button")?.addEventListener("click", async () => {
        try {
            await apiRequest("auth/logout", { method: "POST" });
        } catch (e) {}
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        window.location.href = "login.html";
    });

    if (isAdmin) {
        if (sectionTitle) {
            sectionTitle.textContent = "Të gjitha porositë e klientëve";
        }
        initAdminProductsPanel();
    }

    if (fullName) {
        document.getElementById("profile-name").textContent = isAdmin
            ? `${fullName} (Administrator)`
            : fullName;
    }
    if (user.email) document.getElementById("profile-email").textContent = user.email;
    if (user.city) document.getElementById("profile-city").textContent = user.city;
    if (user.street) document.getElementById("profile-address").textContent = user.street;
    if (!isAdmin) await loadFavoriteProducts();

    try {
        const res = await apiRequest("orders");
        const orders = res.data || res.orders || [];

        if (!orders.length) {
            ordersContainer.textContent = "";
            const emptyMsg = document.createElement("p");
            emptyMsg.className = "text-muted";
            emptyMsg.textContent = isAdmin
                ? "Nuk ka ende asnjë porosi nga klientët."
                : "Nuk keni ende asnjë porosi të regjistruar.";
            ordersContainer.appendChild(emptyMsg);
            return;
        }

        ordersContainer.innerHTML = orders.map(order => {
            const safeOrderId = escapeHtml(order.id);
            const safeCustomerName = escapeHtml(order.customer_name || "Klient");
            const safeCustomerEmail = escapeHtml(order.customer_email || "");
            const safeCity = escapeHtml(order.city || "—");
            const safeStreet = escapeHtml(order.street || "");
            const safePhone = escapeHtml(order.phone || "—");
            const safeStatus = escapeHtml(order.status || "Në procesim");
            const safeDate = escapeHtml(order.created_at || "Sot");
            const safeTotal = escapeHtml(Number(order.total || 0).toFixed(2));

            const clientHeader = isAdmin
                ? `<span class="ms-2 fw-normal" style="color: var(--pink-dark);">
                       &bull; <strong>${safeCustomerName}</strong>${order.city ? ` &mdash; ${safeCity}` : ""}
                   </span>`
                : "";

            const customerInfo = isAdmin
                ? `<div class="small mb-2 p-2 rounded" style="background: var(--pink-soft);">
                       <div><strong>Klienti:</strong> ${safeCustomerName} (${safeCustomerEmail})</div>
                       <div><strong>Dërgesa:</strong> ${safeCity}${order.street ? `, ${safeStreet}` : ""} &bull; <strong>Tel:</strong> ${safePhone}</div>
                   </div>`
                : "";

            const statusControl = isAdmin
                ? `<select class="form-select form-select-sm w-auto order-status-select" data-order-id="${safeOrderId}">
                       <option value="pending" ${order.status === "pending" ? "selected" : ""}>pending</option>
                       <option value="confirmed" ${order.status === "confirmed" ? "selected" : ""}>confirmed</option>
                       <option value="shipped" ${order.status === "shipped" ? "selected" : ""}>shipped</option>
                       <option value="delivered" ${order.status === "delivered" ? "selected" : ""}>delivered</option>
                       <option value="cancelled" ${order.status === "cancelled" ? "selected" : ""}>cancelled</option>
                   </select>`
                : `<span class="badge rounded-pill" style="background-color: var(--sage-soft); color: var(--sage-dark); border: 1px solid var(--sage-border);">
                       ${safeStatus}
                   </span>`;

            return `
                <div class="summary-card mb-3">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <div>
                            <strong>Porosia #${safeOrderId}</strong>
                            ${clientHeader}
                        </div>
                        ${statusControl}
                    </div>
                    ${customerInfo}
                    <div class="d-flex flex-wrap gap-2 mt-3">
                        <button type="button" class="btn btn-sm btn-outline-secondary order-details-btn" data-order-id="${safeOrderId}">Detajet e porosisë</button>
                        ${!isAdmin && order.status === "pending" ? `<button type="button" class="btn btn-sm btn-outline-danger order-cancel-btn" data-order-id="${safeOrderId}">Anulo porosinë</button>` : ""}
                    </div>
                    <div id="order-details-${safeOrderId}"></div>
                    <div class="d-flex justify-content-between small text-muted">
                        <span>Data: ${safeDate}</span>
                        <strong style="color: var(--pink-dark);">Totali: €${safeTotal}</strong>
                    </div>
                </div>
            `;
        }).join("");

        ordersContainer.querySelectorAll(".order-status-select").forEach(select => {
            select.addEventListener("change", () => {
                updateOrderStatus(Number(select.dataset.orderId), select.value);
            });
        });
        ordersContainer.querySelectorAll(".order-details-btn").forEach(button => button.addEventListener("click", () => showOrderDetails(Number(button.dataset.orderId), document.getElementById(`order-details-${button.dataset.orderId}`))));
        ordersContainer.querySelectorAll(".order-cancel-btn").forEach(button => button.addEventListener("click", async () => {
            button.disabled = true;
            try { await apiRequest(`orders/${button.dataset.orderId}`, { method: "PATCH", body: JSON.stringify({ status: "cancelled" }) }); window.location.reload(); }
            catch (error) { button.disabled = false; alert(error.message || "Porosia nuk u anulua."); }
        }));
    } catch (err) {
        ordersContainer.textContent = "";
        const errMsg = document.createElement("p");
        errMsg.className = "text-danger";
        errMsg.textContent = `Gabim gjatë ngarkimit: ${err.message}`;
        ordersContainer.appendChild(errMsg);
    }
});
