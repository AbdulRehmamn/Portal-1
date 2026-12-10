import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Plus,
  Edit2,
  Trash2,
  Send,
  Copy,
  Check,
  Tag,
  Sparkles
} from 'lucide-react';
import { useTemplates } from '../context/TemplatesContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';

export default function Templates() {
  const navigate = useNavigate();
  const { templates, addTemplate, updateTemplate, deleteTemplate } = useTemplates();
  const { showToast } = useToast();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Form State
  const initialForm = {
    name: '',
    category: 'Sales',
    body: '',
    tags: 'Sales, Follow-up'
  };
  const [formData, setFormData] = useState(initialForm);

  const handleOpenAddModal = () => {
    setFormData(initialForm);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (tpl) => {
    setEditingTemplate(tpl);
    setFormData({
      name: tpl.name,
      category: tpl.category || 'General',
      body: tpl.body,
      tags: tpl.tags?.join(', ') || 'Custom'
    });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const tagArray = formData.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingTemplate) {
      updateTemplate(editingTemplate.id, {
        name: formData.name.trim(),
        category: formData.category,
        body: formData.body.trim(),
        tags: tagArray
      });
      setEditingTemplate(null);
    } else {
      addTemplate({
        name: formData.name.trim(),
        category: formData.category,
        body: formData.body.trim(),
        tags: tagArray
      });
      setIsAddModalOpen(false);
    }
  };

  const handleInsertTag = (tag) => {
    setFormData((prev) => ({
      ...prev,
      body: prev.body + ` {{${tag}}}`
    }));
  };

  const handleCopyTemplate = (body, id) => {
    navigator.clipboard.writeText(body);
    setCopiedId(id);
    showToast({
      type: 'info',
      title: 'Template Copied',
      message: 'Template text copied to clipboard.'
    });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleUseTemplate = (tpl) => {
    navigate('/messages/new');
  };

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Message Templates
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Standardized SMS snippets with dynamic variables for quick customer replies
            </p>
          </div>

          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-md shadow-blue-600/20 transition-all active:scale-95 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>New Template</span>
          </button>
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header row */}
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      {tpl.name}
                    </h3>
                    <span className="text-[11px] text-slate-400">
                      Category: {tpl.category || 'General'}
                    </span>
                  </div>
                  <Badge variant="blue" size="xs">
                    {tpl.characterCount || tpl.body.length} chars
                  </Badge>
                </div>

                {/* Body Preview */}
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 rounded-2xl text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-sans min-h-[90px] whitespace-pre-wrap">
                  {tpl.body}
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 mt-3">
                  {tpl.tags?.map((t, idx) => (
                    <Badge key={idx} variant="slate" size="xs">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => handleCopyTemplate(tpl.body, tpl.id)}
                  className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"
                >
                  {copiedId === tpl.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-500">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Text</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEditModal(tpl)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    title="Edit Template"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteTemplate(tpl.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    title="Delete Template"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleUseTemplate(tpl)}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white rounded-lg text-xs font-semibold transition-all ml-1"
                  >
                    <Send className="w-3 h-3" />
                    <span>Use</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add / Edit Template Modal */}
      <Modal
        isOpen={isAddModalOpen || Boolean(editingTemplate)}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingTemplate(null);
        }}
        title={editingTemplate ? 'Edit Template' : 'Create Message Template'}
        subtitle="Write template text with dynamic placeholders like {{firstName}}."
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setIsAddModalOpen(false);
                setEditingTemplate(null);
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
              {editingTemplate ? 'Save Changes' : 'Create Template'}
            </button>
          </>
        }
      >
        <form onSubmit={handleFormSubmit} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Template Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Appointment Confirmation"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
              >
                <option value="Sales">Sales</option>
                <option value="Scheduling">Scheduling</option>
                <option value="Onboarding">Onboarding</option>
                <option value="Billing">Billing</option>
                <option value="Support">Support</option>
              </select>
            </div>
          </div>

          {/* Quick Insert Tag helper bar */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Template Body
              </label>
              <span className="text-[10px] text-slate-400">
                {formData.body.length} / 160 chars
              </span>
            </div>

            <div className="flex items-center gap-1.5 mb-2 overflow-x-auto pb-1">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-blue-500" /> Insert:
              </span>
              {['firstName', 'lastName', 'company', 'phone'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleInsertTag(tag)}
                  className="px-2 py-0.5 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-md text-[11px] font-mono hover:bg-blue-600 hover:text-white transition-colors"
                >
                  +{`{${tag}}`}
                </button>
              ))}
            </div>

            <textarea
              rows={4}
              required
              placeholder="Hi {{firstName}}, this is a message from {{company}}..."
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:border-blue-500 resize-none leading-relaxed"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tags (comma separated)
            </label>
            <input
              type="text"
              placeholder="Sales, Outreach, Quick"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-blue-500"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
