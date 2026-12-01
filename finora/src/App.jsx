import { lazy } from 'react';
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom';
import ToastProvider from './context/ToastProvider';
import FinanceProvider from './context/FinanceProvider';
import UIProvider from './context/UIProvider';
import MainLayout from './layouts/MainLayout';

// Sayfa bazlı kod bölme: her sayfa yalnızca ziyaret edildiğinde yüklenir
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Transactions = lazy(() => import('./pages/Transactions'));
const Budget = lazy(() => import('./pages/Budget'));
const Statistics = lazy(() => import('./pages/Statistics'));
const Settings = lazy(() => import('./pages/Settings'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Dosya olarak açıldığında (file://) adres bir disk yolu olur; bu durumda hash tabanlı yönlendirme kullanılır
const Router = window.location.protocol === 'file:' ? HashRouter : BrowserRouter;

export default function App() {
  return (
    <ToastProvider>
      <FinanceProvider>
        <Router>
          <UIProvider>
            <Routes>
              <Route element={<MainLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="islemler" element={<Transactions />} />
                <Route path="butce" element={<Budget />} />
                <Route path="istatistikler" element={<Statistics />} />
                <Route path="ayarlar" element={<Settings />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </UIProvider>
        </Router>
      </FinanceProvider>
    </ToastProvider>
  );
}
