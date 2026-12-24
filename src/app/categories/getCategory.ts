import { IProductResponse } from "./product";

export const getAllProducts = async () => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/products`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }

    const result: IProductResponse = await response.json();

    return result.data || [];
  } catch (error) {
    console.error("Product fetching error:", error);
    return [];
  }
};
