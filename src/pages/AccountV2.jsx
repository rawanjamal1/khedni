import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDemo, demoName } from "../context/demo";
import { appearanceModes, accents, useTheme } from "../context/theme";
import { Button, SegmentedControl } from "../components/ui/Controls";
import CorridorArt from "../components/CorridorArt";

export function ProfileSettings({ role }) {
  const { state, dispatch } = useDemo();
  const { mode, accent, setMode, setAccent } = useTheme();
  const [tab, setTab] = useState("Profile");
  const [name, setName] = useState(state.profile[role]?.name ?? demoName(role));
  const [preference, setPreference] = useState(state.profile[role]?.preference ?? "");
  const [saved, setSaved] = useState(false);
  async function save(event) {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;
    await dispatch({ type: "profile", profile: { [role]: { name: cleanName, preference } } });
    try { localStorage.setItem("khedni-demo-identity", JSON.stringify({ role, name: cleanName })); } catch { /* Preferences remain in demo state. */ }
    setSaved(true);
  }
  return <main className="trip-page"><h1>Personal mobility studio</h1>
    <div className="trip-columns"><section className="trip-stack"><article className="trip-hero"><div><small>{role} demo profile</small><h2>{state.profile[role]?.name ?? demoName(role)}</h2></div><CorridorArt stop={2} /></article><section className="trip-card"><h2>Account</h2><p>This profile belongs to the local demo.</p><Link to="/choose-role" className="ui-button">Switch workspace</Link></section></section>
    <section className="trip-card trip-stack"><SegmentedControl label="Settings section" options={["Profile", "Appearance"]} value={tab} onChange={setTab} />
      {tab === "Profile" ? <form className="trip-form" onSubmit={save}><label>Display name<input className="ui-input" required maxLength={60} value={name} onChange={(event) => { setName(event.target.value); setSaved(false); }} /></label>
        <label>{role === "Captain" ? "Preferred vehicle" : "Preferred pickup"}<input className="ui-input" value={preference} maxLength={80} onChange={(event) => { setPreference(event.target.value); setSaved(false); }} /></label>
        <Button type="submit" variant="primary">Save changes</Button>{saved && <p role="status">Profile saved in this browser.</p>}</form>
        : <><h2>Appearance studio</h2><SegmentedControl label="Appearance mode" options={appearanceModes} value={mode} onChange={setMode} />
          <label>Accent<select className="ui-input" value={accent} onChange={(event) => setAccent(event.target.value)}>{accents.map(([label, color]) => <option key={color} value={color}>{label}</option>)}</select></label><p>Changes apply immediately to both workspaces.</p></>}
    </section></div>
  </main>;
}

const topics = ["Booking", "Payment", "Ride support", "Lost items", "Account", "General"];
const faq = [
  ["When is a ticket issued?", "A ticket opens after captain approval and successful simulated payment or confirmation that cash is due on ride."],
  ["Can I reserve the full cabin?", "Yes, when every passenger seat is open and no seats are held or reserved. The fare is equivalent to three seats."],
  ["Is checkout connected to a bank?", "The checkout and wallet use fictional cards and simulated funds."],
  ["Can I cancel a booking?", "Open its booking detail before departure. Eligible cancellations release any held or reserved seats."],
];

export function Support() {
  const captainSupport = useLocation().pathname === "/driver/support";
  const { state, dispatch } = useDemo();
  const [topic, setTopic] = useState("General");
  const [method, setMethod] = useState("Email");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    const message = String(data.get("message")).trim();
    const subject = String(data.get("subject")).trim();
    const reply = String(data.get("reply")).trim();
    const phone = reply.replace(/[\s()-]/g, "");
    if (!name || !message || !subject || (method === "WhatsApp" && !/^\+?\d{8,15}$/.test(phone))) {
      setNotice("Provide a name, subject, message, and a valid reply contact."); return;
    }
    const ticket = { id: `SUP-${crypto.randomUUID().slice(0, 6).toUpperCase()}`, topic, name, subject, message, bookingId: data.get("booking") };
    await dispatch({ type: "support", ticket });
    setNotice(`Request ${ticket.id} recorded in this browser. No message was sent.`);
    form.reset();
  }
  return <main className="trip-page"><div className="trip-heading"><div><p lang="ar">الدعم والمساعدة</p><h1>Corridor support center</h1></div></div>
    <div className="trip-columns"><section className="trip-card trip-stack"><h2>What can we help with?</h2><div className="trip-actions">{topics.map((item) => <Button key={item} variant={topic === item ? "primary" : "secondary"} aria-pressed={topic === item} onClick={() => setTopic(item)}>{item}</Button>)}</div>
      <form className="trip-form" onSubmit={submit}><div className="trip-fields"><label>Your name<input className="ui-input" name="name" required maxLength={60} /></label><label>Related booking<select className="ui-input" name="booking"><option value="">None</option>{state.bookings.map((item) => <option key={item.id} value={item.id}>{item.ticket ?? item.id.slice(0, 8)}</option>)}</select></label></div>
        <SegmentedControl label="Reply method" options={["Email", "WhatsApp"]} value={method} onChange={setMethod} />
        <label>{method === "Email" ? "Email address" : "WhatsApp number"}<input key={method} name="reply" className="ui-input" type={method === "Email" ? "email" : "tel"} required /></label>
        <label>Subject<input className="ui-input" name="subject" required maxLength={80} /></label><label>Your message<textarea className="ui-input" name="message" required rows={4} maxLength={400} /></label>
        <Button type="submit" variant="primary">Submit support request</Button>{notice && <p role="status">{notice}</p>}</form>
    </section><aside className="trip-stack">
      <section className="trip-card"><h2>Ticket status road</h2><CorridorArt stop={state.support.at(-1)?.status === "Resolved" ? 3 : state.support.at(-1)?.status === "Under review" ? 2 : state.support.length ? 1 : 0} />{state.support.length ? <ol className="trip-timeline">{[...state.support].reverse().map((item) => <li key={item.id}><strong>{item.id} · {item.subject}</strong><span>{item.status} · {item.topic}</span>{captainSupport && item.status !== "Resolved" && <Button onClick={() => dispatch({ type: "support_advance", id: item.id })}>{item.status === "Submitted" ? "Start demo review" : "Resolve demo ticket"}</Button>}</li>)}</ol> : <p>No support requests in this browser.</p>}</section>
      <section className="trip-card trip-stack"><h2>Corridor FAQ</h2><input className="ui-input" aria-label="Search FAQ" value={query} onChange={(event) => setQuery(event.target.value)} />{faq.filter((item) => item.join(" ").toLowerCase().includes(query.trim().toLowerCase())).map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</section>
    </aside></div>
  </main>;
}
