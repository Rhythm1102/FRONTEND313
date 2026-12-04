import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend/.env
dotenv.config({
    path: path.join(__dirname, ".env")
});

import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { BrevoClient } from "@getbrevo/brevo";

import authenticateToken from "./authMiddleware.js";

// Import Firebase Admin AFTER loading .env
const { db, FieldValue } = await import("./firebaseAdmin.js");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173"
    })
);

app.use(express.json());

// Brevo email service
const brevo = new BrevoClient({
    apiKey: process.env.BREVO_API_KEY
});

// TEST BACKEND


app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "DEV@Deakin backend is running!"
    });
});

// USER REGISTRATION


app.post("/register", async (req, res) => {

    try {
        const { name, email, password } = req.body || {};

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter your name."
            });
        }

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter your email address."
            });
        }

        if (typeof password !== "string" || password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters."
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        const existingUser = await db
            .collection("users")
            .where("email", "==", cleanEmail)
            .limit(1)
            .get();

        if (!existingUser.empty) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const userRef = db.collection("users").doc();

        await userRef.set({
            name: cleanName,
            email: cleanEmail,
            passwordHash: hashedPassword,
            subscription: "Free",
            createdAt: new Date()
        });

        return res.status(201).json({
            success: true,
            message: "Account created successfully!"
        });

    } catch (error) {
        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create your account. Please try again."
        });
    }
});

// to log the user in

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter your email address."
            });
        }

        if (typeof password !== "string" || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter your password."
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured.");
        }

        const cleanEmail = email.trim().toLowerCase();

        const userSnapshot = await db
            .collection("users")
            .where("email", "==", cleanEmail)
            .limit(1)
            .get();

        if (userSnapshot.empty) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const userDoc = userSnapshot.docs[0];
        const user = userDoc.data();

        if (!user.passwordHash) {
            throw new Error("Password hash is missing for this user.");
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                userId: userDoc.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful!",
            token,

            user: {
                id: userDoc.id,
                name: user.name,
                email: user.email,
                subscription: user.subscription || "Free"
            }
        });

    } catch (error) {
        console.error("LOGIN ERROR DETAILS:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to log in. Please try again."
        });
    }
});

// USER PROFILE


app.get("/profile", authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;

        const userDoc = await db
            .collection("users")
            .doc(userId)
            .get();

        if (!userDoc.exists) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const user = userDoc.data();

        return res.status(200).json({
            success: true,
            message: "Profile retrieved successfully!",

            user: {
                id: userDoc.id,
                name: user.name,
                email: user.email,
                subscription: user.subscription || "Free"
            }
        });

    } catch (error) {
        console.error("Profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve profile."
        });
    }
});


// GET SUBSCRIPTION


app.get("/subscription", authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;

        const userDoc = await db
            .collection("users")
            .doc(userId)
            .get();

        if (!userDoc.exists) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            subscription: userDoc.data().subscription || "Free"
        });

    } catch (error) {
        console.error("Subscription error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve subscription."
        });
    }
});

// UPGRADE SUBSCRIPTION


app.put("/subscription/upgrade", authenticateToken, async (req, res) => {
    try {
        const { fullName, cardNumber, expiry, cvv } = req.body || {};

        if (typeof fullName !== "string" || !fullName.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter your full name."
            });
        }

        const cleanCardNumber = String(cardNumber || "").replace(/\s/g, "");

        if (!/^\d{16}$/.test(cleanCardNumber)) {
            return res.status(400).json({
                success: false,
                message: "Enter a 16-digit test card number."
            });
        }

        if (
            typeof expiry !== "string" ||
            !/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter expiry in MM/YY format."
            });
        }

        const [month, year] = expiry.split("/");

        const expiryDate = new Date(
            2000 + Number(year),
            Number(month),
            0,
            23,
            59,
            59,
            999
        );

        if (expiryDate < new Date()) {
            return res.status(400).json({
                success: false,
                message: "The card expiry date has passed."
            });
        }

        if (!/^\d{3,4}$/.test(String(cvv || ""))) {
            return res.status(400).json({
                success: false,
                message: "CVV must contain 3 or 4 digits."
            });
        }

        const userId = req.user.userId;
        const userRef = db.collection("users").doc(userId);

        const result = await db.runTransaction(async (transaction) => {
            const userDoc = await transaction.get(userRef);

            if (!userDoc.exists) return "NOT_FOUND";

            if (userDoc.data().subscription === "Paid") {
                return "ALREADY_PAID";
            }

            transaction.update(userRef, {
                name: fullName.trim(),
                subscription: "Paid",
                updatedAt: new Date()
            });

            return "UPGRADED";
        });

        if (result === "NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (result === "ALREADY_PAID") {
            return res.status(400).json({
                success: false,
                message: "You are already on the Paid plan!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Congratulations! Your plan is now Paid.",
            subscription: "Paid"
        });

    } catch (error) {
        console.error("Subscription upgrade error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to upgrade your plan. Please try again."
        });
    }
});




app.post("/api/posts", authenticateToken, async (req, res) => {
    try {
        const {
            postType,
            plan,
            title,
            description,
            abstract,
            articleText,
            tags
        } = req.body || {};

        if (!["Question", "Article"].includes(postType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid post type."
            });
        }

        if (!["Free", "Paid"].includes(plan)) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid post plan."
            });
        }

        if (
            typeof title !== "string" ||
            !title.trim() ||
            title.trim().length > 150
        ) {
            return res.status(400).json({
                success: false,
                message: "Title is required and must be under 150 characters."
            });
        }

        if (
            postType === "Question" &&
            (typeof description !== "string" || !description.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Please describe your problem."
            });
        }

        if (
            postType === "Article" &&
            (
                typeof abstract !== "string" ||
                !abstract.trim() ||
                typeof articleText !== "string" ||
                !articleText.trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide the article abstract and text."
            });
        }

        if (
            !Array.isArray(tags) ||
            tags.length < 1 ||
            tags.length > 10 ||
            tags.some(tag =>
                typeof tag !== "string" ||
                !tag.trim() ||
                tag.trim().length > 30
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter between one and three valid tags."
            });
        }

        const userId = req.user.userId;

        const userSnapshot = await db
            .collection("users")
            .doc(userId)
            .get();

        if (!userSnapshot.exists) {
            return res.status(404).json({
                success: false,
                message: "User account not found."
            });
        }

        const userData = userSnapshot.data();

        // Free users cannot create Paid posts
        if (plan === "Paid" && userData.subscription !== "Paid") {
            return res.status(403).json({
                success: false,
                message: "Upgrade to Paid to create a Paid post."
            });
        }

        const postData = {
            postType,
            plan,
            title: title.trim(),

            description:
                postType === "Question" ? description.trim() : "",

            abstract:
                postType === "Article" ? abstract.trim() : "",

            articleText:
                postType === "Article" ? articleText.trim() : "",

            tags: tags.map(tag => tag.trim()),

            userId,
            authorName: userData.name || req.user.email,
            authorEmail: userData.email || req.user.email || "",

            createdAt: FieldValue.serverTimestamp()
        };

        const postRef = await db.collection("posts").add(postData);

        return res.status(201).json({
            success: true,
            message: "Post created successfully.",
            postId: postRef.id
        });

    } catch (error) {
        console.error("Post creation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create your post."
        });
    }
});



app.get("/api/posts", async (req, res) => {
    try {
        let subscription = "Free";
        let currentUser = null;

        const authHeader = req.headers.authorization;

        // Visitors are treated as Free users
        if (authHeader) {
            if (!authHeader.startsWith("Bearer ")) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid authentication header."
                });
            }

            const token = authHeader.split(" ")[1];

            try {
                currentUser = jwt.verify(
                    token,
                    process.env.JWT_SECRET
                );

            } catch (error) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid or expired login. Please log in again."
                });
            }

            const userSnapshot = await db
                .collection("users")
                .doc(currentUser.userId)
                .get();

            if (!userSnapshot.exists) {
                return res.status(401).json({
                    success: false,
                    message: "User account not found."
                });
            }

            subscription =
                userSnapshot.data().subscription === "Paid"
                    ? "Paid"
                    : "Free";
        }

        // Fetch posts from Firestore
        const postsSnapshot = await db.collection("posts").get();

        let posts = postsSnapshot.docs.map(document => {
            const data = document.data();

            return {
                id: document.id,
                ...data,
                createdAt: data.createdAt
                    ? data.createdAt.toDate().toISOString()
                    : null
            };
        });

        // Free users only see Free posts
        if (subscription === "Free") {
            posts = posts.filter(post => post.plan === "Free");
        }

        // Filter by type
        if (req.query.type) {
            posts = posts.filter(
                post => post.postType === req.query.type
            );
        }

        // Filter by plan
        if (req.query.plan) {
            posts = posts.filter(
                post => post.plan === req.query.plan
            );
        }

        // Filter by tag
        if (req.query.tag) {
            const selectedTag = req.query.tag.toLowerCase();

            posts = posts.filter(post =>
                Array.isArray(post.tags) &&
                post.tags.some(
                    tag => tag.toLowerCase() === selectedTag
                )
            );
        }

        // Newest posts first
        posts.sort((a, b) =>
            new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );

        return res.status(200).json({
            success: true,
            subscription,
            count: posts.length,
            posts
        });

    } catch (error) {
        console.error("Fetch posts error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch posts."
        });
    }
});


app.post("/subscribe", async (req, res) => {
    try {
        const { email } = req.body || {};

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter your email address."
            });
        }

        const cleanEmail = email.trim();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (
            !process.env.BREVO_API_KEY ||
            !process.env.BREVO_SENDER_EMAIL
        ) {
            return res.status(500).json({
                success: false,
                message: "Email service is not configured."
            });
        }

        await brevo.transactionalEmails.sendTransacEmail({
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

        return res.status(200).json({
            success: true,
            message: "Subscription successful!"
        });

    } catch (error) {
        console.error("Brevo error:", error.message || error);

        return res.status(502).json({
            success: false,
            message: "Unable to send your email. Please try again later."
        });
    }
});



app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Endpoint not found."
    });
});


app.listen(PORT, () => {
    console.log(`DEV@Deakin backend running on port ${PORT}`);
});