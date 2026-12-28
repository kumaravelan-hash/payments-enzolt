import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Search,
  FileText,
  IndianRupee,
  AlertCircle,
  CalendarClock,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import {
  DuePriorityLevel,
  formatDisplayDate,
  formatINR,
  getDuePriority,
  PaymentItem,
  SummaryData,
} from '../lib/payments';
import { RecordPaymentModal } from '../components/RecordPaymentModal';

type PriorityFilter = 'all' | DuePriorityLevel;

export default function PendingPaymentsPage() {
  const { hasPermission } = useAuth();
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [summary, setSummary] = useState<SummaryData>({
    totalAmount: 0,
    paidAmount: 0,
    dueAmount: 0,
    totalEntries: 0,
  });
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [colorFilter, setColorFilter] = useState<'all' | 'coloured' | 'yellow' | 'uncoloured'>('all');
  const [combinedVendor, setCombinedVendor] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState('all');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isUpdatingColor, setIsUpdatingColor] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<PaymentItem | null>(null);

  const fetchPendingPayments = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const queryParams = new URLSearchParams({ filter: 'pending' });
      if (search.trim()) queryParams.set('search', search.trim());

      const [paymentsRes, summaryRes] = await Promise.all([
        apiRequest<{ success: boolean; payments: PaymentItem[] }>(
          `/payments?${queryParams.toString()}`
        ),
        apiRequest<{ success: boolean; summary: SummaryData }>(
          `/payments/summary?${queryParams.toString()}`
        ),
      ]);

      if (paymentsRes.success) setPayments(paymentsRes.payments);
      if (summaryRes.success) setSummary(summaryRes.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load pending payments.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPendingPayments();
    }, 200);
    return () => clearTimeout(timer);
  }, [search]);

  const enrichedPayments = useMemo(
    () =>
      payments.map((payment) => ({
        payment,
        priority: getDuePriority(payment),
      })),
    [payments]
  );

  const priorityStats = useMemo(() => {
    const stats = {
      criticalCount: 0,
      criticalDue: 0,
      highCount: 0,
      highDue: 0,
      weekCount: 0,
      weekDue: 0,
    };

    for (const { payment, priority } of enrichedPayments) {
      const due = Math.max(
        0,
        (Number(payment.total_amount) || 0) - (Number(payment.amount_paid) || 0)
      );
      if (priority.level === 'critical') {
        stats.criticalCount += 1;
        stats.criticalDue += due;
      } else if (priority.level === 'high') {
        stats.highCount += 1;
        stats.highDue += due;
      }
      if (priority.daysLeft !== null && priority.daysLeft <= 7) {
        stats.weekCount += 1;
        stats.weekDue += due;
      }
    }
    return stats;
  }, [enrichedPayments]);

  const normalizeVendorKey = (name?: string | null) =>
    String(name || '').trim().replace(/\s+/g, ' ').toLowerCase();

  const vendorOptions = useMemo(() => {
    const map = new Map<string, { key: string; label: string; count: number }>();
    for (const { payment } of enrichedPayments) {
      const label = String(payment.vendor_name || '').trim().replace(/\s+/g, ' ');
      const key = label.toLowerCase();
      if (!key) continue;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, { key, label, count: 1 });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [enrichedPayments]);

  const baseFilteredPayments = useMemo(() => {
    return enrichedPayments.filter(({ payment, priority }) => {
      if (priorityFilter !== 'all' && priority.level !== priorityFilter) return false;
      const rc = String((payment as any).row_color || '').trim();
      if (colorFilter === 'coloured' && !rc) return false;
      if (colorFilter === 'uncoloured' && rc) return false;
      if (colorFilter === 'yellow' && !['yellow', '#fef08a'].includes(rc.toLowerCase())) return false;
      return true;
    });
  }, [enrichedPayments, priorityFilter, colorFilter]);

  const visiblePayments = useMemo(() => {
    if (selectedVendor === 'all') return baseFilteredPayments;
    return baseFilteredPayments.filter(
      ({ payment }) => normalizeVendorKey(payment.vendor_name) === selectedVendor
    );
  }, [baseFilteredPayments, selectedVendor]);

  const otherPendingPayments = useMemo(() => {
    if (selectedVendor === 'all') return [];
    return baseFilteredPayments.filter(
      ({ payment }) => normalizeVendorKey(payment.vendor_name) !== selectedVendor
    );
  }, [baseFilteredPayments, selectedVendor]);

  const groupPaymentsByVendor = (items: typeof enrichedPayments) => {
    const groups = new Map<
      string,
      { key: string; vendorName: string; items: typeof enrichedPayments; hasColoured: boolean }
    >();
    for (const item of items) {
      const vendorName = String(item.payment.vendor_name || '').trim().replace(/\s+/g, ' ') || 'Unknown Vendor';
      const key = vendorName.toLowerCase();
      const isColoured = Boolean(String((item.payment as any).row_color || '').trim());
      const existing = groups.get(key);
      if (existing) {
        existing.items.push(item);
        if (isColoured) existing.hasColoured = true;
      } else {
        groups.set(key, { key, vendorName, items: [item], hasColoured: isColoured });
      }
    }
    return Array.from(groups.values()).sort((a, b) => {
      const aMulti = a.items.length >= 2 ? 1 : 0;
      const bMulti = b.items.length >= 2 ? 1 : 0;
      if (aMulti !== bMulti) return bMulti - aMulti;
      if (a.hasColoured !== b.hasColoured) return a.hasColoured ? -1 : 1;
      return a.vendorName.localeCompare(b.vendorName);
    });
  };

  const sumTotals = (items: typeof enrichedPayments) =>
    items.reduce(
      (acc, { payment }) => {
        const total = Number(payment.total_amount ?? 0);
        const paid = Number(payment.amount_paid ?? 0);
        const due = Math.max(0, total - paid);
        acc.totalAmount += total;
        acc.amountPaid += paid;
        acc.dueAmount += due;
        return acc;
      },
      { totalAmount: 0, amountPaid: 0, dueAmount: 0 }
    );

  const filteredTotals = useMemo(() => sumTotals(visiblePayments), [visiblePayments]);

  const renderPaymentRow = (
    payment: (typeof enrichedPayments)[number]['payment'],
    priority: (typeof enrichedPayments)[number]['priority'],
    idx: number
  ) => {
    const rowColor = String((payment as any).row_color || '').trim();
    return (
      <tr
        key={payment.id}
        style={rowColor ? { backgroundColor: rowColor.toLowerCase() === 'yellow' ? '#FEF08A' : rowColor } : undefined}
        className="hover:bg-slate-50/70 transition-colors"
      >
        <td className="py-3 px-3 text-center">
          <input
            type="checkbox"
            aria-label={`Select invoice ${payment.invoice_number}`}
            checked={selectedIds.includes(payment.id)}
            onChange={(e) => {
              if (e.target.checked) {
                setSelectedIds((prev) => (prev.includes(payment.id) ? prev : [...prev, payment.id]));
              } else {
                setSelectedIds((prev) => prev.filter((id) => id !== payment.id));
              }
            }}
            className="h-4 w-4 rounded border-slate-300 text-vvk-700 focus:ring-vvk-600"
          />
        </td>
        <td className="py-3 px-3 text-center text-slate-400 font-mono text-xs">
          {idx + 1}
        </td>
        <td className="py-3 px-4 whitespace-nowrap">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${priority.badgeClass}`}
          >
            <span>{priority.label}</span>
            <span className="opacity-75">· {priority.detail}</span>
          </span>
        </td>
        <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
          {formatDisplayDate(payment.invoice_date)}
        </td>
        <td className="py-3 px-4 font-mono text-slate-700 font-semibold whitespace-nowrap">
          {formatDisplayDate(payment.due_date)}
        </td>
        <td className="py-3 px-4 font-mono font-bold text-vvk-700 whitespace-nowrap">
          {payment.invoice_number}
        </td>
        <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
          {payment.bill_id}
        </td>
        <td className="py-3 px-4 font-semibold whitespace-nowrap">
          {payment.vendor_name}
        </td>
        <td className="py-3 px-4 text-right font-bold whitespace-nowrap">
          {formatINR(payment.total_amount)}
        </td>
        <td className="py-3 px-4 text-right font-bold text-emerald-600 whitespace-nowrap">
          {formatINR(payment.amount_paid)}
        </td>
        <td className="py-3 px-4 text-right font-bold text-amber-600 whitespace-nowrap">
          {formatINR(payment.due_amount)}
        </td>
        <td className="py-3 px-4 whitespace-nowrap">
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${
              payment.payment_status === 'partial'
                ? 'bg-amber-50 text-amber-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {payment.payment_status === 'partial' ? 'Partial' : 'Unpaid'}
          </span>
        </td>
        <td className="py-3 px-4 whitespace-nowrap">
          {payment.bill_file_url ? (
            <a
              href={payment.bill_file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-vvk-700 font-semibold hover:underline"
            >
              <FileText className="h-4 w-4" /> Open
            </a>
          ) : (
            '—'
          )}
        </td>
        <td className="py-3 px-4 text-right whitespace-nowrap">
          {hasPermission('payments.create') && (
            <button
              type="button"
              onClick={() => setSelectedPayment(payment)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-vvk-50 hover:bg-vvk-100 text-vvk-700 font-bold text-xs transition-colors"
            >
              <IndianRupee className="h-3.5 w-3.5" />
              Pay
            </button>
          )}
        </td>
      </tr>
    );
  };

  const renderTableRows = (items: typeof enrichedPayments) => {
    if (!combinedVendor) {
      return items.map(({ payment, priority }, idx) =>
        renderPaymentRow(payment, priority, idx)
      );
    }

    let runningIdx = 0;
    return groupPaymentsByVendor(items).map((group) => {
      const groupTotals = sumTotals(group.items);
      return (
        <React.Fragment key={`vendor-group-${group.key}`}>
          {group.items.map(({ payment, priority }) => {
            const row = renderPaymentRow(payment, priority, runningIdx);
            runningIdx += 1;
            return row;
          })}
          {group.items.length >= 2 && (
            <tr className="bg-slate-100/90 border-t border-b border-slate-200 font-bold text-slate-900">
              <td colSpan={8} className="py-2.5 px-4 text-right text-xs uppercase tracking-wider text-slate-700">
                {group.vendorName} Total ({group.items.length} entries)
              </td>
              <td className="py-2.5 px-4 text-right whitespace-nowrap">
                {formatINR(groupTotals.totalAmount)}
              </td>
              <td className="py-2.5 px-4 text-right whitespace-nowrap text-emerald-700">
                {formatINR(groupTotals.amountPaid)}
              </td>
              <td className="py-2.5 px-4 text-right whitespace-nowrap text-amber-700">
                {formatINR(groupTotals.dueAmount)}
              </td>
              <td colSpan={3} />
            </tr>
          )}
        </React.Fragment>
      );
    });
  };

  const colouredTotals = useMemo(
    () =>
      sumTotals(
        baseFilteredPayments.filter(({ payment }) =>
          Boolean(String((payment as any).row_color || '').trim())
        )
      ),
    [baseFilteredPayments]
  );

  const hasActiveFilters = Boolean(
    search.trim() ||
      priorityFilter !== 'all' ||
      colorFilter !== 'all' ||
      combinedVendor ||
      selectedVendor !== 'all'
  );

  const clearAllFilters = () => {
    setSearch('');
    setPriorityFilter('all');
    setColorFilter('all');
    setCombinedVendor(false);
    setSelectedVendor('all');
  };

  const filterButtons: { key: PriorityFilter; label: string }[] = [
    { key: 'all', label: 'All Priorities' },
    { key: 'critical', label: 'Due Today' },
    { key: 'high', label: 'High (≤ 3d)' },
    { key: 'medium', label: 'Medium (4–7d)' },
    { key: 'normal', label: 'Normal (> 7d)' },
    { key: 'none', label: 'No Due Date' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Clock className="h-7 w-7 text-vvk-700" />
            Pending Payments
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Upcoming unpaid and partially paid invoices ordered by due date priority.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-vvk-50 border border-vvk-200 px-3.5 py-2 text-xs font-bold text-vvk-700">
          <CalendarClock className="h-4 w-4" />
          Sorted by earliest due date first
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Total Pending Due
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {formatINR(summary.dueAmount)}
          </div>
          <div className="text-[11px] text-slate-500 font-medium">
            {summary.totalEntries} pending invoice{summary.totalEntries === 1 ? '' : 's'}
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">
            Critical (Due Today)
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-rose-600">
            {formatINR(priorityStats.criticalDue)}
          </div>
          <div className="text-[11px] text-rose-600 font-medium">
            {priorityStats.criticalCount} invoice{priorityStats.criticalCount === 1 ? '' : 's'} due today
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-orange-600 uppercase tracking-wider">
            High Priority (≤ 3 Days)
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-orange-600">
            {formatINR(priorityStats.highDue)}
          </div>
          <div className="text-[11px] text-orange-600 font-medium">
            {priorityStats.highCount} invoice{priorityStats.highCount === 1 ? '' : 's'} due soon
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">
            Due Within 7 Days
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-amber-600">
            {formatINR(priorityStats.weekDue)}
          </div>
          <div className="text-[11px] text-amber-600 font-medium">
            {priorityStats.weekCount} invoice{priorityStats.weekCount === 1 ? '' : 's'} this week
          </div>
        </div>
      </div>

      {/* Search & Priority Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by invoice number, bill ID, or vendor..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-vvk-600 focus:bg-white text-slate-900 font-medium"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {filterButtons.map((btn) => (
            <button
              key={btn.key}
              type="button"
              onClick={() => setPriorityFilter(btn.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                priorityFilter === btn.key
                  ? 'bg-vvk-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {btn.label}
            </button>
          ))}
          <span className="ml-2 text-xs font-bold uppercase tracking-wider text-slate-400">Colour:</span>
          {(
            [
              { value: 'all', label: 'All' },
              { value: 'coloured', label: 'Coloured One' },
              { value: 'yellow', label: 'Yellow' },
              { value: 'uncoloured', label: 'Uncoloured' },
            ] as const
          ).map((opt) => (
            <button
              key={`color-${opt.value}`}
              type="button"
              onClick={() => setColorFilter(opt.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                colorFilter === opt.value
                  ? opt.value === 'yellow'
                    ? 'bg-amber-400 text-slate-900 border-amber-500'
                    : 'bg-vvk-700 text-white border-vvk-700'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setCombinedVendor((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
              combinedVendor
                ? 'bg-vvk-700 text-white border-vvk-700 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Combined Vendor
          </button>
          <div className="flex items-center gap-1.5 ml-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Sort By Vendor:</span>
            <select
              value={selectedVendor}
              onChange={(e) => setSelectedVendor(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-vvk-600"
            >
              <option value="all">All Vendors ({enrichedPayments.length})</option>
              {vendorOptions.map((v) => (
                <option key={v.key} value={v.key}>
                  {v.label} ({v.count})
                </option>
              ))}
            </select>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="px-3 py-1.5 rounded-xl text-xs font-bold border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm rounded-2xl flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
            <span className="font-bold text-slate-700">
              {selectedIds.length} row{selectedIds.length === 1 ? '' : 's'} selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isUpdatingColor}
                onClick={async () => {
                  try {
                    setIsUpdatingColor(true);
                    const res = await apiRequest<{ success: boolean }>('/payments/bulk-color', {
                      method: 'PATCH',
                      body: JSON.stringify({ ids: selectedIds, color: '#FEF08A' }),
                    });
                    if (res.success) {
                      setPayments((prev) =>
                        prev.map((item) => (selectedIds.includes(item.id) ? ({ ...item, row_color: '#FEF08A' } as any) : item))
                      );
                      setSelectedIds([]);
                    }
                  } finally {
                    setIsUpdatingColor(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-[#FEF08A] px-3 py-1.5 font-bold text-slate-900 hover:bg-amber-200 disabled:opacity-50"
              >
                Yellow
              </button>
              <button
                type="button"
                disabled={isUpdatingColor}
                onClick={async () => {
                  try {
                    setIsUpdatingColor(true);
                    const res = await apiRequest<{ success: boolean }>('/payments/bulk-color', {
                      method: 'PATCH',
                      body: JSON.stringify({ ids: selectedIds, color: null }),
                    });
                    if (res.success) {
                      setPayments((prev) =>
                        prev.map((item) => (selectedIds.includes(item.id) ? ({ ...item, row_color: null } as any) : item))
                      );
                      setSelectedIds([]);
                    }
                  } finally {
                    setIsUpdatingColor(false);
                  }
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                Clear Colour
              </button>
              <button
                type="button"
                disabled={isUpdatingColor}
                onClick={() => setSelectedIds([])}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
              >
                Uncheck
              </button>
            </div>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1150px] text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b border-slate-200 tracking-wider">
              <tr>
                <th className="py-3 px-3 text-center w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all visible rows"
                    ref={(el) => {
                      if (!el) return;
                      const allSelected =
                        visiblePayments.length > 0 &&
                        visiblePayments.every(({ payment }) => selectedIds.includes(payment.id));
                      const someSelected =
                        visiblePayments.some(({ payment }) => selectedIds.includes(payment.id)) &&
                        !allSelected;
                      el.indeterminate = someSelected;
                    }}
                    checked={visiblePayments.length > 0 && visiblePayments.every(({ payment }) => selectedIds.includes(payment.id))}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds((prev) => Array.from(new Set([...prev, ...visiblePayments.map(({ payment }) => payment.id)])));
                      } else {
                        const pageIdSet = new Set(visiblePayments.map(({ payment }) => payment.id));
                        setSelectedIds((prev) => prev.filter((id) => !pageIdSet.has(id)));
                      }
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-vvk-700 focus:ring-vvk-600"
                  />
                </th>
                <th className="py-3 px-3 text-center w-10">#</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Invoice Date</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Invoice Number</th>
                <th className="py-3 px-4">Bill ID</th>
                <th className="py-3 px-4">Vendor Name</th>
                <th className="py-3 px-4 text-right">Total Amount</th>
                <th className="py-3 px-4 text-right">Amount Paid</th>
                <th className="py-3 px-4 text-right">Due Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Bill</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={14} className="py-10 text-center text-slate-400">
                    Loading pending payments...
                  </td>
                </tr>
              ) : visiblePayments.length === 0 ? (
                <tr>
                  <td colSpan={14} className="py-12 text-center text-slate-400">
                    No pending payments found for the selected filter.
                  </td>
                </tr>
              ) : (
                renderTableRows(visiblePayments)
              )}
            </tbody>
            {visiblePayments.length > 0 && (
              <tfoot className="bg-slate-50 border-t-2 border-slate-200 text-slate-900 font-extrabold">
                <tr>
                  <td colSpan={8} className="py-3 px-4 text-right text-xs uppercase tracking-wider text-slate-600">
                    Selected Filter Total ({visiblePayments.length.toLocaleString('en-IN')} entries)
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    {formatINR(filteredTotals.totalAmount)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap text-emerald-700">
                    {formatINR(filteredTotals.amountPaid)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap text-amber-700">
                    {formatINR(filteredTotals.dueAmount)}
                  </td>
                  <td colSpan={3} />
                </tr>
                <tr className="bg-[#FEF08A]/40 border-t border-amber-200">
                  <td colSpan={8} className="py-2.5 px-4 text-right text-xs uppercase tracking-wider text-amber-900">
                    Coloured Bills Total
                  </td>
                  <td className="py-2.5 px-4 text-right whitespace-nowrap">
                    {formatINR(colouredTotals.totalAmount)}
                  </td>
                  <td className="py-2.5 px-4 text-right whitespace-nowrap text-emerald-700">
                    {formatINR(colouredTotals.amountPaid)}
                  </td>
                  <td className="py-2.5 px-4 text-right whitespace-nowrap text-amber-700">
                    {formatINR(colouredTotals.dueAmount)}
                  </td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              <strong className="text-slate-900">Selected Filter Total ({visiblePayments.length.toLocaleString('en-IN')}):</strong>{' '}
              Total <strong className="text-slate-900">{formatINR(filteredTotals.totalAmount)}</strong> · Paid{' '}
              <strong className="text-emerald-700">{formatINR(filteredTotals.amountPaid)}</strong> · Due{' '}
              <strong className="text-amber-700">{formatINR(filteredTotals.dueAmount)}</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span>
              <strong className="text-amber-900">Coloured Bills Total:</strong>{' '}
              Total <strong className="text-slate-900">{formatINR(colouredTotals.totalAmount)}</strong> · Paid{' '}
              <strong className="text-emerald-700">{formatINR(colouredTotals.amountPaid)}</strong> · Due{' '}
              <strong className="text-amber-700">{formatINR(colouredTotals.dueAmount)}</strong>
            </span>
          </div>
        </div>
      </div>

      {!isLoading && selectedVendor !== 'all' && otherPendingPayments.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-700">
              Other Pending Bills ({otherPendingPayments.length.toLocaleString('en-IN')})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1150px] text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b border-slate-200 tracking-wider">
                <tr>
                  <th className="py-3 px-3 text-center w-10" />
                  <th className="py-3 px-3 text-center w-10">#</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Invoice Date</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Invoice Number</th>
                  <th className="py-3 px-4">Bill ID</th>
                  <th className="py-3 px-4">Vendor Name</th>
                  <th className="py-3 px-4 text-right">Total Amount</th>
                  <th className="py-3 px-4 text-right">Amount Paid</th>
                  <th className="py-3 px-4 text-right">Due Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Bill</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {renderTableRows(otherPendingPayments)}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedPayment && (
        <RecordPaymentModal
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
          onSaved={fetchPendingPayments}
        />
      )}
    </div>
  );
}
