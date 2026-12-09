import { Link } from "react-router-dom";

export function Card({ children, className = "" }) {
  return <div className={`ui-card ${className}`}>{children}</div>;
}

export function Badge({ children, tone = "neutral" }) {
  return <span className={`ui-badge ui-badge--${tone}`}>{children}</span>;
}

const statusTones = {
  confirmed: "success", completed: "success", pending: "warning", cash_due: "warning",
  awaiting_payment: "info", cancelled: "error", rejected: "error", expired: "error",
};

export function StatusBadge({ status, children }) {
  return <Badge tone={Object.hasOwn(statusTones, status) ? statusTones[status] : "neutral"}>{children ?? status}</Badge>;
}

export function PageHeader({ title, actions }) {
  return <header className="ui-page-header"><h1>{title}</h1><div>{actions}</div></header>;
}

export function EmptyState({ title, detail, to, action }) {
  return (
    <Card className="ui-empty">
      <h2>{title}</h2>
      {detail && <p>{detail}</p>}
      {to && <Link className="ui-button ui-button--primary" to={to}>{action}</Link>}
    </Card>
  );
}

export function LoadingState({ children }) {
  return <span role="status">{children}</span>;
}

export function ErrorState({ children, className }) {
  return <p className={className} role="alert">{children}</p>;
}
