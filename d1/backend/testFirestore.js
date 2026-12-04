import { db } from "./firebaseAdmin.js";

async function testFirestore() {
    try {
        // Create a temporary test document
        const testRef = db.collection("backend_test").doc("connection_test");

        await testRef.set({
            message: "Firebase Admin connection successful",
            createdAt: new Date()
        });

        console.log("Document successfully written to Firestore!");

        // Read the test document
        const document = await testRef.get();

        console.log("Document data:", document.data());

        // Delete the temporary test document
        await testRef.delete();

        console.log("Test document deleted successfully!");

    } catch (error) {
        console.error("Firestore test failed:", error);
    }
}

testFirestore();