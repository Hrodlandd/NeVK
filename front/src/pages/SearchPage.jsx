import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { getFriends, getIncomingRequests, getOutgoingRequests } from "../api/friends";
import { searchUsers } from "../api/users";
import UserCard from "../components/UserCard";
import { EmptyState, Loading, Notice } from "../components/Notice";

function relationFor(userId, friends, incoming, outgoing) {
  if (friends.some((friend) => friend.id === userId)) return { type: "friend" };
  const requestIn = incoming.find((request) => request.user?.id === userId);
  if (requestIn) return { type: "incoming", requestId: requestIn.id };
  const requestOut = outgoing.find((request) => request.user?.id === userId);
  if (requestOut) return { type: "outgoing", requestId: requestOut.id };
  return { type: "none" };
}

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const [users, setUsers] = useState([]);
  const [friends, setFriends] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      searchUsers(query.trim()),
      getFriends(),
      getIncomingRequests(),
      getOutgoingRequests(),
    ])
      .then(([searchResult, friendResult, incomingResult, outgoingResult]) => {
        if (!active) return;
        setUsers(searchResult.data);
        setFriends(friendResult.data);
        setIncoming(incomingResult.data);
        setOutgoing(outgoingResult.data);
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError, "Не удалось выполнить поиск"));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [query]);

  const relations = useMemo(() => new Map(
    users.map((user) => [user.id, relationFor(user.id, friends, incoming, outgoing)]),
  ), [users, friends, incoming, outgoing]);

  async function reloadRelations() {
    try {
      const [friendResult, incomingResult, outgoingResult] = await Promise.all([
        getFriends(), getIncomingRequests(), getOutgoingRequests(),
      ]);
      setFriends(friendResult.data);
      setIncoming(incomingResult.data);
      setOutgoing(outgoingResult.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Не удалось обновить статусы заявок"));
    }
  }

  function submit(event) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("q")?.toString().trim() || "";
    setParams(value ? { q: value } : {});
  }

  return (
    <div className="page-stack">
      <div className="page-heading"><div><h1>Поиск людей</h1><p className="muted">Найдите друзей по имени или фамилии</p></div></div>
      <form className="card search-form" onSubmit={submit}>
        <input key={query} name="q" defaultValue={query} placeholder="Например, Анна Иванова" aria-label="Имя или фамилия" />
        <button className="button button-primary" type="submit">Найти</button>
      </form>
      {loading ? <Loading label="Ищем пользователей..." />
        : error ? <Notice>{error}</Notice>
          : users.length === 0 ? <EmptyState>{query.trim() ? "Никого не нашли. Попробуйте другой запрос." : "Пользователей пока нет."}</EmptyState>
              : <div className="user-list">
                {users.map((user) => (
                  <UserCard
                    key={user.id}
                    user={user}
                    relation={relations.get(user.id)}
                    onChanged={reloadRelations}
                  />
                ))}
              </div>}
    </div>
  );
}
