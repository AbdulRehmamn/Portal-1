import React from 'react';
import { Search, Plus, Filter, MessageSquareDashed, Archive, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ConversationItem from './ConversationItem';
import { useMessages } from '../../context/MessagesContext';
import { ConversationItemSkeleton } from '../common/SkeletonLoader';

export default function ConversationList({ onSelectConversation }) {
  const {
    filteredConversations,
    selectedConversationId,
    selectConversation,
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    isLoading
  } = useMessages();

  const navigate = useNavigate();

  const filterTabs = [
    { id: 'all', label: 'All' },
    { id: 'unread', label: 'Unread' },
    { id: 'read', label: 'Read' },
    { id: 'sent', label: 'Sent' },
    { id: 'archived', label: 'Archived' }
  ];

  const handleSelect = (convId) => {
    selectConversation(convId);
    if (onSelectConversation) {
      onSelectConversation(convId);
    }
  };

  return (
    <div className="w-full md:w-80 lg:w-96 h-full flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shrink-0">
      {/* Top Header */}
      <div className="p-4 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Messages
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full">
              {filteredConversations.length}
            </span>
          </div>

          <button
            onClick={() => navigate('/messages/new')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm shadow-blue-600/20 transition-all active:scale-95"
            title="Start New SMS Conversation"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Message</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search conversations, names, or #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-100/80 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 rounded-xl text-xs placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 border border-transparent transition-all"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 mt-3 overflow-x-auto no-scrollbar pb-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                activeFilter === tab.id
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation List Scroll Area */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
        {isLoading ? (
          <>
            <ConversationItemSkeleton />
            <ConversationItemSkeleton />
            <ConversationItemSkeleton />
            <ConversationItemSkeleton />
          </>
        ) : filteredConversations.length > 0 ? (
          filteredConversations.map((conv) => (
            <ConversationItem
              key={conv.id}
              conversation={conv}
              isSelected={conv.id === selectedConversationId}
              onSelect={() => handleSelect(conv.id)}
            />
          ))
        ) : (
          <div className="h-64 flex flex-col items-center justify-center p-6 text-center text-slate-400 dark:text-slate-500">
            <MessageSquareDashed className="w-10 h-10 mb-2 opacity-50 stroke-[1.5]" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              No conversations found
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-[200px]">
              {searchQuery
                ? `No results matching "${searchQuery}".`
                : 'Start a new conversation to begin messaging.'}
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveFilter('all');
              }}
              className="mt-3 text-xs text-blue-600 dark:text-blue-400 hover:underline"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
