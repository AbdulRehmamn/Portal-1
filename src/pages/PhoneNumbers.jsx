import React, { useCallback, useEffect, useState } from 'react';
import { PhoneCall, Copy, Check, RefreshCw, Radio, MessageSquare, AlertCircle } from 'lucide-react';
import { getNumbers } from '../services/api';
import { useToast } from '../context/ToastContext';
import Badge from '../components/common/Badge';

export default function PhoneNumbers() {
  const { showToast } = useToast();
  const [numbers, setNumbers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const loadNumbers = useCallback(async (notify = false) => {
    const result = await getNumbers();
    if (result.success) {
      setNumbers(result.data || []);
      setError('');
      if (notify) showToast({ type: 'success', title: 'Numbers Synced', message: 'Live Telnyx numbers refreshed.' });
    } else {
      setError(result.message || 'Unable to load Telnyx numbers.');
    }
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    loadNumbers();
    const timer = setInterval(() => loadNumbers(false), 15000);
    return () => clearInterval(timer);
  }, [loadNumbers]);

  const handleCopy = async (phone, id) => {
    await navigator.clipboard.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Live Telnyx Numbers</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Numbers are loaded directly from your Telnyx account and refresh every 15 seconds.
            </p>
          </div>
          <button onClick={() => loadNumbers(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Telnyx
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-4 rounded-2xl border border-amber-200 bg-amber-50 text-amber-800 text-sm">
            <AlertCircle className="w-5 h-5" /> {error} Check your <strong>.env</strong> Telnyx API key.
          </div>
        )}

        {!loading && !error && numbers.length === 0 && (
          <div className="p-10 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-center">
            <PhoneCall className="w-10 h-10 mx-auto text-slate-400 mb-3" />
            <p className="font-semibold text-slate-800 dark:text-white">No Telnyx numbers found</p>
            <p className="text-xs text-slate-500 mt-1">Buy/assign a number in Telnyx, then press Refresh.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {numbers.map((item) => (
            <div key={item.id} className={`bg-white dark:bg-slate-900 border rounded-3xl p-6 shadow-sm ${item.isDefault ? 'border-blue-500 ring-1 ring-blue-500/20' : 'border-slate-200 dark:border-slate-800'}`}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">{item.friendlyName}</p>
                    {item.isDefault && <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 text-blue-700">Default</span>}
                  </div>
                  <h3 className="text-xl font-bold font-mono text-slate-900 dark:text-white">{item.number}</h3>
                </div>
                <Badge dot variant={String(item.status).toLowerCase() === 'active' ? 'emerald' : 'slate'} size="xs">{item.status}</Badge>
              </div>

              <div className="flex flex-wrap gap-2 mb-5 text-[11px]">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center gap-1"><Radio className="w-3 h-3 text-emerald-500" /> {item.smsEnabled ? 'SMS Ready' : 'No Messaging Profile'}</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">Carrier: Telnyx</span>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <div className="flex gap-4 text-slate-600 dark:text-slate-300">
                  <span><strong>{item.messagesSent}</strong> sent</span>
                  <span><strong>{item.messagesReceived}</strong> received</span>
                </div>
                <button onClick={() => handleCopy(item.number, item.id)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
                  {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
