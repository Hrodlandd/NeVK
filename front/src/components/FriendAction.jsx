import { useState } from "react";
import {
  acceptFriendRequest,
  rejectFriendRequest,
  removeFriend,
  sendFriendRequest,
} from "../api/friends";
import { getErrorMessage } from "../api/client";
import { Notice } from "./Notice";

export default function FriendAction({ user, relation, onChanged, compact = false }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action) {
    setBusy(true);
    setError("");
    try {
      if (action === "send") await sendFriendRequest(user.id);
      if (action === "accept") await acceptFriendRequest(relation.requestId);
      if (action === "reject") await rejectFriendRequest(relation.requestId);
      if (action === "remove") await removeFriend(user.id);
      await onChanged?.();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Не удалось изменить список друзей"));
    } finally {
      setBusy(false);
    }
  }

  let actionButton;
  if (relation?.type === "friend") {
    actionButton = <button className="button button-danger" onClick={() => run("remove")} disabled={busy}>Удалить из друзей</button>;
  } else if (relation?.type === "incoming") {
    actionButton = (
      <div className="inline-actions">
        <button className="button button-primary" onClick={() => run("accept")} disabled={busy}>Принять</button>
        <button className="button button-danger" onClick={() => run("reject")} disabled={busy}>Отклонить</button>
      </div>
    );
  } else if (relation?.type === "outgoing") {
    actionButton = <button className="button button-quiet" onClick={() => run("reject")} disabled={busy}>Отменить заявку</button>;
  } else {
    actionButton = <button className="button button-primary" onClick={() => run("send")} disabled={busy}>Добавить в друзья</button>;
  }

  return (
    <div className={`friend-action${compact ? " friend-action-compact" : ""}`}>
      {actionButton}
      <Notice>{error}</Notice>
    </div>
  );
}
