import React, { useMemo } from 'react';
import { Send, Inbox, CheckCircle2, MessageSquare, Clock, BarChart2, PieChart } from 'lucide-react';
import StatCard from '../components/common/StatCard';
import { useMessages } from '../context/MessagesContext';

const TIME_ZONE = 'America/New_York';
const DAY_MS = 86400000;
const outbound = (message) => message?.sender === 'admin';
const inbound = (message) => message?.sender !== 'admin';
const failed = (status) => ['failed', 'undelivered', 'rejected', 'expired'].includes(String(status || '').toLowerCase());

function dateKey(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function easternHour(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return Number(new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE, hour: '2-digit', hourCycle: 'h23'
  }).format(date));
}

function trend(current, previous) {
  if (!previous) return { text: current ? 'New activity' : 'No change', direction: 'up' };
  const change = ((current - previous) / previous) * 100;
  return { text: `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`, direction: change >= 0 ? 'up' : 'down' };
}

function duration(milliseconds) {
  if (!Number.isFinite(milliseconds) || milliseconds < 0) return '—';
  const seconds = Math.round(milliseconds / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${seconds % 60}s`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export default function Analytics() {
  const { conversations, isLoading } = useMessages();

  const data = useMemo(() => {
    const now = new Date();
    const today = dateKey(now);
    const yesterday = dateKey(new Date(now.getTime() - DAY_MS));
    const messages = conversations.flatMap((conversation) => conversation.messages || []);
    const sentToday = messages.filter((m) => outbound(m) && dateKey(m.timestamp) === today).length;
    const receivedToday = messages.filter((m) => inbound(m) && dateKey(m.timestamp) === today).length;
    const sentYesterday = messages.filter((m) => outbound(m) && dateKey(m.timestamp) === yesterday).length;
    const receivedYesterday = messages.filter((m) => inbound(m) && dateKey(m.timestamp) === yesterday).length;

    const sent = messages.filter(outbound);
    const deliveredCount = sent.filter((m) => String(m.status).toLowerCase() === 'delivered').length;
    const failedCount = sent.filter((m) => failed(m.status)).length;
    const pendingCount = Math.max(sent.length - deliveredCount - failedCount, 0);
    const percent = (count) => sent.length ? Number(((count / sent.length) * 100).toFixed(1)) : 0;

    const dayLabel = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, weekday: 'short' });
    const sevenDays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(now.getTime() - (6 - index) * DAY_MS);
      const key = dateKey(date);
      return {
        key, day: dayLabel.format(date),
        sent: messages.filter((m) => outbound(m) && dateKey(m.timestamp) === key).length,
        received: messages.filter((m) => inbound(m) && dateKey(m.timestamp) === key).length
      };
    });

    const hours = Array.from({ length: 24 }, (_, hour) => ({
      hour: new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: true, timeZone: 'UTC' })
        .format(new Date(Date.UTC(2020, 0, 1, hour))),
      count: messages.filter((m) => easternHour(m.timestamp) === hour).length
    }));

    const responseTimes = [];
    conversations.forEach((conversation) => {
      const ordered = [...(conversation.messages || [])]
        .filter((m) => !Number.isNaN(new Date(m.timestamp).getTime()))
        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
      ordered.forEach((message, index) => {
        if (!inbound(message)) return;
        const reply = ordered.slice(index + 1).find(outbound);
        if (reply) responseTimes.push(new Date(reply.timestamp) - new Date(message.timestamp));
      });
    });

    const active = conversations.filter((c) => !c.isArchived);
    const optedOut = conversations.filter((c) => c.optedOut).length;
    return {
      sentToday, receivedToday,
      sentTrend: trend(sentToday, sentYesterday),
      receivedTrend: trend(receivedToday, receivedYesterday),
      deliveryRate: sent.length ? (deliveredCount / sent.length) * 100 : 0,
      deliveredCount, failedCount,
      activeCount: active.length,
      openCount: active.filter((c) => inbound(c.lastMessage)).length,
      averageResponse: responseTimes.length ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length : null,
      dispatches: sent.length,
      optOutRate: conversations.length ? (optedOut / conversations.length) * 100 : 0,
      sevenDays, hours,
      breakdown: [
        { label: 'Delivered', percentage: percent(deliveredCount), color: '#10B981' },
        { label: 'Pending / Sent', percentage: percent(pendingCount), color: '#3B82F6' },
        { label: 'Failed', percentage: percent(failedCount), color: '#F43F5E' }
      ]
    };
  }, [conversations]);

  const maxDaily = Math.max(1, ...data.sevenDays.flatMap((day) => [day.sent, day.received]));
  const maxHourly = Math.max(1, ...data.hours.map((hour) => hour.count));
  if (isLoading) return <div className="h-full grid place-items-center bg-slate-50 dark:bg-slate-950 text-sm text-slate-500">Loading live analytics...</div>;

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Messaging Analytics</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">Live analytics calculated from your sent and received SMS history</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Messages Sent Today" value={data.sentToday.toLocaleString()} trend={data.sentTrend.text} trendDirection={data.sentTrend.direction} subtitle="vs yesterday" icon={Send} iconBg="bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400" />
          <StatCard title="Messages Received Today" value={data.receivedToday.toLocaleString()} trend={data.receivedTrend.text} trendDirection={data.receivedTrend.direction} subtitle="vs yesterday" icon={Inbox} iconBg="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400" />
          <StatCard title="Delivery Success Rate" value={`${data.deliveryRate.toFixed(1)}%`} trend={`${data.deliveredCount.toLocaleString()} delivered`} trendDirection="up" subtitle={`${data.failedCount.toLocaleString()} failed`} icon={CheckCircle2} iconBg="bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400" />
          <StatCard title="Active Conversations" value={data.activeCount.toLocaleString()} trend={`${data.openCount.toLocaleString()} awaiting reply`} trendDirection="up" subtitle={`Avg response: ${duration(data.averageResponse)}`} icon={MessageSquare} iconBg="bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <div><h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2"><BarChart2 className="w-4 h-4 text-blue-600" />Messages Sent vs Received (Last 7 Days)</h3><p className="text-xs text-slate-400 mt-0.5">Daily volume across all live conversations</p></div>
              <div className="flex items-center gap-4 text-xs"><span className="flex items-center gap-1.5"><i className="w-3 h-3 rounded-md bg-blue-600" />Sent</span><span className="flex items-center gap-1.5"><i className="w-3 h-3 rounded-md bg-emerald-500" />Received</span></div>
            </div>
            <div className="h-64 flex items-end justify-between gap-3 pt-6 pb-2 px-2 border-b border-slate-100 dark:border-slate-800">
              {data.sevenDays.map((item) => (
                <div key={item.key} className="flex-1 flex flex-col items-center h-full justify-end group">
                  <div className="w-full flex items-end justify-center gap-1.5 h-full">
                    <div style={{ height: item.sent ? `${Math.max(item.sent / maxDaily * 100, 3)}%` : 0 }} className="w-full max-w-[20px] bg-blue-600 rounded-t-lg relative" title={`${item.sent} sent`}><b className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-1.5 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap">{item.sent} sent</b></div>
                    <div style={{ height: item.received ? `${Math.max(item.received / maxDaily * 100, 3)}%` : 0 }} className="w-full max-w-[20px] bg-emerald-500 rounded-t-lg relative" title={`${item.received} received`}><b className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-1.5 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap">{item.received} received</b></div>
                  </div><span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-3">{item.day}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
            <div><h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2 mb-1"><PieChart className="w-4 h-4 text-emerald-500" />Delivery Status</h3><p className="text-xs text-slate-400 mb-6">Current status of all outbound messages</p>
              <div className="space-y-4">{data.breakdown.map((item) => <div key={item.label}><div className="flex justify-between text-xs mb-1.5"><span>{item.label}</span><strong>{item.percentage}%</strong></div><div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${item.percentage}%`, backgroundColor: item.color }} /></div></div>)}</div>
            </div>
            <div className="p-3.5 mt-6 bg-slate-50 dark:bg-slate-800/60 rounded-2xl text-xs space-y-1"><div className="flex justify-between"><span>Total Dispatches:</span><strong>{data.dispatches.toLocaleString()} SMS</strong></div><div className="flex justify-between"><span>Opt-out rate:</span><strong>{data.optOutRate.toFixed(2)}%</strong></div></div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="mb-4"><h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2"><Clock className="w-4 h-4 text-purple-500" />Hourly Messaging Traffic Distribution (ET)</h3><p className="text-xs text-slate-400 mt-0.5">All sent and received messages grouped by Eastern Time</p></div>
          <div className="h-44 flex items-end justify-between gap-1 sm:gap-2 pt-6 pb-2 px-2 border-b border-slate-100 dark:border-slate-800">
            {data.hours.map((item) => <div key={item.hour} className="flex-1 flex flex-col items-center h-full justify-end group min-w-0"><div style={{ height: item.count ? `${Math.max(item.count / maxHourly * 100, 3)}%` : 0 }} className="w-full max-w-[24px] bg-gradient-to-t from-blue-600 to-indigo-500 rounded-t-lg relative"><b className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-1.5 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap">{item.count} texts</b></div><span className="text-[9px] text-slate-400 mt-2 -rotate-45 sm:rotate-0 whitespace-nowrap">{item.hour}</span></div>)}
          </div>
        </div>
      </div>
    </div>
  );
}
