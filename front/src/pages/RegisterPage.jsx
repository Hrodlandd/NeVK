import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Notice } from "../components/Notice";
import { EMAIL_PATTERN } from "../utils/validation";

const initialForm = { firstName: "", lastName: "", email: "", password: "" };

export default function RegisterPage() {
  const { user, signUp, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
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
    if (form.password.length < 8) {
      setError("Пароль должен содержать не менее 8 символов.");
      return;
    }
    if (!EMAIL_PATTERN.test(form.email.trim())) {
      setError("Введите email в правильном формате, например name@example.com.");
      return;
    }
    setBusy(true);
    try {
      await signUp({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Не удалось создать аккаунт"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <Link to="/" className="brand auth-brand"><span className="brand-mark">N</span><span>NeVK</span></Link>
      <section className="card auth-card">
        <h1>Создать аккаунт</h1>
        <p className="muted">Присоединяйтесь к NeVK</p>
        <form className="form-stack" onSubmit={submit}>
          <label>Имя
            <input autoComplete="given-name" name="firstName" value={form.firstName} onChange={update} maxLength="100" required />
          </label>
          <label>Фамилия
            <input autoComplete="family-name" name="lastName" value={form.lastName} onChange={update} maxLength="100" required />
          </label>
          <label>Email
            <input autoComplete="email" autoCapitalize="none" spellCheck="false" name="email" type="email" pattern={EMAIL_PATTERN.source} title="Введите адрес в формате name@example.com" maxLength="254" value={form.email} onChange={update} required />
          </label>
          <label>Пароль
            <input autoComplete="new-password" name="password" type="password" value={form.password} onChange={update} minLength="8" maxLength="72" aria-describedby="password-requirement" required />
            <small id="password-requirement" className="field-hint">От 8 до 72 символов.</small>
          </label>
          <Notice>{error}</Notice>
          <button className="button button-primary button-wide" type="submit" disabled={busy}>
            {busy ? "Создаём аккаунт..." : "Зарегистрироваться"}
          </button>
        </form>
        <p className="auth-switch">Уже есть аккаунт? <Link to="/login">Войти</Link></p>
      </section>
    </main>
  );
}
