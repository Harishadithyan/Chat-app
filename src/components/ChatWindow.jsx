import { useState, useEffect, useRef } from "react";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot as listenDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import MessageBubble from "./MessageBubble";

export default function ChatWindow({ user, onMenuClick }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const inputRef = useRef(null);

  // Subscribe to messages
  useEffect(() => {
    const q = query(collection(db, "messages"), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  // Subscribe to typing indicators
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "typing"), (snap) => {
      const now = Date.now();
      const active = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter(
          (t) =>
            t.uid !== user.uid &&
            t.lastTyped &&
            now - t.lastTyped.toMillis() < 5000
        );
      setTypingUsers(active);
    });
    return unsub;
  }, [user.uid]);

  // Auto scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUsers]);

  // Clean up own typing doc on unmount
  useEffect(() => {
    return () => {
      deleteDoc(doc(db, "typing", user.uid)).catch(() => {});
    };
  }, [user.uid]);

  const handleTyping = async (e) => {
    setInput(e.target.value);
    // Update typing indicator
    await setDoc(doc(db, "typing", user.uid), {
      uid: user.uid,
      displayName: user.displayName || "Anonymous",
      lastTyped: serverTimestamp(),
    }).catch(() => {});

    // Clear typing after 3s of inactivity
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      deleteDoc(doc(db, "typing", user.uid)).catch(() => {});
    }, 3000);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    setSending(true);
    setInput("");
    clearTimeout(typingTimeoutRef.current);
    await deleteDoc(doc(db, "typing", user.uid)).catch(() => {});

    try {
      await addDoc(collection(db, "messages"), {
        text,
        uid: user.uid,
        displayName: user.displayName || "Anonymous",
        photoURL:
          user.photoURL ||
          `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
            user.displayName || "User"
          )}&backgroundColor=6d28d9`,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  // Group messages by sender for visual threading
  const groupedMessages = messages.map((msg, i) => {
    const prev = messages[i - 1];
    const isSameUser = prev && prev.uid === msg.uid;
    const prevTime = prev?.createdAt?.toMillis?.() || 0;
    const thisTime = msg.createdAt?.toMillis?.() || 0;
    const isClose = thisTime - prevTime < 60000; // within 1 min
    return { ...msg, grouped: isSameUser && isClose };
  });

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0f]">
      {/* Header */}
      <div className="bg-zinc-900/80 backdrop-blur-xl border-b border-zinc-800 px-4 py-3 flex items-center gap-3 flex-shrink-0">
        <button
          onClick={onMenuClick}
          className="md:hidden text-zinc-400 hover:text-white transition-colors p-1"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
            <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
          </svg>
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-violet-400 fill-current">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-white font-semibold text-sm leading-none">
              # general
            </h2>
            <p className="text-zinc-500 text-xs mt-0.5">
              {messages.length} messages
            </p>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-zinc-400 text-xs">Live</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 scrollbar-thin">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-8 h-8 text-violet-400/60 fill-current">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
              </svg>
            </div>
            <div>
              <p className="text-zinc-300 font-medium">No messages yet</p>
              <p className="text-zinc-600 text-sm mt-1">
                Be the first to say hello!
              </p>
            </div>
          </div>
        )}

        {groupedMessages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} isOwn={msg.uid === user.uid} />
        ))}

        {/* Typing indicator */}
        {typingUsers.length > 0 && (
          <div className="flex items-end gap-2 px-2 pt-1">
            <div className="flex -space-x-2">
              {typingUsers.slice(0, 3).map((t) => (
                <img
                  key={t.uid}
                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                    t.displayName || "User"
                  )}&backgroundColor=6d28d9`}
                  className="w-6 h-6 rounded-full border-2 border-zinc-900 object-cover"
                  alt=""
                />
              ))}
            </div>
            <div className="bg-zinc-800 rounded-2xl rounded-bl-sm px-4 py-2.5">
              <div className="flex gap-1 items-center">
                <span className="text-xs text-zinc-400 mr-1">
                  {typingUsers.map((t) => t.displayName).join(", ")}{" "}
                  {typingUsers.length === 1 ? "is" : "are"} typing
                </span>
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-zinc-900/80 backdrop-blur-xl border-t border-zinc-800 p-4 flex-shrink-0">
        <form onSubmit={sendMessage} className="flex items-center gap-3">
          <img
            src={
              user.photoURL ||
              `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                user.displayName || "User"
              )}&backgroundColor=6d28d9`
            }
            className="w-8 h-8 rounded-full flex-shrink-0 object-cover border border-zinc-700"
            alt=""
          />
          <div className="flex-1 bg-zinc-800/80 border border-zinc-700 rounded-2xl flex items-center px-4 py-2.5 gap-2 focus-within:border-violet-500/60 focus-within:bg-zinc-800 transition-all">
            <input
              ref={inputRef}
              value={input}
              onChange={handleTyping}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(e);
                }
              }}
              placeholder="Write a message..."
              className="flex-1 bg-transparent text-white placeholder-zinc-500 text-sm outline-none"
              maxLength={1000}
            />
            {input.length > 0 && (
              <span className="text-zinc-600 text-xs flex-shrink-0">
                {input.length}/1000
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="w-10 h-10 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center flex-shrink-0 shadow-lg shadow-violet-900/40 active:scale-95"
          >
            {sending ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            )}
          </button>
        </form>
        <p className="text-zinc-700 text-xs mt-2 pl-11">
          Press <kbd className="bg-zinc-800 px-1 py-0.5 rounded text-zinc-500">Enter</kbd> to send
        </p>
      </div>
    </div>
  );
}
