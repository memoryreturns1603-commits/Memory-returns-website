import { Link } from "wouter";
import type { Category } from "@shared/schema";

interface CategoryCardProps {
  category: Category;
  productCount?: number;
}

export default function CategoryCard({ category, productCount = 0 }: CategoryCardProps) {
  return (
    <Link href={`/products?category=${category.slug}`}>
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow group cursor-pointer">
        <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
          <span className="text-4xl">
            {category.slug === 'frames' && '🖼️'}
            {category.slug === 'pencil-art' && '✏️'}
            {category.slug === '3d-miniatures' && '🎭'}
            {category.slug === 'custom' && '🎨'}
          </span>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-custom-gray mb-2 group-hover:text-black transition-colors">
            {category.name}
          </h3>
          {category.description && (
            <p className="text-sm text-custom-gray mb-2">
              {category.description}
            </p>
          )}
          <p className="text-xs text-gray-500">
            {productCount} {productCount === 1 ? 'product' : 'products'}
          </p>
        </div>
      </div>
    </Link>
  );
}
