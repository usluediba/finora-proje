import {
  Briefcase,
  Bus,
  CircleEllipsis,
  Clapperboard,
  GraduationCap,
  HeartPulse,
  Laptop,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import { getCategory } from '../../utils/constants';

const ICONS = {
  Briefcase,
  Bus,
  CircleEllipsis,
  Clapperboard,
  GraduationCap,
  HeartPulse,
  Laptop,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
};

export default function CategoryIcon({ categoryId, size = 'md' }) {
  const cat = getCategory(categoryId);
  const Icon = ICONS[cat.icon] ?? CircleEllipsis;
  const box = size === 'sm' ? 'size-8 rounded-lg' : 'size-10 rounded-xl';
  return (
    <span
      className={`grid shrink-0 place-items-center ${box}`}
      style={{ backgroundColor: `${cat.color}1f`, color: cat.color }}
      aria-hidden="true"
    >
      <Icon className={size === 'sm' ? 'size-4' : 'size-5'} />
    </span>
  );
}
