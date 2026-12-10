import React from 'react';

export function ConversationItemSkeleton() {
  return (
    <div className="flex items-center gap-3.5 p-3.5 border-b border-slate-100 dark:border-slate-800/60 animate-pulse">
      <div className="w-11 h-11 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex justify-between items-center">
          <div className="h-3.5 w-28 bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="h-3 w-12 bg-slate-200 dark:bg-slate-800 rounded" />
        </div>
        <div className="h-3 w-4/5 bg-slate-200 dark:bg-slate-800 rounded" />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ cols = 6 }) {
  return (
    <tr className="border-b border-slate-100 dark:border-slate-800 animate-pulse">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="py-4 px-4">
          <div className={`h-4 bg-slate-200 dark:bg-slate-800 rounded ${i === 0 ? 'w-32' : 'w-20'}`} />
        </td>
      ))}
    </tr>
  );
}

export function CardSkeleton() {
  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse space-y-3">
      <div className="flex justify-between items-center">
        <div className="h-3.5 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="h-7 w-20 bg-slate-200 dark:bg-slate-800 rounded" />
      <div className="h-3 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
    </div>
  );
}
