import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Новости", icon: "◫", end: true },
  { to: "/profile", label: "Моя страница", icon: "◉" },
  { to: "/messages", label: "Сообщения", icon: "▱" },
  { to: "/friends", label: "Друзья", icon: "♧" },
  { to: "/search", label: "Поиск людей", icon: "⌕" },
];

export default function Sidebar() {
  return (
    <nav className="sidebar" aria-label="Основная навигация">
      {links.map(({ to, label, icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
          <span className="nav-icon" aria-hidden="true">{icon}</span><span>{label}</span>
        </NavLink>
      ))}
      <span className="sidebar-footer">NeVK © 2026</span>
    </nav>
  );
}
