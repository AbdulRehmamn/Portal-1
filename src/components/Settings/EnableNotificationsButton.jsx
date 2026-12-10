import React from 'react';
import { Bell, Check, Loader2 } from 'lucide-react';

import { usePWA } from '../../context/PWAContext';

export default function EnableNotificationsButton() {
  const {
    enablePushNotifications,
    pushEnabled,
    isPushLoading,
    pushError,
    isPushSupported
  } = usePWA();

if (!isPushSupported) {
    return (
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Push notifications are not supported in this browser.
      </p>
    );
  }

if (pushEnabled) {
    return (
      <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
        <Check className="w-4 h-4" />
        <span>Notifications are enabled.</span>
      </div>
    );
  }

return (
    <div>
      <button
        type="button"
        onClick={enablePushNotifications}
        disabled={isPushLoading}
        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPushLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Bell className="w-4 h-4" />
        )}

{isPushLoading
          ? 'Enabling...'
          : 'Enable Notifications'}
      </button>

{pushError && (
        <p className="mt-2 text-xs text-rose-500">
          {pushError}
        </p>
      )}
    </div>
  );
}
