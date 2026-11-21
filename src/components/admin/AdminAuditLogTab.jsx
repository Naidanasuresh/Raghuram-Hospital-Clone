/**
 * @file AdminAuditLogTab.jsx
 * Audit trail viewer for Sri Raghurama Multi Speciality Hospital administration.
 * Displays verifiable records of operational changes, doctor edits, and appointment workflow actions.
 */

import React, { useState, useEffect } from 'react';
import { getAuditLog } from '../../services';
import {
  Clock,
  Search,
  Filter,
  Download,
  RefreshCw,
  ShieldAlert,
  User,
  Activity,
  CheckCircle2,
  Calendar,
  FileSpreadsheet
} from 'lucide-react';

export const AdminAuditLogTab = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actorFilter, setActorFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await getAuditLog(150);
      setLogs(data || []);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  // Filter logs
  const filteredLogs = logs.filter((log) => {
    // Search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchDetails = log.details?.toLowerCase().includes(query);
      const matchActor = log.actor?.toLowerCase().includes(query);
      const matchAction = log.action?.toLowerCase().includes(query);
      const matchTargetId = log.targetId?.toLowerCase().includes(query);
      if (!matchDetails && !matchActor && !matchAction && !matchTargetId) {
        return false;
      }
    }

    // Actor
    if (actorFilter !== 'all' && log.actor !== actorFilter) {
      return false;
    }

    // Action
    if (actionFilter !== 'all' && log.action !== actionFilter) {
      return false;
    }

    // Date
    if (dateFilter) {
      const logDate = log.timestamp?.slice(0, 10);
      if (logDate !== dateFilter) {
        return false;
      }
    }

    return true;
  });

  const getActionBadge = (action) => {
    switch (action) {
      case 'STATUS_CHANGE':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'TOKEN_ASSIGNED':
        return 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-800';
      case 'DOCTOR_UPDATED':
      case 'DOCTOR_CREATED':
      case 'DOCTOR_DEACTIVATED':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'HOSPITAL_INFO_UPDATED':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      case 'STAFF_UPDATED':
      case 'STAFF_CREATED':
      case 'STAFF_DEACTIVATED':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800';
      case 'SETTINGS_SAVED':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800';
      case 'WALK_IN_ADDED':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      default:
        return 'bg-stone-100 text-stone-800 dark:bg-stone-800 dark:text-stone-300 border-stone-200 dark:border-stone-700';
    }
  };

  const getActorBadge = (actor) => {
    switch (actor) {
      case 'admin':
        return 'bg-[#B8643C]/10 text-[#B8643C] font-bold';
      case 'receptionist':
        return 'bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300 font-semibold';
      case 'system':
        return 'bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300 font-mono';
      default:
        return 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300';
    }
  };

  const exportAuditCsv = () => {
    if (!filteredLogs.length) return;
    const headers = ['Log ID', 'Timestamp', 'Actor', 'Action', 'Target Type', 'Target ID', 'Details'];
    const rows = filteredLogs.map((log) => [
      `"${log.id || ''}"`,
      `"${log.timestamp || ''}"`,
      `"${log.actor || ''}"`,
      `"${log.action || ''}"`,
      `"${log.targetType || ''}"`,
      `"${log.targetId || ''}"`,
      `"${(log.details || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `srh_audit_log_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B8643C]">Security & Compliance</span>
            <span className="text-[10px] font-bold bg-stone-100 dark:bg-[#24221F] border border-[#E7E3DC] dark:border-[#2E2A27] px-2 py-0.5 rounded text-[#6B6A72] dark:text-[#9BA3AF]">
              Append-Only Ledger
            </span>
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917] dark:text-[#EDEBE6] mt-0.5">
            System Audit Trail
          </h2>
          <p className="text-xs text-[#6B6A72] dark:text-[#9BA3AF] mt-0.5">
            Verifiable chronological log of all administrative modifications, OPD workflow events, and security access.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadLogs}
            disabled={loading}
            className="btn-premium-outline px-3 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            title="Refresh Audit Trail"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={exportAuditCsv}
            disabled={!filteredLogs.length}
            className="btn-premium px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#6B6A72] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search details or ID..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:border-[#B8643C]"
            />
          </div>

          {/* Action Filter */}
          <div>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:border-[#B8643C]"
            >
              <option value="all">All Actions</option>
              <option value="STATUS_CHANGE">Status Change</option>
              <option value="TOKEN_ASSIGNED">Token Assigned</option>
              <option value="WALK_IN_ADDED">Walk-In Added</option>
              <option value="DOCTOR_UPDATED">Doctor Updated</option>
              <option value="HOSPITAL_INFO_UPDATED">Hospital Info Updated</option>
              <option value="STAFF_UPDATED">Staff Updated</option>
              <option value="SETTINGS_SAVED">Settings Saved</option>
              <option value="SYSTEM_INIT">System Init</option>
            </select>
          </div>

          {/* Actor Filter */}
          <div>
            <select
              value={actorFilter}
              onChange={(e) => setActorFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:border-[#B8643C]"
            >
              <option value="all">All Actors</option>
              <option value="admin">Admin</option>
              <option value="receptionist">Receptionist</option>
              <option value="system">System / Automated</option>
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#E7E3DC] dark:border-[#2E2A27] bg-[#FAF7F2] dark:bg-[#24221F] text-[#1C1917] dark:text-[#EDEBE6] focus:outline-none focus:border-[#B8643C]"
            />
          </div>
        </div>

        {/* Filter Summary */}
        <div className="flex items-center justify-between text-xs text-[#6B6A72] dark:text-[#9BA3AF] pt-1">
          <span>
            Showing <strong className="text-[#1C1917] dark:text-[#EDEBE6]">{filteredLogs.length}</strong> of{' '}
            {logs.length} audit records
          </span>
          {(searchQuery || actorFilter !== 'all' || actionFilter !== 'all' || dateFilter) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActorFilter('all');
                setActionFilter('all');
                setDateFilter('');
              }}
              className="text-[#B8643C] hover:underline font-semibold cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Audit Log Table (Desktop & Tablet) */}
      <div className="hidden md:block bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF7F2] dark:bg-[#24221F] border-b border-[#E7E3DC] dark:border-[#2E2A27] text-[#6B6A72] dark:text-[#9BA3AF] uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4 font-bold">Timestamp</th>
                <th className="py-3 px-4 font-bold">Actor</th>
                <th className="py-3 px-4 font-bold">Action</th>
                <th className="py-3 px-4 font-bold">Target</th>
                <th className="py-3 px-4 font-bold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E3DC] dark:divide-[#2E2A27]">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-[#6B6A72] dark:text-[#9BA3AF]">
                    No audit records found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const dateObj = new Date(log.timestamp);
                  const formattedTime = dateObj.toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true
                  });
                  const formattedDate = dateObj.toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  });

                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-[#FAF7F2]/60 dark:hover:bg-[#24221F]/40 transition-colors"
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono text-[#1C1917] dark:text-[#EDEBE6] font-semibold">
                          {formattedTime}
                        </div>
                        <div className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF]">
                          {formattedDate}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] ${getActorBadge(log.actor)}`}>
                          <User className="w-3 h-3" />
                          <span>{log.actor}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block border px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${getActionBadge(
                            log.action
                          )}`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono text-[11px] text-[#1C1917] dark:text-[#EDEBE6]">
                          {log.targetType}
                        </div>
                        {log.targetId && (
                          <div className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] font-mono">
                            ID: {log.targetId}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[#2A2A2E] dark:text-[#EDEBE6] leading-relaxed max-w-md">
                        {log.details}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Audit Cards (< 768px) */}
      <div className="md:hidden space-y-3">
        {filteredLogs.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl text-xs text-[#6B6A72] dark:text-[#9BA3AF]">
            No audit records found matching your filters.
          </div>
        ) : (
          filteredLogs.map((log) => {
            const dateObj = new Date(log.timestamp);
            const formattedTime = dateObj.toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true
            });
            const formattedDate = dateObj.toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            });

            return (
              <div
                key={log.id}
                className="bg-white dark:bg-[#1E1C1A] border border-[#E7E3DC] dark:border-[#2E2A27] rounded-xl p-4 shadow-soft space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#E7E3DC] dark:border-[#2E2A27] pb-2">
                  <span
                    className={`inline-block border px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${getActionBadge(
                      log.action
                    )}`}
                  >
                    {log.action}
                  </span>
                  <div className="text-[10px] text-[#6B6A72] dark:text-[#9BA3AF] font-mono text-right">
                    {formattedDate} {formattedTime}
                  </div>
                </div>

                <p className="text-[#1C1917] dark:text-[#EDEBE6] text-xs leading-relaxed">
                  {log.details}
                </p>

                <div className="flex items-center justify-between pt-1 text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
                  <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] ${getActorBadge(log.actor)}`}>
                    <User className="w-2.5 h-2.5" />
                    <span>{log.actor}</span>
                  </span>
                  <span className="font-mono text-[10px]">
                    {log.targetType}:{log.targetId}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default AdminAuditLogTab;
