import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Notice } from "../components/Notice";
import { EMAIL_PATTERN } from "../utils/validation";

export default function LoginPage() {
  const { user, signIn, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading) return null;
  if (user) return <Navigate to="/" replace />;

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!form.email.trim() || !form.password) {
      setError("Введите email и пароль.");
      return;
    }
    if (!EMAIL_PATTERN.test(form.email.trim())) {
      setError("Введите email в правильном формате, например name@example.com.");
      return;
    }
    setBusy(true);
    try {
      await signIn({ email: form.email.trim(), password: form.password });
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Не удалось войти"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <Link to="/" className="brand auth-brand"><span className="brand-mark">N</span><span>NeVK</span></Link>
      <section className="card auth-card">
        <h1>С возвращением</h1>
        <p className="muted">Войдите, чтобы продолжить общение</p>
        <form className="form-stack" onSubmit={submit}>
          <label>Email
            <input autoComplete="email" autoCapitalize="none" spellCheck="false" name="email" type="email" pattern={EMAIL_PATTERN.source} title="Введите адрес в формате name@example.com" maxLength="254" value={form.email} onChange={update} required />
          </label>
          <label>Пароль
            <input autoComplete="current-password" name="password" type="password" value={form.password} onChange={update} required />
          </label>
          <Notice>{error}</Notice>
          <button className="button button-primary button-wide" type="submit" disabled={busy}>
            {busy ? "Входим..." : "Войти"}
          </button>
        </form>
        <p className="auth-switch">Ещё нет аккаунта? <Link to="/register">Зарегистрироваться</Link></p>
      </section>
    </main>
  );
}
