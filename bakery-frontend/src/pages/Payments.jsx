import { useMemo, useState } from 'react';
import { Plus, Wallet, Clock, CreditCard } from 'lucide-react';
import { useData } from '../DataContext.jsx';
import { PageHeader, Card, StatCard, Badge, Chips, EmptyState, Modal, Field, useToast } from '../components/ui.jsx';
import { money, fmtDate, modeTone, payTone, num, today } from '../utils.js';

export default function Payments() {
  const d = useData();
  const toast = useToast();
  const [mode, setMode] = useState('All');
  const [open, setOpen] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [amount, setAmount] = useState('');
  const [payMode, setPayMode] = useState('Cash');
  const [saving, setSaving] = useState(false);

  const received = d.payments.reduce((s, p) => s + num(p.amount), 0);
  const dues = [...d.orderInfo.values()].reduce((s, i) => s + i.balance, 0);
  const rows = [...d.payments]
    .sort((a, b) => b.payment_id - a.payment_id)
    .filter((p) => mode === 'All' || p.payment_mode === mode);

  const orderOptions = useMemo(
    () =>
      [...d.orders]
        .sort((a, b) => b.order_id - a.order_id)
        .map((o) => ({ o, info: d.orderInfo.get(o.order_id), name: d.customerById.get(o.customer)?.name || 'Unknown' })),
    [d.orders, d.orderInfo, d.customerById]
  );
  const selected = orderOptions.find((x) => String(x.o.order_id) === orderId);
  const balance = selected?.info.balance || 0;

  async function save(e) {
    e.preventDefault();
    const value = num(amount);
    if (value <= 0) return toast('Enter an amount greater than zero', 'error');
    setSaving(true);
    try {
      await d.create('payments', {
        order: Number(orderId),
        amount: value.toFixed(2),
        payment_mode: payMode,
        payment_status: selected && value < balance ? 'Partial' : 'Paid',
        payment_date: today(),
      });
      toast('Payment recorded');
      setOrderId('');
      setAmount('');
      setOpen(false);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Payments" subtitle={`${d.payments.length} payments recorded`}>
        <button className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> Record payment
        </button>
      </PageHeader>

      <div className="stat-grid three">
        <StatCard icon={Wallet} label="Total received" value={money(received)} tone="success" />
        <StatCard icon={Clock} label="Outstanding dues" value={money(dues)} tone="warn" hint="Across all orders" />
        <StatCard icon={CreditCard} label="Partial payments" value={d.payments.filter((p) => p.payment_status === 'Partial').length} tone="info" hint="Advances taken" />
      </div>

      <Card flush>
        <div className="toolbar">
          <Chips value={mode} onChange={setMode} options={['All', 'Cash', 'Card', 'Advance']} />
        </div>
        {rows.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Payment</th>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Mode</th>
                  <th>Status</th>
                  <th className="right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const order = d.orders.find((o) => o.order_id === p.order);
                  return (
                    <tr key={p.payment_id}>
                      <td className="strong">#{p.payment_id}</td>
                      <td>#{p.order}</td>
                      <td>{d.customerById.get(order?.customer)?.name || '—'}</td>
                      <td>{fmtDate(p.payment_date)}</td>
                      <td><Badge tone={modeTone(p.payment_mode)}>{p.payment_mode}</Badge></td>
                      <td><Badge tone={payTone(p.payment_status)}>{p.payment_status}</Badge></td>
                      <td className="right strong">{money(p.amount)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={CreditCard} title="No payments found" />
        )}
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Record payment"
        subtitle="Choose the order this payment is for"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" form="payment-form" disabled={saving}>{saving ? 'Saving…' : 'Save payment'}</button>
          </>
        }
      >
        <form id="payment-form" className="form-grid one" onSubmit={save}>
          <Field label="Order" required>
            <select required value={orderId} onChange={(e) => { setOrderId(e.target.value); setAmount(''); }}>
              <option value="">Select an order…</option>
              {orderOptions.map(({ o, info, name }) => (
                <option key={o.order_id} value={o.order_id}>
                  #{o.order_id} · {name} · {info.balance > 0 ? `due ${money(info.balance)}` : 'fully paid'}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Amount (Rs.)" required hint={selected ? `Balance due: ${money(balance)}` : undefined}>
            <input required type="number" min="1" step="0.01" value={amount} placeholder={balance ? String(balance) : ''} onChange={(e) => setAmount(e.target.value)} />
          </Field>
          <Field label="Payment mode">
            <select value={payMode} onChange={(e) => setPayMode(e.target.value)}>
              <option>Cash</option>
              <option>Card</option>
              <option>Advance</option>
            </select>
          </Field>
        </form>
      </Modal>
    </>
  );
}
