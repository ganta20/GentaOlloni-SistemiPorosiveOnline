function detectApiUrl() {
    const { origin, pathname } = window.location;
    const marker = "/frontend/";
    const idx = pathname.indexOf(marker);

    if (idx !== -1) {
        const projectBase = pathname.substring(0, idx);
        return `${origin}${projectBase}/backend/api`;
    }

    return `${origin}/backend/api`;
}

const API_URL = window.API_BASE_URL || detectApiUrl();
let csrfToken = null;

function showY2kToast(message, type = "pink") {
    const existing = document.getElementById("y2k-toast");
    if (existing) existing.remove();

    const isGreen = type === "green";
    const bg = isGreen ? "#eef5ee" : "#fdf0f4";
    const border = isGreen ? "#a9c5a9" : "#e8a5b8";
    const text = isGreen ? "#3d5e3d" : "#9c3d59";
    const badgeBg = isGreen ? "#7fa37f" : "#df7d98";

    const toast = document.createElement("div");
    toast.id = "y2k-toast";
    toast.style.cssText = `
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 9999;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 14px 20px;
        background: ${bg};
        color: ${text};
        border: 1.5px solid ${border};
        border-radius: 18px;
        box-shadow: 0 10px 25px rgba(223, 125, 152, 0.22);
        font-family: inherit;
        font-size: 0.95rem;
        font-weight: 600;
        max-width: 360px;
        opacity: 0;
        transform: translateY(16px);
        transition: all 0.28s ease;
    `;

    const badge = document.createElement("span");
    badge.style.cssText = `
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: ${badgeBg};
        color: #fff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    `;
    badge.textContent = "✿";

    const msgSpan = document.createElement("span");
    msgSpan.textContent = String(message ?? "");

    toast.appendChild(badge);
    toast.appendChild(msgSpan);

    document.body.appendChild(toast);
    requestAnimationFrame(() => {
        toast.style.opacity = "1";
        toast.style.transform = "translateY(0)";
    });

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(16px)";
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}

window.alert = (msg) => {
    const text = String(msg || "");
    const isError = /gabim|nuk|dësht|pamjaftuesh/i.test(text);
    showY2kToast(text, isError ? "pink" : "green");
};

async function apiRequest(endpoint, options = {}) {
    try {
        const method = String(options.method || "GET").toUpperCase();
        const headers = { "Content-Type": "application/json", ...options.headers };
        if (["POST", "PUT", "PATCH", "DELETE"].includes(method) && csrfToken) {
            headers["X-CSRF-Token"] = csrfToken;
        }
        const response = await fetch(`${API_URL}/${endpoint}`, {
            credentials: "include",
            ...options,
            headers
        });

        const contentType = response.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
            throw new Error(`API-ja ktheu përgjigje jo-JSON (HTTP ${response.status}) nga ${API_URL}. Ky host mund të mos ekzekutojë backend-in PHP.`);
        }
        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Ndodhi një gabim gjatë kërkesës."
            );
        }

        if (result?.data?.csrf_token) csrfToken = result.data.csrf_token;
        return result;

    } catch (error) {
        console.error("API Error:", error);
        throw error;
    }
}

async function getCurrentUser() {
    const result = await apiRequest("auth/me");
    if (result?.data?.csrf_token) csrfToken = result.data.csrf_token;
    return result.data;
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
            link.textContent = "";

            const avatar = document.createElement("span");
            avatar.className = "d-inline-flex align-items-center justify-content-center rounded-circle fw-bold text-white";
            avatar.style.cssText = "width: 30px; height: 30px; background-color: var(--pink-primary); font-size: 0.9rem;";
            avatar.textContent = initial;

            const nameSpan = document.createElement("span");
            nameSpan.textContent = firstName;

            link.appendChild(avatar);
            link.appendChild(nameSpan);
        }
    });
});
