import { useEffect, useRef, useState } from "react";
import "./About.css";

const steps = [
  {
    name: "Connect",
    title: "Your journey starts here.",
    description:
      "Tell us where you're going and when you need to leave. Khedni connects passengers and drivers heading the same way.",
  },
  {
    name: "Share",
    title: "Better rides, together.",
    description:
      "Share a ride with people traveling between Danniyeh and Tripoli. Choose the journey that works for you.",
  },
  {
    name: "Arrive",
    title: "Get there, your way.",
    description:
      "Stay connected with your ride and make every journey a little easier.",
  },
];

const roadPath = "M35 100 C85 100 80 42 170 62 S265 120 305 68";

const positions = [
  { x: 35, y: 100 },
  { x: 170, y: 62 },
  { x: 305, y: 68 },
];

function About() {
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const sectionRef = useRef(null);
  const pathRef = useRef(null);
  const [carPosition, setCarPosition] = useState({
    x: 35,
    y: 100,
    angle: 0,
  });

  useEffect(() => {
    let frameId = null;

    function updateScroll() {
      const section = sectionRef.current;
      const path = pathRef.current;

      if (!section || !path) return;

      const rect = section.getBoundingClientRect();
      const scrollDistance = section.offsetHeight - window.innerHeight;

      if (scrollDistance <= 0) return;

      const nextProgress = Math.min(1, Math.max(0, -rect.top / scrollDistance));

      const length = path.getTotalLength();
      const distance = nextProgress * length;

      const point = path.getPointAtLength(distance);
      const nextPoint = path.getPointAtLength(Math.min(length, distance + 1));
      const previousPoint = path.getPointAtLength(Math.max(0, distance - 1));

      const angle =
        (Math.atan2(
          nextPoint.y - previousPoint.y,
          nextPoint.x - previousPoint.x,
        ) *
          180) /
        Math.PI;

      setProgress(nextProgress);
      setCarPosition({
        x: point.x,
        y: point.y,
        angle,
      });

      setActiveStep(Math.min(2, Math.round(nextProgress * 2)));
    }

    function handleScroll() {
      if (frameId !== null) return;

      frameId = requestAnimationFrame(() => {
        updateScroll();
        frameId = null;
      });
    }

    updateScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);

      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
    };
  }, []);

  function goToStep(index) {
    const section = sectionRef.current;
    if (!section) return;

    const scrollDistance = section.offsetHeight - window.innerHeight;

    const targetProgress = index / (steps.length - 1);

    const targetTop =
      window.scrollY +
      section.getBoundingClientRect().top +
      targetProgress * Math.max(0, scrollDistance);

    window.scrollTo({
      top: targetTop,
      behavior: "smooth",
    });
  }

  return (
    <main className="about-scroll-section" ref={sectionRef}>
      <div className="about-page">
        <div className="about-content">
          <p className="about-eyebrow">THE IDEA BEHIND KHEDNI</p>

          <h1>
            One route. <span>More connections.</span>
          </h1>

          <p className="about-intro">
            A simpler way to travel between Danniyeh and Tripoli, together.
          </p>

          <div className="about-route">
            <svg viewBox="0 0 340 160" aria-label="Khedni journey">
              <path
                d={roadPath}
                fill="none"
                stroke="#111D2A"
                strokeWidth="38"
                strokeLinecap="round"
              />

              <path
                d={roadPath}
                fill="none"
                stroke="#304E59"
                strokeWidth="29"
                strokeLinecap="round"
              />

              <path
                ref={pathRef}
                d={roadPath}
                fill="none"
                stroke="#D5E2E6"
                strokeWidth="1.7"
                strokeDasharray="8 10"
              />

              {positions.map((position, index) => (
                <g key={index}>
                  <circle
                    cx={position.x}
                    cy={position.y}
                    r="16"
                    fill="#0D1728"
                    stroke={
                      activeStep === index
                        ? "var(--accent-color, #39F5C5)"
                        : "#7894A0"
                    }
                    strokeWidth="2"
                  />

                  <circle
                    cx={position.x}
                    cy={position.y}
                    r="5"
                    fill={
                      activeStep === index
                        ? "var(--accent-color, #39F5C5)"
                        : "#A6B9C1"
                    }
                  />
                </g>
              ))}

              <g
                transform={`translate(${carPosition.x}, ${carPosition.y}) rotate(${carPosition.angle})`}
              >
                <g transform="translate(0 -19)">
                  <rect
                    x="-17"
                    y="-10"
                    width="34"
                    height="20"
                    rx="7"
                    fill="var(--accent-color, #39F5C5)"
                  />

                  <rect
                    x="-5"
                    y="-7"
                    width="12"
                    height="14"
                    rx="3"
                    fill="#173445"
                  />
                </g>
              </g>

              {positions.map((position, index) => (
                <text
                  key={index}
                  x={position.x}
                  y={position.y + 43}
                  textAnchor="middle"
                  fill="#D9E7EB"
                  fontSize="11"
                >
                  {steps[index].name}
                </text>
              ))}
            </svg>
          </div>

          <div className="about-step-buttons">
            {steps.map((step, index) => (
              <button
                key={step.name}
                className={`about-step-button ${
                  activeStep === index ? "active" : ""
                }`}
                onClick={() => goToStep(index)}
              >
                <small>0{index + 1}</small>
                <span>{step.name}</span>
              </button>
            ))}
          </div>

          <div className="about-description">
            <p className="about-step-number">
              0{activeStep + 1} / {steps[activeStep].name.toUpperCase()}
            </p>

            <h2>{steps[activeStep].title}</h2>
            <p>{steps[activeStep].description}</p>
          </div>

          <div className="about-footer">
            <span>Danniyeh ↔ Tripoli</span>

            <button onClick={() => goToStep((activeStep + 1) % steps.length)}>
              Next stop →
            </button>
          </div>

          <div className="about-progress-track" aria-hidden="true">
            <div
              className="about-progress-fill"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>
      </div>
    </main>
  );
}

export default About;
