import { useState } from "react";
import "./Contact.css";

const countries = [
  { code: "+961", name: "Lebanon", flag: "🇱🇧", length: 8 },
  { code: "+974", name: "Qatar", flag: "🇶🇦", length: 8 },
  { code: "+966", name: "Saudi Arabia", flag: "🇸🇦", length: 9 },
  { code: "+971", name: "UAE", flag: "🇦🇪", length: 9 },
  { code: "+1", name: "USA / Canada", flag: "🇺🇸", length: 10 },
  { code: "+44", name: "United Kingdom", flag: "🇬🇧", length: 10 },
];

function Contact() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [contactMethod, setContactMethod] = useState("email");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("+961");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});

  const selectedCountry = countries.find(
    (country) => country.code === countryCode,
  );

  function changeMethod(method) {
    setContactMethod(method);
    setErrors({});
  }

  function handlePhoneChange(event) {
    const numbersOnly = event.target.value.replace(/\D/g, "");
    setPhone(numbersOnly);
    setErrors((prev) => ({ ...prev, contact: "" }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = "Please enter your name.";
    }

    if (contactMethod === "email") {
      const cleanEmail = email.trim();

      const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;

      if (cleanEmail === "") {
        newErrors.contact = "Email address is required.";
      } else if (!emailRegex.test(cleanEmail)) {
        newErrors.contact = "Enter a valid email, e.g. name@gmail.com";
      }
    } else {
      if (!phone) {
        newErrors.contact = "WhatsApp number is required.";
      } else if (phone.length !== selectedCountry.length) {
        newErrors.contact = `Enter a valid ${selectedCountry.name} number (${selectedCountry.length} digits).`;
      }
    }

    if (!message.trim()) {
      newErrors.message = "Please write your message.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    alert("Demo only: Your message is ready!");
  }

  return (
    <main className="contact-page">
      <div className="contact-layout">
        <div className="contact-intro">
          <span className="contact-eyebrow">KHEDNI / CONTACT</span>

          <h1>
            Let's <span>Connect.</span>
          </h1>

          <p>
            Questions, suggestions, or just want to say hello? We're always
            happy to hear from you.
          </p>

          <div className="contact-highlights">
            <div className="contact-highlight">
              <span className="contact-highlight-icon">✦</span>
              <div>
                <strong>We're listening</strong>
                <small>Your feedback helps us move forward.</small>
              </div>
            </div>

            <div className="contact-highlight">
              <span className="contact-highlight-icon">↗</span>
              <div>
                <strong>One message away</strong>
                <small>Choose Email or WhatsApp.</small>
              </div>
            </div>
          </div>
        </div>

        <div className={`contact-scene ${isOpen ? "form-open" : ""}`}>
          <div className={`contact-envelope ${isOpen ? "opened" : ""}`}>
            <div className="envelope-back"></div>
            <div className="envelope-flap"></div>
            <div className="envelope-front"></div>
          </div>

          {!isOpen && (
            <>
              <button
                type="button"
                className="contact-open-btn"
                onClick={() => setIsOpen(true)}
              >
                Open Message ↗
              </button>

              <p className="contact-scene-caption">
                A conversation can start something great.
              </p>
            </>
          )}

          {isOpen && (
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="contact-form-header">
                <div>
                  <span className="contact-form-label">GET IN TOUCH</span>
                  <h2>Send us a message</h2>
                </div>

                <button
                  type="button"
                  className="contact-close-btn"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close form"
                >
                  ✕
                </button>
              </div>

              <div className="contact-field">
                <label htmlFor="contact-name">Your name</label>
                <input
                  id="contact-name"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setErrors((prev) => ({ ...prev, name: "" }));
                  }}
                />
                {errors.name && (
                  <small className="contact-error">{errors.name}</small>
                )}
              </div>

              <div className="contact-field">
                <label>How can we reach you?</label>

                <div className="contact-methods">
                  <button
                    type="button"
                    className={`contact-method-btn ${
                      contactMethod === "email" ? "active" : ""
                    }`}
                    onClick={() => changeMethod("email")}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="19"
                      height="19"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </svg>
                    Email
                  </button>

                  <button
                    type="button"
                    className={`contact-method-btn ${
                      contactMethod === "whatsapp" ? "active" : ""
                    }`}
                    onClick={() => changeMethod("whatsapp")}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="19"
                      height="19"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5Z" />
                      <path d="M9 8.5c.3 3 2.5 5.2 5.5 5.5l1.4-1.2 2 1c-.4 1.7-1.6 2.5-3.2 2.3-4.3-.5-7.3-3.5-7.8-7.8-.2-1.6.6-2.8 2.3-3.2l1 2L9 8.5Z" />
                    </svg>
                    WhatsApp
                  </button>
                </div>
              </div>

              <div className="contact-field">
                {contactMethod === "email" ? (
                  <>
                    <label htmlFor="contact-email">Email address</label>
                    <input
                      id="contact-email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setErrors((prev) => ({
                          ...prev,
                          contact: "",
                        }));
                      }}
                    />
                  </>
                ) : (
                  <>
                    <label htmlFor="contact-phone">WhatsApp number</label>

                    <div className="contact-phone-group">
                      <select
                        aria-label="Country code"
                        value={countryCode}
                        onChange={(event) => {
                          setCountryCode(event.target.value);
                          setPhone("");
                          setErrors((prev) => ({
                            ...prev,
                            contact: "",
                          }));
                        }}
                      >
                        {countries.map((country) => (
                          <option key={country.code} value={country.code}>
                            {country.flag} {country.code}
                          </option>
                        ))}
                      </select>

                      <input
                        id="contact-phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        placeholder="Numbers only"
                        value={phone}
                        maxLength={selectedCountry.length}
                        onChange={handlePhoneChange}
                      />
                    </div>
                  </>
                )}

                {errors.contact && (
                  <small className="contact-error">{errors.contact}</small>
                )}
              </div>

              <div className="contact-field">
                <label htmlFor="contact-message">Your message</label>
                <textarea
                  id="contact-message"
                  placeholder="How can we help?"
                  value={message}
                  onChange={(event) => {
                    setMessage(event.target.value);
                    setErrors((prev) => ({
                      ...prev,
                      message: "",
                    }));
                  }}
                />
                {errors.message && (
                  <small className="contact-error">{errors.message}</small>
                )}
              </div>

              <button type="submit" className="contact-send-btn">
                Send Message ↗
              </button>

              <p className="contact-demo-note">
                Preview mode — messages are not sent yet.
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

export default Contact;
