import { useState } from 'react';
import { Plus, Phone, MapPin, Truck } from 'lucide-react';
import { useData } from '../DataContext.jsx';
import { PageHeader, Card, Avatar, SearchBox, EmptyState, Modal, Field, useToast } from '../components/ui.jsx';

export default function Suppliers() {
  const d = useData();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', contact: '', address: '' });
  const [saving, setSaving] = useState(false);

  const rows = d.suppliers.filter((s) => s.name.toLowerCase().includes(q.trim().toLowerCase()));

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await d.create('suppliers', { name: form.name.trim(), contact: form.contact.trim(), address: form.address.trim() });
      toast('Supplier added');
      setForm({ name: '', contact: '', address: '' });
      setOpen(false);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Suppliers" subtitle={`${d.suppliers.length} suppliers for raw materials`}>
        <button className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add supplier
        </button>
      </PageHeader>

      <div className="toolbar plain">
        <SearchBox value={q} onChange={setQ} placeholder="Search suppliers" />
      </div>

      {rows.length ? (
        <div className="card-grid">
          {rows.map((s) => (
            <article className="person-card" key={s.supplier_id}>
              <Avatar name={s.name} size={46} />
              <div>
                <h3>{s.name}</h3>
                <p className="icon-text"><Phone size={14} />{s.contact || 'No contact'}</p>
                <p className="icon-text"><MapPin size={14} />{s.address || 'No address'}</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Card><EmptyState icon={Truck} title="No suppliers found" /></Card>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add supplier"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" form="supplier-form" disabled={saving}>{saving ? 'Saving…' : 'Save supplier'}</button>
          </>
        }
      >
        <form id="supplier-form" className="form-grid one" onSubmit={save}>
          <Field label="Supplier name" required>
            <input required autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Contact">
            <input value={form.contact} maxLength={15} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
          </Field>
          <Field label="Address">
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </Field>
        </form>
      </Modal>
    </>
  );
}
