function Work() {
  return (
    <section id="work" className="work-section">
      <h2 className="section-title">My Work</h2>

      <div className="project-card">
        <img
          className="project"
          src="/calc.png"
          alt="Simple Calculator"
        />

        <div className="project-details">
          <h3>Simple Calculator</h3>
          <p>
            I have created a simple calculator webpage that allows users to
            enter two numbers and perform addition, subtraction,
            multiplication, and division.
          </p>
        </div>
      </div>

      <div className="project-card">
        <img
          className="project"
          src="/ss.png"
          alt="Temperature and Light Monitoring System"
        />

        <div className="project-details">
          <h3>Temperature and Light Monitoring System</h3>
          <p>
            I created an Arduino IoT project that collects temperature and
            light data using sensors and sends the data to ThingSpeak for
            monitoring.
          </p>
        </div>
      </div>
    </section>
  );
}

export default Work;