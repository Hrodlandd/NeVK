import { useState } from "react";
import { addComment, deleteComment, deletePost, getComments, likePost, unlikePost } from "../api/posts";
import { getErrorMessage, imageUrl } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";
import { EmptyState, Loading, Notice } from "./Notice";

function formatDate(value) {
  return new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function PostCard({ post, onChanged, onDeleted }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ownPost = user?.id === post.author?.id;

  async function toggleLike() {
    setBusy(true);
    setError("");
    try {
      const response = post.likedByMe ? await unlikePost(post.id) : await likePost(post.id);
      onChanged({ ...post, likeCount: response.data.likeCount, likedByMe: response.data.likedByMe });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function toggleComments() {
    if (commentsOpen) {
      setCommentsOpen(false);
      return;
    }
    setCommentsOpen(true);
    setCommentsLoading(true);
    setError("");
    try {
      const response = await getComments(post.id);
      setComments(response.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Не удалось загрузить комментарии"));
    } finally {
      setCommentsLoading(false);
    }
  }

  async function submitComment(event) {
    event.preventDefault();
    if (!commentText.trim()) return;
    setBusy(true);
    setError("");
    try {
      const response = await addComment(post.id, commentText.trim());
      setComments((current) => [...current, response.data]);
      setCommentText("");
      onChanged({ ...post, commentCount: post.commentCount + 1 });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Не удалось добавить комментарий"));
    } finally {
      setBusy(false);
    }
  }

  async function removeComment(commentId) {
    setError("");
    try {
      await deleteComment(commentId);
      setComments((current) => current.filter((comment) => comment.id !== commentId));
      onChanged({ ...post, commentCount: Math.max(0, post.commentCount - 1) });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Не удалось удалить комментарий"));
    }
  }

  async function removePost() {
    if (!window.confirm("Удалить эту публикацию?")) return;
    setError("");
    try {
      await deletePost(post.id);
      onDeleted(post.id);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Не удалось удалить публикацию"));
    }
  }

  return (
    <article className="card post-card">
      <div className="post-header">
        <Avatar user={post.author} />
        <div className="post-author">
          <strong>{post.author?.firstName} {post.author?.lastName}</strong>
          <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
        </div>
        {ownPost && <button className="icon-button delete-post" type="button" onClick={removePost} aria-label="Удалить публикацию">•••</button>}
      </div>
      {post.content && <p className="post-text">{post.content}</p>}
      {post.imageUrl && <img className="post-image" src={imageUrl(post.imageUrl)} alt="Изображение в публикации" />}
      <div className="post-stats">
        <span>{post.likeCount} отметок «Нравится»</span><span>{post.commentCount} комментариев</span>
      </div>
      <div className="post-actions">
        <button type="button" className={`post-action${post.likedByMe ? " is-liked" : ""}`} onClick={toggleLike} disabled={busy}>
          <span aria-hidden="true">♡</span>{post.likedByMe ? "Нравится" : "Мне нравится"}
        </button>
        <button type="button" className="post-action" onClick={toggleComments}>
          <span aria-hidden="true">▱</span>{commentsOpen ? "Скрыть комментарии" : "Комментировать"}
        </button>
      </div>
      {commentsOpen && (
        <div className="comments">
          {commentsLoading ? <Loading label="Загружаем комментарии..." /> : comments.length === 0
            ? <EmptyState>Комментариев пока нет</EmptyState>
            : comments.map((comment) => (
              <div className="comment-row" key={comment.id}>
                <Avatar user={comment.author} size="sm" />
                <div className="comment-body">
                  <div className="comment-bubble">
                    <strong>{comment.author?.firstName} {comment.author?.lastName}</strong>
                    <p>{comment.content}</p>
                  </div>
                  <time>{formatDate(comment.createdAt)}</time>
                </div>
                {comment.author?.id === user?.id && (
                  <button className="text-button" type="button" onClick={() => removeComment(comment.id)}>Удалить</button>
                )}
              </div>
            ))}
          <form className="comment-form" onSubmit={submitComment}>
            <Avatar user={user} size="sm" />
            <input
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              placeholder="Написать комментарий..."
              maxLength="2000"
              aria-label="Новый комментарий"
            />
            <button type="submit" className="button button-primary button-small" disabled={busy || !commentText.trim()}>Отправить</button>
          </form>
        </div>
      )}
      <Notice>{error}</Notice>
    </article>
  );
}
