import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from 'react';

import {
  getPushPublicKey,
  savePushSubscription
} from '../services/api';

const PWAContext = createContext(null);

function urlBase64ToUint8Array(value) {
  const padding = '='.repeat(
    (4 - (value.length % 4)) % 4
  );

const base64 = (value + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

const rawData = window.atob(base64);

return Uint8Array.from(
    [...rawData].map((character) =>
      character.charCodeAt(0)
    )
  );
}

function isStandaloneMode() {
  return (
    window.matchMedia?.(
      '(display-mode: standalone)'
    ).matches ||
    window.navigator.standalone === true ||
    document.referrer.includes('android-app://')
  );
}

export function PWAProvider({ children }) {
  const [deferredPrompt, setDeferredPrompt] =
    useState(null);

const [isInstallable, setIsInstallable] =
    useState(false);

const [isInstalled, setIsInstalled] =
    useState(false);

const [pushEnabled, setPushEnabled] =
    useState(false);

const [isPushSupported, setIsPushSupported] =
    useState(false);

const [isPushLoading, setIsPushLoading] =
    useState(false);

const [pushError, setPushError] =
    useState(null);

useEffect(() => {
    setIsInstalled(isStandaloneMode());

const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
      setIsInstallable(true);
    };

const handleAppInstalled = () => {
      setIsInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
    };

window.addEventListener(
      'beforeinstallprompt',
      handleBeforeInstallPrompt
    );

window.addEventListener(
      'appinstalled',
      handleAppInstalled
    );

return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );

window.removeEventListener(
        'appinstalled',
        handleAppInstalled
      );
    };
  }, []);

const enablePushNotifications = useCallback(
    async () => {
      setPushError(null);

if (
        typeof window === 'undefined' ||
        typeof navigator === 'undefined'
      ) {
        return {
          success: false,
          message: 'Notifications are unavailable.'
        };
      }

const supported =
        'serviceWorker' in navigator &&
        'PushManager' in window &&
        'Notification' in window;

setIsPushSupported(supported);

if (!supported) {
        const message =
          'Push notifications are not supported in this browser.';

setPushError(message);

return {
          success: false,
          message
        };
      }

setIsPushLoading(true);

try {
        const permission =
          Notification.permission === 'granted'
            ? 'granted'
            : await Notification.requestPermission();

if (permission !== 'granted') {
          const message =
            'Notification permission was not granted.';

setPushError(message);

return {
            success: false,
            message
          };
        }

const keyResult =
          await getPushPublicKey();

if (
          !keyResult.success ||
          !keyResult.data?.publicKey
        ) {
          const message =
            keyResult.message ||
            'Push notification key is unavailable.';

setPushError(message);

return {
            success: false,
            message
          };
        }

const registration =
          await navigator.serviceWorker.ready;

let subscription =
          await registration.pushManager.getSubscription();

if (!subscription) {
          subscription =
            await registration.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey:
                urlBase64ToUint8Array(
                  keyResult.data.publicKey
                )
            });
        }

const subscriptionPayload =
          subscription.toJSON();

const saveResult =
          await savePushSubscription(
            subscriptionPayload
          );

if (!saveResult.success) {
          const message =
            saveResult.message ||
            'Unable to save push subscription.';

setPushError(message);

return {
            success: false,
            message
          };
        }

setPushEnabled(true);
        setPushError(null);

return {
          success: true,
          subscription: subscriptionPayload
        };
      } catch (error) {
        console.error(
          'Push notification setup failed:',
          error
        );

const message =
          error.message ||
          'Unable to enable push notifications.';

setPushError(message);

return {
          success: false,
          message
        };
      } finally {
        setIsPushLoading(false);
      }
    },
    []
  );

useEffect(() => {
    const supported =
      typeof window !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      'PushManager' in window &&
      'Notification' in window;

setIsPushSupported(supported);

// Do not request permission automatically.
    // Browsers, especially iOS, require a user gesture.
    //
    // Call enablePushNotifications() from a button
    // after the user clicks "Enable Notifications".
  }, []);

const triggerInstall = useCallback(async () => {
    if (!deferredPrompt) {
      return {
        outcome: 'dismissed',
        reason: 'no-prompt'
      };
    }

deferredPrompt.prompt();

const choice =
      await deferredPrompt.userChoice;

const outcome = choice?.outcome || 'dismissed';

if (outcome === 'accepted') {
      setIsInstalled(true);
      setIsInstallable(false);
    }

setDeferredPrompt(null);

return {
      outcome
    };
  }, [deferredPrompt]);

return (
    <PWAContext.Provider
      value={{
        isInstallable,
        isInstalled,
        pushEnabled,
        isPushSupported,
        isPushLoading,
        pushError,
        enablePushNotifications,
        triggerInstall
      }}
    >
      {children}
    </PWAContext.Provider>
  );
}

export function usePWA() {
  const context = useContext(PWAContext);

if (!context) {
    throw new Error(
      'usePWA must be used within a PWAProvider'
    );
  }

return context;
}
