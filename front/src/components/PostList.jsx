import PostCard from "./PostCard";
import { EmptyState, Loading } from "./Notice";

export default function PostList({ posts, loading, error, onChanged, onDeleted, emptyText = "Публикаций пока нет" }) {
  if (loading) return <Loading label="Загружаем публикации..." />;
  if (error) return <div className="notice notice-error">{error}</div>;
  if (!posts.length) return <EmptyState>{emptyText}</EmptyState>;

  return (
    <div className="post-list">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onChanged={(updated) => onChanged(updated)}
          onDeleted={onDeleted}
        />
      ))}
    </div>
  );
}
