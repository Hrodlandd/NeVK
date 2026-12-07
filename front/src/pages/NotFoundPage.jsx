import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="auth-page">
      <section className="card not-found">
        <span className="not-found-code">404</span>
        <h1>Такой страницы нет</h1>
        <p className="muted">Возможно, ссылка устарела или адрес введён неверно.</p>
        <Link className="button button-primary" to="/">На главную</Link>
      </section>
    </main>
  );
}
