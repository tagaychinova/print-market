import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';

const queryClient = new QueryClient();

interface AdminAppProps {
  authToken?: string; // Передается из Next.js web-shell
}

export default function AdminApp({ authToken }: AdminAppProps) {
  void authToken;

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename="/admin">
        <div className="flex min-h-[80vh] border rounded-xl overflow-hidden bg-white">
          {/* Боковое меню админки */}
          <aside className="w-60 bg-slate-900 text-slate-100 p-4 flex flex-col gap-2">
            <div className="font-bold text-lg px-3 py-2 border-b border-slate-800">
              ПринтМаркет • 5
            </div>
            <NavLink
              to="/orders"
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg ${isActive ? 'bg-cyan-600 text-white' : 'hover:bg-slate-800'}`
              }
            >
              Заказы и печать
            </NavLink>
            <NavLink
              to="/products"
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg ${isActive ? 'bg-cyan-600 text-white' : 'hover:bg-slate-800'}`
              }
            >
              Каталог и зоны печати
            </NavLink>
            <NavLink
              to="/inventory"
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg ${isActive ? 'bg-cyan-600 text-white' : 'hover:bg-slate-800'}`
              }
            >
              Склад болванок
            </NavLink>
          </aside>

          {/* Рабочая область */}
          <section className="flex-1 p-6 bg-slate-50">
            <Routes>
              <Route path="/" element={<Navigate to="/orders" replace />} />
              <Route path="/orders" element={<div>Таблица заказов + просмотр макетов</div>} />
              <Route path="/products" element={<div>Форма создания товара (Postgres + Mongo)</div>} />
              <Route path="/inventory" element={<div>Управление остатками SKU</div>} />
            </Routes>
          </section>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
