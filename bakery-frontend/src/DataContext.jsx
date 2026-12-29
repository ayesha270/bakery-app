import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import { num } from './utils.js';

const DataContext = createContext(null);
export const useData = () => useContext(DataContext);

const RESOURCES = {
  customers: 'customers',
  products: 'products',
  ingredients: 'ingredients',
  suppliers: 'suppliers',
  staff: 'staff',
  orders: 'orders',
  orderItems: 'order-items',
  payments: 'payments',
};

const EMPTY = Object.fromEntries(Object.keys(RESOURCES).map((k) => [k, []]));

export function DataProvider({ children }) {
  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState(null);

  const loadAll = useCallback(async () => {
    setSyncing(true);
    try {
      const entries = await Promise.all(
        Object.entries(RESOURCES).map(async ([key, path]) => [key, await api.list(path)])
      );
      setData(Object.fromEntries(entries));
      setError(null);
    } catch (e) {
      setError(e.message || 'Could not load data');
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Saves a record, then refreshes everything so every page stays in sync.
  const create = useCallback(
    async (resource, body) => {
      const record = await api.create(resource, body);
      await loadAll();
      return record;
    },
    [loadAll]
  );

  const derived = useMemo(() => {
    const byId = (list, key) => new Map(list.map((x) => [x[key], x]));
    const customerById = byId(data.customers, 'customer_id');
    const productById = byId(data.products, 'product_id');
    const staffById = byId(data.staff, 'staff_id');

    const itemsByOrder = new Map();
    data.orderItems.forEach((i) => {
      if (!itemsByOrder.has(i.order)) itemsByOrder.set(i.order, []);
      itemsByOrder.get(i.order).push(i);
    });
    const paymentsByOrder = new Map();
    data.payments.forEach((p) => {
      if (!paymentsByOrder.has(p.order)) paymentsByOrder.set(p.order, []);
      paymentsByOrder.get(p.order).push(p);
    });

    const orderInfo = new Map();
    data.orders.forEach((o) => {
      const items = itemsByOrder.get(o.order_id) || [];
      const payments = paymentsByOrder.get(o.order_id) || [];
      const total = items.reduce((s, i) => s + num(i.quantity) * num(i.price), 0);
      const paid = payments.reduce((s, p) => s + num(p.amount), 0);
      orderInfo.set(o.order_id, { items, payments, total, paid, balance: Math.max(total - paid, 0) });
    });

    return { customerById, productById, staffById, orderInfo };
  }, [data]);

  const value = { ...data, ...derived, loading, syncing, error, reload: loadAll, create };
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
