import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Minus, Trash2, ShoppingCart } from 'lucide-react';
import { useData } from '../DataContext.jsx';
import { api } from '../api.js';
import { PageHeader, Card, Field, Segmented, Chips, SearchBox, EmptyState, useToast } from '../components/ui.jsx';
import { money, num, today, categoryEmoji } from '../utils.js';

export default function NewOrder() {
  const d = useData();
  const toast = useToast();
  const navigate = useNavigate();

  const [customerId, setCustomerId] = useState('');
  const [staffId, setStaffId] = useState('');
  const [type, setType] = useState('Walk-in');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [cart, setCart] = useState([]); // [{ productId, qty }]
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [payNow, setPayNow] = useState('');
  const [payTouched, setPayTouched] = useState(false);
  const [payMode, setPayMode] = useState('Cash');
  const [saving, setSaving] = useState(false);

  const categories = useMemo(() => ['All', ...new Set(d.products.map((p) => p.category).filter(Boolean))], [d.products]);
  const visible = d.products.filter(
    (p) => (cat === 'All' || p.category === cat) && p.name.toLowerCase().includes(q.trim().toLowerCase())
  );

  const lines = cart.map((l) => ({ ...l, product: d.productById.get(l.productId) })).filter((l) => l.product);
  const total = lines.reduce((s, l) => s + l.qty * num(l.product.price), 0);
  const defaultPay = type === 'Walk-in' ? total : 0;
  const payAmount = Math.min(payTouched ? num(payNow) : defaultPay, total);

  const add = (p) =>
    setCart((c) =>
      c.some((l) => l.productId === p.product_id)
        ? c.map((l) => (l.productId === p.product_id ? { ...l, qty: l.qty + 1 } : l))
        : [...c, { productId: p.product_id, qty: 1 }]
    );
  const setQty = (id, qty) =>
    setCart((c) => (qty <= 0 ? c.filter((l) => l.productId !== id) : c.map((l) => (l.productId === id ? { ...l, qty } : l))));

  async function submit(e) {
    e.preventDefault();
    if (!customerId) return toast('Please choose a customer', 'error');
    if (!lines.length) return toast('Add at least one product', 'error');
    if (type === 'Custom' && !deliveryDate) return toast('Choose a delivery date for a custom order', 'error');

    setSaving(true);
    try {
      const order = await api.create('orders', {
        customer: Number(customerId),
        staff: staffId ? Number(staffId) : null,
        order_date: today(),
        delivery_date: deliveryDate || null,
        order_type: type,
        status: type === 'Walk-in' ? 'Completed' : 'Pending',
      });
      for (const l of lines) {
        await api.create('order-items', {
          order: order.order_id,
          product: l.productId,
          quantity: l.qty,
          price: l.product.price,
        });
      }
      if (payAmount > 0) {
        await api.create('payments', {
          order: order.order_id,
          amount: payAmount.toFixed(2),
          payment_mode: payMode,
          payment_status: payAmount < total ? 'Partial' : 'Paid',
          payment_date: today(),
        });
      }
      await d.reload();
      toast(`Order #${order.order_id} created`);
      navigate('/orders');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="New order" subtitle="Pick a customer, add products and take payment — all in one go" />

      <form className="order-layout" onSubmit={submit}>
        <div className="order-main">
          <Card title="1 · Customer & order type">
            <div className="form-grid">
              <Field label="Customer" required>
                <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                  <option value="">Select a customer…</option>
                  {d.customers.map((c) => (
                    <option key={c.customer_id} value={c.customer_id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Handled by">
                <select value={staffId} onChange={(e) => setStaffId(e.target.value)}>
                  <option value="">Not assigned</option>
                  {d.staff.map((s) => (
                    <option key={s.staff_id} value={s.staff_id}>
                      {s.name}
                      {s.role ? ` · ${s.role}` : ''}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Order type">
                <Segmented value={type} onChange={setType} options={['Walk-in', 'Custom']} />
              </Field>
              <Field label="Delivery date" required={type === 'Custom'} hint={type === 'Walk-in' ? 'Optional for walk-in orders' : 'Required for custom orders'}>
                <input type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
              </Field>
            </div>
          </Card>

          <Card title="2 · Choose products" subtitle="Tap a product to add it to the order">
            <div className="toolbar tight">
              <Chips value={cat} onChange={setCat} options={categories} />
              <SearchBox value={q} onChange={setQ} placeholder="Search products" />
            </div>
            <div className="product-picker">
              {visible.map((p) => (
                <button type="button" key={p.product_id} className="pick" onClick={() => add(p)}>
                  <span className="pick-emoji">{categoryEmoji(p.category)}</span>
                  <span className="pick-name">{p.name}</span>
                  <span className="pick-price">{money(p.price)}</span>
                  <span className="pick-add">
                    <Plus size={15} />
                  </span>
                </button>
              ))}
              {!visible.length && <EmptyState title="No products found" />}
            </div>
          </Card>
        </div>

        <aside className="order-side">
          <Card title="Order summary">
            {lines.length ? (
              <ul className="cart">
                {lines.map((l) => (
                  <li key={l.productId}>
                    <div className="cart-info">
                      <strong>{l.product.name}</strong>
                      <small>{money(l.product.price)} each</small>
                    </div>
                    <div className="qty">
                      <button type="button" onClick={() => setQty(l.productId, l.qty - 1)} aria-label="Decrease">
                        <Minus size={14} />
                      </button>
                      <span>{l.qty}</span>
                      <button type="button" onClick={() => setQty(l.productId, l.qty + 1)} aria-label="Increase">
                        <Plus size={14} />
                      </button>
                    </div>
                    <strong className="cart-total">{money(l.qty * num(l.product.price))}</strong>
                    <button type="button" className="icon-btn" onClick={() => setQty(l.productId, 0)} aria-label="Remove">
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={ShoppingCart} title="Cart is empty" text="Add products from the list." />
            )}

            <div className="totals big">
              <div>
                <span>Total</span>
                <strong>{money(total)}</strong>
              </div>
            </div>

            <div className="form-grid one">
              <Field label="Amount received now" hint={type === 'Custom' ? 'Enter the advance, if any' : 'Defaults to the full amount'}>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={payTouched ? payNow : defaultPay || ''}
                  placeholder="0"
                  onChange={(e) => {
                    setPayTouched(true);
                    setPayNow(e.target.value);
                  }}
                />
              </Field>
              <Field label="Payment mode">
                <select value={payMode} onChange={(e) => setPayMode(e.target.value)}>
                  <option>Cash</option>
                  <option>Card</option>
                  <option>Advance</option>
                </select>
              </Field>
            </div>

            <div className="totals">
              <div className={total - payAmount > 0 ? 'due-line' : ''}>
                <span>Balance due</span>
                <strong>{money(Math.max(total - payAmount, 0))}</strong>
              </div>
            </div>

            <button className="btn btn-primary btn-block" disabled={saving}>
              {saving ? 'Creating order…' : 'Create order'}
            </button>
          </Card>
        </aside>
      </form>
    </>
  );
}
