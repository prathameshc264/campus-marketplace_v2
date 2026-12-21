import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api, { resolveImageUrl } from "../lib/api.js";

function otherParticipant(conversation, userId) {
  const buyerId = conversation.buyerId?._id || conversation.buyerId?.id;
  return buyerId === userId ? conversation.sellerId : conversation.buyerId;
}

function ConversationList({ conversations, userId }) {
  if (conversations.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
        <h2 className="font-bold">No conversations yet</h2>
        <p className="mt-2 text-sm text-stone-600">Contact a seller from a listing to start a conversation.</p>
        <Link to="/items" className="mt-4 inline-block font-bold text-violet-700 hover:underline">Browse listings</Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      {conversations.map((conversation) => {
        const participant = otherParticipant(conversation, userId);
        const item = conversation.itemId;
        return (
          <Link
            key={conversation._id}
            to={`/messages/${conversation._id}`}
            className="block border-b border-stone-100 p-5 transition hover:bg-violet-50 last:border-b-0"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="truncate font-bold">{participant?.name || "Campus member"}</p>
                <p className="mt-1 truncate text-sm text-stone-500">{item?.title || "Listing unavailable"}</p>
                <p className="mt-3 truncate text-sm text-stone-700">{conversation.lastMessage || "Conversation started"}</p>
              </div>
              {item?.images?.[0] && <img src={resolveImageUrl(item.images[0])} alt="" className="size-14 shrink-0 rounded-xl object-cover" />}
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function Inbox({ userId }) {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/messages/conversations")
      .then(({ data }) => {
        if (active) setConversations(data.conversations);
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.error || "Could not load your conversations.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) return <p role="status" className="py-12 text-center text-stone-600">Loading your messages…</p>;
  if (error) return <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>;
  return <ConversationList conversations={conversations} userId={userId} />;
}

function Thread({ conversationId, userId }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function refreshMessages() {
      try {
        const { data } = await api.get(`/messages/conversations/${conversationId}/messages`);
        if (active) {
          setMessages(data.messages);
          setError("");
        }
      } catch (requestError) {
        if (active) setError(requestError.response?.data?.error || "Could not load messages.");
      } finally {
        if (active) setLoading(false);
      }
    }

    refreshMessages();
    const intervalId = window.setInterval(refreshMessages, 5000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [conversationId]);

  async function sendMessage(event) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || sending) return;

    setSending(true);
    setError("");
    try {
      const { data } = await api.post(`/messages/conversations/${conversationId}/messages`, { message });
      setMessages((current) => current.some((entry) => entry._id === data.message._id)
        ? current
        : [...current, data.message]);
      setDraft("");
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Could not send your message.");
    } finally {
      setSending(false);
    }
  }

  if (loading) return <p role="status" className="py-12 text-center text-stone-600">Opening conversation…</p>;

  return (
    <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <div className="max-h-[55vh] min-h-64 space-y-3 overflow-y-auto p-4 sm:p-6">
        {messages.length === 0 && <p className="py-12 text-center text-sm text-stone-500">Say hello to start the conversation.</p>}
        {messages.map((message) => {
          const senderId = message.senderId?._id || message.senderId?.id;
          const ownMessage = senderId === userId;
          return (
            <div key={message._id} className={`flex ${ownMessage ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[70%] ${ownMessage ? "bg-violet-700 text-white" : "bg-stone-100 text-stone-900"}`}>
                <p className="whitespace-pre-wrap break-words">{message.body}</p>
                <time className={`mt-1 block text-right text-xs ${ownMessage ? "text-violet-100" : "text-stone-500"}`} dateTime={message.createdAt}>
                  {new Date(message.createdAt).toLocaleString()}
                </time>
              </div>
            </div>
          );
        })}
      </div>
      {error && <p role="alert" className="mx-4 mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <form onSubmit={sendMessage} className="flex flex-col gap-3 border-t border-stone-100 p-4 sm:flex-row sm:items-end">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Write a message</span>
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={2}
            maxLength={2000}
            placeholder="Write a message…"
            className="w-full resize-y rounded-xl border border-stone-300 px-4 py-3 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
          />
        </label>
        <button disabled={sending || !draft.trim()} className="rounded-xl bg-violet-700 px-5 py-3 font-bold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50">
          {sending ? "Sending…" : "Send"}
        </button>
      </form>
    </section>
  );
}

export default function MessagesPage() {
  const { conversationId } = useParams();
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="rounded-3xl bg-[#eeeaff] p-6 sm:p-8">
        <Link to="/messages" className="text-sm font-bold text-violet-800 hover:underline">Messages</Link>
        <h1 className="mt-2 text-3xl font-black tracking-tight">{conversationId ? "Conversation" : "Your inbox"}</h1>
        <p className="mt-2 text-stone-600">Keep questions and plans in one private place.</p>
      </header>
      {conversationId
        ? <Thread key={conversationId} conversationId={conversationId} userId={user.id} />
        : <Inbox userId={user.id} />}
    </div>
  );
}
