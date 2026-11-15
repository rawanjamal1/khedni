import { useState } from "react";
import "./Contact.css";

function Contact() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim() || !email.trim() || !message.trim()) {
      return;
    }

    alert("Demo only: Your message is ready!");
  }

  return (
    <main className="contact-page">
      <div className="contact-heading">
        <span>KHEDNI / CONTACT</span>
        <h1>Let's Connect.</h1>
        <p>Every journey begins with a conversation.</p>
      </div>

      <div className="contact-scene">
        <div className={`contact-envelope ${isOpen ? "opened" : ""}`}>
          <div className="envelope-back"></div>
          <div className="envelope-flap"></div>
          <div className="envelope-front"></div>
        </div>

        {!isOpen && (
          <button className="contact-open-btn" onClick={() => setIsOpen(true)}>
            Open Message ↗
          </button>
        )}

        {isOpen && (
          <form className="contact-form" onSubmit={handleSubmit}>
            <button
              type="button"
              className="contact-close-btn"
              onClick={() => setIsOpen(false)}
            >
              ✕
            </button>

            <h2>Send us a message</h2>

            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />

            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <textarea
              placeholder="How can we help?"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              required
            />

            <button type="submit" className="contact-send-btn">
              Send Message ↗
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export default Contact;
