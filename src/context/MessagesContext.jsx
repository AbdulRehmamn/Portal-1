import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';

import { cleanPhoneNumber } from '../utils/formatters';

import {
  deleteConversation as deleteConversationApi,
  getConversations,
  markConversationRead,
  sendMessage as sendMessageApi,
  subscribeRealtime,
  toggleConversationArchive
} from '../services/api';

import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';

const MessagesContext = createContext(null);

export function MessagesProvider({ children }) {
  const { showToast } = useToast();
  const { isAuthenticated } = useAuth();

const [conversations, setConversations] = useState([]);
  const [selectedConversationId, setSelectedConversationId] =
    useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

// Prevent duplicate requests from double-clicks, Enter + button,
  // React retries, or multiple frontend handlers.
  const sendingRequests = useRef(new Set());

const refreshConversations = useCallback(async (quiet = false) => {
    if (!quiet) {
      setIsLoading(true);
    }

try {
      const result = await getConversations();

if (!result.success) {
        if (!quiet) {
          showToast({
            type: 'error',
            title: 'Inbox Error',
            message:
              result.message || 'Unable to load conversations.'
          });
        }

return;
      }

const nextConversations = result.data || [];

setConversations(nextConversations);

setSelectedConversationId((currentId) => {
        if (
          currentId &&
          nextConversations.some(
            (conversation) => conversation.id === currentId
          )
        ) {
          return currentId;
        }

return nextConversations[0]?.id || null;
      });
    } catch (error) {
      console.error(
        'Refresh conversations failed:',
        error
      );

if (!quiet) {
        showToast({
          type: 'error',
          title: 'Inbox Error',
          message:
            error.message ||
            'Unable to load conversations.'
        });
      }
    } finally {
      if (!quiet) {
        setIsLoading(false);
      }
    }
  }, [showToast]);

useEffect(() => {
    if (!isAuthenticated) {
      setConversations([]);
      setSelectedConversationId(null);
      setIsLoading(false);
      return undefined;
    }

refreshConversations();

const unsubscribe = subscribeRealtime((event) => {
      if (event.type === 'message.received') {
        showToast({
          type: 'info',
          title: 'New SMS Received',
          message:
            event.payload?.messageText ||
            'A new message arrived in the inbox.'
        });

// Background phone notifications are handled by the PWA
        // service worker. Do not create another Notification here,
        // otherwise users may receive duplicate notifications.
      }

if (
        event.type === 'reconnected' ||
        event.type?.startsWith('message.') ||
        event.type === 'conversation.updated' ||
        event.type === 'conversation.deleted'
      ) {
        refreshConversations(true);
      }
    });

return unsubscribe;
  }, [
    isAuthenticated,
    refreshConversations,
    showToast
  ]);

const activeConversation = useMemo(() => {
    return (
      conversations.find(
        (conversation) =>
          conversation.id === selectedConversationId
      ) ||
      conversations[0] ||
      null
    );
  }, [conversations, selectedConversationId]);

const markAsRead = useCallback((conversationId) => {
    if (!conversationId) return;

setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              unreadCount: 0
            }
          : conversation
      )
    );

markConversationRead(conversationId).catch((error) => {
      console.warn(
        'Mark conversation read failed:',
        error.message
      );
    });
  }, []);

const selectConversation = useCallback(
    (conversationId) => {
      setSelectedConversationId(conversationId);
      markAsRead(conversationId);
    },
    [markAsRead]
  );

const totalUnreadCount = useMemo(() => {
    return conversations.reduce(
      (total, conversation) =>
        total + Number(conversation.unreadCount || 0),
      0
    );
  }, [conversations]);

const filteredConversations = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    const queryDigits = query.replace(/\D/g, '');

return conversations.filter((conversation) => {
      if (activeFilter === 'archived') {
        if (!conversation.isArchived) return false;
      } else if (conversation.isArchived) {
        return false;
      }

if (
        activeFilter === 'unread' &&
        !conversation.unreadCount
      ) {
        return false;
      }

if (
        activeFilter === 'read' &&
        Number(conversation.unreadCount || 0) > 0
      ) {
        return false;
      }

if (
        activeFilter === 'sent' &&
        conversation.lastMessage?.sender !== 'admin'
      ) {
        return false;
      }

if (!query) {
        return true;
      }

const contactName =
        conversation.contactName?.toLowerCase() || '';

const phone =
        conversation.phone?.toLowerCase() || '';

const lastMessage =
        conversation.lastMessage?.text?.toLowerCase() || '';

const phoneMatches =
        queryDigits &&
        cleanPhoneNumber(conversation.phone || '').includes(
          queryDigits
        );

return (
        contactName.includes(query) ||
        phone.includes(query) ||
        lastMessage.includes(query) ||
        Boolean(phoneMatches)
      );
    });
  }, [
    conversations,
    activeFilter,
    searchQuery
  ]);

const sendMessage = useCallback(
    async (
      text,
      conversationId = null,
      customRecipient = null
    ) => {
      const cleanText = String(text || '').trim();

if (!cleanText) {
        return null;
      }

const existingConversation = customRecipient?.phone
        ? conversations.find(
            (conversation) =>
              cleanPhoneNumber(conversation.phone) ===
              cleanPhoneNumber(customRecipient.phone)
          )
        : conversations.find(
            (conversation) =>
              conversation.id ===
              (conversationId || selectedConversationId)
          );

const recipientPhone =
        customRecipient?.phone ||
        existingConversation?.phone ||
        '';

const fromNumber =
        customRecipient?.fromNumber ||
        existingConversation?.fromNumber ||
        '';

const contactName =
        customRecipient?.name ||
        existingConversation?.contactName ||
        recipientPhone;

if (!recipientPhone) {
        showToast({
          type: 'error',
          title: 'Missing Number',
          message: 'Please enter a recipient number.'
        });

return null;
      }

const requestFingerprint = [
        cleanPhoneNumber(recipientPhone),
        cleanPhoneNumber(fromNumber),
        cleanText
      ].join('|');

if (sendingRequests.current.has(requestFingerprint)) {
        showToast({
          type: 'info',
          title: 'Already Sending',
          message:
            'This message is already being sent. Please wait.'
        });

return null;
      }

sendingRequests.current.add(requestFingerprint);

try {
        const result = await sendMessageApi({
          text: cleanText,
          recipientPhone,
          fromNumber,
          contactName,
          conversationId:
            existingConversation?.id || null
        });

if (!result.success) {
          const errorTitle =
            result.errorId?.startsWith('storage-')
              ? 'Storage Error'
              : result.errorId?.startsWith('telnyx-')
                ? 'Telnyx Error'
                : 'SMS Not Sent';

const errorSuffix = result.errorId
            ? ` Error ID: ${result.errorId}`
            : '';

showToast({
            type: 'error',
            title: errorTitle,
            message: `${
              result.message || 'SMS sending failed.'
            }${errorSuffix}`
          });

return null;
        }

const returnedConversation =
          result.data?.conversation;

if (returnedConversation) {
          setConversations((previous) => [
            returnedConversation,
            ...previous.filter(
              (conversation) =>
                conversation.id !==
                returnedConversation.id
            )
          ]);

setSelectedConversationId(
            returnedConversation.id
          );
        }

setActiveFilter('all');

showToast({
          type: 'success',
          title: 'SMS Sent',
          message: `Message sent to ${recipientPhone}.`
        });

return result.data?.message || null;
      } catch (error) {
        console.error(
          'Send message failed:',
          error
        );

showToast({
          type: 'error',
          title: 'SMS Not Sent',
          message:
            error.message ||
            'Unable to send the message.'
        });

return null;
      } finally {
        sendingRequests.current.delete(
          requestFingerprint
        );
      }
    },
    [
      conversations,
      selectedConversationId,
      showToast
    ]
  );

const retryMessage = useCallback(
    async (conversationId, messageId) => {
      const conversation = conversations.find(
        (item) => item.id === conversationId
      );

const message = conversation?.messages?.find(
        (item) => item.id === messageId
      );

if (!conversation || !message) {
        showToast({
          type: 'error',
          title: 'Retry Failed',
          message: 'The original message could not be found.'
        });

return null;
      }

return sendMessage(
        message.text,
        conversationId,
        {
          phone: conversation.phone,
          fromNumber: conversation.fromNumber,
          name: conversation.contactName
        }
      );
    },
    [
      conversations,
      sendMessage,
      showToast
    ]
  );

const toggleArchiveConversation = useCallback(
    async (conversationId) => {
      try {
        const result =
          await toggleConversationArchive(
            conversationId
          );

if (!result.success) {
          showToast({
            type: 'error',
            title: 'Archive Failed',
            message:
              result.message ||
              'Unable to update the conversation.'
          });

return false;
        }

await refreshConversations(true);
        return true;
      } catch (error) {
        showToast({
          type: 'error',
          title: 'Archive Failed',
          message:
            error.message ||
            'Unable to update the conversation.'
        });

return false;
      }
    },
    [refreshConversations, showToast]
  );

const deleteConversation = useCallback(
    async (conversationId) => {
      if (!conversationId) {
        showToast({
          type: 'error',
          title: 'Delete Failed',
          message: 'Conversation id is missing.'
        });

return false;
      }

try {
        const result =
          await deleteConversationApi(
            conversationId
          );

if (!result.success) {
          const errorSuffix = result.errorId
            ? ` Error ID: ${result.errorId}`
            : '';

showToast({
            type: 'error',
            title: 'Delete Failed',
            message: `${
              result.message ||
              'Unable to delete conversation.'
            }${errorSuffix}`
          });

return false;
        }

let nextConversationId = null;

setConversations((previous) => {
          const remaining = previous.filter(
            (conversation) =>
              conversation.id !== conversationId
          );

nextConversationId = remaining[0]?.id || null;

return remaining;
        });

setSelectedConversationId((currentId) => {
          if (currentId !== conversationId) {
            return currentId;
          }

return nextConversationId;
        });

showToast({
          type: 'success',
          title: 'Conversation Deleted',
          message:
            'The conversation and its messages were deleted.'
        });

return true;
      } catch (error) {
        console.error(
          'Delete conversation failed:',
          error
        );

showToast({
          type: 'error',
          title: 'Delete Failed',
          message:
            error.message ||
            'Unable to delete conversation.'
        });

return false;
      }
    },
    [showToast]
  );

const value = {
    conversations,
    filteredConversations,
    selectedConversationId,
    activeConversation,
    selectConversation,
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    sendMessage,
    retryMessage,
    toggleArchiveConversation,
    deleteConversation,
    totalUnreadCount,
    isRightPanelOpen,
    setIsRightPanelOpen,
    isLoading,
    setIsLoading,
    refreshConversations
  };

return (
    <MessagesContext.Provider value={value}>
      {children}
    </MessagesContext.Provider>
  );
}

export function useMessages() {
  const context = useContext(MessagesContext);

if (!context) {
    throw new Error(
      'useMessages must be used within a MessagesProvider'
    );
  }

return context;
}
