import React from 'react';
import { Download, CheckCircle2 } from 'lucide-react';
import { usePWA } from '../../context/PWAContext';
import { useToast } from '../../context/ToastContext';

export default function InstallPWAButton({ variant = 'sidebar', className = '' }) {
  const { isInstallable, isInstalled, triggerInstall } = usePWA();
  const { showToast } = useToast();

  const handleInstall = async () => {
    try {
      const res = await triggerInstall();
      if (res?.outcome === 'accepted') {
        showToast({
          type: 'success',
          title: 'App Installed',
          message: 'SMS Admin Portal is now installed on your device.'
        });
      }
    } catch (e) {
      console.error('PWA install error:', e);
    }
  };

  if (isInstalled) {
    if (variant === 'settings') {
      return (
        <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 font-medium">
          <CheckCircle2 className="w-4 h-4" />
          <span>App Installed (Standalone Mode)</span>
        </div>
      );
    }
    return null;
  }

  if (!isInstallable && variant !== 'settings') {
    return null;
  }

  if (variant === 'settings') {
    return (
      <button
        onClick={handleInstall}
        disabled={!isInstallable}
        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-all shadow-sm shadow-blue-600/20"
      >
        <Download className="w-4 h-4" />
        <span>{isInstallable ? 'Install Messaging Portal App' : 'PWA Ready (Check browser bar)'}</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleInstall}
      className={`group flex items-center gap-2.5 w-full px-3 py-2 text-xs font-medium rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 hover:text-blue-300 border border-blue-500/20 transition-all ${className}`}
      title="Install SMS Portal on your Desktop or Device"
    >
      <Download className="w-4 h-4 shrink-0 text-blue-400 group-hover:scale-110 transition-transform" />
      <span className="truncate">Install Portal App</span>
    </button>
  );
}
