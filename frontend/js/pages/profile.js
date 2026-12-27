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

document.addEventListener("DOMContentLoaded", async () => {
    const ordersContainer = document.getElementById("orders-container");
    const sectionTitle = document.querySelector(".cart-section-title h2");
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const isAdmin = user.role === "admin";
    const fullName = user.full_name || user.name || "";

    if (isAdmin && sectionTitle) {
        sectionTitle.textContent = "Të gjitha porositë e klientëve";
    }

    if (fullName) {
        document.getElementById("profile-name").textContent = isAdmin
            ? `${fullName} (Administrator)`
            : fullName;
    }
    if (user.email) document.getElementById("profile-email").textContent = user.email;
    if (user.city) document.getElementById("profile-city").textContent = user.city;
    if (user.street) document.getElementById("profile-address").textContent = user.street;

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
    } catch (err) {
        ordersContainer.textContent = "";
        const errMsg = document.createElement("p");
        errMsg.className = "text-danger";
        errMsg.textContent = `Gabim gjatë ngarkimit: ${err.message}`;
        ordersContainer.appendChild(errMsg);
    }

    document.getElementById("logout-button")?.addEventListener("click", async () => {
        try {
            await apiRequest("auth/logout", { method: "POST" });
        } catch (e) {}
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        window.location.href = "login.html";
    });
});