import { useState, useEffect } from "react";
import {
  collection,
  query,
  onSnapshot,
  orderBy,
  limit,
} from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { auth, db } from "../firebase";

export default function Sidebar({ user, onSignOut, onClose }) {
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState(user.displayName || "");
  const [saving, setSaving] = useState(false);

  // Derive recent chatters from messages
  useEffect(() => {
    const q = query(
      collection(db, "messages"),
      orderBy("createdAt", "desc"),
      limit(50)
    );
    const unsub = onSnapshot(q, (snap) => {
      const seen = new Map();
      snap.docs.forEach((doc) => {
        const d = doc.data();
        if (!seen.has(d.uid)) {
          seen.set(d.uid, {
            uid: d.uid,
            displayName: d.displayName,
            photoURL: d.photoURL,
          });
        }
      });
      setOnlineUsers(Array.from(seen.values()).slice(0, 15));
    });
    return unsub;
  }, []);

  const handleSaveName = async () => {
    if (!newName.trim()) return;
    setSaving(true);
    try {
      await updateProfile(auth.currentUser, {
        displayName: newName.trim(),
        photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
          newName.trim()
        )}&backgroundColor=6d28d9`,
      });
      setEditingName(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-72 h-screen bg-zinc-900/80 backdrop-blur-xl border-r border-zinc-800 flex flex-col">
      {/* Header */}
      <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
          <span className="text-white font-bold text-lg tracking-tight">Vox</span>
        </div>
        <button
          onClick={onClose}
          className="md:hidden text-zinc-400 hover:text-white transition-colors"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
          </svg>
        </button>
      </div>

      {/* Profile card */}
      <div className="p-4 border-b border-zinc-800">
        <div className="bg-zinc-800/60 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <img
              src={
                user.photoURL ||
                `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                  user.displayName || user.email
                )}&backgroundColor=6d28d9`
              }
              alt="avatar"
              className="w-10 h-10 rounded-full border-2 border-violet-500/40 object-cover"
            />
            <div className="min-w-0">
              <p className="text-white font-medium text-sm truncate">
                {user.displayName || "Anonymous"}
              </p>
              <p className="text-zinc-500 text-xs truncate">{user.email}</p>
            </div>
          </div>

          {editingName ? (
            <div className="flex gap-2">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
                className="flex-1 bg-zinc-700 border border-zinc-600 rounded-lg px-3 py-1.5 text-white text-xs outline-none focus:border-violet-500"
                placeholder="New display name"
                autoFocus
              />
              <button
                onClick={handleSaveName}
                disabled={saving}
                className="bg-violet-600 hover:bg-violet-500 text-white text-xs px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
              >
                {saving ? "..." : "Save"}
              </button>
              <button
                onClick={() => setEditingName(false)}
                className="text-zinc-400 hover:text-white text-xs px-2 transition-colors"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              onClick={() => setEditingName(true)}
              className="text-xs text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-1"
            >
              <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current">
                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
              </svg>
              Edit display name
            </button>
          )}
        </div>
      </div>

      {/* Online / recent users */}
      <div className="flex-1 overflow-y-auto p-4">
        <h3 className="text-xs text-zinc-500 uppercase tracking-widest font-semibold mb-3">
          Recent Chatters
        </h3>
        <div className="space-y-1">
          {onlineUsers.length === 0 && (
            <p className="text-zinc-600 text-xs">No messages yet.</p>
          )}
          {onlineUsers.map((u) => (
            <div
              key={u.uid}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
                u.uid === user.uid
                  ? "bg-violet-600/15 border border-violet-500/20"
                  : "hover:bg-zinc-800/60"
              }`}
            >
              <div className="relative flex-shrink-0">
                <img
                  src={
                    u.photoURL ||
                    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                      u.displayName || "User"
                    )}&backgroundColor=6d28d9`
                  }
                  alt={u.displayName}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-zinc-900 rounded-full" />
              </div>
              <span className="text-sm text-zinc-300 truncate">
                {u.displayName || "Anonymous"}
                {u.uid === user.uid && (
                  <span className="text-violet-400 text-xs ml-1">(you)</span>
                )}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Sign out */}
      <div className="p-4 border-t border-zinc-800">
        <button
          onClick={onSignOut}
          className="w-full flex items-center justify-center gap-2 text-zinc-400 hover:text-red-400 hover:bg-red-900/20 transition-all duration-200 py-2.5 rounded-xl text-sm font-medium"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
            <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" />
          </svg>
          Sign Out
        </button>
      </div>
    </div>
  );
}
