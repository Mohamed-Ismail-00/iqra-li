// P6-09 / P6-13: live chat between the owner and the assigned reviewer. Sending is a normal request
// (the server checks and saves it); new messages arrive on Ably channel review:<id> (PLAN.en.md 5.4).
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import { useRealtime } from "../../context/RealtimeContext";
import { listMessages, sendMessage } from "../../api/reviews";
import useFetch from "../../hooks/useFetch";
import Button from "../ui/Button";
import ErrorState from "../ui/ErrorState";
import "../ui/Field.css";
import "./ReviewChat.css";

// Adds a message once, even when it comes back both from the POST and from Ably.
function addOnce(list, message) {
  return list.some((item) => item._id === message._id) ? list : [...list, message];
}

// The token was made before this chat may have existed, so ask for a new one first (it lists the
// review channels the user may read), then subscribe.
function useReviewChannel(requestId, onMessage) {
  const { client } = useRealtime();
  useEffect(() => {
    if (!client) return;
    let channel = null;
    let current = true;
    const handler = (event) => onMessage(event.data);

    async function subscribe() {
      try {
        await client.auth.authorize();
        if (!current) return;
        channel = client.channels.get(`review:${requestId}`);
        await channel.subscribe("review:message", handler);
      } catch (err) {
        // Live updates are extra: the history is read again when the page opens.
      }
    }

    subscribe();
    return () => {
      current = false;
      if (channel) {
        channel.unsubscribe("review:message", handler);
        channel.detach().catch(() => {});
      }
    };
  }, [client, requestId]);
}

function MessageForm({ requestId, onSent }) {
  const { t, errorText } = useSettings();
  const [text, setText] = useState("");
  const [state, setState] = useState({ sending: false, error: null });

  async function handleSubmit(event) {
    event.preventDefault();
    if (!text.trim()) return;
    setState({ sending: true, error: null });
    try {
      onSent(await sendMessage(requestId, text.trim()));
      setText("");
      setState({ sending: false, error: null });
    } catch (err) {
      setState({ sending: false, error: errorText(err.code) });
    }
  }

  return (
    <form className="chat-form" onSubmit={handleSubmit} noValidate>
      <label className="field-label" htmlFor="chat-text">
        {t("chat.label")}
      </label>
      <textarea
        id="chat-text"
        className="field-input chat-input"
        rows={2}
        maxLength={2000}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {state.error && (
        <p className="field-error" role="alert">
          {state.error}
        </p>
      )}
      <Button type="submit" loading={state.sending}>
        {t("chat.send")}
      </Button>
    </form>
  );
}

export default function ReviewChat({ request }) {
  const { user } = useAuth();
  const { t, formatDate } = useSettings();
  const history = useFetch(() => listMessages(request._id), [request._id]);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (history.data) setMessages(history.data.items);
  }, [history.data]);
  useReviewChannel(request._id, (message) => setMessages((list) => addOnce(list, message)));

  if (history.status === "loading" && !history.data) return <p>{t("app.loading")}</p>;
  if (history.status === "error") return <ErrorState code={history.error} onRetry={history.retry} />;

  return (
    <section className="chat" aria-labelledby="chat-title">
      <h2 id="chat-title">{t(user.role === "reviewer" ? "chat.titleReviewer" : "chat.title")}</h2>
      {messages.length === 0 ? (
        <p>{t("chat.empty")}</p>
      ) : (
        <ol className="chat-list" role="log" aria-live="polite">
          {messages.map((message) => (
            <li
              key={message._id}
              className={message.sender._id === user._id ? "chat-message chat-mine" : "chat-message"}
            >
              <p className="chat-meta">
                <bdi>{message.sender.name}</bdi> · {formatDate(message.createdAt)}
              </p>
              <p dir="auto">{message.text}</p>
            </li>
          ))}
        </ol>
      )}
      {request.status === "claimed" && (
        <MessageForm
          requestId={request._id}
          onSent={(message) => setMessages((list) => addOnce(list, message))}
        />
      )}
      {request.status === "open" && <p className="chat-note">{t("chat.waiting")}</p>}
      {request.status === "done" && <p className="chat-note">{t("chat.closed")}</p>}
    </section>
  );
}
