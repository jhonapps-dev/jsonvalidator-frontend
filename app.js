const API_URL = "https://jsonvalidator.fly.dev/api/validate";

const button = document.getElementById("validateBtn");
const input = document.getElementById("jsonInput");
const result = document.getElementById("result");

button.addEventListener("click", async () => {
    // Reset UI
    result.textContent = "";
    result.className = "";
    result.style.color = "#e5e7eb";

    // Disable button while validating
    button.disabled = true;
    button.textContent = "Validating...";

    const jsonText = input.value.trim();

    // Empty input check
    if (!jsonText) {
        showError("Please insert JSON");
        resetButton();
        return;
    }

    // Client-side JSON validation
    try {
        JSON.parse(jsonText);
    } catch (e) {
        showError("Invalid JSON syntax (client-side)");
        resetButton();
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            mode: "cors",
            headers: {
                "Content-Type": "application/json",
                "X-FRONTEND-ID": "jhonapps-jsonvalidator-web-v1"
            },
            body: JSON.stringify({
                json: jsonText
            })
        });

        const data = await response.json();

        if (!response.ok) {
            showError(data.error || "Request failed");
            resetButton();
            return;
        }

        if (data.valid) {
            showSuccess("Valid JSON");
        } else {
            showError(
                `Invalid JSON\nLine: ${data.line}\nColumn: ${data.column}\n${data.message}`
            );
        }

    } catch (err) {
        console.error(err);
        showError("Network error");
    } finally {
        resetButton();
    }
});

/* ===================== UI HELPERS ===================== */

function showSuccess(message) {
    result.textContent = `✅ ${message}`;
    result.className = "success";
    result.style.color = "#4ade80";
}

function showError(message) {
    result.textContent = `❌ ${message}`;
    result.className = "error";
    result.style.color = "#f87171";
}

function resetButton() {
    button.disabled = false;
    button.textContent = "Validate JSON";
}
