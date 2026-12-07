import { useEffect, useRef, useState } from "react";
import { createPost } from "../api/posts";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";
import { Notice } from "./Notice";

export default function PostComposer({ onCreated }) {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef(null);

  useEffect(() => {
    if (!image) {
      setPreview("");
      return undefined;
    }
    const objectUrl = URL.createObjectURL(image);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  async function submit(event) {
    event.preventDefault();
    if (!content.trim() && !image) {
      setError("Добавьте текст или выберите фотографию.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await createPost({ content, image });
      setContent("");
      setImage(null);
      if (fileInput.current) fileInput.current.value = "";
      onCreated(response.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Не удалось опубликовать запись"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card composer" onSubmit={submit}>
      <div className="composer-row">
        <Avatar user={user} />
        <div className="composer-main">
          <div className="composer-heading">
            <strong>Новая публикация</strong>
            <span>{user?.firstName} {user?.lastName}</span>
          </div>
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Что у вас нового?"
            aria-label="Текст публикации"
            rows="4"
            maxLength="5000"
          />
        </div>
      </div>
      {preview && (
        <div className="composer-preview">
          <img src={preview} alt="Предпросмотр публикации" />
          <button type="button" className="button button-danger preview-remove" onClick={() => {
            setImage(null);
            if (fileInput.current) fileInput.current.value = "";
          }}>
            Удалить фото
          </button>
        </div>
      )}
      <Notice>{error}</Notice>
      <div className="composer-actions">
        <label className="button button-quiet file-label">
          <span aria-hidden="true">▧</span> Выбрать фотографию
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => setImage(event.target.files?.[0] || null)}
          />
        </label>
        <button className="button button-primary" disabled={busy || (!content.trim() && !image)} type="submit">
          {busy ? "Публикуем..." : "Опубликовать"}
        </button>
      </div>
    </form>
  );
}
