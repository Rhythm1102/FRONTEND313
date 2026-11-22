function Work() {
  return (
    <section id="work">
      <h2>My Work</h2>

      <h3>Simple Calculator</h3>

      <img
        className="project"
        src="/calc.png"
        alt="Simple Calculator"
      />

      <p>
        I have created a simple calculator webpage that allows users to enter
        two numbers and perform addition, subtraction, multiplication, and
        division.
      </p>

      <h3>Temperature and Light Monitoring System</h3>

      <img
        className="project"
        src="/ss.png"
        alt="Temperature and Light Monitoring System"
      />

      <p>
        I created an Arduino IoT project that collects temperature and light
        data using sensors and sends the data to ThingSpeak for monitoring.
      </p>
    </section>
  );
}

export default Work;