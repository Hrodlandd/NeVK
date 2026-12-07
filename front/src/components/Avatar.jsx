import { imageUrl } from "../api/client";

export default function Avatar({ user, size = "md", className = "" }) {
  const initials = `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase() || "?";
  return (
    <span className={`avatar avatar-${size} ${className}`.trim()}>
      {user?.avatarUrl
        ? <img src={imageUrl(user.avatarUrl)} alt="" />
        : <span>{initials}</span>}
    </span>
  );
}
