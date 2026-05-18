import React from 'react';
import { CarFront, ClipboardList, CreditCard, LogOut, Menu, ReceiptText, Wrench } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import api from '../api.js';

const navItems = [
  { to: '/cars', label: 'Car', icon: CarFront },
  { to: '/services', label: 'Services', icon: Wrench },
  { to: '/service-records', label: 'ServiceRecord', icon: ClipboardList },
  { to: '/payments', label: 'Payment', icon: CreditCard },
  { to: '/reports', label: 'Reports', icon: ReceiptText }
];

export default function Layout() {
  const navigate = useNavigate();

  async function logout() {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // The browser copy is still cleared even if the server is already offline.
    }
    localStorage.removeItem('crpmsToken');
    localStorage.removeItem('crpmsUser');
    navigate('/login');
  }

  return (
    <div className="min-h-screen">
      <header className="no-print border-b border-line bg-panel/95 shadow-lg shadow-purple-900/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-5 md:flex-row">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-md bg-brand text-white shadow-md shadow-brand/30">
              <Menu size={22} />
            </div>
            <div className="rounded-md bg-panelSoft px-4 py-2 text-center shadow-md shadow-purple-900/10 md:text-left">
              <h1 className="text-2xl font-black uppercase tracking-wide text-purple-950">SmartPark CRPMS</h1>
              <p className="text-sm font-black text-purple-800">Car repair payment management</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-md border border-line bg-panelSoft px-3 py-2 text-sm font-bold text-ink hover:bg-brand hover:text-white"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
        <nav className="mx-auto flex max-w-7xl justify-center gap-2 overflow-x-auto px-4 pb-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold ${
                    isActive ? 'bg-brand text-white shadow-md shadow-brand/30' : 'text-ink hover:bg-panelSoft'
                  }`
                }
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
