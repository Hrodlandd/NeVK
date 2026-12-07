import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { getConversation, getConversations, sendMessage } from "../api/messages";
import { getUser, searchUsers } from "../api/users";
import Avatar from "../components/Avatar";
import { EmptyState, Loading, Notice } from "../components/Notice";
import { useAuth } from "../context/AuthContext";

function formatTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("ru-RU", { dateStyle: "short", timeStyle: "short" }).format(date);
}

export default function MessagesPage() {
  const [params, setParams] = useSearchParams();
  const { user: currentUser } = useAuth();
  const selectedId = params.get("userId");
  const [conversations, setConversations] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [listError, setListError] = useState("");
  const [conversationError, setConversationError] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searchComplete, setSearchComplete] = useState(false);

  const loadConversations = useCallback(async () => {
    try {
      const [conversationResult, usersResult] = await Promise.all([
        getConversations(),
        searchUsers(""),
      ]);
      setConversations(conversationResult.data);
      setAllUsers(usersResult.data);
      setListError("");
    } catch (requestError) {
      setListError(getErrorMessage(requestError, "Не удалось загрузить список диалогов"));
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const loadMessages = useCallback(async (userId, active) => {
    try {
      const [userResult, messageResult] = await Promise.all([
        getUser(userId),
        getConversation(userId),
      ]);
      if (!active()) return;
      setSelectedUser(userResult.data);
      setMessages(messageResult.data);
      setConversationError("");
    } catch (requestError) {
      if (active()) setConversationError(getErrorMessage(requestError, "Не удалось загрузить переписку"));
    } finally {
      if (active()) setLoadingConversation(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setSelectedUser(null);
      setMessages([]);
      setConversationError("");
      setLoadingConversation(false);
      return undefined;
    }

    let active = true;
    const isActive = () => active;
    setLoadingConversation(true);
    setSelectedUser(null);
    setMessages([]);
    loadMessages(selectedId, isActive);
    const intervalId = window.setInterval(() => {
      loadMessages(selectedId, isActive);
      loadConversations();
    }, 5000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [selectedId, loadMessages, loadConversations]);

  function openConversation(person) {
    setSelectedUser(person);
    setText("");
    setParams({ userId: String(person.id) });
  }

  async function submitSearch(event) {
    event.preventDefault();
    const query = searchText.trim();
    setSearchComplete(true);
    setSearchError("");
    setSearchLoading(true);
    try {
      const response = await searchUsers(query);
      setSearchResults(response.data);
    } catch (requestError) {
      setSearchError(getErrorMessage(requestError, "Не удалось найти пользователей"));
    } finally {
      setSearchLoading(false);
    }
  }

  async function submitMessage(event) {
    event.preventDefault();
    const content = text.trim();
    if (!content || !selectedUser || busy) return;
    setBusy(true);
    setConversationError("");
    try {
      const response = await sendMessage(selectedUser.id, content);
      setMessages((current) => [...current, response.data]);
      setText("");
      setConversations((current) => {
        const remaining = current.filter((item) => item.user.id !== selectedUser.id);
        return [{ user: selectedUser, lastMessage: response.data.content, updatedAt: response.data.createdAt }, ...remaining];
      });
    } catch (requestError) {
      setConversationError(getErrorMessage(requestError, "Не удалось отправить сообщение"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><h1>Сообщения</h1><p className="muted">Личные переписки с пользователями NeVK</p></div>
      </div>
      <section className="card messages-layout">
        <aside className="conversation-sidebar">
          <form className="message-search" onSubmit={submitSearch}>
            <input
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Найти пользователя"
              aria-label="Найти пользователя для переписки"
            />
            <button type="submit" className="button button-primary button-small" disabled={searchLoading}>
              {searchLoading ? "..." : "Найти"}
            </button>
          </form>
          <Notice>{searchError}</Notice>
          {searchLoading ? <Loading label="Ищем..." />
            : searchComplete && searchResults.length > 0 && (
              <div className="conversation-results">
                {searchResults.map((person) => (
                  <button className="conversation-item" type="button" key={person.id} onClick={() => openConversation(person)}>
                    <Avatar user={person} size="sm" />
                    <span className="conversation-item-copy">
                      <strong>{person.firstName} {person.lastName}</strong>
                      <small>Начать переписку</small>
                    </span>
                  </button>
                ))}
              </div>
            )}
          {searchComplete && !searchLoading && !searchError && searchResults.length === 0 && searchText.trim() && (
            <p className="message-hint">Пользователи не найдены.</p>
          )}
          {!searchComplete && !loadingList && (
            <>
              <div className="conversation-list-heading">Все пользователи</div>
              {allUsers.length === 0 ? <p className="message-hint">Пользователей пока нет.</p>
                : allUsers.map((person) => (
                  <button className="conversation-item" type="button" key={person.id} onClick={() => openConversation(person)}>
                    <Avatar user={person} size="sm" />
                    <span className="conversation-item-copy">
                      <strong>{person.firstName} {person.lastName}</strong>
                      <small>Открыть переписку</small>
                    </span>
                  </button>
                ))}
            </>
          )}
          <div className="conversation-list-heading">Диалоги</div>
          {loadingList ? <Loading label="Загружаем..." />
            : listError ? <Notice>{listError}</Notice>
              : conversations.length === 0 ? <p className="message-hint">Диалогов пока нет. Найдите пользователя выше, чтобы написать первым.</p>
                : conversations.map((item) => (
                  <button
                    className={`conversation-item${selectedId === String(item.user.id) ? " selected" : ""}`}
                    type="button"
                    key={item.user.id}
                    onClick={() => openConversation(item.user)}
                  >
                    <Avatar user={item.user} size="sm" />
                    <span className="conversation-item-copy">
                      <strong>{item.user.firstName} {item.user.lastName}</strong>
                      <small>{item.lastMessage}</small>
                    </span>
                    <time>{formatTime(item.updatedAt)}</time>
                  </button>
                ))}
        </aside>

        <section className="chat-panel" aria-label="Переписка">
          {!selectedId
            ? <EmptyState>Выберите диалог или найдите пользователя, чтобы начать переписку.</EmptyState>
            : <>
              {selectedUser && (
                <header className="chat-header">
                  <Avatar user={selectedUser} size="sm" />
                  <strong>{selectedUser.firstName} {selectedUser.lastName}</strong>
                </header>
              )}
              <div className="chat-messages" aria-live="polite">
                {loadingConversation && messages.length === 0 ? <Loading label="Загружаем переписку..." />
                  : conversationError && messages.length === 0 ? <Notice>{conversationError}</Notice>
                    : messages.length === 0 ? <EmptyState>Сообщений пока нет. Напишите первым!</EmptyState>
                      : messages.map((message) => {
                        const own = message.sender.id === currentUser?.id;
                        return (
                          <article className={`message-bubble${own ? " own" : ""}`} key={message.id}>
                            <p>{message.content}</p>
                            <time>{formatTime(message.createdAt)}</time>
                          </article>
                        );
                      })}
                <Notice>{conversationError}</Notice>
              </div>
              <form className="message-compose" onSubmit={submitMessage}>
                <textarea
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="Напишите сообщение..."
                  aria-label="Текст сообщения"
                  maxLength="5000"
                  rows="2"
                />
                <button className="button button-primary" type="submit" disabled={busy || !text.trim() || !selectedUser}>
                  {busy ? "Отправляем..." : "Отправить"}
                </button>
              </form>
            </>}
        </section>
      </section>
    </div>
  );
}
