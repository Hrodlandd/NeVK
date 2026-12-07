import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Avatar from "./Avatar";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  function submitSearch(event) {
    event.preventDefault();
    const value = query.trim();
    if (value) navigate(`/search?q=${encodeURIComponent(value)}`);
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" to="/" aria-label="NeVK — новости">
          <span className="brand-mark">N</span><span>NeVK</span>
        </Link>
        <form className="top-search" onSubmit={submitSearch} role="search">
          <span aria-hidden="true">⌕</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Поиск людей"
            aria-label="Поиск пользователей"
          />
        </form>
        <button
          className="mobile-search-button"
          type="button"
          aria-label="Открыть поиск пользователей"
          onClick={() => navigate("/search")}
        >
          ⌕
        </button>
        <div className="top-user">
          <Link className="top-user-link" to="/profile">
            <Avatar user={user} size="sm" />
            <span>{user?.firstName} {user?.lastName}</span>
          </Link>
          <button className="button button-quiet logout-button" onClick={() => logout()} type="button">
            Выйти
          </button>
        </div>
      </div>
    </header>
  );
}
