import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Smile, FileText, Ban, Image as ImageIcon, X } from 'lucide-react';
import EmojiPickerModal from './EmojiPickerModal';
import TemplateSelectorModal from './TemplateSelectorModal';
import { calculateSMSDetails } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export default function MessageComposer({
  conversation,
  onSendMessage,
  disabled = false
}) {
  const [text, setText] = useState('');
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const [isTemplateOpen, setIsTemplateOpen] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const { showToast } = useToast();

  const isOptedOut = conversation?.optedOut;
  const smsStats = calculateSMSDetails(text);

  // Auto-resize textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [text]);

  const handleSend = () => {
    if (isOptedOut || disabled) return;
    if (!text.trim() && !attachment) return;

    let fullMessage = text.trim();
    if (attachment) {
      fullMessage = `[Attachment: ${attachment.name}] ${fullMessage}`;
    }

    onSendMessage(fullMessage);
    setText('');
    setAttachment(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachment({
        name: file.name,
        size: (file.size / 1024).toFixed(1) + ' KB'
      });
      showToast({
        type: 'info',
        title: 'MMS Media Attached',
        message: `${file.name} ready to send.`
      });
    }
  };

  if (isOptedOut) {
    return (
      <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border-t border-rose-200 dark:border-rose-900/60 flex items-center justify-between gap-3 text-rose-700 dark:text-rose-300">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Ban className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-400" />
          <span>This contact has opted out of messaging (STOP received).</span>
        </div>
        <span className="text-xs font-semibold uppercase tracking-wider bg-rose-200 dark:bg-rose-900 text-rose-800 dark:text-rose-200 px-2.5 py-1 rounded-md">
          Opted Out
        </span>
      </div>
    );
  }

  return (
    <div className="relative border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4">
      {/* Popovers */}
      <EmojiPickerModal
        isOpen={isEmojiOpen}
        onClose={() => setIsEmojiOpen(false)}
        onSelectEmoji={(emoji) => setText((prev) => prev + emoji)}
      />

      <TemplateSelectorModal
        isOpen={isTemplateOpen}
        onClose={() => setIsTemplateOpen(false)}
        onSelectTemplate={(tpl) => setText(tpl)}
        contact={conversation}
      />

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*,.pdf,.doc,.docx"
      />

      {/* Attached Media Pill */}
      {attachment && (
        <div className="mb-2 flex items-center gap-2 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/80 px-3 py-1.5 rounded-lg w-fit text-xs text-blue-700 dark:text-blue-300">
          <ImageIcon className="w-3.5 h-3.5" />
          <span className="font-medium truncate max-w-[200px]">{attachment.name}</span>
          <span className="text-[10px] text-blue-500">({attachment.size})</span>
          <button
            onClick={() => setAttachment(null)}
            className="hover:text-rose-600 p-0.5 rounded ml-1"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Composer Input Box */}
      <div className="flex items-end gap-2 bg-slate-50 dark:bg-slate-800/80 rounded-2xl p-2 border border-slate-200/80 dark:border-slate-700/80 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
        {/* Left Action Buttons */}
        <div className="flex items-center gap-1 text-slate-400 pb-1 pl-1">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-1.5 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 rounded-lg transition-colors"
            title="Attach Image or File (MMS)"
          >
            <Paperclip className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsEmojiOpen((prev) => !prev);
              setIsTemplateOpen(false);
            }}
            className="p-1.5 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 rounded-lg transition-colors"
            title="Insert Emoji"
          >
            <Smile className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsTemplateOpen((prev) => !prev);
              setIsEmojiOpen(false);
            }}
            className="p-1.5 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 rounded-lg transition-colors"
            title="Use Message Template"
          >
            <FileText className="w-4 h-4" />
          </button>
        </div>

        {/* Text Area */}
        <div className="flex-1 min-w-0">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message... (Enter to send, Shift+Enter for new line)"
            disabled={disabled}
            className="w-full bg-transparent resize-none outline-none text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 py-1.5 px-1 max-h-32 leading-relaxed"
          />
        </div>

        {/* Send Button */}
        <button
          type="button"
          onClick={handleSend}
          disabled={(!text.trim() && !attachment) || disabled}
          className="p-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:hover:bg-blue-600 text-white rounded-xl shadow-md shadow-blue-600/20 transition-all shrink-0 active:scale-95 flex items-center justify-center"
          title="Send SMS"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      {/* Character Counter & Helper Footer */}
      <div className="flex items-center justify-between mt-2 px-1 text-[11px] text-slate-400 dark:text-slate-500">
        <div className="flex items-center gap-2">
          <span>Sending from: <strong className="text-slate-600 dark:text-slate-300 font-medium">{conversation?.fromNumber || '+1 (732) 555-0123'}</strong></span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={smsStats.count > 160 ? 'text-amber-500 font-medium' : ''}>
            {smsStats.count} / 160
          </span>
          {smsStats.segments > 1 && (
            <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-1.5 py-0.2 rounded text-slate-600 dark:text-slate-400">
              {smsStats.segments} segments
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
