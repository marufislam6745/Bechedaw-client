
"use client";

import { useMemo, useState } from "react";
import {
    Search,
    MapPin,
    Tag,
    SlidersHorizontal,
    PackageSearch,
} from "lucide-react";
import { IProduct } from "@/src/app/categories/product";
import Image from "next/image";
import Link from "next/link";

interface CategoryProductsProps {
    products: IProduct[];
    initialCategory?: string;
}

type SortOption =
    | "newest"
    | "oldest"
    | "price-low"
    | "price-high";

export default function CategoryProducts({ products }: CategoryProductsProps) {

    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] =
        useState("all");
    const [sortBy, setSortBy] = useState<SortOption>("newest");

    const categories = useMemo(() => {
        return [
            "all",
            ...new Set(products.map((product) => product.category).filter(Boolean)),
        ];
    }, [products]);

    const filteredProducts = useMemo(() => {
        let result = [...products];

        // Category Filtering
        if (selectedCategory.toLowerCase() !== "all") {
            result = result.filter(
                (product) =>
                    product.category.toLowerCase() ===
                    selectedCategory.toLowerCase()
            );
        }

        // Global Search
        const searchTerm = search.trim().toLowerCase();

        if (searchTerm) {
            result = result.filter((product) => {
                const searchableFields = [
                    product.title,
                    product.description,
                    product.category,
                    product.location,
                    product.condition,
                    product.sellerName,
                    product.companyName,
                    product.createdBy,
                    product.sellerId,
                    String(product.price),
                ];

                return searchableFields.some((field) =>
                    String(field ?? "").toLowerCase().includes(searchTerm)
                );
            });
        }

        // Sorting
        result.sort((a, b) => {
            switch (sortBy) {
                case "newest":
                    return (
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                    );

                case "oldest":
                    return (
                        new Date(a.createdAt).getTime() -
                        new Date(b.createdAt).getTime()
                    );

                case "price-low":
                    return a.price - b.price;

                case "price-high":
                    return b.price - a.price;

                default:
                    return 0;
            }
        });

        return result;
    }, [products, search, selectedCategory, sortBy]);

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat("en-BD", {
            style: "currency",
            currency: "BDT",
            maximumFractionDigits: 0,
        }).format(price);
    };

    return (
        <section className="min-h-screen bg-gray-50 py-10 sm:py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

                {/* Heading */}
                <div className="mb-8">
                    <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-purple-600">
                        Explore Marketplace
                    </p>

                    <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                        Discover Products
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 sm:text-base">
                        Find the products you are looking for.
                    </p>
                </div>

                {/* Search and Sort */}
                <div className="mb-8 flex flex-col gap-4 md:flex-row">
                    <div className="relative flex-1">
                        <Search
                            size={21}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-500"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by title, location, seller, category..."
                            className="w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-12 pr-4 text-sm text-gray-700 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                        />
                    </div>

                    <div className="relative md:w-64">
                        <SlidersHorizontal
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-600"
                        />

                        <select
                            value={sortBy}
                            onChange={(e) =>
                                setSortBy(e.target.value as SortOption)
                            }
                            className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-3.5 pl-11 pr-4 text-sm font-medium text-gray-700 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                        </select>
                    </div>
                </div>

                {/* Categories */}
                <div className="mb-8">
                    <h2 className="mb-4 text-lg font-bold text-gray-900">
                        Browse Categories
                    </h2>

                    <div className="flex flex-wrap gap-2">
                        {categories.map((category) => {
                            const isActive =
                                selectedCategory.toLowerCase() ===
                                category.toLowerCase();

                            return (
                                <button
                                    key={category}
                                    onClick={() => setSelectedCategory(category)}
                                    className={`rounded-full border px-5 py-2.5 text-sm font-semibold capitalize transition ${isActive
                                        ? "border-purple-600 bg-purple-600 text-white shadow-md shadow-purple-200"
                                        : "border-gray-200 bg-white text-gray-600 hover:border-purple-400 hover:text-purple-600"
                                        }`}
                                >
                                    {category === "all" ? "All Products" : category}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Product Count */}
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-gray-900">
                        All Products
                    </h2>

                    <p className="text-sm text-gray-500">
                        {filteredProducts.length} Products Found
                    </p>
                </div>

                {/* Product Grid */}
                {filteredProducts.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                        {filteredProducts.map((product, index) => (
                            <article
                                key={index}
                                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-purple-100"
                            >
                                {/* Product Image */}
                                <div className="relative h-56 overflow-hidden bg-purple-50">
                                    <Image
                                        src={product.image}
                                        alt={product.title}
                                        width={100}
                                        height={100}
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                    />

                                    <span className="absolute left-3 top-3 rounded-full bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white shadow">
                                        {product.category}
                                    </span>

                                    {product.condition && (
                                        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-purple-700">
                                            {product.condition}
                                        </span>
                                    )}
                                </div>

                                {/* Product Information */}
                                <div className="p-5">
                                    <h3 className="mb-2 line-clamp-1 text-lg font-bold text-gray-900 transition group-hover:text-purple-700">
                                        {product.title}
                                    </h3>

                                    <p className="mb-4 line-clamp-2 min-h-10 text-sm leading-5 text-gray-500">
                                        {product.description || "No description available."}
                                    </p>

                                    <p className="mb-4 text-xl font-extrabold text-purple-700">
                                        {formatPrice(product.price)}
                                    </p>

                                    <div className="space-y-2 border-t border-gray-100 pt-4 text-sm text-gray-500">
                                        <div className="flex items-center gap-2">
                                            <MapPin
                                                size={16}
                                                className="shrink-0 text-purple-500"
                                            />
                                            <span className="line-clamp-1">
                                                {product.location || "Location not available"}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Tag
                                                size={16}
                                                className="shrink-0 text-purple-500"
                                            />
                                            <span className="line-clamp-1">
                                                {product.category}
                                            </span>
                                        </div>

                                        <Link href={`/browselisting/${product.id}`}>
                                            <button
                                                className="mt-4 w-full rounded-lg border border-purple-500 bg-white px-4 py-2 text-sm font-bold text-purple-600  hover:bg-purple-50"
                                            >
                                                View Details
                                            </button>
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        ))}

                    </div>
                ) : (
                    /* Empty State */
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-purple-200 bg-white px-5 py-20 text-center">
                        <div className="mb-4 rounded-full bg-purple-100 p-5">
                            <PackageSearch
                                size={38}
                                className="text-purple-600"
                            />
                        </div>

                        <h3 className="text-xl font-bold text-gray-900">
                            No Products Found
                        </h3>

                        <p className="mt-2 max-w-md text-sm text-gray-500">
                            We couldn`t find any products matching your search.
                            Try another keyword or category.
                        </p>

                        <button
                            onClick={() => {
                                setSearch("");
                                setSelectedCategory("all");
                            }}
                            className="mt-5 rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700"
                        >
                            Clear Filters
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
}
