
import { useState } from "react";

function Footer() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    async function handleSubscribe(event) {
        event.preventDefault();

        setMessage("");
        setIsSuccess(false);

        if (!email.trim()) {
            setMessage+("Please enter your email address.");
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/subscribe",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email.trim()
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Subscription failed."
                );
            }

            setMessage(result.message);
            setIsSuccess(true);
            setEmail("");

        } catch (error) {
            setMessage(
                error.message ||
                "Unable to connect to the server. Please try again."
            );

        } finally {
            setIsLoading(false);
        }
    }

    return (
        <footer>
            <div className="footer-newsletter">
                <h2>SIGN UP FOR OUR DAILY INSIDER</h2>

                <form onSubmit={handleSubscribe}>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(event) =>
                            setEmail(event.target.value)
                        }
                        required
                        disabled={isLoading}
                    />

                    <button
                        type="submit"
                        disabled={isLoading}
                    >
                        {isLoading ? "Subscribing..." : "Subscribe"}
                    </button>
                </form>

                {message && (
                    <p
                        role="status"
                        aria-live="polite"
                        style={{
                            color: isSuccess ? "#90ee90" : "#ffb3b3",
                            marginTop: "10px"
                        }}
                    >
                        {message}
                    </p>
                )}
            </div>

            <div className="footer-links">
                <div>
                    <h3>Explore</h3>
                    <a href="/">Home</a>
                    <a href="#">Questions</a>
                    <a href="#">Articles</a>
                    <a href="#">Tutorials</a>
                </div>

                <div>
                    <h3>Support</h3>
                    <a href="#">FAQs</a>
                    <a href="#">Help</a>
                    <a href="#">Contact Us</a>
                </div>

                <div>
                    <h3>Stay Connected</h3>

                    <div className="social-icons">
                        <span>Facebook</span>
                        <span>Twitter</span>
                        <span>Instagram</span>
                        <span>LinkedIn</span>
                    </div>
                </div>
            </div>

            <div className="footer-bottom">
                <p>DEV@Deakin 2026</p>
                <a href="#">Privacy Policy</a>
                <a href="#">Terms</a>
                <a href="#">Code of Conduct</a>
            </div>
        </footer>
    );
}

export default Footer;

