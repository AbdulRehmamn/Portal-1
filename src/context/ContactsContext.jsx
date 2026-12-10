import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabaseClient';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';

const ContactsContext = createContext(null);

// Map a Supabase row → the shape the UI expects (camelCase)
function rowToContact(row) {
  return {
    id:             row.id,
    name:           row.name,
    firstName:      row.first_name,
    lastName:       row.last_name,
    phone:          row.phone,
    rawPhone:       row.raw_phone,
    email:          row.email,
    company:        row.company,
    state:          row.state,
    stateCode:      row.state_code,
    city:           row.city,
    status:         row.status,
    optedOut:       row.opted_out,
    tags:           row.tags || [],
    notes:          row.notes,
    assignedNumber: row.assigned_number,
    firstContact:   row.first_contact,
    lastContact:    row.last_contact
  };
}

// Map UI shape → Supabase column names (snake_case)
function contactToRow(data) {
  return {
    name:            data.name,
    first_name:      data.firstName,
    last_name:       data.lastName,
    phone:           data.phone,
    raw_phone:       data.rawPhone || (data.phone || '').replace(/\D/g, ''),
    email:           data.email || null,
    company:         data.company || null,
    state:           data.state || null,
    state_code:      data.stateCode || null,
    city:            data.city || null,
    status:          data.status || 'Lead',
    opted_out:       data.optedOut || false,
    tags:            data.tags || ['Lead'],
    notes:           data.notes || null,
    assigned_number: data.assignedNumber || null,
    updated_at:      new Date().toISOString()
  };
}

export function ContactsProvider({ children }) {
  const { showToast } = useToast();
  const { isAuthenticated } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // ── Load contacts from Supabase ─────────────────────────────────────────────
  const loadContacts = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setContacts((data || []).map(rowToContact));
    } catch (err) {
      console.error('Failed to load contacts:', err.message);
      showToast({ type: 'error', title: 'Contacts Error', message: 'Could not load contacts.' });
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, showToast]);

  useEffect(() => {
    if (isAuthenticated) {
      loadContacts();
    } else {
      setContacts([]);
    }
  }, [isAuthenticated, loadContacts]);

  // ── Add ────────────────────────────────────────────────────────────────────
  const addContact = useCallback(async (contactData) => {
    try {
      const row = {
        ...contactToRow(contactData),
        first_contact: new Date().toISOString(),
        last_contact:  new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('contacts')
        .insert(row)
        .select()
        .single();

      if (error) throw error;

      const newContact = rowToContact(data);
      setContacts((prev) => [newContact, ...prev]);
      showToast({ type: 'success', title: 'Contact Added', message: `${newContact.name} was added to contacts.` });
      return newContact;
    } catch (err) {
      console.error('addContact error:', err.message);
      showToast({ type: 'error', title: 'Add Failed', message: err.message || 'Could not add contact.' });
      return null;
    }
  }, [showToast]);

  // ── Update ─────────────────────────────────────────────────────────────────
  const updateContact = useCallback(async (id, updates) => {
    try {
      const row = {
        ...contactToRow(updates),
        last_contact: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('contacts')
        .update(row)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setContacts((prev) => prev.map((c) => (c.id === id ? rowToContact(data) : c)));
      showToast({ type: 'success', title: 'Contact Updated', message: 'Contact details have been updated.' });
    } catch (err) {
      console.error('updateContact error:', err.message);
      showToast({ type: 'error', title: 'Update Failed', message: err.message || 'Could not update contact.' });
    }
  }, [showToast]);

  // ── Delete ─────────────────────────────────────────────────────────────────
  const deleteContact = useCallback(async (id) => {
    const target = contacts.find((c) => c.id === id);
    try {
      const { error } = await supabase.from('contacts').delete().eq('id', id);
      if (error) throw error;

      setContacts((prev) => prev.filter((c) => c.id !== id));
      showToast({ type: 'info', title: 'Contact Removed', message: target ? `${target.name} was removed.` : 'Contact was removed.' });
    } catch (err) {
      console.error('deleteContact error:', err.message);
      showToast({ type: 'error', title: 'Delete Failed', message: err.message || 'Could not remove contact.' });
    }
  }, [contacts, showToast]);

  // ── Add Note ───────────────────────────────────────────────────────────────
  const addNote = useCallback(async (id, noteText) => {
    if (!noteText.trim()) return;
    const contact = contacts.find((c) => c.id === id);
    if (!contact) return;

    const timestamp = new Date().toLocaleDateString();
    const updatedNotes = contact.notes
      ? `${contact.notes}\n[${timestamp}] ${noteText}`
      : `[${timestamp}] ${noteText}`;

    try {
      const { data, error } = await supabase
        .from('contacts')
        .update({ notes: updatedNotes, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setContacts((prev) => prev.map((c) => (c.id === id ? rowToContact(data) : c)));
      showToast({ type: 'success', title: 'Note Added', message: 'New note saved to contact history.' });
    } catch (err) {
      console.error('addNote error:', err.message);
      showToast({ type: 'error', title: 'Note Failed', message: 'Could not save note.' });
    }
  }, [contacts, showToast]);

  // ── Block / Unblock ────────────────────────────────────────────────────────
  const toggleBlockContact = useCallback(async (id) => {
    const contact = contacts.find((c) => c.id === id);
    if (!contact) return;

    const isBlocked = contact.status === 'Blocked';
    const newStatus = isBlocked ? 'Active' : 'Blocked';

    try {
      const { data, error } = await supabase
        .from('contacts')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setContacts((prev) => prev.map((c) => (c.id === id ? rowToContact(data) : c)));
      showToast({
        type: isBlocked ? 'info' : 'warning',
        title: isBlocked ? 'Number Unblocked' : 'Number Blocked',
        message: `${contact.phone} is now ${newStatus.toLowerCase()}.`
      });
    } catch (err) {
      console.error('toggleBlockContact error:', err.message);
    }
  }, [contacts, showToast]);

  // ── Lookup by phone (synchronous, local state) ─────────────────────────────
  const getContactByPhone = useCallback((phone) => {
    if (!phone) return null;
    const clean = phone.replace(/\D/g, '');
    return contacts.find((c) =>
      (c.phone || '').replace(/\D/g, '') === clean ||
      (c.rawPhone || '') === clean
    );
  }, [contacts]);

  return (
    <ContactsContext.Provider
      value={{
        contacts,
        isLoading,
        addContact,
        updateContact,
        deleteContact,
        addNote,
        toggleBlockContact,
        getContactByPhone,
        loadContacts
      }}
    >
      {children}
    </ContactsContext.Provider>
  );
}

export function useContacts() {
  const context = useContext(ContactsContext);
  if (!context) throw new Error('useContacts must be used within a ContactsProvider');
  return context;
}
