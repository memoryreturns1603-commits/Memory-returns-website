import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import type { Category } from "@shared/schema";

interface CategoryCardProps {
  category: Category;
}

const categoryIcons = {
  frames: "🖼️",
  miniatures: "📦",
  gifts: "🎁",
  "pencil-art": "✏️",
  digital: "🎨",
  resin: "💎",
  "light-boards": "💡"
};

export default function CategoryCard({ category }: CategoryCardProps) {
  const icon = categoryIcons[category.slug as keyof typeof categoryIcons] || "🎨";

  return (
    <Link href={`/products?category=${category.slug}`} data-testid={`link-category-${category.slug}`}>
      <Card className="group cursor-pointer hover:border-custom-gray transition-colors" data-testid={`card-category-${category.slug}`}>
        <CardContent className="p-6">
          <div className="text-center">
            <div className="text-4xl mb-4 group-hover:scale-110 transition-transform" data-testid={`icon-category-${category.slug}`}>
              {icon}
            </div>
            <h4 className="text-lg font-semibold text-custom-gray mb-2 group-hover:text-black transition-colors" data-testid={`text-category-name-${category.slug}`}>
              {category.name}
            </h4>
            {category.description && (
              <p className="text-sm text-custom-gray" data-testid={`text-category-description-${category.slug}`}>
                {category.description}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
