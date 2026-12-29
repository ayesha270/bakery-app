import { useState } from 'react';
import { Plus, Wheat } from 'lucide-react';
import { useData } from '../DataContext.jsx';
import { PageHeader, Card, StatCard, Badge, Progress, SearchBox, EmptyState, Modal, Field, useToast } from '../components/ui.jsx';
import { num, isLow } from '../utils.js';

const BLANK = { name: '', unit: 'kg', current_stock: '', reorder_level: '' };

export default function Inventory() {
  const d = useData();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);

  const low = d.ingredients.filter(isLow);
  const rows = d.ingredients.filter((i) => i.name.toLowerCase().includes(q.trim().toLowerCase()));

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await d.create('ingredients', {
        name: form.name.trim(),
        unit: form.unit.trim(),
        current_stock: num(form.current_stock).toFixed(2),
        reorder_level: num(form.reorder_level).toFixed(2),
      });
      toast('Ingredient added');
      setForm(BLANK);
      setOpen(false);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Inventory" subtitle="Raw ingredients and their stock levels">
        <button className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add ingredient
        </button>
      </PageHeader>

      <div className="stat-grid three">
        <StatCard icon={Wheat} label="Ingredients tracked" value={d.ingredients.length} tone="brand" />
        <StatCard icon={Wheat} label="Healthy stock" value={d.ingredients.length - low.length} tone="success" />
        <StatCard icon={Wheat} label="Low stock" value={low.length} tone={low.length ? 'danger' : 'success'} hint={low.length ? 'At or below reorder level' : 'Nothing to reorder'} />
      </div>

      <Card flush>
        <div className="toolbar">
          <SearchBox value={q} onChange={setQ} placeholder="Search ingredients" />
        </div>
        {rows.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Ingredient</th>
                  <th style={{ width: '34%' }}>Stock level</th>
                  <th className="right">In stock</th>
                  <th className="right">Reorder at</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((i) => {
                  const stock = num(i.current_stock);
                  const reorder = num(i.reorder_level);
                  const isLowStock = isLow(i);
                  const pct = (stock / Math.max(reorder * 3, 1)) * 100;
                  const tone = isLowStock ? 'danger' : stock <= reorder * 1.5 ? 'warn' : 'success';
                  return (
                    <tr key={i.ingredient_id}>
                      <td className="strong">{i.name}</td>
                      <td><Progress pct={pct} tone={tone} /></td>
                      <td className="right strong">{stock} <span className="muted">{i.unit}</span></td>
                      <td className="right">{reorder} <span className="muted">{i.unit}</span></td>
                      <td>{isLowStock ? <Badge tone="danger">Low stock</Badge> : tone === 'warn' ? <Badge tone="warn">Getting low</Badge> : <Badge tone="success">In stock</Badge>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={Wheat} title="No ingredients found" />
        )}
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add ingredient"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" form="ingredient-form" disabled={saving}>{saving ? 'Saving…' : 'Save ingredient'}</button>
          </>
        }
      >
        <form id="ingredient-form" className="form-grid" onSubmit={save}>
          <Field label="Ingredient name" required>
            <input required autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Maida (Flour)" />
          </Field>
          <Field label="Unit">
            <input list="units" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            <datalist id="units"><option value="kg" /><option value="liters" /><option value="pieces" /><option value="grams" /></datalist>
          </Field>
          <Field label="Current stock">
            <input type="number" min="0" step="0.01" value={form.current_stock} onChange={(e) => setForm({ ...form, current_stock: e.target.value })} />
          </Field>
          <Field label="Reorder level" hint="Alert when stock falls to this amount">
            <input type="number" min="0" step="0.01" value={form.reorder_level} onChange={(e) => setForm({ ...form, reorder_level: e.target.value })} />
          </Field>
        </form>
      </Modal>
    </>
  );
}
