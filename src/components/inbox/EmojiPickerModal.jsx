import React from 'react';

const COMMON_EMOJIS = [
  '👍', '👋', '😊', '🙏', '🎉', '🔥', '✅', '🚀',
  '❤️', '🙌', '💯', '✨', '📞', '📅', '💼', '📍',
  '🤝', '💬', '🔔', '⭐', '😃', '😉', '🤝', '⚡'
];

export default function EmojiPickerModal({ isOpen, onClose, onSelectEmoji }) {
  if (!isOpen) return null;

  return (
    <div className="absolute bottom-16 left-4 z-40 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-xl w-64 animate-slide-up">
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Quick Emojis</span>
        <button
          onClick={onClose}
          className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        >
          Close
        </button>
      </div>
      <div className="grid grid-cols-6 gap-1 text-xl">
        {COMMON_EMOJIS.map((emoji, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              onSelectEmoji(emoji);
              onClose();
            }}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-transform hover:scale-125"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
