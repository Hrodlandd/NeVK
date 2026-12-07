import { useCallback, useEffect, useMemo, useState } from "react";
import { getErrorMessage } from "../api/client";
import { getFriends, getIncomingRequests, getOutgoingRequests } from "../api/friends";
import { searchUsers } from "../api/users";
import FriendAction from "../components/FriendAction";
import UserCard from "../components/UserCard";
import { EmptyState, Loading, Notice } from "../components/Notice";

export default function FriendsPage() {
  const [friends, setFriends] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searched, setSearched] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const [friendResult, incomingResult, outgoingResult, usersResult] = await Promise.all([
        getFriends(), getIncomingRequests(), getOutgoingRequests(), searchUsers(""),
      ]);
      setFriends(friendResult.data);
      setIncoming(incomingResult.data);
      setOutgoing(outgoingResult.data);
      setAllUsers(usersResult.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Не удалось загрузить друзей"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const visibleUsers = searched ? results : allUsers;
  const relations = useMemo(() => new Map(visibleUsers.map((person) => {
    if (friends.some((friend) => friend.id === person.id)) return [person.id, { type: "friend" }];
    const incomingRequest = incoming.find((request) => request.user?.id === person.id);
    if (incomingRequest) return [person.id, { type: "incoming", requestId: incomingRequest.id }];
    const outgoingRequest = outgoing.find((request) => request.user?.id === person.id);
    if (outgoingRequest) return [person.id, { type: "outgoing", requestId: outgoingRequest.id }];
    return [person.id, { type: "none" }];
  })), [visibleUsers, friends, incoming, outgoing]);

  async function submitSearch(event) {
    event.preventDefault();
    const value = query.trim();
    setSearched(true);
    setSearchError("");
    setResults([]);
    setSearchLoading(true);
    try {
      const response = await searchUsers(value);
      setResults(response.data);
    } catch (requestError) {
      setSearchError(getErrorMessage(requestError, "Не удалось выполнить поиск"));
    } finally {
      setSearchLoading(false);
    }
  }

  if (loading) return <Loading label="Загружаем друзей..." />;

  return (
    <div className="page-stack">
      <div className="page-heading"><div><h1>Друзья</h1><p className="muted">{friends.length} друзей</p></div></div>
      <Notice>{error}</Notice>

      <section className="section-block">
        <h2>{searched ? "Результаты поиска" : `Все пользователи (${allUsers.length})`}</h2>
        <form className="card search-form" onSubmit={submitSearch}>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Имя или фамилия"
            aria-label="Поиск пользователей"
          />
          <button className="button button-primary" type="submit" disabled={searchLoading}>
            {searchLoading ? "Ищем..." : "Найти"}
          </button>
        </form>
        <Notice>{searchError}</Notice>
        {searchLoading ? <Loading label="Ищем пользователей..." />
          : searched && !searchError && visibleUsers.length === 0
            ? <EmptyState>{query.trim() ? "Пользователи не найдены." : "Пользователей пока нет."}</EmptyState>
            : visibleUsers.length > 0 && (
              <div className="user-list">
                {visibleUsers.map((person) => (
                  <UserCard
                    key={person.id}
                    user={person}
                    relation={relations.get(person.id)}
                    onChanged={load}
                  />
                ))}
              </div>
            )}
      </section>

      <section className="section-block">
        <h2>Входящие заявки <span className="count-badge">{incoming.length}</span></h2>
        {incoming.length
          ? <div className="user-list">{incoming.map((request) => (
            <UserCard
              key={request.id}
              user={request.user}
              relation={{ type: "incoming", requestId: request.id }}
              onChanged={load}
              subtitle="Хочет добавить вас в друзья"
            />
          ))}</div>
          : <EmptyState>Новых заявок нет</EmptyState>}
      </section>

      <section className="section-block">
        <h2>Мои друзья</h2>
        {friends.length
          ? <div className="user-list">{friends.map((friend) => (
            <UserCard key={friend.id} user={friend} relation={{ type: "friend" }} onChanged={load} />
          ))}</div>
          : <EmptyState>Пока нет друзей. Найдите знакомых через поиск.</EmptyState>}
      </section>

      {outgoing.length > 0 && (
        <section className="section-block">
          <h2>Исходящие заявки</h2>
          <div className="user-list">{outgoing.map((request) => (
            <UserCard
              key={request.id}
              user={request.user}
              relation={{ type: "outgoing", requestId: request.id }}
              onChanged={load}
              subtitle="Заявка отправлена"
            />
          ))}</div>
        </section>
      )}
    </div>
  );
}
