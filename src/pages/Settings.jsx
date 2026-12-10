import React, { useEffect, useState } from 'react';
import {
  User,
  MessageSquare,
  Moon,
  Sun,
  Monitor,
  Download,
  Save,
  Smartphone
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { INITIAL_PHONE_NUMBERS } from '../data/mockData';
import InstallPWAButton from '../components/common/InstallPWAButton';
import { getInitials } from '../utils/helpers';
import { getSettings, saveSettings } from '../services/api';


/**
 * Get one first name dynamically.
 *
 * Priority:
 * 1. User's first_name
 * 2. First word from full_name
 * 3. First part of the email address
 *
 * Examples:
 * john.smith@gmail.com = John
 * sarah-jones@gmail.com = Sarah
 * michael_123@gmail.com = Michael
 */
const getFirstNameFromUser = (user) => {
  const savedFirstName =
    user?.firstName ||
    user?.first_name ||
    user?.user_metadata?.first_name;

  if (savedFirstName) {
    return formatName(savedFirstName);
  }

  const fullName =
    user?.name ||
    user?.fullName ||
    user?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name;

  if (fullName) {
    const firstName = fullName.trim().split(/\s+/)[0];
    return formatName(firstName);
  }

  const email = user?.email || '';

  if (!email.includes('@')) {
    return 'User';
  }

  const emailUsername = email.split('@')[0];

  // Take the first section before a dot, underscore, dash, or plus sign.
  const firstSection = emailUsername.split(/[._+\-]/)[0];

  // Remove numbers and special characters.
  const cleanedName = firstSection.replace(/[^a-zA-Z]/g, '');

  return formatName(cleanedName) || 'User';
};

const formatName = (name) => {
  if (!name) return '';

  const cleanedName = String(name)
    .trim()
    .replace(/[^a-zA-ZÀ-ÿ']/g, '');

  if (!cleanedName) return '';

  return (
    cleanedName.charAt(0).toUpperCase() +
    cleanedName.slice(1).toLowerCase()
  );
};

const getUserPhone = (user) =>
  user?.phone ||
  user?.phoneNumber ||
  user?.phone_number ||
  user?.user_metadata?.phone ||
  user?.user_metadata?.phone_number ||
  '';

const getUserRole = (user) =>
  user?.role ||
  user?.user_metadata?.role ||
  user?.app_metadata?.role ||
  'User';

export default function Settings() {
  const { user, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();

  // Dynamic profile information
  const [profileName, setProfileName] = useState(() =>
    getFirstNameFromUser(user)
  );

  const [profileEmail, setProfileEmail] = useState(
    () => user?.email || ''
  );

  const [profilePhone, setProfilePhone] = useState(() =>
    getUserPhone(user)
  );

  // Update information when the signed-in user changes.
  useEffect(() => {
    setProfileName(getFirstNameFromUser(user));
    setProfileEmail(user?.email || '');
    setProfilePhone(getUserPhone(user));
  }, [user]);

  // Messaging Settings
  const [defaultNumber, setDefaultNumber] = useState(
    INITIAL_PHONE_NUMBERS?.[0]?.number || ''
  );
  const [charWarning, setCharWarning] = useState('140');
  const [deliveryAlerts, setDeliveryAlerts] = useState(true);
  const [incomingAlerts, setIncomingAlerts] = useState(true);
  const [autoCompliance, setAutoCompliance] = useState(true);

  // Load saved messaging settings from Supabase on mount
  useEffect(() => {
    getSettings().then((result) => {
      if (result.success && result.data && Object.keys(result.data).length > 0) {
        const s = result.data;
        if (s.defaultNumber)        setDefaultNumber(s.defaultNumber);
        if (s.charWarningThreshold) setCharWarning(String(s.charWarningThreshold));
        if (s.enableDeliveryAlerts !== undefined) setDeliveryAlerts(s.enableDeliveryAlerts);
        if (s.enableIncomingAlerts !== undefined) setIncomingAlerts(s.enableIncomingAlerts);
        if (s.autoAppendOptOut     !== undefined) setAutoCompliance(s.autoAppendOptOut);
      }
    });
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    try {
      await updateProfile({
        name: profileName.trim(),
        first_name: profileName.trim(),
        email: profileEmail.trim(),
        phone: profilePhone.trim()
      });

      showToast({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your profile information has been saved.'
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        message:
          error?.message ||
          'Your profile information could not be updated.'
      });
    }
  };

  const handleSaveMessagingSettings = async (e) => {
    e.preventDefault();

    const result = await saveSettings({
      defaultNumber,
      charWarningThreshold: Number(charWarning),
      enableDeliveryAlerts: deliveryAlerts,
      enableIncomingAlerts: incomingAlerts,
      autoAppendOptOut:     autoCompliance
    });

    if (result.success) {
      showToast({
        type: 'success',
        title: 'Settings Saved',
        message: 'Messaging preferences and default sender ID updated.'
      });
    } else {
      showToast({
        type: 'error',
        title: 'Save Failed',
        message: result.message || 'Could not save messaging settings.'
      });
    }
  };

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Portal Settings
          </h1>

          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Configure your operator profile, default messaging routes,
            appearance, and PWA setup
          </p>
        </div>

        {/* Profile Settings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <User className="w-5 h-5 text-blue-600" />

            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              Profile &amp; Operator Identity
            </h2>
          </div>

          <form
            onSubmit={handleSaveProfile}
            className="space-y-4 text-xs"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-lg font-bold shadow-md shadow-blue-500/20">
                {getInitials(profileName || 'User')}
              </div>

              <div>
                <p className="font-semibold text-slate-900 dark:text-white text-sm">
                  {profileName || 'User'}
                </p>

                <p className="text-slate-400 text-xs capitalize">
                  {getUserRole(user)}
                </p>

                {profileEmail && (
                  <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
                    {profileEmail}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  First Name
                </label>

                <input
                  id="profile-name"
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  autoComplete="given-name"
                  placeholder="First name"
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Email Address
                </label>

                <input
                  id="profile-email"
                  type="email"
                  value={profileEmail}
                  readOnly
                  autoComplete="email"
                  className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-300 outline-none cursor-not-allowed"
                />

                <p className="text-[10px] text-slate-400 mt-1">
                  Email is connected to the signed-in account.
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-phone"
                className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Direct Operator Phone Number
              </label>

              <input
                id="profile-phone"
                type="tel"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                autoComplete="tel"
                placeholder="Enter your phone number"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:border-blue-500 max-w-sm"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs shadow-sm shadow-blue-600/20 transition-all"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Profile</span>
              </button>
            </div>
          </form>
        </div>

        {/* Messaging Settings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <MessageSquare className="w-5 h-5 text-blue-600" />

            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              Messaging &amp; Delivery Preferences
            </h2>
          </div>

          <form
            onSubmit={handleSaveMessagingSettings}
            className="space-y-4 text-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="default-number"
                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Default Outbound Sending Number
                </label>

                <select
                  id="default-number"
                  value={defaultNumber}
                  onChange={(e) => setDefaultNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:border-blue-500 cursor-pointer"
                >
                  {INITIAL_PHONE_NUMBERS.map((num) => (
                    <option key={num.id} value={num.number}>
                      {num.number} ({num.state})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="character-warning"
                  className="block font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Character Count Warning Threshold
                </label>

                <select
                  id="character-warning"
                  value={charWarning}
                  onChange={(e) => setCharWarning(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="120">120 characters</option>
                  <option value="140">140 characters</option>
                  <option value="150">150 characters</option>
                  <option value="160">
                    160 characters (1 full segment)
                  </option>
                </select>
              </div>
            </div>

            {/* Notification Toggles */}
            <div className="space-y-3 pt-2">
              <label className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 cursor-pointer">
                <div className="pr-4">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Delivery &amp; Read Notifications
                  </p>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Receive visual confirmations when an SMS is delivered
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={deliveryAlerts}
                  onChange={(e) =>
                    setDeliveryAlerts(e.target.checked)
                  }
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 cursor-pointer">
                <div className="pr-4">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Incoming Message Notifications
                  </p>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Play sound and show alerts for new incoming replies
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={incomingAlerts}
                  onChange={(e) =>
                    setIncomingAlerts(e.target.checked)
                  }
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 cursor-pointer">
                <div className="pr-4">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Auto-append STOP Opt-out Instructions
                  </p>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Helps maintain CTIA and TCPA messaging compliance
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={autoCompliance}
                  onChange={(e) =>
                    setAutoCompliance(e.target.checked)
                  }
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                />
              </label>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs shadow-sm shadow-blue-600/20 transition-all"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Messaging Preferences</span>
              </button>
            </div>
          </form>
        </div>

        {/* Appearance Settings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Sun className="w-5 h-5 text-amber-500" />

            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              Interface Appearance
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all ${
                theme === 'light'
                  ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 font-semibold ring-1 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <Sun className="w-5 h-5 text-amber-500" />

              <div>
                <p className="text-xs font-bold">Light Mode</p>
                <p className="text-[11px] text-slate-400 font-normal">
                  Clean daytime theme
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all ${
                theme === 'dark'
                  ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 font-semibold ring-1 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <Moon className="w-5 h-5 text-blue-400" />

              <div>
                <p className="text-xs font-bold">Dark Mode</p>
                <p className="text-[11px] text-slate-400 font-normal">
                  High-contrast night theme
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTheme('system')}
              className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all ${
                theme === 'system'
                  ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 font-semibold ring-1 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <Monitor className="w-5 h-5 text-purple-400" />

              <div>
                <p className="text-xs font-bold">System Sync</p>
                <p className="text-[11px] text-slate-400 font-normal">
                  Matches your device setting
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* PWA Installation */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Smartphone className="w-5 h-5 text-blue-600" />

            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              Progressive Web App (PWA) Installation
            </h2>
          </div>

          <div className="space-y-4">
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              This portal is configured as a standalone Progressive Web
              Application. You can install it on Windows, macOS, ChromeOS,
              Android, and iOS devices.
            </p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-blue-50/60 dark:bg-slate-800/60 border border-blue-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shrink-0">
                  <Download className="w-5 h-5" />
                </div>

                <div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                    Desktop &amp; Mobile Standalone App
                  </h4>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Offline cache &bull; App shortcut &bull; No address bar
                  </p>
                </div>
              </div>

              <InstallPWAButton variant="settings" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}