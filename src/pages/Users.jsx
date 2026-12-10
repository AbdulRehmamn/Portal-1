// import React, { useCallback, useEffect, useState } from 'react';
// import { Copy, RefreshCw, Shield, Trash2, UserPlus, Users as UsersIcon } from 'lucide-react';
// import { createUser, deleteUser, getUsers } from '../services/api';
// import { useToast } from '../context/ToastContext';

// export default function Users() {
//   const { showToast } = useToast();
//   const [users, setUsers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });

//   const loadUsers = useCallback(async () => {
//     setLoading(true);
//     const result = await getUsers();
//     if (result.success) setUsers(result.data || []);
//     else showToast({ type: 'error', title: 'Users', message: result.message || 'Unable to load users.' });
//     setLoading(false);
//   }, [showToast]);

//   useEffect(() => { loadUsers(); }, [loadUsers]);

//   const handleCreate = async (e) => {
//     e.preventDefault();
//     if (!form.name.trim() || !form.email.trim() || !form.password) return;
//     setSaving(true);
//     const result = await createUser(form);
//     setSaving(false);
//     if (!result.success) {
//       showToast({ type: 'error', title: 'User Not Created', message: result.message });
//       return;
//     }
//     setUsers((prev) => [result.data, ...prev]);
//     showToast({ type: 'success', title: 'User Created', message: `${result.data.email} can now sign in.` });
//     setForm({ name: '', email: '', password: '', role: 'user' });
//   };

//   const copyLogin = async (email) => {
//     const link = `${window.location.origin}/login?email=${encodeURIComponent(email)}`;
//     await navigator.clipboard.writeText(link);
//     showToast({ type: 'success', title: 'Login Link Copied', message: 'Share the link and the password you created.' });
//   };

//   const handleDelete = async (user) => {
//     if (!window.confirm(`Delete ${user.name}?`)) return;
//     const result = await deleteUser(user.id);
//     if (!result.success) {
//       showToast({ type: 'error', title: 'Delete Failed', message: result.message });
//       return;
//     }
//     setUsers((prev) => prev.filter((u) => u.id !== user.id));
//     showToast({ type: 'success', title: 'User Deleted', message: `${user.email} can no longer sign in.` });
//   };

//   return (
//     <div className="h-full overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 lg:p-8">
//       <div className="max-w-6xl mx-auto space-y-6">
//         <div className="flex items-start justify-between gap-4">
//           <div>
//             <h1 className="text-2xl font-bold text-slate-900 dark:text-white">User Management</h1>
//             <p className="text-sm text-slate-500 mt-1">Create staff logins for the shared SMS portal.</p>
//           </div>
//           <button onClick={loadUsers} className="flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900">
//             <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
//           </button>
//         </div>

//         <div className="grid lg:grid-cols-[360px_1fr] gap-6">
//           <form onSubmit={handleCreate} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4 h-fit">
//             <div className="flex items-center gap-2">
//               <UserPlus className="w-5 h-5 text-blue-600" />
//               <h2 className="font-bold text-slate-900 dark:text-white">Create User</h2>
//             </div>

//             <div>
//               <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Full Name</label>
//               <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" placeholder="John Smith" required />
//             </div>

//             <div>
//               <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Email</label>
//               <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" placeholder="john@company.com" required />
//             </div>

//             <div>
//               <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Temporary Password</label>
//               <input type="password" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" placeholder="Minimum 6 characters" required />
//             </div>

//             <div>
//               <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Role</label>
//               <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
//                 <option value="user">Simple User</option>
//                 <option value="admin">Admin</option>
//               </select>
//             </div>

//             <button disabled={saving} className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-sm">
//               {saving ? 'Creating...' : 'Create User'}
//             </button>

//             <p className="text-[11px] leading-relaxed text-slate-500">
//               Simple users can use Inbox, Send SMS, Contacts and Templates. Admin-only pages stay hidden.
//             </p>
//           </form>

//           <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
//             <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
//               <UsersIcon className="w-5 h-5 text-blue-600" />
//               <h2 className="font-bold text-slate-900 dark:text-white">Portal Users</h2>
//               <span className="ml-auto text-xs text-slate-500">{users.length} account(s)</span>
//             </div>

//             <div className="divide-y divide-slate-100 dark:divide-slate-800">
//               {users.map((user) => (
//                 <div key={user.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3">
//                   <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold shrink-0">
//                     {String(user.name || 'U').slice(0, 1).toUpperCase()}
//                   </div>
//                   <div className="min-w-0 flex-1">
//                     <div className="flex items-center gap-2">
//                       <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">{user.name}</p>
//                       <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${user.role === 'admin' ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
//                         {user.role}
//                       </span>
//                     </div>
//                     <p className="text-xs text-slate-500 truncate">{user.email}</p>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <button onClick={() => copyLogin(user.email)} className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
//                       <Copy className="w-3.5 h-3.5" /> Login Link
//                     </button>
//                     <button onClick={() => handleDelete(user)} className="p-2.5 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-500/10 text-rose-500" title="Delete user">
//                       <Trash2 className="w-4 h-4" />
//                     </button>
//                   </div>
//                 </div>
//               ))}

//               {!loading && users.length === 0 && (
//                 <div className="p-10 text-center text-sm text-slate-500">
//                   <Shield className="w-8 h-8 mx-auto mb-2" /> No users found.
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
