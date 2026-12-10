import React, { useState } from 'react';
import {
  X,
  Phone,
  Mail,
  MapPin,
  Tag,
  Calendar,
  Clock,
  ShieldAlert,
  Archive,
  Plus,
  Copy,
  Check,
  Edit2
} from 'lucide-react';
import { getInitials, getAvatarColor } from '../../utils/helpers';
import { formatPhoneNumber } from '../../utils/formatters';
import { useContacts } from '../../context/ContactsContext';
import { useMessages } from '../../context/MessagesContext';
import { useToast } from '../../context/ToastContext';
import Badge from '../common/Badge';

export default function ContactDetailsPanel({ conversation, onClose, onEditContact }) {
  const { contacts, addNote, toggleBlockContact } = useContacts();
  const { toggleArchiveConversation } = useMessages();
  const { showToast } = useToast();

  const [newNote, setNewNote] = useState('');
  const [copiedField, setCopiedField] = useState(null);

  // Find linked contact or create fallback object from conversation
  const contact =
    contacts.find((c) => c.id === conversation?.contactId || c.phone === conversation?.phone) ||
    {
      id: conversation?.contactId || 'temp',
      name: conversation?.contactName || 'Customer',
      phone: conversation?.phone || '',
      email: `${(conversation?.contactName || 'customer').toLowerCase().replace(/\s+/g, '.')}@example.com`,
      state: conversation?.state || 'United States',
      tags: conversation?.tags || ['Customer'],
      notes: 'No specific notes yet.',
      firstContact: '2025-05-01T10:00:00Z',
      lastContact: conversation?.lastMessage?.timestamp || new Date().toISOString(),
      status: conversation?.optedOut ? 'Opted Out' : 'Active'
    };

  const avatarColor = getAvatarColor(contact.name);
  const isBlocked = contact.status === 'Blocked';

  const copyToClipboard = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    showToast({
      type: 'info',
      title: 'Copied',
      message: `${fieldName} copied to clipboard.`
    });
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    addNote(contact.id, newNote.trim());
    setNewNote('');
  };

  return (
    <div className="w-80 h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-slide-left z-20">
      {/* Header */}
      <div className="h-16 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-200">
          Contact Details
        </h3>
        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Close panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Profile Card */}
        <div className="flex flex-col items-center text-center">
          <div
            className={`w-16 h-16 rounded-full border-2 flex items-center justify-center font-bold text-xl mb-3 ${avatarColor.bg} ${avatarColor.text} ${avatarColor.border}`}
          >
            {getInitials(contact.name)}
          </div>
          <h4 className="font-bold text-base text-slate-900 dark:text-white">
            {contact.name}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {contact.company || 'Direct Contact'}
          </p>

          <div className="mt-2.5 flex flex-wrap gap-1.5 justify-center">
            {contact.tags?.map((tag, idx) => (
              <Badge key={idx} variant={tag === 'Opted-Out' ? 'rose' : tag === 'VIP' ? 'purple' : 'blue'}>
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        {/* Contact Info List */}
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between group">
            <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>{formatPhoneNumber(contact.phone)}</span>
            </div>
            <button
              onClick={() => copyToClipboard(contact.phone, 'Phone number')}
              className="text-slate-400 hover:text-blue-600 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              title="Copy phone"
            >
              {copiedField === 'Phone number' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex items-center justify-between group">
            <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 truncate">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{contact.email}</span>
            </div>
            <button
              onClick={() => copyToClipboard(contact.email, 'Email')}
              className="text-slate-400 hover:text-blue-600 p-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
              title="Copy email"
            >
              {copiedField === 'Email' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{contact.state || 'United States'}</span>
          </div>
        </div>

        {/* Timestamps */}
        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-2 text-[11px] text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3 h-3 text-slate-400" />
              First Contact:
            </span>
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {new Date(contact.firstContact || Date.now()).toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-slate-400" />
              Last Contact:
            </span>
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {new Date(contact.lastContact || Date.now()).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Notes Section */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Internal Notes
          </label>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed max-h-36 overflow-y-auto">
            {contact.notes || 'No notes added yet.'}
          </div>

          {/* Add Note Form */}
          <form onSubmit={handleAddNote} className="flex gap-1.5 pt-1">
            <input
              type="text"
              placeholder="Add quick note..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="flex-1 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={!newNote.trim()}
              className="p-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-lg text-xs"
              title="Save Note"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
          {onEditContact && (
            <button
              onClick={() => onEditContact(contact)}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Contact</span>
            </button>
          )}

          <button
            onClick={() => toggleArchiveConversation(conversation.id)}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Archive className="w-3.5 h-3.5" />
            <span>{conversation.isArchived ? 'Unarchive Conversation' : 'Archive Conversation'}</span>
          </button>

          <button
            onClick={() => toggleBlockContact(contact.id)}
            className={`w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-xl border transition-colors ${
              isBlocked
                ? 'border-emerald-200 dark:border-emerald-800/50 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                : 'border-rose-200 dark:border-rose-800/50 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>{isBlocked ? 'Unblock Phone Number' : 'Block Phone Number'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
