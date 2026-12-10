import React from 'react';
import { FileText, X } from 'lucide-react';
import { useTemplates } from '../../context/TemplatesContext';
import { interpolateTemplate } from '../../utils/helpers';

export default function TemplateSelectorModal({ isOpen, onClose, onSelectTemplate, contact }) {
  const { templates } = useTemplates();

  if (!isOpen) return null;

  return (
    <div className="absolute bottom-16 left-12 z-40 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xl w-80 max-h-96 overflow-y-auto animate-slide-up">
      <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-blue-600" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Insert Template</span>
        </div>
        <button
          onClick={onClose}
          className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-2">
        {templates.map((tpl) => {
          const previewText = interpolateTemplate(tpl.body, contact);
          return (
            <div
              key={tpl.id}
              onClick={() => {
                onSelectTemplate(previewText);
                onClose();
              }}
              className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-blue-500/40 dark:hover:border-blue-500/40 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 cursor-pointer transition-all text-left"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {tpl.name}
                </span>
                <span className="text-[10px] text-slate-400">
                  {tpl.category}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {previewText}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
