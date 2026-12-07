import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { getFriends, getIncomingRequests, getOutgoingRequests } from "../api/friends";
import { getUserPosts } from "../api/posts";
import { getMe, getUser, updateMe, uploadAvatar } from "../api/users";
import Avatar from "../components/Avatar";
import FriendAction from "../components/FriendAction";
import { EmptyState, Loading, Notice } from "../components/Notice";
import PostList from "../components/PostList";
import { useAuth } from "../context/AuthContext";

function todayAsDateInputValue() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

function findRelation(userId, friends, incoming, outgoing) {
  if (friends.some((friend) => friend.id === userId)) return { type: "friend" };
  const incomingRequest = incoming.find((item) => item.user?.id === userId);
  if (incomingRequest) return { type: "incoming", requestId: incomingRequest.id };
  const outgoingRequest = outgoing.find((item) => item.user?.id === userId);
  if (outgoingRequest) return { type: "outgoing", requestId: outgoingRequest.id };
  return null;
}

export default function ProfilePage() {
  const { id } = useParams();
  const { user: currentUser, setUser } = useAuth();
  const ownProfile = !id || Number(id) === currentUser?.id;
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [friends, setFriends] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState("success");

  const relation = useMemo(
    () => findRelation(profile?.id, friends, incoming, outgoing),
    [profile?.id, friends, incoming, outgoing],
  );

  const loadRelations = useCallback(async () => {
    if (ownProfile) return;
    const [friendList, incomingList, outgoingList] = await Promise.all([
      getFriends(), getIncomingRequests(), getOutgoingRequests(),
    ]);
    setFriends(friendList.data);
    setIncoming(incomingList.data);
    setOutgoing(outgoingList.data);
  }, [ownProfile]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [profileResponse, postsResponse] = await Promise.all([
        ownProfile ? getMe() : getUser(id),
        getUserPosts(ownProfile ? currentUser.id : id),
      ]);
      setProfile(profileResponse.data);
      setPosts(postsResponse.data);
      setForm({
        firstName: profileResponse.data.firstName || "",
        lastName: profileResponse.data.lastName || "",
        city: profileResponse.data.city || "",
        bio: profileResponse.data.bio || "",
        dateOfBirth: profileResponse.data.dateOfBirth || "",
      });
      await loadRelations();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Не удалось загрузить профиль"));
    } finally {
      setLoading(false);
    }
  }, [ownProfile, id, currentUser?.id, loadRelations]);

  useEffect(() => { load(); }, [load]);

  async function saveProfile(event) {
    event.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setNoticeTone("error");
      setNotice("Имя и фамилия не могут быть пустыми.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      const response = await updateMe({
        firstName: form.firstName,
        lastName: form.lastName,
        city: form.city,
        bio: form.bio,
        dateOfBirth: form.dateOfBirth || null,
      });
      setProfile(response.data);
      setUser(response.data);
      setEditOpen(false);
      setNoticeTone("success");
      setNotice("Профиль сохранён.");
    } catch (requestError) {
      setNoticeTone("error");
      setNotice(getErrorMessage(requestError, "Не удалось сохранить профиль"));
    } finally {
      setBusy(false);
    }
  }

  async function changeAvatar(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setNotice("");
    try {
      const response = await uploadAvatar(file);
      setProfile(response.data);
      setUser(response.data);
      setNoticeTone("success");
      setNotice("Фотография профиля обновлена.");
    } catch (requestError) {
      setNoticeTone("error");
      setNotice(getErrorMessage(requestError, "Не удалось загрузить аватар"));
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  function updatePost(updated) {
    setPosts((current) => current.map((post) => post.id === updated.id ? updated : post));
  }

  if (loading) return <Loading label="Загружаем профиль..." />;
  if (error) return <Notice>{error}</Notice>;
  if (!profile) return <EmptyState>Профиль не найден</EmptyState>;

  return (
    <div className="page-stack">
      <section className="card profile-card">
        <div className="profile-main">
          <Avatar user={profile} size="xl" />
          <div className="profile-heading">
            <h1>{profile.firstName} {profile.lastName}</h1>
            <p className="muted">{profile.city || "Город не указан"}</p>
            {profile.bio && <p className="profile-bio">{profile.bio}</p>}
            <div className="profile-details">
              {profile.dateOfBirth && <span>День рождения: {profile.dateOfBirth}</span>}
            </div>
          </div>
          {ownProfile
            ? <button className="button button-primary profile-edit-toggle" onClick={() => setEditOpen((open) => !open)}>{editOpen ? "Закрыть" : "Редактировать"}</button>
            : <div className="profile-actions">
              <FriendAction user={profile} relation={relation} onChanged={load} />
              <Link className="button button-quiet" to={`/messages?userId=${profile.id}`}>Написать</Link>
            </div>}
        </div>
        <Notice tone={noticeTone}>{notice}</Notice>
        {ownProfile && editOpen && (
          <form className="profile-edit form-grid" onSubmit={saveProfile}>
            <label>Имя<input value={form.firstName} maxLength="100" onChange={(event) => setForm({ ...form, firstName: event.target.value })} required /></label>
            <label>Фамилия<input value={form.lastName} maxLength="100" onChange={(event) => setForm({ ...form, lastName: event.target.value })} required /></label>
            <label>Город<input value={form.city} maxLength="120" onChange={(event) => setForm({ ...form, city: event.target.value })} /></label>
            <label>Дата рождения<input type="date" max={todayAsDateInputValue()} value={form.dateOfBirth} onChange={(event) => setForm({ ...form, dateOfBirth: event.target.value })} /></label>
            <label className="full-width">О себе<textarea rows="3" maxLength="2000" value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} /></label>
            <div className="edit-actions full-width">
              <button className="button button-primary" disabled={busy} type="submit">{busy ? "Сохраняем..." : "Сохранить профиль"}</button>
              <label className="button button-quiet file-label">
                Сменить фото
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={changeAvatar} disabled={busy} />
              </label>
            </div>
          </form>
        )}
      </section>

      <div className="page-heading"><h2>Публикации</h2></div>
      <PostList
        posts={posts}
        loading={false}
        onChanged={updatePost}
        onDeleted={(postId) => setPosts((current) => current.filter((post) => post.id !== postId))}
        emptyText="У пользователя пока нет публикаций"
      />
    </div>
  );
}
