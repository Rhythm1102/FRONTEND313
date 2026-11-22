function Footer() {
  return (
    <footer>
      <div className="footer-newsletter">
        <h2>SIGN UP FOR OUR DAILY INSIDER</h2>

        <form>
          <input
            type="email"
            placeholder="Enter your email"
          />
          <button type="submit">Subscribe</button>
        </form>
      </div>

      <div className="footer-links">
        <div>
          <h3>Explore</h3>
          <a href="#">Home</a>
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