
const express = require("express");

const { Resend } = require("resend");



const app = express();



const resend = new Resend(process.env.RESEND_API_KEY);


app.use(express.static("."));


app.use(express.json());


app.post("/subscribe", async (req, res) => {
 
    const email = req.body.email;

    console.log("Subscriber email:", email);


    const { data, error } = await resend.emails.send({

        from: "onboarding@resend.dev",
        subject: "Welcome to Rhythm's Website!",

        html: "<h2>Welcome!</h2><p>Thank you for subscribing to my website.</p>"
    });

    if (error) {

     
        console.log(error);

        return res.status(400).json({

            message: "Email could not be sent"
        });
    }
    console.log("Email sent successfully - Status: 200", data);

    res.status(200).json({

        message: "Subscribed successfully!"
    });

});


app.listen(3000, () => {

    console.log("Server is running on port 3000");
});