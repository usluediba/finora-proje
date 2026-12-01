import { ArrowLeftRight, BarChart3, LayoutDashboard, PiggyBank, Settings } from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/', label: 'Ana Sayfa', icon: LayoutDashboard, end: true },
  { to: '/islemler', label: 'İşlemler', icon: ArrowLeftRight },
  { to: '/butce', label: 'Bütçe', icon: PiggyBank },
  { to: '/istatistikler', label: 'İstatistikler', icon: BarChart3 },
  { to: '/ayarlar', label: 'Ayarlar', icon: Settings },
];
