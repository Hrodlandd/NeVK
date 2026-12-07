import { useCallback, useEffect, useState } from "react";
import { getFeed } from "../api/posts";
import { getErrorMessage } from "../api/client";
import PostComposer from "../components/PostComposer";
import PostList from "../components/PostList";

export default function FeedPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const feedResponse = await getFeed();
      setPosts(feedResponse.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Не удалось загрузить ленту"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function updatePost(updated) {
    setPosts((current) => current.map((post) => post.id === updated.id ? updated : post));
  }

  return (
    <div className="page-stack">
      <div className="page-heading"><div><h1>Новости</h1><p className="muted">Что происходит у ваших друзей</p></div></div>
      <PostComposer onCreated={(post) => setPosts((current) => [post, ...current])} />
      <PostList
        posts={posts}
        loading={loading}
        error={error}
        onChanged={updatePost}
        onDeleted={(id) => setPosts((current) => current.filter((post) => post.id !== id))}
        emptyText="Пока нет публикаций. Будьте первым — поделитесь новостью!"
      />
    </div>
  );
}
