document.getElementById("register-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const messageEl = document.getElementById("register-message");

    const nameValue = document.getElementById("name").value.trim();
    const payload = {
        full_name: nameValue,
        name: nameValue,
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value
    };

    try {
        await apiRequest("auth/register", {
            method: "POST",
            body: JSON.stringify(payload)
        });

        messageEl.style.color = "var(--sage-dark)";
        messageEl.textContent = "Llogaria u krijua! Po kaloni te kyçja...";
        setTimeout(() => window.location.href = "login.html", 1200);
    } catch (error) {
        messageEl.style.color = "var(--pink-dark)";
        messageEl.textContent = error.message || "Regjistrimi dështoi.";
    }
});