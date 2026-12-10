import React, {
  useEffect,
  useRef,
  useState
} from 'react';

import {
  Archive,
  ChevronLeft,
  Info,
  MessageSquare,
  MoreVertical,
  Phone,
  ShieldAlert,
  Trash2
} from 'lucide-react';

import MessageBubble from './MessageBubble';
import MessageComposer from './MessageComposer';

import { useMessages } from '../../context/MessagesContext';
import { useContacts } from '../../context/ContactsContext';

import {
  getAvatarColor,
  getInitials
} from '../../utils/helpers';

import {
  formatDateDivider,
  formatPhoneNumber
} from '../../utils/formatters';

export default function ChatWindow({
  onBackClick,
  onOpenContactDetails
}) {
  const {
    activeConversation,
    sendMessage,
    retryMessage,
    toggleArchiveConversation,
    deleteConversation,
    isRightPanelOpen
  } = useMessages();

const { toggleBlockContact } = useContacts();

const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

const messagesEndRef = useRef(null);

useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  }, [activeConversation?.messages]);

useEffect(() => {
    setIsMenuOpen(false);
  }, [activeConversation?.id]);

if (!activeConversation) {
    return (
      <div className="flex-1 h-full flex flex-col items-center justify-center p-8 text-center bg-slate-50 dark:bg-slate-950 text-slate-400">
        <div className="w-16 h-16 rounded-2xl bg-blue-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
          <MessageSquare className="w-8 h-8" />
        </div>

<h3 className="text-base font-semibold text-slate-700 dark:text-slate-200">
          No Conversation Selected
        </h3>

<p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
          Select a customer thread from the left list or start a new message to begin communicating.
        </p>
      </div>
    );
  }

const avatarColor = getAvatarColor(
    activeConversation.contactName
  );

const initials = getInitials(
    activeConversation.contactName
  );

const groupedMessages = [];
  let lastDateGroup = null;

(activeConversation.messages || []).forEach((message) => {
    const dateLabel = formatDateDivider(
      message.timestamp
    );

if (dateLabel !== lastDateGroup) {
      groupedMessages.push({
        type: 'divider',
        label: dateLabel
      });

lastDateGroup = dateLabel;
    }

groupedMessages.push({
      type: 'message',
      data: message
    });
  });

const handleArchive = async () => {
    setIsMenuOpen(false);

await toggleArchiveConversation(
      activeConversation.id
    );
  };

const handleDelete = async () => {
    if (isDeleting) return;

const confirmed = window.confirm(
      'Delete this conversation permanently? All messages in this conversation will also be deleted from Supabase and local storage.'
    );

if (!confirmed) return;

setIsDeleting(true);

try {
      await deleteConversation(
        activeConversation.id
      );
    } finally {
      setIsDeleting(false);
      setIsMenuOpen(false);
    }
  };

const handleBlock = () => {
    toggleBlockContact(
      activeConversation.contactId ||
        activeConversation.id
    );

setIsMenuOpen(false);
  };

return (
    <div className="flex-1 h-full flex flex-col bg-slate-50/50 dark:bg-slate-950 min-w-0 relative">
      {/* Chat Header */}
      <div className="h-16 px-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 z-10">
        {/* Contact information */}
        <div className="flex items-center gap-3 min-w-0">
          {onBackClick && (
            <button
              type="button"
              onClick={onBackClick}
              className="md:hidden p-1.5 -ml-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              aria-label="Back to conversations"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

<button
            type="button"
            onClick={onOpenContactDetails}
            className="flex items-center gap-3 cursor-pointer group min-w-0 text-left"
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 border ${avatarColor.bg} ${avatarColor.text} ${avatarColor.border}`}
            >
              {initials}
            </div>

<div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 transition-colors">
                  {activeConversation.contactName}
                </h3>

{activeConversation.optedOut && (
                  <span className="text-[10px] bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 font-semibold px-1.5 py-0.5 rounded border border-rose-200 dark:border-rose-800">
                    Opted Out
                  </span>
                )}
              </div>

<p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {formatPhoneNumber(
                  activeConversation.phone
                )}{' '}
                &bull;{' '}
                {activeConversation.state ||
                  'United States'}
              </p>
            </div>
          </button>
        </div>

{/* Header actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <a
            href={`tel:${activeConversation.phone}`}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            title="Call Contact"
            aria-label="Call Contact"
          >
            <Phone className="w-4 h-4" />
          </a>

<button
            type="button"
            onClick={onOpenContactDetails}
            className={`p-2 rounded-xl transition-colors ${
              isRightPanelOpen
                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
                : 'text-slate-500 dark:text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Contact Information"
            aria-label="Contact Information"
          >
            <Info className="w-4 h-4" />
          </button>

{/* More actions */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setIsMenuOpen((previous) => !previous)
              }
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              aria-label="More actions"
              aria-expanded={isMenuOpen}
            >
              <MoreVertical className="w-4 h-4" />
            </button>

{isMenuOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close actions menu"
                  className="fixed inset-0 z-20 cursor-default"
                  onClick={() => setIsMenuOpen(false)}
                />

<div className="absolute right-0 mt-1 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-1.5 z-30 animate-slide-up text-xs text-slate-700 dark:text-slate-200">
                  <button
                    type="button"
                    onClick={handleArchive}
                    className="flex items-center gap-2 w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
                  >
                    <Archive className="w-3.5 h-3.5 text-slate-400" />

<span>
                      {activeConversation.isArchived
                        ? 'Unarchive Conversation'
                        : 'Archive Conversation'}
                    </span>
                  </button>

<button
                    type="button"
                    onClick={handleBlock}
                    className="flex items-center gap-2 w-full px-3 py-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-left"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />

<span>Block Number</span>
                  </button>

<div className="my-1 border-t border-slate-200 dark:border-slate-800" />

<button
                    type="button"
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="flex items-center gap-2 w-full px-3 py-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-left disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-3.5 h-3.5" />

<span>
                      {isDeleting
                        ? 'Deleting...'
                        : 'Delete Conversation'}
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

{/* Message list */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2">
        {groupedMessages.length === 0 && (
          <div className="h-full flex items-center justify-center text-center">
            <div>
              <MessageSquare className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700" />

<p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                No messages in this conversation yet.
              </p>
            </div>
          </div>
        )}

{groupedMessages.map((item, index) => {
          if (item.type === 'divider') {
            return (
              <div
                key={`divider-${index}`}
                className="flex justify-center my-4"
              >
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm px-3 py-1 rounded-full border border-slate-200/60 dark:border-slate-800 shadow-xs">
                  {item.label}
                </span>
              </div>
            );
          }

return (
            <MessageBubble
              key={item.data.id}
              message={item.data}
              onRetry={(messageId) =>
                retryMessage(
                  activeConversation.id,
                  messageId
                )
              }
            />
          );
        })}

<div ref={messagesEndRef} />
      </div>

{/* Message composer */}
      <MessageComposer
        conversation={activeConversation}
        onSendMessage={(text) =>
          sendMessage(
            text,
            activeConversation.id
          )
        }
      />
    </div>
  );
}
