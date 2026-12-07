import { Link } from "react-router-dom";
import Avatar from "./Avatar";
import FriendAction from "./FriendAction";

export default function UserCard({ user, relation, onChanged, subtitle }) {
  return (
    <article className="card user-card">
      <Link to={`/profile/${user.id}`} className="user-card-info">
        <Avatar user={user} />
        <span>
          <strong>{user.firstName} {user.lastName}</strong>
          <small>{subtitle || user.city || "Пользователь NeVK"}</small>
        </span>
      </Link>
      <div className="user-card-actions">
        <Link className="button button-quiet button-small" to={`/messages?userId=${user.id}`}>Написать</Link>
        {relation && <FriendAction user={user} relation={relation} onChanged={onChanged} compact />}
      </div>
    </article>
  );
}
