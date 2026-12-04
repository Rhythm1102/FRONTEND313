import { useState } from "react";

function Newsletter() {

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubscribe = async (e) => {

    e.preventDefault();

    setMessage("Subscribing...");

    try {

      const response = await fetch("http://localhost:5000/subscribe", {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          email: email
        })
      });

      const data = await response.json();

      if (response.ok) {

        setMessage(data.message);
        setEmail("");

      } else {

        setMessage(data.message);

      }

    } catch (error) {

      console.error("Subscription error:", error);

      setMessage("Failed to connect to the server.");

    }

  };

  return (

    <section id="signup">

      <div className="signup-card">

        <h2 className="section-title">
          Sign Up for Our Daily Insider
        </h2>

        <form id="subscribeForm" onSubmit={handleSubscribe}>

          <input
            type="email"
            id="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit" className="signup-button">
            Subscribe
          </button>

        </form>

        <p id="message">
          {message}
        </p>

      </div>

    </section>

  );

}

export default Newsletter;