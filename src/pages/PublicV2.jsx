import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import CorridorArt from "../components/CorridorArt";
import { useDemo } from "../context/demo";
import { funds } from "../domain/booking";
import { displayTime } from "../components/ride/tripFormat";
import { Button, SegmentedControl } from "../components/ui/Controls";
import "./PublicV2.css";

export function Landing() {
  const [role, setRole] = useState("Passenger");
  const [reverse, setReverse] = useState(false);
  const { state, now } = useDemo();
  const from = reverse ? "Tripoli" : "Danniyeh";
  const next = state.rides.filter((ride) => ride.from === from && Date.parse(ride.departure) > now)
    .sort((a, b) => Date.parse(a.departure) - Date.parse(b.departure))[0];
  return <main className="v2-public public-editorial">
    <section className="editorial-copy">
      <SegmentedControl label="Journey perspective" options={["Passenger", "Captain"]} value={role} onChange={setRole} />
      <h1>Different journeys.<br /><em>One road.</em></h1>
      <p>{role === "Passenger" ? "Reserve an actual seat on the road between North Lebanon’s mountain villages and the Tripoli coast." : "Share your regular drive with passengers headed the same way."}</p>
      <div className="editorial-entries">
        <Link to="/choose-role?role=passenger"><small>Passenger</small> Find a ride <span>↗</span></Link>
        <Link to="/choose-role?role=captain"><small>Captain</small> Become a driver <span>↗</span></Link>
      </div>
      {next && <p className="route-next"><span>Next departure</span> <strong>{displayTime(next.departure)}</strong> · {funds(next.fare)} per seat</p>}
    </section>
    <section className="editorial-route">
      <CorridorArt captain={role === "Captain"} />
      <div className="route-preview"><span>{reverse ? "Tripoli → Danniyeh" : "Danniyeh → Tripoli"}</span>
        <Button aria-label="Swap route direction" onClick={() => setReverse(!reverse)}>⇄</Button>
        <Link className="ui-button ui-button--primary" to={`/passenger?direction=${reverse ? "reverse" : "outbound"}`}>Browse rides</Link>
      </div>
    </section>
  </main>;
}

const stories = [
  ["The problem", "Daily commutes shouldn’t be a guessing game.", "Finding people on your route can mean waiting without knowing when a seat will open.", "Empty seats travel the same corridor every day."],
  ["The idea", "One corridor. A seat for each journey.", "See where your ride departs and reserve a seat before leaving home.", "Publish trips you already plan to make and choose how many seats to share."],
  ["The experience", "Know where you sit and when you leave.", "Choose your cabin seat, follow the booking, and keep your boarding pass close.", "Review each request and see confirmed passengers together before leaving."],
  ["The future", "A better-connected North Lebanon.", "A familiar road becomes an easier connection between neighbors.", "A shared trip can make the regular drive more worthwhile."],
];

export function CorridorStory() {
  const [role, setRole] = useState("Passenger");
  const [stop, setStop] = useState(0);
  const story = stories[stop];
  return <main className="v2-public public-editorial">
    <section className="editorial-copy">
      <div className="editorial-code">DNK ↔ TRP</div>
      <h1>One road.<br /><em>Many stories.</em></h1>
      <SegmentedControl label="Story perspective" options={["Passenger", "Captain"]} value={role} onChange={setRole} />
      <article className="story-card" key={`${role}-${stop}`}>
        <h2>{story[1]}</h2><p>{story[role === "Passenger" ? 2 : 3]}</p>
      </article>
      <Link className="ui-button ui-button--primary" to={role === "Passenger" ? "/passenger" : "/choose-role?role=captain"}>{role === "Passenger" ? "Find a ride" : "Become a driver"}</Link>
    </section>
    <section className="editorial-route">
      <CorridorArt stop={stop} captain={role === "Captain"} />
      <div className="story-stops" aria-label="Story stops">
        {stories.map(([label], index) => <Button key={label} aria-pressed={stop === index} variant={stop === index ? "primary" : "secondary"} onClick={() => setStop(index)}>{label}</Button>)}
      </div>
    </section>
  </main>;
}

export function DemoRole() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get("role") === "captain" ? "Captain" : "Passenger");
  const [mode, setMode] = useState("Sign in");
  const [name, setName] = useState("");
  function enter(event) {
    event.preventDefault();
    const identity = { role, name: name.trim() || (role === "Captain" ? "Rami Haddad" : "Maya Khoury") };
    try { localStorage.setItem("khedni-demo-identity", JSON.stringify(identity)); } catch { /* Workspace remains accessible. */ }
    navigate(role === "Captain" ? "/driver" : "/passenger");
  }
  return <main className="v2-public public-editorial auth-editorial">
    <section className="auth-art">
      <h1>Your journey<br /><em>starts here.</em></h1>
      <CorridorArt captain={role === "Captain"} />
    </section>
    <section className="auth-portal">
      <h2>{mode === "Sign in" ? "Welcome to Khedni معك" : "Create a demo profile"}</h2>
      <p>Explore with a local demo profile. Use a display name only.</p>
      <SegmentedControl label="Workspace role" options={["Passenger", "Captain"]} value={role} onChange={setRole} />
      <SegmentedControl label="Entry mode" options={["Sign in", "Create account"]} value={mode} onChange={setMode} />
      <form onSubmit={enter}>
        <label htmlFor="demo-name">Display name {mode === "Sign in" && "(optional)"}</label>
        <input id="demo-name" className="ui-input" value={name} onChange={(event) => setName(event.target.value)} maxLength={60} required={mode !== "Sign in"} />
        <Button type="submit" variant="primary">Choose {role} →</Button>
      </form>
    </section>
  </main>;
}
