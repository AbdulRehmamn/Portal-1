import React from 'react';
import { Check, CheckCheck, Clock, AlertCircle } from 'lucide-react';
import { getInitials, getAvatarColor } from '../../utils/helpers';
import { formatPhoneNumber, formatMessageTime } from '../../utils/formatters';

export default function ConversationItem({
  conversation,
  isSelected,
  onSelect
}) {
  const { contactName, phone, lastMessage, unreadCount, optedOut } = conversation;
  const avatarColor = getAvatarColor(contactName);
  const initials = getInitials(contactName);
  const isOutgoing = lastMessage?.sender === 'admin';

  return (
    <div
      onClick={onSelect}
      className={`group relative flex items-start gap-3.5 p-3.5 cursor-pointer border-b border-slate-100 dark:border-slate-800/80 transition-all ${
        isSelected
          ? 'bg-blue-50/70 dark:bg-slate-800/90 border-l-4 border-l-blue-600'
          : unreadCount > 0
          ? 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 font-medium'
          : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/40'
      }`}
    >
      {/* Avatar Badge */}
      <div className="relative shrink-0 mt-0.5">
        <div
          className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm select-none border transition-transform group-hover:scale-105 ${avatarColor.bg} ${avatarColor.text} ${avatarColor.border}`}
        >
          {initials}
        </div>
        {optedOut && (
          <span
            className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-rose-500 border-2 border-white dark:border-slate-900 rounded-full"
            title="Contact Opted Out"
          />
        )}
      </div>

      {/* Main Conversation Details */}
      <div className="flex-1 min-w-0">
        {/* Row 1: Name and Timestamp */}
        <div className="flex items-center justify-between mb-0.5">
          <h4
            className={`text-sm truncate leading-snug ${
              unreadCount > 0
                ? 'font-bold text-slate-900 dark:text-white'
                : isSelected
                ? 'font-semibold text-blue-900 dark:text-white'
                : 'font-medium text-slate-800 dark:text-slate-200'
            }`}
          >
            {contactName}
          </h4>
          <span
            className={`text-[11px] shrink-0 select-none ml-2 ${
              unreadCount > 0
                ? 'font-bold text-blue-600 dark:text-blue-400'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            {formatMessageTime(lastMessage?.timestamp)}
          </span>
        </div>

        {/* Row 2: US Phone Number */}
        <div className="text-[11px] text-slate-400 dark:text-slate-500 mb-1 truncate">
          {formatPhoneNumber(phone)}
        </div>

        {/* Row 3: Last Message Snippet and Unread Badge / Status */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0 text-xs text-slate-500 dark:text-slate-400">
            {/* Outgoing status icon if last message was sent by admin */}
            {isOutgoing && (
              <span className="shrink-0">
                {lastMessage?.status === 'sending' && (
                  <Clock className="w-3 h-3 text-blue-400 animate-spin" />
                )}
                {lastMessage?.status === 'sent' && (
                  <Check className="w-3.5 h-3.5 text-slate-400" />
                )}
                {lastMessage?.status === 'delivered' && (
                  <CheckCheck className="w-3.5 h-3.5 text-blue-500 font-semibold" />
                )}
                {lastMessage?.status === 'failed' && (
                  <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                )}
              </span>
            )}
            <p
              className={`truncate text-xs ${
                unreadCount > 0
                  ? 'text-slate-900 dark:text-slate-100 font-medium'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {lastMessage?.text || 'No messages yet'}
            </p>
          </div>

          {/* Unread Message Count Badge */}
          {unreadCount > 0 && (
            <span className="shrink-0 min-w-[20px] h-5 px-1.5 bg-blue-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow-sm shadow-blue-600/30">
              {unreadCount}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
