import { ProductDetails } from "@/src/components/product-details";

export const dynamic = "force-dynamic";

export default async function ProductDetailsPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const { id } = await params;
    // `?payment=cancelled` comes back from Stripe's cancel_url — the page
    // shows a notice and, by design, no order or payment was created.
    const { payment } = await searchParams;
    return <ProductDetails productId={id} paymentCancelled={payment === "cancelled"} />;
}
