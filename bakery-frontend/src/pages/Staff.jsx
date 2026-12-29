import { useMemo, useState } from 'react';
import { Plus, UserRound } from 'lucide-react';
import { useData } from '../DataContext.jsx';
import { PageHeader, Card, Avatar, Badge, EmptyState, Modal, Field, useToast } from '../components/ui.jsx';

export default function Staff() {
  const d = useData();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', role: '', shift: 'Morning' });
  const [saving, setSaving] = useState(false);

  const handled = useMemo(() => {
    const m = new Map();
    d.orders.forEach((o) => m.set(o.staff, (m.get(o.staff) || 0) + 1));
    return m;
  }, [d.orders]);

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await d.create('staff', { name: form.name.trim(), role: form.role.trim(), shift: form.shift });
      toast('Staff member added');
      setForm({ name: '', role: '', shift: 'Morning' });
      setOpen(false);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Staff" subtitle={`${d.staff.length} team members`}>
        <button className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add staff
        </button>
      </PageHeader>

      {d.staff.length ? (
        <div className="card-grid">
          {d.staff.map((s) => (
            <article className="person-card" key={s.staff_id}>
              <Avatar name={s.name} size={46} />
              <div>
                <h3>{s.name}</h3>
                <p>{s.role || 'No role set'}</p>
                <div className="row-gap">
                  <Badge tone={s.shift === 'Morning' ? 'warn' : 'info'}>{s.shift || 'No shift'}</Badge>
                  <small className="muted">{handled.get(s.staff_id) || 0} orders handled</small>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Card><EmptyState icon={UserRound} title="No staff yet" /></Card>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add staff member"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" form="staff-form" disabled={saving}>{saving ? 'Saving…' : 'Save staff'}</button>
          </>
        }
      >
        <form id="staff-form" className="form-grid one" onSubmit={save}>
          <Field label="Full name" required>
            <input required autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Role">
            <input list="roles" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Baker, Cashier…" />
            <datalist id="roles"><option value="Head Baker" /><option value="Baker" /><option value="Cashier" /><option value="Delivery Staff" /><option value="Decorator (Cakes)" /></datalist>
          </Field>
          <Field label="Shift">
            <select value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })}>
              <option>Morning</option>
              <option>Evening</option>
            </select>
          </Field>
        </form>
      </Modal>
    </>
  );
}
