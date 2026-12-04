import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { db } from "./firebaseAdmin.js";
import authenticateToken from "./authMiddleware.js";

const app = express();

const PORT = process.env.PORT || 5000;


app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173"
    })
);

app.use(express.json());



app.get("/", (req, res) => {

    res.status(200).json({
        success: true,
        message: "D1 Authentication backend is running!"
    });

});



app.post("/register", async (req, res) => {

    try {

        const { name, email, password } = req.body || {};

        // Validate name
        if (typeof name !== "string" || !name.trim()) {

            return res.status(400).json({
                success: false,
                message: "Please enter your name."
            });

        }

        // Validate email
        if (typeof email !== "string" || !email.trim()) {

            return res.status(400).json({
                success: false,
                message: "Please enter your email address."
            });

        }

        // Validate password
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

        // Check whether email already exists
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

        // Create user document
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


app.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body || {};

        // Validate email
        if (typeof email !== "string" || !email.trim()) {

            return res.status(400).json({
                success: false,
                message: "Please enter your email address."
            });

        }

        // Validate password
        if (typeof password !== "string" || !password) {

            return res.status(400).json({
                success: false,
                message: "Please enter your password."
            });

        }

        const cleanEmail = email.trim().toLowerCase();

        if (!process.env.JWT_SECRET) {

            throw new Error("JWT_SECRET is not configured.");

        }

        // Find user in Firestore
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

        // Compare entered password with stored hash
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

        // Generate JWT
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
            token: token,

            user: {
                id: userDoc.id,
                name: user.name,
                email: user.email,
                subscription: user.subscription
            }

        });

    } catch (error) {

        console.error("Login error:", error);

        return res.status(500).json({

            success: false,
            message: "Unable to log in. Please try again."

        });

    }

});



app.get("/profile", authenticateToken, async (req, res) => {

    try {

        // Get user ID from verified JWT
        const userId = req.user.userId;

        // Find user in Firestore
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
                subscription: user.subscription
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



app.get("/subscription", authenticateToken, async (req, res) => {

    try {

        // Get authenticated user's ID
        const userId = req.user.userId;

        // Retrieve user document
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
            subscription: user.subscription || "Free"

        });

    } catch (error) {

        console.error("Subscription retrieval error:", error);

        return res.status(500).json({

            success: false,
            message: "Unable to retrieve subscription."

        });

    }

});



app.put("/subscription/upgrade", authenticateToken, async (req, res) => {

    try {

        const {
            fullName,
            cardNumber,
            expiry,
            cvv
        } = req.body || {};

        // Validate full name
        if (typeof fullName !== "string" || !fullName.trim()) {

            return res.status(400).json({
                success: false,
                message: "Please enter your full name."
            });

        }

        // Validate card number
        const cleanCardNumber = String(cardNumber || "").replace(/\s/g, "");

        if (!/^\d{16}$/.test(cleanCardNumber)) {

            return res.status(400).json({
                success: false,
                message: "Enter a 16-digit test card number."
            });

        }

        // Validate expiry date format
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

        // Validate CVV
        if (!/^\d{3,4}$/.test(String(cvv || ""))) {

            return res.status(400).json({
                success: false,
                message: "CVV must contain 3 or 4 digits."
            });

        }

        // Get authenticated user ID
        const userId = req.user.userId;

        const userRef = db.collection("users").doc(userId);

        // Check and update subscription using transaction
        const result = await db.runTransaction(async (transaction) => {

            const userDoc = await transaction.get(userRef);

            if (!userDoc.exists) {
                return "NOT_FOUND";
            }

            const user = userDoc.data();

            if (user.subscription === "Paid") {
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


        // Card details are not stored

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



app.post("/posts", authenticateToken, async (req, res) => {

    try {

        const {
            postType,
            title,
            description,
            abstract,
            articleText,
            tags
        } = req.body || {};

        // Validate post type
        if (!["Question", "Article"].includes(postType)) {

            return res.status(400).json({
                success: false,
                message: "Invalid post type."
            });

        }

        // Validate title
        if (typeof title !== "string" || !title.trim()) {

            return res.status(400).json({
                success: false,
                message: "Please enter a title."
            });

        }

        // Validate description for questions
        if (
            postType === "Question" &&
            (typeof description !== "string" || !description.trim())
        ) {

            return res.status(400).json({
                success: false,
                message: "Please describe your problem."
            });

        }

        // Validate article fields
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
                message: "Please complete the article fields."
            });

        }

        // Validate tags
        if (
            !Array.isArray(tags) ||
            tags.length < 1 ||
            tags.length > 3 ||
            !tags.every(tag => typeof tag === "string" && tag.trim())
        ) {

            return res.status(400).json({
                success: false,
                message: "Enter between one and three valid tags."
            });

        }

        // Get user ID from verified JWT
        const userId = req.user.userId;

        // Find authenticated user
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

        // Prepare post information
        const postData = {

            postType,
            title: title.trim(),

            description: postType === "Question"
                ? description.trim()
                : "",

            abstract: postType === "Article"
                ? abstract.trim()
                : "",

            articleText: postType === "Article"
                ? articleText.trim()
                : "",

            tags: tags.map(tag => tag.trim()),

            userId,
            authorName: user.name,
            authorEmail: user.email,

            createdAt: new Date()

        };

        // Save post in Firestore
        const postRef = await db
            .collection("posts")
            .add(postData);

        return res.status(201).json({

            success: true,
            message: "Your post has been saved successfully!",
            postId: postRef.id

        });

    } catch (error) {

        console.error("Post saving error:", error);

        return res.status(500).json({

            success: false,
            message: "Unable to save your post."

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

    console.log(`Backend running on port ${PORT}`);

});