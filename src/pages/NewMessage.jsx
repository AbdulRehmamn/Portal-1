import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, User, Phone, RefreshCw, Smartphone } from 'lucide-react';
import { useContacts } from '../context/ContactsContext';
import { useMessages } from '../context/MessagesContext';
import { useTemplates } from '../context/TemplatesContext';
import { useToast } from '../context/ToastContext';
import { formatPhoneNumber, calculateSMSDetails } from '../utils/formatters';
import { interpolateTemplate } from '../utils/helpers';
import { getNumbers } from '../services/api';

export default function NewMessage() {
  const navigate = useNavigate();
  const { contacts } = useContacts();
  const { sendMessage } = useMessages();
  const { templates } = useTemplates();
  const { showToast } = useToast();
  const [numbers, setNumbers] = useState([]);
  const [fromNumber, setFromNumber] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [selectedContactId, setSelectedContactId] = useState('');
  const [messageText, setMessageText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingNumbers, setLoadingNumbers] = useState(true);
  const smsStats = calculateSMSDetails(messageText);
  const selectedContact = contacts.find((c) => c.id === selectedContactId);

  const loadNumbers = async () => {
    setLoadingNumbers(true);
    const result = await getNumbers();
    if (result.success) {
      setNumbers(result.data || []);
      const preferred = result.data?.find((n) => n.isDefault) || result.data?.[0];
      if (preferred) setFromNumber((prev) => prev || preferred.number);
    } else {
      showToast({ type: 'error', title: 'Telnyx Numbers', message: result.message || 'Could not load numbers.' });
    }
    setLoadingNumbers(false);
  };

  useEffect(() => { loadNumbers(); }, []);

  const handleContactSelect = (e) => {
    const id = e.target.value;
    setSelectedContactId(id);
    const contact = contacts.find((c) => c.id === id);
    if (contact) setRecipientPhone(contact.phone);
  };

  const handleInsertTemplate = (id) => {
    const tpl = templates.find((t) => t.id === id);
    if (!tpl) return;
    setMessageText(interpolateTemplate(tpl.body, selectedContact || { firstName: 'there', company: 'our business' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fromNumber) return showToast({ type: 'error', title: 'No Sending Number', message: 'Choose a live Telnyx number first.' });
    if (!recipientPhone.trim() || !messageText.trim()) return;

    setIsSubmitting(true);
    const recipientData = {
      id: selectedContact?.id || null,
      name: selectedContact?.name || formatPhoneNumber(recipientPhone),
      phone: recipientPhone,
      fromNumber
    };
    const sent = await sendMessage(messageText, null, recipientData);
    setIsSubmitting(false);
    if (sent) navigate('/inbox', { state: { openChat: true } });
  };

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 lg:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Send SMS</h1>
          <p className="text-sm text-slate-500 mt-1">Send a real SMS through your Telnyx number. It will appear in Inbox immediately.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Sending Number</label>
              <button type="button" onClick={loadNumbers} className="text-xs text-blue-600 flex items-center gap-1"><RefreshCw className={`w-3.5 h-3.5 ${loadingNumbers ? 'animate-spin' : ''}`} /> Sync</button>
            </div>
            <div className="relative">
              <Smartphone className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <select value={fromNumber} onChange={(e) => setFromNumber(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm">
                <option value="">Choose Telnyx number...</option>
                {numbers.map((n) => <option key={n.id} value={n.number}>{n.number} — {n.friendlyName}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">Recipient</label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input type="tel" required value={recipientPhone} onChange={(e) => setRecipientPhone(e.target.value)} placeholder="+1 555 123 4567" className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-mono" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">Contact (optional)</label>
            <div className="relative">
              <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <select value={selectedContactId} onChange={handleContactSelect} className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm">
                <option value="">Select contact...</option>
                {contacts.map((c) => <option key={c.id} value={c.id}>{c.name} — {formatPhoneNumber(c.phone)}</option>)}
              </select>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Message</label>
              <select defaultValue="" onChange={(e) => { if (e.target.value) handleInsertTemplate(e.target.value); e.target.value=''; }} className="text-xs bg-slate-100 dark:bg-slate-800 rounded-lg px-2 py-1">
                <option value="" disabled>Insert template...</option>
                {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <textarea required rows={6} value={messageText} onChange={(e) => setMessageText(e.target.value)} placeholder="Type your message..." className="w-full p-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm resize-none" />
            <div className="text-right text-[11px] text-slate-400 mt-1">{smsStats.count} chars • {smsStats.segments} segment(s)</div>
          </div>

          <button type="submit" disabled={isSubmitting || !fromNumber || !recipientPhone.trim() || !messageText.trim()} className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-2xl flex items-center justify-center gap-2">
            <Send className="w-4 h-4" /> {isSubmitting ? 'Sending through Telnyx...' : 'Send SMS'}
          </button>
        </form>
      </div>
    </div>
  );
}
