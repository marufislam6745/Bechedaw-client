import { ProductDetails } from "@/src/components/product-details";

export const dynamic = "force-dynamic";

export default async function ProductDetailsPage({ params, }: { params: Promise<{ id: string }>; }) {
    const { id } = await params;
    return <ProductDetails productId={id} />;
}
