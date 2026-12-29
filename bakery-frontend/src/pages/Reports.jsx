import { Printer, TrendingUp, Wallet, Clock, Receipt } from 'lucide-react';
import { useData } from '../DataContext.jsx';
import { PageHeader, Card, StatCard, Badge, BarChart, HBars, EmptyState } from '../components/ui.jsx';
import { money, shortDate, num, isLow } from '../utils.js';

export default function Reports() {
  const d = useData();
  const infos = [...d.orderInfo.values()];
  const sales = infos.reduce((s, i) => s + i.total, 0);
  const collected = infos.reduce((s, i) => s + i.paid, 0);
  const outstanding = infos.reduce((s, i) => s + i.balance, 0);
  const avg = d.orders.length ? sales / d.orders.length : 0;

  // daily sales by order date
  const byDay = new Map();
  d.orders.forEach((o) => {
    if (!o.order_date) return;
    byDay.set(o.order_date, (byDay.get(o.order_date) || 0) + (d.orderInfo.get(o.order_id)?.total || 0));
  });
  const daily = [...byDay.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14)
    .map(([date, value]) => ({ label: shortDate(date), value }));

  // best sellers + sales by category
  const prod = new Map();
  const cats = new Map();
  d.orderItems.forEach((i) => {
    const p = d.productById.get(i.product);
    const revenue = num(i.quantity) * num(i.price);
    const cur = prod.get(i.product) || { qty: 0, revenue: 0 };
    cur.qty += num(i.quantity);
    cur.revenue += revenue;
    prod.set(i.product, cur);
    const c = p?.category || 'Other';
    cats.set(c, (cats.get(c) || 0) + revenue);
  });
  const best = [...prod.entries()]
    .sort((a, b) => b[1].qty - a[1].qty)
    .slice(0, 8)
    .map(([id, v]) => ({ label: d.productById.get(id)?.name || `Product #${id}`, value: v.qty, sub: `${money(v.revenue)} in sales` }));
  const byCat = [...cats.entries()].sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }));

  const dues = d.orders
    .map((o) => ({ o, info: d.orderInfo.get(o.order_id) }))
    .filter((x) => x.info.balance > 0)
    .sort((a, b) => b.info.balance - a.info.balance);
  const low = d.ingredients.filter(isLow);

  return (
    <>
      <PageHeader title="Reports" subtitle="Sales, best sellers, outstanding dues and stock — calculated from your live data">
        <button className="btn btn-ghost" onClick={() => window.print()}>
          <Printer size={16} /> Print report
        </button>
      </PageHeader>

      <div className="stat-grid">
        <StatCard icon={TrendingUp} label="Total sales" value={money(sales)} hint={`${d.orders.length} orders`} tone="brand" />
        <StatCard icon={Wallet} label="Collected" value={money(collected)} tone="success" />
        <StatCard icon={Clock} label="Outstanding" value={money(outstanding)} tone="warn" />
        <StatCard icon={Receipt} label="Average order" value={money(avg)} tone="info" />
      </div>

      <div className="grid-2">
        <Card title="Daily sales" subtitle="Order value by order date (latest 14 days)">
          {daily.length ? <BarChart data={daily} /> : <EmptyState title="No dated orders yet" />}
        </Card>
        <Card title="Sales by category" subtitle="Revenue per product category">
          {byCat.length ? <HBars data={byCat} format={money} /> : <EmptyState title="No sales yet" />}
        </Card>
      </div>

      <div className="grid-2">
        <Card title="Best-selling products" subtitle="Top 8 by quantity">
          {best.length ? <HBars data={best} format={(v) => `${v} sold`} /> : <EmptyState title="No sales yet" />}
        </Card>
        <Card title="Low stock ingredients" subtitle="At or below the reorder level">
          {low.length ? (
            <ul className="plain-list">
              {low.map((i) => (
                <li key={i.ingredient_id} className="row-between">
                  <span><strong>{i.name}</strong> <small className="muted">reorder at {num(i.reorder_level)} {i.unit}</small></span>
                  <Badge tone="danger">{num(i.current_stock)} {i.unit}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="All stocked up" text="No ingredient is below its reorder level." />
          )}
        </Card>
      </div>

      <Card title="Pending customer dues" subtitle={`${dues.length} orders with a balance`} flush>
        {dues.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th className="right">Total</th>
                  <th className="right">Paid</th>
                  <th className="right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {dues.map(({ o, info }) => {
                  const c = d.customerById.get(o.customer);
                  return (
                    <tr key={o.order_id}>
                      <td className="strong">#{o.order_id}</td>
                      <td>{c?.name || '—'}</td>
                      <td>{c?.phone || '—'}</td>
                      <td className="right">{money(info.total)}</td>
                      <td className="right">{money(info.paid)}</td>
                      <td className="right"><span className="due">{money(info.balance)}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No pending dues" text="Every order is fully paid." />
        )}
      </Card>
    </>
  );
}
