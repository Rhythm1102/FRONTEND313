
import "dotenv/config";
import express from "express";
import cors from "cors";
import { BrevoClient } from "@getbrevo/brevo";

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Brevo
const brevo = new BrevoClient({
    apiKey: process.env.BREVO_API_KEY
});

// Allow requests from the React frontend
app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173"
    })
);

app.use(express.json());

// Test the backend
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "P5 Newsletter backend is running!"
    });
});

// Handle newsletter subscriptions
app.post("/subscribe", async (req, res) => {
    try {
        const { email } = req.body || {};

        // Check whether the email was provided
        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter your email address."
            });
        }

        const cleanEmail = email.trim();

        // Validate email format
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        // Check configuration
        if (
            !process.env.BREVO_API_KEY ||
            !process.env.BREVO_SENDER_EMAIL
        ) {
            console.error("Brevo configuration is missing.");

            return res.status(500).json({
                success: false,
                message: "Email service is not configured."
            });
        }

        // Send the welcome email
        const result = await brevo.transactionalEmails.sendTransacEmail({
            sender: {
                name: "DEV@Deakin",
                email: process.env.BREVO_SENDER_EMAIL
            },
            to: [{ email: cleanEmail }],
            subject: "Welcome to DEV@Deakin Newsletter!",
            textContent:
                "Thank you for subscribing to DEV@Deakin Newsletter!",
            htmlContent: `
                <h2>Welcome to DEV@Deakin!</h2>
                <p>Thank you for subscribing to our newsletter.</p>
                <p>Stay connected for the latest tutorials and articles.</p>
            `
        });

        // Log the successful API result
        console.log("Brevo API request successful.");
        console.log("Brevo message ID:", result.messageId);

        return res.status(200).json({
            success: true,
            message: "Subscription successful! Your email request was accepted."
        });

    } catch (error) {
        console.error(
            "Brevo API error:",
            error.statusCode || "",
            error.message || error
        );

        return res.status(502).json({
            success: false,
            message: "Unable to send your email. Please try again later."
        });
    }
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Endpoint not found."
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`P5 Newsletter backend running on port ${PORT}`);
});
