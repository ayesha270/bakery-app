import { useMemo, useState } from 'react';
import { Plus, Cake } from 'lucide-react';
import { useData } from '../DataContext.jsx';
import { PageHeader, Card, Badge, Chips, SearchBox, EmptyState, Modal, Field, useToast } from '../components/ui.jsx';
import { money, num, categoryEmoji } from '../utils.js';

const BLANK = { name: '', category: '', price: '', shelf_life_days: '' };

export default function Products() {
  const d = useData();
  const toast = useToast();
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);

  const categories = useMemo(() => ['All', ...new Set(d.products.map((p) => p.category).filter(Boolean))], [d.products]);
  const soldQty = useMemo(() => {
    const m = new Map();
    d.orderItems.forEach((i) => m.set(i.product, (m.get(i.product) || 0) + num(i.quantity)));
    return m;
  }, [d.orderItems]);

  const rows = d.products.filter(
    (p) => (cat === 'All' || p.category === cat) && p.name.toLowerCase().includes(q.trim().toLowerCase())
  );

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await d.create('products', {
        name: form.name.trim(),
        category: form.category.trim(),
        price: num(form.price).toFixed(2),
        shelf_life_days: form.shelf_life_days === '' ? null : Number(form.shelf_life_days),
      });
      toast('Product added');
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
      <PageHeader title="Products" subtitle={`${d.products.length} items on the menu`}>
        <button className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add product
        </button>
      </PageHeader>

      <div className="toolbar plain">
        <Chips value={cat} onChange={setCat} options={categories} />
        <SearchBox value={q} onChange={setQ} placeholder="Search products" />
      </div>

      {rows.length ? (
        <div className="card-grid">
          {rows.map((p) => (
            <article className="product-card" key={p.product_id}>
              <div className="product-art">{categoryEmoji(p.category)}</div>
              <div className="product-body">
                <div className="row-between">
                  <h3>{p.name}</h3>
                </div>
                <Badge tone="brand">{p.category || 'Uncategorised'}</Badge>
                <div className="product-meta">
                  <strong>{money(p.price)}</strong>
                  <span>{p.shelf_life_days ? `${p.shelf_life_days} day shelf life` : 'No shelf life set'}</span>
                </div>
                <small className="muted">{soldQty.get(p.product_id) || 0} sold so far</small>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState icon={Cake} title="No products found" />
        </Card>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add product"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" form="product-form" disabled={saving}>{saving ? 'Saving…' : 'Save product'}</button>
          </>
        }
      >
        <form id="product-form" className="form-grid" onSubmit={save}>
          <Field label="Product name" required>
            <input required autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Chocolate Cake" />
          </Field>
          <Field label="Category">
            <input list="cats" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Cake, Pastry, Bread…" />
            <datalist id="cats">{categories.filter((c) => c !== 'All').map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
          <Field label="Price (Rs.)" required>
            <input required type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </Field>
          <Field label="Shelf life (days)">
            <input type="number" min="0" value={form.shelf_life_days} onChange={(e) => setForm({ ...form, shelf_life_days: e.target.value })} />
          </Field>
        </form>
      </Modal>
    </>
  );
}
