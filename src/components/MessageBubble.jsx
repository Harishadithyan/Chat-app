function formatTime(timestamp) {
  if (!timestamp) return "";
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function MessageBubble({ message, isOwn }) {
  const { text, displayName, photoURL, createdAt, grouped } = message;

  const avatarUrl =
    photoURL ||
    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
      displayName || "User"
    )}&backgroundColor=6d28d9`;

  if (isOwn) {
    return (
      <div className={`flex justify-end items-end gap-2 group ${grouped ? "mt-0.5" : "mt-3"}`}>
        {/* Time on hover */}
        <span className="text-zinc-600 text-xs opacity-0 group-hover:opacity-100 transition-opacity self-end mb-1">
          {formatTime(createdAt)}
        </span>

        {/* Bubble */}
        <div className="max-w-[70%] md:max-w-[55%]">
          {!grouped && (
            <p className="text-xs text-zinc-500 text-right mb-1 mr-1">You</p>
          )}
          <div
            className="bg-violet-600 text-white px-4 py-2.5 rounded-2xl rounded-br-md shadow-lg shadow-violet-900/30
                       hover:bg-violet-500 transition-colors duration-200 cursor-default"
          >
            <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
              {text}
            </p>
          </div>
        </div>

        {/* Avatar placeholder for alignment */}
        <div className="w-8 flex-shrink-0" />
      </div>
    );
  }

  return (
    <div className={`flex items-end gap-2 group ${grouped ? "mt-0.5" : "mt-3"}`}>
      {/* Avatar */}
      <div className="w-8 flex-shrink-0">
        {!grouped && (
          <img
            src={avatarUrl}
            alt={displayName}
            className="w-8 h-8 rounded-full object-cover border border-zinc-700"
          />
        )}
      </div>

      {/* Bubble */}
      <div className="max-w-[70%] md:max-w-[55%]">
        {!grouped && (
          <p className="text-xs text-zinc-400 mb-1 ml-1 font-medium">
            {displayName || "Anonymous"}
          </p>
        )}
        <div
          className="bg-zinc-800 border border-zinc-700/50 text-zinc-100 px-4 py-2.5 rounded-2xl rounded-bl-md
                     hover:bg-zinc-750 hover:border-zinc-600 transition-all duration-200 cursor-default"
        >
          <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
            {text}
          </p>
        </div>
      </div>

      {/* Time on hover */}
      <span className="text-zinc-600 text-xs opacity-0 group-hover:opacity-100 transition-opacity self-end mb-1">
        {formatTime(createdAt)}
      </span>
    </div>
  );
}
