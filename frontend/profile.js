document.addEventListener("DOMContentLoaded", async () => {
    const ordersContainer = document.getElementById("orders-container");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (user.name) document.getElementById("profile-name").textContent = user.name;
    if (user.email) document.getElementById("profile-email").textContent = user.email;
    if (user.city) document.getElementById("profile-city").textContent = user.city;
    if (user.street) document.getElementById("profile-address").textContent = user.street;

    try {
        const res = await apiRequest("orders");
        const orders = res.data || res.orders || [];

        if (!orders.length) {
            ordersContainer.innerHTML = `<p class="text-muted">Nuk keni ende asnjë porosi të regjistruar.</p>`;
            return;
        }

        ordersContainer.innerHTML = orders.map(order => `
            <div class="summary-card mb-3">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <strong>Porosia #${order.id}</strong>
                    <span class="badge rounded-pill" style="background-color: var(--sage-soft); color: var(--sage-dark); border: 1px solid var(--sage-border);">
                        ${order.status || "Në procesim"}
                    </span>
                </div>
                <div class="d-flex justify-content-between small text-muted">
                    <span>Data: ${order.created_at || "Sot"}</span>
                    <strong style="color: var(--pink-dark);">Totali: €${Number(order.total || 0).toFixed(2)}</strong>
                </div>
            </div>
        `).join("");
    } catch (err) {
        ordersContainer.innerHTML = `<p class="text-muted">Nuk u arrit të ngarkohen porositë.</p>`;
    }

    document.getElementById("logout-button")?.addEventListener("click", () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        window.location.href = "login.html";
    });
});