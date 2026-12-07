export function Notice({ children, tone = "error" }) {
  if (!children) return null;
  return <div className={`notice notice-${tone}`} role={tone === "error" ? "alert" : "status"}>{children}</div>;
}

export function Loading({ label = "Загружаем..." }) {
  return <div className="loading" role="status"><span className="spinner" />{label}</div>;
}

export function EmptyState({ children }) {
  return <div className="empty-state">{children}</div>;
}
