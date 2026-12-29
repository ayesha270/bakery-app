import { useMemo, useState } from 'react';
import { Check, ClipboardList } from 'lucide-react';
import { useData } from '../DataContext.jsx';
import { api } from '../api.js';
import { PageHeader, Card, Badge, Chips, SearchBox, EmptyState, Modal, Field, useToast } from '../components/ui.jsx';
import { money, fmtDate, statusTone, modeTone, payTone, num, today } from '../utils.js';

export default function Orders() {
  const d = useData();
  const toast = useToast();
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return [...d.orders]
      .sort((a, b) => b.order_id - a.order_id)
      .filter((o) => (status === 'All' || o.status === status) && (type === 'All' || o.order_type === type))
      .filter((o) => {
        if (!term) return true;
        const name = d.customerById.get(o.customer)?.name?.toLowerCase() || '';
        return name.includes(term) || String(o.order_id).includes(term.replace('#', ''));
      });
  }, [d.orders, d.customerById, status, type, q]);

  async function complete(e, o) {
    e.stopPropagation();
    try {
      await api.patch('orders', o.order_id, { status: 'Completed' });
      await d.reload();
      toast(`Order #${o.order_id} marked as completed`);
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <>
      <PageHeader title="Orders" subtitle={`${d.orders.length} orders · click a row to see items and payments`} />

      <Card flush>
        <div className="toolbar">
          <Chips value={status} onChange={setStatus} options={['All', 'Pending', 'Completed']} />
          <Chips value={type} onChange={setType} options={['All', 'Walk-in', 'Custom']} />
          <SearchBox value={q} onChange={setQ} placeholder="Search customer or order #" />
        </div>

        {rows.length ? (
          <div className="table-wrap">
            <table className="table clickable">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Type</th>
                  <th>Items</th>
                  <th>Delivery</th>
                  <th className="right">Total</th>
                  <th className="right">Balance</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((o) => {
                  const info = d.orderInfo.get(o.order_id);
                  const first = info.items[0] && d.productById.get(info.items[0].product)?.name;
                  return (
                    <tr key={o.order_id} onClick={() => setSelected(o.order_id)}>
                      <td className="strong">#{o.order_id}</td>
                      <td>{d.customerById.get(o.customer)?.name || '—'}</td>
                      <td>
                        <Badge tone={o.order_type === 'Custom' ? 'brand' : 'neutral'}>{o.order_type}</Badge>
                      </td>
                      <td className="muted clip">{first ? `${first}${info.items.length > 1 ? ` +${info.items.length - 1}` : ''}` : '—'}</td>
                      <td>{fmtDate(o.delivery_date)}</td>
                      <td className="right strong">{money(info.total)}</td>
                      <td className="right">{info.balance > 0 ? <span className="due">{money(info.balance)}</span> : <span className="muted">Paid</span>}</td>
                      <td>
                        <Badge tone={statusTone(o.status)}>{o.status}</Badge>
                      </td>
                      <td className="right">
                        {o.status === 'Pending' && (
                          <button className="btn btn-small" onClick={(e) => complete(e, o)}>
                            <Check size={14} /> Complete
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={ClipboardList} title="No orders match" text="Try a different filter or create a new order." />
        )}
      </Card>

      {selected && <OrderDetails orderId={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

function OrderDetails({ orderId, onClose }) {
  const d = useData();
  const toast = useToast();
  const order = d.orders.find((o) => o.order_id === orderId);
  const info = d.orderInfo.get(orderId);
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState('Cash');
  const [saving, setSaving] = useState(false);
  if (!order || !info) return null;

  const customer = d.customerById.get(order.customer);
  const staff = d.staffById.get(order.staff);
  const payAmount = amount === '' ? info.balance : num(amount);

  async function pay(e) {
    e.preventDefault();
    if (payAmount <= 0) return toast('Enter an amount greater than zero', 'error');
    setSaving(true);
    try {
      await d.create('payments', {
        order: orderId,
        amount: payAmount.toFixed(2),
        payment_mode: mode,
        payment_status: payAmount < info.balance ? 'Partial' : 'Paid',
        payment_date: today(),
      });
      setAmount('');
      toast('Payment recorded');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open wide onClose={onClose} title={`Order #${orderId}`} subtitle={`${customer?.name || 'Unknown customer'} · ${order.order_type}`}>
      <div className="detail-grid">
        <div>
          <span className="label">Status</span>
          <Badge tone={statusTone(order.status)}>{order.status}</Badge>
        </div>
        <div>
          <span className="label">Ordered</span>
          <strong>{fmtDate(order.order_date)}</strong>
        </div>
        <div>
          <span className="label">Delivery</span>
          <strong>{fmtDate(order.delivery_date)}</strong>
        </div>
        <div>
          <span className="label">Handled by</span>
          <strong>{staff?.name || '—'}</strong>
        </div>
      </div>

      <h4 className="subhead">Items</h4>
      <table className="table compact">
        <thead>
          <tr>
            <th>Product</th>
            <th className="right">Qty</th>
            <th className="right">Price</th>
            <th className="right">Line total</th>
          </tr>
        </thead>
        <tbody>
          {info.items.map((i) => (
            <tr key={i.order_item_id}>
              <td>{d.productById.get(i.product)?.name || `Product #${i.product}`}</td>
              <td className="right">{i.quantity}</td>
              <td className="right">{money(i.price)}</td>
              <td className="right strong">{money(num(i.quantity) * num(i.price))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="totals">
        <div><span>Total</span><strong>{money(info.total)}</strong></div>
        <div><span>Paid</span><strong>{money(info.paid)}</strong></div>
        <div className={info.balance > 0 ? 'due-line' : ''}><span>Balance</span><strong>{money(info.balance)}</strong></div>
      </div>

      <h4 className="subhead">Payments</h4>
      {info.payments.length ? (
        <ul className="plain-list">
          {info.payments.map((p) => (
            <li key={p.payment_id} className="row-between">
              <span>
                {fmtDate(p.payment_date)} · <Badge tone={modeTone(p.payment_mode)}>{p.payment_mode}</Badge>{' '}
                <Badge tone={payTone(p.payment_status)}>{p.payment_status}</Badge>
              </span>
              <strong>{money(p.amount)}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">No payments recorded yet.</p>
      )}

      {info.balance > 0 && (
        <form className="inline-form" onSubmit={pay}>
          <Field label="Record a payment">
            <input type="number" min="1" step="0.01" value={amount} placeholder={`Balance ${info.balance}`} onChange={(e) => setAmount(e.target.value)} />
          </Field>
          <Field label="Mode">
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              <option>Cash</option>
              <option>Card</option>
              <option>Advance</option>
            </select>
          </Field>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Add payment'}
          </button>
        </form>
      )}
    </Modal>
  );
}
