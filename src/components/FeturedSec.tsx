import React from 'react';
import { IProduct } from '../app/categories/product';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';




const FeturedSec = async () => {

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/products/feture`)
    const data: IProduct[] = await res.json()

    return (
        <section className="bg-white py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

                {/* Section Header */}
                <div className="mb-10 flex flex-col items-center justify-between gap-5 sm:flex-row">
                    <div className="text-center sm:text-left">
                        <span className="mb-3 inline-block rounded-full bg-purple-100 px-4 py-1.5 text-sm font-semibold text-purple-700">
                            Featured Products
                        </span>

                        <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                            Featured <span className="text-purple-600">Listings</span>
                        </h2>

                        <p className="mt-3 text-sm text-gray-500 sm:text-base">
                            Discover quality products from trusted sellers.
                        </p>
                    </div>

                    <Link
                        href="/browselisting"
                        className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-purple-200 transition-colors hover:bg-purple-700"
                    >
                        View All Products
                        <ArrowRight size={18} />
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {data.map((product, index) => (
                        <div
                            key={index}
                            className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                        >
                            <Link href={`/browselisting/${product.id}`}>
                                <div className="relative h-64 overflow-hidden bg-gray-100">
                                    {/* Image */}
                                    <Image
                                        src={product.image}
                                        alt={product.title}
                                        fill
                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                                    />

                                    {/* Dark Overlay */}
                                    <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />

                                    {/* Product Information on Image */}
                                    <div className='absolute inset-x-0 bottom-0 p-5'>

                                        <div className="mb-3 flex flex-wrap gap-2">
                                            <span className="rounded-full bg-purple-600 px-3 py-1 text-xs font-semibold capitalize text-white">
                                                {product.category}
                                            </span>

                                            <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold capitalize text-gray-800">
                                                {product.condition}
                                            </span>
                                        </div>

                                        <div className='flex items-center justify-between'>
                                            <h3 className="line-clamp-2 text-xl font-bold text-white">
                                                {product.title}
                                            </h3>
                                            <p className="mt-1 text-2xl font-bold text-purple-700">
                                                $ {product.price?.toLocaleString()}
                                            </p>
                                        </div>

                                    </div>
                                </div>
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default FeturedSec;