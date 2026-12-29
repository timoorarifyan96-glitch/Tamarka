
import {
  Briefcase,
  Laptop,
  Smartphone,
  Shirt,
  Refrigerator,
  Car,
  Sofa,
  Package,
  Zap,
  Wrench,
  Home,
  Hammer,
  Apple,
} from 'lucide-react';
import type { Category } from '../lib/types';

const ICONS: Record<string, React.ComponentType<{ size?: number | string; className?: string }>> = {
  briefcase: Briefcase,
  laptop: Laptop,
  smartphone: Smartphone,
  shirt: Shirt,
  refrigerator: Refrigerator,
  car: Car,
  sofa: Sofa,
  package: Package,
  zap: Zap,
  wrench: Wrench,
  home: Home,
  hammer: Hammer,
  apple: Apple,
};

interface CategoryGridProps {
  categories: Category[];
  onOpenCategory: (id: Category['id']) => void;
}

export default function CategoryGrid({ categories, onOpenCategory }: CategoryGridProps) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
      {categories.map((cat) => {
        const Icon = ICONS[cat.icon] ?? Package;

        return (
          <button
            key={cat.id}
            onClick={() => onOpenCategory(cat.id)}
            className="flex flex-col items-center gap-2 p-2 rounded-2xl bg-white border border-sand-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-95 transition-all"
          >
            <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-gray-100">
  <img
    src={cat.image}
    alt={cat.name}
    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
  />
</div>


            <span className="text-xs font-bold text-ink text-center leading-5">
              {cat.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

