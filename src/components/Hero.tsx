"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import {
    ArrowRight,
    Search,
    ShieldCheck,
    ShoppingBag,
    Tag,
    BadgeCheck,
    Sparkles,
    Heart,
} from "lucide-react";
import Link from "next/link";

const products = [
    {
        name: "Fashion",
        category: "Clothing",
        image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80",
        className: "col-span-1 row-span-2",
    },
    {
        name: "Electronics",
        category: "Technology",
        image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=600&q=80",
        className: "",
    },
    {
        name: "Watches",
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
        className: "",
    },
    {
        name: "Home & Living",
        category: "Furniture",
        image: "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=600&q=80",
        className: "",
    },
    {
        name: "Shoes",
        category: "Footwear",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
        className: "",
    },
    {
        name: "Bags & More",
        category: "Lifestyle",
        image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80",
        className: "col-span-2",
    },
];

const container = {
    hidden: {},
    visible: {
        transition: { staggerChildren: 0.12 },
    },
};

const fadeUp = {
    hidden: { opacity: 0, y: 25 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.65, ease: "easeOut" as const },
    },
};

export default function Hero() {
    return (
        <section className="relative isolate overflow-hidden bg-white">
            {/* Background Decoration */}
            <div className="pointer-events-none absolute -left-40 top-10 -z-10 h-96 w-96 rounded-full bg-purple-100 blur-3xl" />
            <div className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-96 w-96 rounded-full bg-violet-100 blur-3xl" />

            <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 py-16 sm:px-8 md:py-24 lg:grid-cols-2 lg:gap-12">

                {/* LEFT CONTENT */}
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="visible"
                    className="z-10"
                >
                    {/* Badge */}
                    <motion.div variants={fadeUp}>
                        <span className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-4 py-2 text-xs font-bold tracking-wide text-purple-700 sm:text-sm">
                            <Sparkles size={16} />
                            WELCOME TO BECHEDAW
                        </span>
                    </motion.div>

                    {/* Heading */}
                    <motion.h1
                        variants={fadeUp}
                        className="mt-7 text-4xl font-extrabold leading-[1.15] tracking-tight text-gray-900 sm:text-5xl lg:text-[60px]"
                    >
                        Discover More.
                        <br />
                        Shop <span className="text-purple-600">Smarter.</span>
                        <br />
                        Sell Better.
                    </motion.h1>

                    {/* Description */}
                    <motion.p
                        variants={fadeUp}
                        className="mt-6 max-w-xl text-base leading-8 text-gray-500 sm:text-lg"
                    >
                        Your one-stop marketplace for everything you love.
                        Explore fashion, electronics, home essentials and
                        more. Find great deals and give pre-loved products
                        a second life.
                    </motion.p>

                    {/* Search */}
                    <motion.div
                        variants={fadeUp}
                        className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-purple-100 bg-white p-2 shadow-[0_10px_40px_rgba(124,58,237,0.09)] sm:flex-row"
                    >
                        <div className="flex flex-1 items-center gap-3 px-3">
                            <Search size={21} className="shrink-0 text-purple-500" />
                            <input
                                type="text"
                                placeholder="What are you looking for?"
                                className="w-full bg-transparent py-3 text-sm text-gray-700 outline-none placeholder:text-gray-400"
                            />
                        </div>

                        <button
                            type="button"
                            className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-7 py-3.5 font-semibold text-white transition hover:bg-purple-700"
                        >
                            Search
                            <ArrowRight size={18} />
                        </button>
                    </motion.div>

                    {/* CTA */}
                    <motion.div
                        variants={fadeUp}
                        className="mt-6 flex flex-wrap gap-3"
                    >
                        <Link
                            href={'/browselisting'}
                            type="button"
                            className="flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-purple-200 transition duration-300 hover:-translate-y-1 hover:bg-purple-700"
                        >
                            <ShoppingBag size={19} />
                            Explore Listings
                        </Link>

                        <button
                            type="button"
                            className="flex items-center gap-2 rounded-xl border border-purple-200 bg-white px-6 py-3.5 font-semibold text-purple-700 transition duration-300 hover:-translate-y-1 hover:bg-purple-50"
                        >
                            <Tag size={19} />
                            Start Selling
                        </button>
                    </motion.div>

                    {/* Trust Features */}
                    <motion.div
                        variants={fadeUp}
                        className="mt-10 flex flex-wrap gap-x-7 gap-y-4 text-sm font-medium text-gray-600"
                    >
                        <div className="flex items-center gap-2">
                            <ShieldCheck size={19} className="text-purple-600" />
                            Secure Shopping
                        </div>

                        <div className="flex items-center gap-2">
                            <BadgeCheck size={19} className="text-purple-600" />
                            Trusted Sellers
                        </div>
                    </motion.div>
                </motion.div>

                {/* RIGHT PRODUCT SHOWCASE */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.92, x: 30 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="relative mx-auto w-full max-w-135 px-2 pt-8 sm:px-4"
                >
                    {/* Main Showcase */}
                    <div className="relative rounded-[32px] border border-purple-100 bg-linear-to-br from-purple-50 via-white to-violet-100 p-4 sm:p-7">

                        {/* Top label */}
                        <div className="mb-5 flex items-center justify-between gap-2">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-purple-500">
                                    Explore Collection
                                </p>
                                <h2 className="mt-1 text-xl font-extrabold text-gray-900">
                                    Find Everything Here
                                </h2>
                            </div>

                            <div className="rounded-full bg-white p-3 text-purple-600 shadow-sm">
                                <Heart size={20} />
                            </div>
                        </div>

                        {/* Product Grid */}
                        <div className="grid h-87 grid-cols-3 grid-rows-3 gap-3 sm:h-102.5 sm:gap-4">
                            {products.map((product, index) => (
                                <motion.div
                                    key={product.name}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        delay: 0.3 + index * 0.12,
                                        duration: 0.55,
                                    }}
                                    whileHover={{ scale: 1.035, y: -4 }}
                                    className={`group relative min-h-0 overflow-hidden rounded-2xl bg-purple-100 shadow-sm ${product.className}`}
                                >
                                    <Image
                                        src={product.image}
                                        alt={product.name}
                                        fill
                                        sizes="(max-width: 640px) 45vw, 220px"
                                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                                    />

                                    <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/5 to-transparent" />

                                    <div className="absolute bottom-3 left-3 right-2">
                                        <p className="text-sm font-bold text-white sm:text-base">
                                            {product.name}
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-white/80 sm:text-xs">
                                            {product.category}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Bottom info */}
                        <div className="mt-5 flex items-center justify-between rounded-2xl border border-purple-100 bg-white/80 px-4 py-3">
                            <div>
                                <p className="text-sm font-bold text-gray-900">
                                    Everything in one place
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                    Shop, sell and discover more.
                                </p>
                            </div>

                            <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
                                <ShoppingBag size={21} />
                            </div>
                        </div>
                    </div>

                    {/* Floating Card 1 */}
                    <motion.div
                        animate={{ y: [0, -10, 0] }}
                        transition={{
                            duration: 4,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className="absolute -left-3 top-20 z-20 flex items-center gap-2 rounded-2xl border border-purple-100 bg-white p-3 shadow-xl sm:-left-8 sm:gap-3 sm:p-4"
                    >
                        <div className="rounded-xl bg-purple-100 p-2.5 text-purple-600">
                            <Tag size={21} />
                        </div>
                        <div>
                            <p className="text-[10px] text-gray-400">Discover</p>
                            <p className="text-sm font-bold text-gray-900">
                                Best Deals
                            </p>
                        </div>
                    </motion.div>

                    {/* Floating Card 2 */}
                    <motion.div
                        animate={{ y: [0, 10, 0] }}
                        transition={{
                            duration: 4.5,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className="absolute -right-2 bottom-24 z-20 rounded-2xl border border-purple-100 bg-white p-3 shadow-xl sm:-right-8 sm:p-4"
                    >
                        <div className="flex items-center gap-2">
                            <div className="rounded-full bg-green-100 p-2 text-green-600">
                                <ShieldCheck size={19} />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-900">
                                    Shop Safely
                                </p>
                                <p className="text-[10px] text-gray-400">
                                    Trusted Marketplace
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
}
