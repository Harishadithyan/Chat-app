import { useState } from "react";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

export default function ChatPage({ user }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = () => signOut(auth);

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex overflow-hidden" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-20 md:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed md:relative z-30 md:z-auto h-full
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        <Sidebar user={user} onSignOut={handleSignOut} onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Chat window */}
      <div className="flex-1 flex flex-col min-w-0">
        <ChatWindow user={user} onMenuClick={() => setSidebarOpen(true)} />
      </div>
    </div>
  );
}
