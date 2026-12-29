import { useEffect, useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ClipboardList, ShoppingCart, CreditCard, Users, Cake, Wheat, Truck,
  UserRound, ChartColumn, Croissant, Menu, RefreshCw, Plus, TriangleAlert,
} from 'lucide-react';
import { useData } from '../DataContext.jsx';

const NAV = [
  { group: 'Overview', items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }] },
  {
    group: 'Sales',
    items: [
      { to: '/orders', label: 'Orders', icon: ClipboardList, end: true },
      { to: '/orders/new', label: 'New order', icon: ShoppingCart },
      { to: '/payments', label: 'Payments', icon: CreditCard },
      { to: '/customers', label: 'Customers', icon: Users },
    ],
  },
  {
    group: 'Catalog',
    items: [
      { to: '/products', label: 'Products', icon: Cake },
      { to: '/inventory', label: 'Inventory', icon: Wheat },
    ],
  },
  {
    group: 'Business',
    items: [
      { to: '/suppliers', label: 'Suppliers', icon: Truck },
      { to: '/staff', label: 'Staff', icon: UserRound },
      { to: '/reports', label: 'Reports', icon: ChartColumn },
    ],
  },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { error, syncing, reload, loading } = useData();

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app">
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <Link to="/" className="brand">
          <span className="brand-mark">
            <Croissant size={22} />
          </span>
          <span>
            <strong>Bakery Manager</strong>
            <small>Karachi · Management System</small>
          </span>
        </Link>

        <nav>
          {NAV.map((g) => (
            <div className="nav-group" key={g.group}>
              <span className="nav-title">{g.group}</span>
              {g.items.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  <Icon size={19} />
                  {label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="side-foot">
          <span className={`dot ${error ? 'bad' : 'good'}`} />
          <span>{error ? 'Server offline' : 'Connected to PostgreSQL'}</span>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <div className="topbar-spacer" />
          <button className="btn btn-ghost" onClick={reload} disabled={syncing}>
            <RefreshCw size={16} className={syncing ? 'spin' : ''} />
            <span className="hide-sm">Refresh</span>
          </button>
          <Link to="/orders/new" className="btn btn-primary">
            <Plus size={16} />
            <span>New order</span>
          </Link>
        </header>

        {error && (
          <div className="banner">
            <TriangleAlert size={18} />
            <span>{error}</span>
            <button className="btn btn-small" onClick={reload}>
              Retry
            </button>
          </div>
        )}

        <main className="page">
          {loading ? (
            <div className="loading">
              <div className="spinner" />
              <p>Loading your bakery data…</p>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
