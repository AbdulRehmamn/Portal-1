import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabaseClient';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';

const TemplatesContext = createContext(null);

// Map Supabase row → UI shape
function rowToTemplate(row) {
  return {
    id:             row.id,
    name:           row.name,
    category:       row.category,
    body:           row.body,
    characterCount: (row.body || '').length,
    tags:           row.tags || []
  };
}

export function TemplatesProvider({ children }) {
  const { showToast } = useToast();
  const { isAuthenticated } = useAuth();
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // ── Load templates from Supabase ────────────────────────────────────────────
  const loadTemplates = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('templates')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setTemplates((data || []).map(rowToTemplate));
    } catch (err) {
      console.error('Failed to load templates:', err.message);
      showToast({ type: 'error', title: 'Templates Error', message: 'Could not load templates.' });
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, showToast]);

  useEffect(() => {
    if (isAuthenticated) {
      loadTemplates();
    } else {
      setTemplates([]);
    }
  }, [isAuthenticated, loadTemplates]);

  // ── Add ────────────────────────────────────────────────────────────────────
  const addTemplate = useCallback(async (templateData) => {
    try {
      const row = {
        name:       templateData.name,
        category:   templateData.category || null,
        body:       templateData.body,
        tags:       templateData.tags || ['Custom'],
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('templates')
        .insert(row)
        .select()
        .single();

      if (error) throw error;

      const newTemplate = rowToTemplate(data);
      setTemplates((prev) => [newTemplate, ...prev]);
      showToast({ type: 'success', title: 'Template Created', message: `Template "${newTemplate.name}" has been saved.` });
      return newTemplate;
    } catch (err) {
      console.error('addTemplate error:', err.message);
      showToast({ type: 'error', title: 'Save Failed', message: err.message || 'Could not save template.' });
      return null;
    }
  }, [showToast]);

  // ── Update ─────────────────────────────────────────────────────────────────
  const updateTemplate = useCallback(async (id, updates) => {
    try {
      const row = {
        ...(updates.name     !== undefined && { name:     updates.name }),
        ...(updates.category !== undefined && { category: updates.category }),
        ...(updates.body     !== undefined && { body:     updates.body }),
        ...(updates.tags     !== undefined && { tags:     updates.tags }),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('templates')
        .update(row)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setTemplates((prev) => prev.map((t) => (t.id === id ? rowToTemplate(data) : t)));
      showToast({ type: 'success', title: 'Template Updated', message: 'Template changes saved.' });
    } catch (err) {
      console.error('updateTemplate error:', err.message);
      showToast({ type: 'error', title: 'Update Failed', message: err.message || 'Could not update template.' });
    }
  }, [showToast]);

  // ── Delete ─────────────────────────────────────────────────────────────────
  const deleteTemplate = useCallback(async (id) => {
    const target = templates.find((t) => t.id === id);
    try {
      const { error } = await supabase.from('templates').delete().eq('id', id);
      if (error) throw error;

      setTemplates((prev) => prev.filter((t) => t.id !== id));
      showToast({ type: 'info', title: 'Template Deleted', message: target ? `"${target.name}" was removed.` : 'Template was removed.' });
    } catch (err) {
      console.error('deleteTemplate error:', err.message);
      showToast({ type: 'error', title: 'Delete Failed', message: err.message || 'Could not delete template.' });
    }
  }, [templates, showToast]);

  return (
    <TemplatesContext.Provider value={{ templates, isLoading, addTemplate, updateTemplate, deleteTemplate }}>
      {children}
    </TemplatesContext.Provider>
  );
}

export function useTemplates() {
  const context = useContext(TemplatesContext);
  if (!context) throw new Error('useTemplates must be used within a TemplatesProvider');
  return context;
}
