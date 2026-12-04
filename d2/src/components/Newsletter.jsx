function Newsletter() {
  return (
    <section>
      <h2>Sign Up for Our Daily Insider</h2>

      <form>
        <input
          type="email"
          placeholder="Enter your email"
          required
        />

        <button type="submit">Subscribe</button>
      </form>

      <p></p>
    </section>
  );
}

export default Newsletter;