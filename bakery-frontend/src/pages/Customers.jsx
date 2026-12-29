import { useMemo, useState } from 'react';
import { Plus, Phone, MapPin, Users } from 'lucide-react';
import { useData } from '../DataContext.jsx';
import { PageHeader, Card, Avatar, SearchBox, EmptyState, Modal, Field, useToast } from '../components/ui.jsx';
import { money } from '../utils.js';

export default function Customers() {
  const d = useData();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', address: '' });
  const [saving, setSaving] = useState(false);

  const stats = useMemo(() => {
    const m = new Map();
    d.orders.forEach((o) => {
      const cur = m.get(o.customer) || { orders: 0, spent: 0 };
      cur.orders += 1;
      cur.spent += d.orderInfo.get(o.order_id)?.total || 0;
      m.set(o.customer, cur);
    });
    return m;
  }, [d.orders, d.orderInfo]);

  const term = q.trim().toLowerCase();
  const rows = d.customers.filter(
    (c) => !term || [c.name, c.phone, c.address].some((v) => (v || '').toLowerCase().includes(term))
  );

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await d.create('customers', { name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim() });
      toast('Customer added');
      setForm({ name: '', phone: '', address: '' });
      setOpen(false);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Customers" subtitle={`${d.customers.length} customers on record`}>
        <button className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add customer
        </button>
      </PageHeader>

      <Card flush>
        <div className="toolbar">
          <SearchBox value={q} onChange={setQ} placeholder="Search name, phone or area" />
        </div>
        {rows.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th className="right">Orders</th>
                  <th className="right">Total spent</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.customer_id}>
                    <td>
                      <div className="person">
                        <Avatar name={c.name} />
                        <strong>{c.name}</strong>
                      </div>
                    </td>
                    <td>{c.phone ? <span className="icon-text"><Phone size={14} />{c.phone}</span> : '—'}</td>
                    <td>{c.address ? <span className="icon-text"><MapPin size={14} />{c.address}</span> : '—'}</td>
                    <td className="right">{stats.get(c.customer_id)?.orders || 0}</td>
                    <td className="right strong">{money(stats.get(c.customer_id)?.spent || 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={Users} title="No customers found" text="Add a customer to get started." />
        )}
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add customer"
        subtitle="Saved straight to the database"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" form="customer-form" disabled={saving}>{saving ? 'Saving…' : 'Save customer'}</button>
          </>
        }
      >
        <form id="customer-form" className="form-grid one" onSubmit={save}>
          <Field label="Full name" required>
            <input required autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ahmed Raza" />
          </Field>
          <Field label="Phone">
            <input value={form.phone} maxLength={15} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="03XXXXXXXXX" />
          </Field>
          <Field label="Address">
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Area, Karachi" />
          </Field>
        </form>
      </Modal>
    </>
  );
}
