import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Search,
  Plus,
  Download,
  Upload,
  Filter,
  MessageSquare,
  Edit2,
  Trash2,
  ShieldAlert,
  Copy,
  Check,
  MoreHorizontal
} from 'lucide-react';
import { useContacts } from '../context/ContactsContext';
import { useMessages } from '../context/MessagesContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import { getInitials, getAvatarColor } from '../utils/helpers';
import { formatPhoneNumber } from '../utils/formatters';

export default function Contacts() {
  const navigate = useNavigate();
  const { contacts, addContact, updateContact, deleteContact, toggleBlockContact } = useContacts();
  const { selectConversation, conversations } = useMessages();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Form State for Add / Edit Contact
  const initialForm = {
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    company: '',
    state: 'New York',
    status: 'Lead',
    tags: 'Lead',
    notes: '',
    assignedNumber: '+1 (732) 555-0123'
  };
  const [formData, setFormData] = useState(initialForm);

  // Filtered contacts list
  const filteredContacts = useMemo(() => {
    return contacts.filter((contact) => {
      if (statusFilter !== 'ALL' && contact.status !== statusFilter) return false;
      if (stateFilter !== 'ALL' && contact.state !== stateFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = contact.name?.toLowerCase().includes(q);
        const matchesPhone = contact.phone?.replace(/\D/g, '').includes(q.replace(/\D/g, '')) || contact.phone?.includes(q);
        const matchesEmail = contact.email?.toLowerCase().includes(q);
        const matchesCompany = contact.company?.toLowerCase().includes(q);
        const matchesState = contact.state?.toLowerCase().includes(q);
        return matchesName || matchesPhone || matchesEmail || matchesCompany || matchesState;
      }
      return true;
    });
  }, [contacts, searchQuery, statusFilter, stateFilter]);

  // Unique states for filter dropdown
  const uniqueStates = useMemo(() => {
    const states = new Set(contacts.map((c) => c.state).filter(Boolean));
    return Array.from(states);
  }, [contacts]);

  const handleOpenAddModal = () => {
    setFormData(initialForm);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (contact) => {
    setEditingContact(contact);
    setFormData({
      firstName: contact.firstName || contact.name.split(' ')[0],
      lastName: contact.lastName || contact.name.split(' ').slice(1).join(' '),
      phone: contact.phone || '',
      email: contact.email || '',
      company: contact.company || '',
      state: contact.state || 'New York',
      status: contact.status || 'Lead',
      tags: contact.tags?.join(', ') || 'Lead',
      notes: contact.notes || '',
      assignedNumber: contact.assignedNumber || '+1 (732) 555-0123'
    });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim();
    const tagArray = formData.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingContact) {
      updateContact(editingContact.id, {
        name: fullName,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phone: formatPhoneNumber(formData.phone),
        email: formData.email.trim(),
        company: formData.company.trim(),
        state: formData.state,
        status: formData.status,
        tags: tagArray.length > 0 ? tagArray : ['Lead'],
        notes: formData.notes.trim()
      });
      setEditingContact(null);
    } else {
      addContact({
        name: fullName,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phone: formatPhoneNumber(formData.phone),
        email: formData.email.trim(),
        company: formData.company.trim(),
        state: formData.state,
        status: formData.status,
        tags: tagArray.length > 0 ? tagArray : ['Lead'],
        notes: formData.notes.trim(),
        assignedNumber: formData.assignedNumber
      });
      setIsAddModalOpen(false);
    }
  };

  const handleMessageContact = (contact) => {
    const existingConv = conversations.find(
      (c) => c.contactId === contact.id || c.phone.replace(/\D/g, '') === contact.phone.replace(/\D/g, '')
    );
    if (existingConv) {
      selectConversation(existingConv.id);
      navigate('/inbox');
    } else {
      navigate('/messages/new');
    }
  };

  const handleCopyPhone = (phone, id) => {
    navigator.clipboard.writeText(phone);
    setCopiedId(id);
    showToast({
      type: 'info',
      title: 'Phone Copied',
      message: `${phone} copied to clipboard.`
    });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportCSV = () => {
    const headers = ['Name', 'Phone', 'Email', 'Company', 'State', 'Status', 'Tags', 'Notes'];
    const rows = filteredContacts.map((c) => [
      `"${c.name}"`,
      `"${c.phone}"`,
      `"${c.email}"`,
      `"${c.company || ''}"`,
      `"${c.state || ''}"`,
      `"${c.status || ''}"`,
      `"${c.tags?.join('; ') || ''}"`,
      `"${(c.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sms_portal_contacts_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast({
      type: 'success',
      title: 'Contacts Exported',
      message: `Exported ${filteredContacts.length} contacts to CSV.`
    });
  };

  const handleImportClick = () => {
    showToast({
      type: 'info',
      title: 'CSV Import Ready',
      message: 'Select your CSV file to import phone numbers into SMS Admin.'
    });
  };

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Title & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Contacts Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Manage your business phone directory, tags, customer statuses, and opt-outs
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleImportClick}
              className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold rounded-xl transition-all shadow-xs"
            >
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              <span>Import</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold rounded-xl transition-all shadow-xs"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={handleOpenAddModal}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-md shadow-blue-600/20 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Add Contact</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by name, phone (+1...), email, company, or state..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-slate-300 outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Lead">Lead</option>
              <option value="Customer">Customer</option>
              <option value="Blocked">Blocked</option>
              <option value="Opted Out">Opted Out</option>
            </select>

            {/* State Filter */}
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-slate-300 outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="ALL">All States</option>
              {uniqueStates.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Contacts Data Table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Phone Number</th>
                  <th className="py-3.5 px-4 hidden md:table-cell">Email</th>
                  <th className="py-3.5 px-4 hidden lg:table-cell">State</th>
                  <th className="py-3.5 px-4">Tags</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {filteredContacts.length > 0 ? (
                  filteredContacts.map((contact) => {
                    const avatarColor = getAvatarColor(contact.name);
                    const isBlocked = contact.status === 'Blocked';
                    const isOptedOut = contact.optedOut || contact.status === 'Opted Out';

                    return (
                      <tr
                        key={contact.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
                      >
                        {/* Name & Company */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 border ${avatarColor.bg} ${avatarColor.text} ${avatarColor.border}`}
                            >
                              {getInitials(contact.name)}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 dark:text-white truncate">
                                {contact.name}
                              </p>
                              <p className="text-[11px] text-slate-400 truncate">
                                {contact.company || 'Direct Contact'}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Phone */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-1.5 font-mono text-[11px]">
                            <span>{formatPhoneNumber(contact.phone)}</span>
                            <button
                              onClick={() => handleCopyPhone(contact.phone, contact.id)}
                              className="text-slate-400 hover:text-blue-600 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Copy Phone"
                            >
                              {copiedId === contact.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </td>

                        {/* Email */}
                        <td className="py-3.5 px-4 hidden md:table-cell text-slate-500 dark:text-slate-400 truncate max-w-[160px]">
                          {contact.email}
                        </td>

                        {/* State */}
                        <td className="py-3.5 px-4 hidden lg:table-cell whitespace-nowrap">
                          <span className="text-slate-600 dark:text-slate-300 font-medium">
                            {contact.state || 'US'}
                          </span>
                        </td>

                        {/* Tags */}
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1">
                            {contact.tags?.slice(0, 2).map((t, idx) => (
                              <Badge key={idx} size="xs" variant={t === 'VIP' ? 'purple' : t === 'Customer' ? 'emerald' : 'blue'}>
                                {t}
                              </Badge>
                            ))}
                            {(contact.tags?.length || 0) > 2 && (
                              <span className="text-[10px] text-slate-400 self-center">
                                +{contact.tags.length - 2}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <Badge
                            dot
                            variant={
                              isOptedOut
                                ? 'rose'
                                : isBlocked
                                ? 'red'
                                : contact.status === 'Customer'
                                ? 'emerald'
                                : contact.status === 'Active'
                                ? 'green'
                                : 'amber'
                            }
                          >
                            {contact.status}
                          </Badge>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleMessageContact(contact)}
                              className="p-1.5 text-blue-600 hover:text-white hover:bg-blue-600 rounded-lg transition-colors"
                              title="Send SMS"
                            >
                              <MessageSquare className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleOpenEditModal(contact)}
                              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                              title="Edit Contact"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => toggleBlockContact(contact.id)}
                              className={`p-1.5 rounded-lg transition-colors ${
                                isBlocked
                                  ? 'text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                                  : 'text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                              }`}
                              title={isBlocked ? 'Unblock Number' : 'Block Number'}
                            >
                              <ShieldAlert className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => deleteContact(contact.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                              title="Delete Contact"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
                      <p className="font-semibold text-sm text-slate-700 dark:text-slate-300">
                        No contacts found
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Try adjusting your search criteria or add a new contact.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add / Edit Contact Modal */}
      <Modal
        isOpen={isAddModalOpen || Boolean(editingContact)}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingContact(null);
        }}
        title={editingContact ? 'Edit Contact' : 'Add New Contact'}
        subtitle="Provide contact details for SMS messaging and CRM records."
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setIsAddModalOpen(false);
                setEditingContact(null);
              }}
              className="px-4 py-2 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleFormSubmit}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm shadow-blue-600/20"
            >
              {editingContact ? 'Save Changes' : 'Save Contact'}
            </button>
          </>
        }
      >
        <form onSubmit={handleFormSubmit} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                First Name
              </label>
              <input
                type="text"
                required
                placeholder="John"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Last Name
              </label>
              <input
                type="text"
                required
                placeholder="Smith"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Phone Number (US)
              </label>
              <input
                type="tel"
                required
                placeholder="+1 (555) 000-0000"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <input
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Company Name
              </label>
              <input
                type="text"
                placeholder="Acme Corp"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                US State
              </label>
              <select
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
              >
                <option value="New York">New York</option>
                <option value="Texas">Texas</option>
                <option value="Florida">Florida</option>
                <option value="California">California</option>
                <option value="New Jersey">New Jersey</option>
                <option value="Illinois">Illinois</option>
                <option value="Arizona">Arizona</option>
                <option value="Nevada">Nevada</option>
                <option value="North Carolina">North Carolina</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
              >
                <option value="Lead">Lead</option>
                <option value="Customer">Customer</option>
                <option value="Active">Active</option>
                <option value="Blocked">Blocked</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Tags (Comma-separated)
              </label>
              <input
                type="text"
                placeholder="Lead, VIP, Follow-up"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Internal Notes
            </label>
            <textarea
              rows={2}
              placeholder="Add details about this customer or previous interactions..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500 resize-none"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
