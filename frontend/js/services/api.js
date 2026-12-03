const API_URL = "http://localhost/GentaOlloni-SistemiPorosiveOnline/backend/api";

async function apiRequest(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_URL}/${endpoint}`, {
            credentials: "include",
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...options.headers
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Ndodhi një gabim gjatë kërkesës."
            );
        }

        return result;

    } catch (error) {
        console.error("API Error:", error);
        throw error;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const displayName = user ? (user.full_name || user.name || "") : "";
    if (!displayName) return;

    const initial = displayName.trim().charAt(0).toUpperCase();
    const firstName = displayName.trim().split(" ")[0];

    document.querySelectorAll(".header-actions a").forEach(link => {
        const href = link.getAttribute("href") || "";
        if (href.includes("login.html") || href.includes("profile.html")) {
            link.setAttribute("href", "profile.html");
            link.innerHTML = `
                <span class="d-inline-flex align-items-center justify-content-center rounded-circle fw-bold text-white"
                      style="width: 30px; height: 30px; background-color: var(--pink-primary); font-size: 0.9rem;">
                    ${initial}
                </span>
                <span>${firstName}</span>
            `;
        }
    });
});