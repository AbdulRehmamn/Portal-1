import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ConversationList from '../components/inbox/ConversationList';
import ChatWindow from '../components/inbox/ChatWindow';
import ContactDetailsPanel from '../components/inbox/ContactDetailsPanel';
import Modal from '../components/common/Modal';
import { useMessages } from '../context/MessagesContext';
import { useContacts } from '../context/ContactsContext';

export default function Inbox() {
  const location = useLocation();
  const { activeConversation, isRightPanelOpen, setIsRightPanelOpen } = useMessages();
  const { updateContact } = useContacts();

  // On mobile screens, track whether we are viewing the chat or the conversation list
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(() => {
    return Boolean(location.state?.openChat);
  });

  useEffect(() => {
    if (location.state?.openChat) {
      setIsMobileChatOpen(true);
    }
  }, [location.state]);

  // Edit contact modal state
  const [editingContact, setEditingContact] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    phone: '',
    email: '',
    company: '',
    state: '',
    notes: ''
  });

  const handleSelectConversation = (convId) => {
    setIsMobileChatOpen(true);
  };

  const handleBackToConversations = () => {
    setIsMobileChatOpen(false);
  };

  const handleOpenEditContact = (contact) => {
    setEditingContact(contact);
    setEditFormData({
      name: contact.name || '',
      phone: contact.phone || '',
      email: contact.email || '',
      company: contact.company || '',
      state: contact.state || '',
      notes: contact.notes || ''
    });
  };

  const handleSaveContactEdit = (e) => {
    e.preventDefault();
    if (editingContact) {
      updateContact(editingContact.id, editFormData);
      setEditingContact(null);
    }
  };

  return (
    <div className="h-full w-full flex overflow-hidden bg-slate-100 dark:bg-slate-950">
      {/* Middle Column: Conversation List */}
      <div
        className={`h-full ${
          isMobileChatOpen ? 'hidden md:flex' : 'flex w-full md:w-80 lg:w-96'
        }`}
      >
        <ConversationList onSelectConversation={handleSelectConversation} />
      </div>

      {/* Right Column: Active Chat Window */}
      <div
        className={`h-full flex-1 flex flex-col min-w-0 ${
          !isMobileChatOpen ? 'hidden md:flex' : 'flex'
        }`}
      >
        <ChatWindow
          onBackClick={handleBackToConversations}
          onOpenContactDetails={() => setIsRightPanelOpen((prev) => !prev)}
        />
      </div>

      {/* Sliding Right-side Contact Details Panel */}
      {isRightPanelOpen && activeConversation && (
        <ContactDetailsPanel
          conversation={activeConversation}
          onClose={() => setIsRightPanelOpen(false)}
          onEditContact={handleOpenEditContact}
        />
      )}

      {/* Edit Contact Modal */}
      <Modal
        isOpen={Boolean(editingContact)}
        onClose={() => setEditingContact(null)}
        title="Edit Contact Information"
        subtitle="Update contact phone, email, and tags."
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditingContact(null)}
              className="px-4 py-2 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveContactEdit}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl"
            >
              Save Changes
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveContactEdit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={editFormData.name}
              onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                required
                value={editFormData.phone}
                onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                State
              </label>
              <input
                type="text"
                value={editFormData.state}
                onChange={(e) => setEditFormData({ ...editFormData, state: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Email
              </label>
              <input
                type="email"
                value={editFormData.email}
                onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Company
              </label>
              <input
                type="text"
                value={editFormData.company}
                onChange={(e) => setEditFormData({ ...editFormData, company: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Internal Notes
            </label>
            <textarea
              rows={3}
              value={editFormData.notes}
              onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 resize-none"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
