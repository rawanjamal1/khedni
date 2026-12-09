export function Button({ variant = "secondary", className = "", type = "button", ...props }) {
  return <button type={type} className={`ui-button ui-button--${variant} ${className}`} {...props} />;
}

export function IconButton({ label, children, ...props }) {
  return <Button aria-label={label} variant="icon" {...props}><span aria-hidden="true">{children}</span></Button>;
}

export function SegmentedControl({ label, options, value, onChange }) {
  return (
    <div className="ui-segments" role="group" aria-label={label}>
      {options.map((option) => (
        <Button key={option} variant="segment" aria-pressed={option === value} onClick={() => onChange(option)}>
          {option}
        </Button>
      ))}
    </div>
  );
}

export function FormField({ id, label, error, children, className = "" }) {
  return (
    <div className={`ui-field ${className}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <small id={`${id}-error`} role="alert">{error}</small>}
    </div>
  );
}

export function Input({ id, error, ...props }) {
  return <input id={id} className="ui-input" aria-invalid={error ? true : undefined}
    aria-describedby={error ? `${id}-error` : undefined} {...props} />;
}

export function Select({ id, error, ...props }) {
  return <select id={id} className="ui-input" aria-invalid={error ? true : undefined}
    aria-describedby={error ? `${id}-error` : undefined} {...props} />;
}
