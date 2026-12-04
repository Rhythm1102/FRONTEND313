
const form = document.getElementById("subscribeForm");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const message = document.getElementById("message");
    const button = form.querySelector("button");

    message.textContent = "Subscribing...";
    message.className = "";
    button.disabled = true;

    try {
        const response = await fetch("/subscribe", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email: email })
        });

        const result = await response.json();

        message.textContent = result.message;

        if (response.ok) {
            message.className = "success";
            form.reset();
        } else {
            message.className = "error";
            console.error("Subscription failed:", result);
        }

    } catch (error) {
        message.textContent = "Could not connect to the server. Please try again.";
        message.className = "error";
        console.error("Request error:", error);

    } finally {
        button.disabled = false;
    }
});

