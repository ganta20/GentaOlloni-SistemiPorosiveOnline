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
            ordersContainer.innerHTML = `<p class="text-muted">${
                isAdmin ? "Nuk ka ende asnjë porosi nga klientët." : "Nuk keni ende asnjë porosi të regjistruar."
            }</p>`;
            return;
        }

        ordersContainer.innerHTML = orders.map(order => {
            const clientHeader = isAdmin
                ? `<span class="ms-2 fw-normal" style="color: var(--pink-dark);">
                       &bull; <strong>${order.customer_name || "Klient"}</strong>${order.city ? ` &mdash; ${order.city}` : ""}
                   </span>`
                : "";

            const customerInfo = isAdmin
                ? `<div class="small mb-2 p-2 rounded" style="background: var(--pink-soft);">
                       <div><strong>Klienti:</strong> ${order.customer_name || "Klient"} (${order.customer_email || ""})</div>
                       <div><strong>Dërgesa:</strong> ${order.city || "—"}${order.street ? `, ${order.street}` : ""} &bull; <strong>Tel:</strong> ${order.phone || "—"}</div>
                   </div>`
                : "";

            const statusControl = isAdmin
                ? `<select class="form-select form-select-sm w-auto" onchange="updateOrderStatus(${order.id}, this.value)">
                       <option value="pending" ${order.status === "pending" ? "selected" : ""}>pending</option>
                       <option value="confirmed" ${order.status === "confirmed" ? "selected" : ""}>confirmed</option>
                       <option value="shipped" ${order.status === "shipped" ? "selected" : ""}>shipped</option>
                       <option value="delivered" ${order.status === "delivered" ? "selected" : ""}>delivered</option>
                       <option value="cancelled" ${order.status === "cancelled" ? "selected" : ""}>cancelled</option>
                   </select>`
                : `<span class="badge rounded-pill" style="background-color: var(--sage-soft); color: var(--sage-dark); border: 1px solid var(--sage-border);">
                       ${order.status || "Në procesim"}
                   </span>`;

            return `
                <div class="summary-card mb-3">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <div>
                            <strong>Porosia #${order.id}</strong>
                            ${clientHeader}
                        </div>
                        ${statusControl}
                    </div>
                    ${customerInfo}
                    <div class="d-flex justify-content-between small text-muted">
                        <span>Data: ${order.created_at || "Sot"}</span>
                        <strong style="color: var(--pink-dark);">Totali: €${Number(order.total || 0).toFixed(2)}</strong>
                    </div>
                </div>
            `;
        }).join("");
    } catch (err) {
        ordersContainer.innerHTML = `<p class="text-danger">Gabim gjatë ngarkimit: ${err.message}</p>`;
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