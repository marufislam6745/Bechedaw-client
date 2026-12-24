import CategoryProducts from "@/src/components/categoryProduct/CategoryProducts";
import { getAllProducts } from "./getCategory";


interface CategoryPageProps {
    params: Promise<{
        category: string;
    }>;
}

export default async function CategoryPage({ params }: CategoryPageProps) {
    const { category } = await params;

    const products = await getAllProducts();

    return (
        <CategoryProducts
            products={products}
            initialCategory={decodeURIComponent(category)}
        />
    );
}
