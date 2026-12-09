import { Link } from "react-router-dom";

export default function BrandLogo({ compact = false }) {
  return (
    <Link to="/" className="nav-brand" aria-label="Khedni معك home">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M10 29c0-7 11-5 11-11 0-4 5-6 9-7" />
        <circle cx="10" cy="29" r="3" />
        <circle cx="30" cy="11" r="3" />
      </svg>
      {!compact && <span>Khedni <b lang="ar" dir="rtl">معك</b></span>}
    </Link>
  );
}
