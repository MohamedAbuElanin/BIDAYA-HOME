import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDownCircle, ArrowUpCircle, Landmark, LoaderCircle, Plus, RefreshCw, ReceiptText, TrendingUp, WalletCards } from 'lucide-react';
import { AdminUser } from '../../types';
import { getSupabaseClient } from '../../lib/supabase';

type Category = { id: string; name_ar: string; name_en?: string };
type Transaction = { id: string; transaction_type: 'income' | 'expense'; title: string; amount: number; paid_amount: number; status: string; occurred_at: string; created_at: string };
type Snapshot = { net_sales: number; net_profit: number; snapshot_status: string };
const money = (value: number) => `${Math.round(value || 0).toLocaleString('ar-EG')} ج.م`;

export const FinancialManagement: React.FC<{ currentUser: AdminUser }> = ({ currentUser }) => {
  const [incomeCategories, setIncomeCategories] = useState<Category[]>([]);
  const [expenseCategories, setExpenseCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [kind, setKind] = useState<'income' | 'expense'>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [notes, setNotes] = useState('');
  const canManage = currentUser.role === 'super_admin' || currentUser.role === 'admin';

  const load = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client || !canManage) { setLoading(false); return; }
    setLoading(true); setError('');
    const [income, expense, transactionRows, snapshotRows] = await Promise.all([
      client.from('income_categories').select('id,name_ar,name_en').eq('is_active', true).order('name_ar'),
      client.from('expense_categories').select('id,name_ar,name_en').eq('is_active', true).order('name_ar'),
      client.from('financial_transactions').select('id,transaction_type,title,amount,paid_amount,status,occurred_at,created_at').order('occurred_at', { ascending: false }).limit(50),
      client.from('order_financial_snapshots').select('net_sales,net_profit,snapshot_status').neq('snapshot_status', 'void')
    ]);
    const firstError = income.error || expense.error || transactionRows.error || snapshotRows.error;
    if (firstError) setError(firstError.message);
    setIncomeCategories((income.data || []) as Category[]);
    setExpenseCategories((expense.data || []) as Category[]);
    setTransactions((transactionRows.data || []) as Transaction[]);
    setSnapshots((snapshotRows.data || []) as Snapshot[]);
    setLoading(false);
  }, [canManage]);

  useEffect(() => { void load(); }, [load]);

  const summary = useMemo(() => {
    const paidIncome = transactions.filter(t => t.transaction_type === 'income' && t.status !== 'void').reduce((sum, t) => sum + Number(t.paid_amount || t.amount), 0);
    const paidExpenses = transactions.filter(t => t.transaction_type === 'expense' && t.status !== 'void').reduce((sum, t) => sum + Number(t.paid_amount || t.amount), 0);
    const sales = snapshots.reduce((sum, row) => sum + Number(row.net_sales), 0);
    const orderProfit = snapshots.reduce((sum, row) => sum + Number(row.net_profit), 0);
    return { paidIncome, paidExpenses, sales, orderProfit, cash: paidIncome - paidExpenses, netProfit: orderProfit - paidExpenses };
  }, [transactions, snapshots]);

  const saveTransaction = async (event: React.FormEvent) => {
    event.preventDefault();
    const client = getSupabaseClient();
    const value = Number(amount);
    if (!client || !title.trim() || !categoryId || !Number.isFinite(value) || value < 0) { setError('أدخل اسم المعاملة والقيمة والتصنيف بشكل صحيح.'); return; }
    const payload: Record<string, unknown> = kind === 'income'
      ? { transaction_type: kind, title: title.trim(), amount: value, paid_amount: value, status: 'paid', occurred_at: new Date().toISOString().slice(0, 10), income_category_id: categoryId, created_by: currentUser.id, notes: notes.trim() || null }
      : { transaction_type: kind, title: title.trim(), amount: value, paid_amount: value, status: 'paid', occurred_at: new Date().toISOString().slice(0, 10), expense_category_id: categoryId, created_by: currentUser.id, notes: notes.trim() || null };
    const { error: insertError } = await client.from('financial_transactions').insert(payload);
    if (insertError) { setError(insertError.message); return; }
    setTitle(''); setAmount(''); setCategoryId(''); setNotes(''); setShowForm(false);
    await load();
  };

  if (!canManage) return <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', color: '#92400E', padding: '18px', borderRadius: '12px' }}>لا تملك صلاحية الوصول إلى الإدارة المالية.</div>;
  const categories = kind === 'income' ? incomeCategories : expenseCategories;
  const cards = [
    ['صافي مبيعات الطلبات', summary.sales, '#1D4ED8', TrendingUp], ['صافي ربح الطلبات', summary.orderProfit, '#047857', Landmark],
    ['الإيرادات المسجلة', summary.paidIncome, '#047857', ArrowUpCircle], ['المصروفات المسجلة', summary.paidExpenses, '#B91C1C', ArrowDownCircle],
    ['صافي التدفق النقدي', summary.cash, summary.cash >= 0 ? '#047857' : '#B91C1C', WalletCards], ['صافي الربح بعد المصروفات', summary.netProfit, summary.netProfit >= 0 ? '#047857' : '#B91C1C', ReceiptText]
  ] as const;

  return <div style={{ display: 'grid', gap: '22px', maxWidth: '1280px' }}>
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
      <div><h3 style={{ margin: 0, fontSize: '1.35rem', color: '#0F172A' }}>الإدارة المالية</h3><p style={{ margin: '5px 0 0', color: '#64748B', fontSize: '.88rem' }}>تعرض الأرقام المسجلة ولقطات ربحية الطلبات فقط، ولا تتضمن تقديرات غير محفوظة.</p></div>
      <div style={{ display: 'flex', gap: '8px' }}><button onClick={() => void load()} className="btn btn-outline btn-sm"><RefreshCw size={15} />تحديث</button><button onClick={() => { setShowForm(true); setError(''); }} className="btn btn-primary btn-sm"><Plus size={16} />تسجيل معاملة</button></div>
    </header>
    {error && <div role="alert" style={{ padding: '12px 14px', borderRadius: '10px', background: '#FEF2F2', color: '#B91C1C', border: '1px solid #FECACA' }}>{error}</div>}
    {loading ? <div style={{ padding: '48px', textAlign: 'center', color: '#64748B' }}><LoaderCircle size={24} style={{ animation: 'skeleton-pulse 1s linear infinite' }} /> جاري تحميل البيانات المالية…</div> : <>
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: '14px' }}>{cards.map(([label, value, color, Icon]) => <div key={label} style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '17px' }}><Icon size={19} color={color} /><div style={{ marginTop: '11px', color: '#64748B', fontSize: '.78rem', fontWeight: 700 }}>{label}</div><div style={{ marginTop: '4px', fontSize: '1.28rem', fontWeight: 900, color }}>{money(value)}</div></div>)}</section>
      <section style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: '14px', overflow: 'hidden' }}><div style={{ padding: '17px 20px', borderBottom: '1px solid #E2E8F0', fontWeight: 800 }}>آخر المعاملات المالية</div>{transactions.length ? <div style={{ overflowX: 'auto' }}><table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '620px', fontSize: '.87rem' }}><thead><tr style={{ background: '#F8FAFC', color: '#64748B', textAlign: 'right' }}><th style={{ padding: '10px 16px' }}>المعاملة</th><th>النوع</th><th>القيمة</th><th>الحالة</th><th>التاريخ</th></tr></thead><tbody>{transactions.map(t => <tr key={t.id} style={{ borderTop: '1px solid #F1F5F9' }}><td style={{ padding: '12px 16px', fontWeight: 700 }}>{t.title}</td><td style={{ color: t.transaction_type === 'income' ? '#047857' : '#B91C1C' }}>{t.transaction_type === 'income' ? 'إيراد' : 'مصروف'}</td><td style={{ fontWeight: 800 }}>{money(Number(t.amount))}</td><td>{t.status === 'paid' ? 'مدفوع' : t.status}</td><td>{new Date(t.occurred_at).toLocaleDateString('ar-EG')}</td></tr>)}</tbody></table></div> : <div style={{ padding: '36px 20px', color: '#64748B', textAlign: 'center' }}>لا توجد معاملات مسجلة بعد. أضف أول إيراد أو مصروف لبدء التقارير.</div>}</section>
    </>}
    {showForm && <div style={{ position: 'fixed', inset: 0, zIndex: 1200, background: 'rgba(15,23,42,.52)', display: 'grid', placeItems: 'center', padding: '16px' }}><form onSubmit={saveTransaction} style={{ width: 'min(520px, 100%)', background: '#fff', borderRadius: '16px', padding: '24px', display: 'grid', gap: '14px', boxShadow: 'var(--shadow-xl)' }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h3 style={{ margin: 0 }}>تسجيل معاملة مالية</h3><button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost btn-sm">إغلاق</button></div><label>النوع<select value={kind} onChange={e => { setKind(e.target.value as 'income' | 'expense'); setCategoryId(''); }} style={{ width: '100%', marginTop: '5px', padding: '10px', border: '1px solid #CBD5E1', borderRadius: '8px' }}><option value="expense">مصروف</option><option value="income">إيراد</option></select></label><label>اسم المعاملة<input value={title} onChange={e => setTitle(e.target.value)} required style={{ width: '100%', marginTop: '5px', padding: '10px', border: '1px solid #CBD5E1', borderRadius: '8px' }} /></label><label>القيمة (ج.م)<input value={amount} onChange={e => setAmount(e.target.value)} inputMode="decimal" required style={{ width: '100%', marginTop: '5px', padding: '10px', border: '1px solid #CBD5E1', borderRadius: '8px' }} /></label><label>التصنيف<select value={categoryId} onChange={e => setCategoryId(e.target.value)} required style={{ width: '100%', marginTop: '5px', padding: '10px', border: '1px solid #CBD5E1', borderRadius: '8px' }}><option value="">اختر تصنيفًا</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name_ar}</option>)}</select></label><label>ملاحظات (اختياري)<textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} style={{ width: '100%', marginTop: '5px', padding: '10px', border: '1px solid #CBD5E1', borderRadius: '8px', resize: 'vertical' }} /></label><button className="btn btn-primary" type="submit">حفظ المعاملة</button></form></div>}
  </div>;
};
