import React from 'react';
import {
  AlertCircle,
  Check,
  CheckCheck,
  Clock,
  RefreshCw
} from 'lucide-react';

import { formatBubbleTime } from '../../utils/formatters';

export default function MessageBubble({
  message,
  onRetry
}) {
  const isOutgoing = message.sender === 'admin';
  const isFailed = message.status === 'failed';
  const isSending = message.status === 'sending';
  const isSent =
    message.status === 'sent' ||
    message.status === 'queued';
  const isDelivered = message.status === 'delivered';

const errorMessage =
    message.error ||
    message.errorMessage ||
    message.failureReason ||
    'The message failed to deliver.';

return (
    <div
      className={`flex flex-col mb-3 animate-message ${
        isOutgoing
          ? 'items-end'
          : 'items-start'
      }`}
    >
      <div
        className={`flex items-end gap-1.5 max-w-[85%] sm:max-w-[72%] md:max-w-[65%] ${
          isOutgoing
            ? 'flex-row'
            : 'flex-row-reverse'
        }`}
      >
        {/* Retry button for failed outgoing messages */}
        {isOutgoing &&
          isFailed &&
          typeof onRetry === 'function' && (
            <button
              type="button"
              onClick={() => onRetry(message.id)}
              className="p-1 text-rose-500 hover:text-rose-700 dark:hover:text-rose-300 bg-rose-50 dark:bg-rose-950/60 rounded-full hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors"
              title="Retry sending message"
              aria-label="Retry sending message"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}

{/* Message bubble */}
        <div
          className={`relative px-4 py-2.5 shadow-sm text-sm leading-relaxed ${
            isOutgoing
              ? isFailed
                ? 'bg-rose-600 text-white rounded-2xl rounded-br-sm'
                : 'bg-blue-600 text-white rounded-2xl rounded-br-sm'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-2xl rounded-bl-sm border border-slate-200/50 dark:border-slate-700/50'
          }`}
        >
          <div className="whitespace-pre-wrap break-words">
            {message.text}
          </div>

{/* Time and status */}
          <div
            className={`flex items-center justify-end gap-1 mt-1 text-[10px] select-none ${
              isOutgoing
                ? 'text-blue-100/80'
                : 'text-slate-400 dark:text-slate-400'
            }`}
          >
            <span>
              {formatBubbleTime(message.timestamp)}
            </span>

{isOutgoing && (
              <span className="flex items-center ml-0.5">
                {isSending && (
                  <Clock
                    className="w-3 h-3 text-blue-200 animate-spin"
                    aria-label="Sending"
                  />
                )}

{isSent && !isDelivered && (
                  <Check
                    className="w-3.5 h-3.5 text-blue-200"
                    aria-label="Sent"
                  />
                )}

{isDelivered && (
                  <CheckCheck
                    className="w-3.5 h-3.5 text-blue-100"
                    aria-label="Delivered"
                  />
                )}

{isFailed && (
                  <span className="relative group/error inline-flex">
                    <AlertCircle
                      className="w-3.5 h-3.5 text-white cursor-help"
                      aria-label="Message failed"
                    />

{/* Error tooltip appears on hover */}
                    <span className="pointer-events-none absolute right-0 bottom-6 z-50 hidden w-64 rounded-lg bg-slate-950 px-3 py-2 text-left text-[11px] leading-relaxed text-white shadow-xl group-hover/error:block">
                      <span className="block font-semibold text-rose-300">
                        Message failed
                      </span>

<span className="mt-1 block break-words text-slate-200">
                        {errorMessage}
                      </span>

{message.errorId && (
                        <span className="mt-1 block break-all text-slate-400">
                          Error ID: {message.errorId}
                        </span>
                      )}
                    </span>
                  </span>
                )}
              </span>
            )}
          </div>
        </div>
      </div>

{/* Visible failed-message hint */}
      {isOutgoing && isFailed && (
        <div className="mt-1 max-w-[85%] text-right text-[10px] text-rose-500 dark:text-rose-400">
          Hover the warning icon to view the error.
        </div>
      )}
    </div>
  );
}
