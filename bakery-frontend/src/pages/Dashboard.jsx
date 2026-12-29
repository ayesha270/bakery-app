import { Link } from 'react-router-dom';
import { Wallet, ClipboardList, Clock, TriangleAlert, ArrowRight } from 'lucide-react';
import { useData } from '../DataContext.jsx';
import { PageHeader, StatCard, Card, Badge, BarChart, HBars, EmptyState, Progress } from '../components/ui.jsx';
import { money, fmtDate, shortDate, statusTone, num, isLow } from '../utils.js';

export default function Dashboard() {
  const d = useData();

  const revenue = d.payments.reduce((s, p) => s + num(p.amount), 0);
  const pending = d.orders.filter((o) => o.status === 'Pending').length;
  const dues = [...d.orderInfo.values()].reduce((s, i) => s + i.balance, 0);
  const lowStock = d.ingredients.filter(isLow);

  // revenue per day (latest 10 days that have payments)
  const byDay = new Map();
  d.payments.forEach((p) => {
    if (!p.payment_date) return;
    byDay.set(p.payment_date, (byDay.get(p.payment_date) || 0) + num(p.amount));
  });
  const days = [...byDay.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-10)
    .map(([date, value]) => ({ label: shortDate(date), value }));

  // top products by quantity
  const sold = new Map();
  d.orderItems.forEach((i) => {
    const cur = sold.get(i.product) || { qty: 0, revenue: 0 };
    cur.qty += num(i.quantity);
    cur.revenue += num(i.quantity) * num(i.price);
    sold.set(i.product, cur);
  });
  const top = [...sold.entries()]
    .sort((a, b) => b[1].qty - a[1].qty)
    .slice(0, 5)
    .map(([id, v]) => ({
      label: d.productById.get(id)?.name || `Product #${id}`,
      value: v.qty,
      sub: `${money(v.revenue)} sales`,
    }));

  const recent = [...d.orders].sort((a, b) => b.order_id - a.order_id).slice(0, 6);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <PageHeader
        title={`${greeting} 👋`}
        subtitle={`${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · here is how the bakery is doing`}
      />

      <div className="stat-grid">
        <StatCard icon={Wallet} label="Revenue collected" value={money(revenue)} hint={`${d.payments.length} payments`} tone="brand" />
        <StatCard icon={ClipboardList} label="Total orders" value={d.orders.length} hint={`${pending} pending`} tone="info" />
        <StatCard icon={Clock} label="Pending dues" value={money(dues)} hint="Balance still to collect" tone="warn" />
        <StatCard
          icon={TriangleAlert}
          label="Low stock items"
          value={lowStock.length}
          hint={lowStock.length ? 'Needs restocking' : 'Everything is stocked'}
          tone={lowStock.length ? 'danger' : 'success'}
        />
      </div>

      <div className="grid-2">
        <Card title="Revenue by day" subtitle="Payments received, latest days">
          {days.length ? <BarChart data={days} /> : <EmptyState title="No payments yet" text="Revenue will appear here once payments are recorded." />}
        </Card>
        <Card title="Top selling products" subtitle="By quantity sold">
          {top.length ? <HBars data={top} format={(v) => `${v} sold`} /> : <EmptyState title="No sales yet" />}
        </Card>
      </div>

      <div className="grid-main">
        <Card
          title="Recent orders"
          flush
          action={
            <Link to="/orders" className="link">
              View all <ArrowRight size={14} />
            </Link>
          }
        >
          {recent.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Delivery</th>
                    <th className="right">Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((o) => (
                    <tr key={o.order_id}>
                      <td className="strong">#{o.order_id}</td>
                      <td>{d.customerById.get(o.customer)?.name || '—'}</td>
                      <td>{fmtDate(o.delivery_date)}</td>
                      <td className="right">{money(d.orderInfo.get(o.order_id)?.total)}</td>
                      <td>
                        <Badge tone={statusTone(o.status)}>{o.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="No orders yet" text="Create your first order to see it here." />
          )}
        </Card>

        <Card
          title="Stock alerts"
          action={
            <Link to="/inventory" className="link">
              Inventory <ArrowRight size={14} />
            </Link>
          }
        >
          {lowStock.length ? (
            <ul className="plain-list">
              {lowStock.slice(0, 6).map((i) => (
                <li key={i.ingredient_id}>
                  <div className="row-between">
                    <strong>{i.name}</strong>
                    <Badge tone="danger">Low</Badge>
                  </div>
                  <small>
                    {num(i.current_stock)} {i.unit} left · reorder at {num(i.reorder_level)}
                  </small>
                  <Progress pct={(num(i.current_stock) / Math.max(num(i.reorder_level) * 2, 1)) * 100} tone="danger" />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="All stocked up" text="No ingredient is below its reorder level." />
          )}
        </Card>
      </div>
    </>
  );
}
