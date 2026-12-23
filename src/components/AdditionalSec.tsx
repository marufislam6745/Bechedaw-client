
"use client";

import { motion } from "framer-motion";
import {
    Smartphone,
    Armchair,
    CarFront,
    BookOpen,
    Shirt,
    Refrigerator,
    ArrowUpRight,
    BadgeCheck,
    ShieldCheck,
    CreditCard,
    Star,
    Bot,
    Sparkles,
    CheckCircle2,
} from "lucide-react";
import Image from "next/image";

const categories = [
    {
        name: "Electronics",
        description: "Phones, laptops & gadgets",
        image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800",
        icon: Smartphone,
        count: "120+ Items",
        color: "from-blue-500 to-indigo-600",
        bg: "bg-blue-50",
    },
    {
        name: "Furniture",
        description: "Furniture for every space",
        image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800",
        icon: Armchair,
        count: "85+ Items",
        color: "from-orange-400 to-amber-600",
        bg: "bg-orange-50",
    },
    {
        name: "Vehicles",
        description: "Cars, bikes & more",
        image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800",
        icon: CarFront,
        count: "65+ Items",
        color: "from-emerald-500 to-green-600",
        bg: "bg-emerald-50",
    },
    {
        name: "Books",
        description: "Books & educational items",
        image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800",
        icon: BookOpen,
        count: "200+ Items",
        color: "from-purple-500 to-violet-600",
        bg: "bg-purple-50",
    },
    {
        name: "Fashion",
        description: "Clothing & accessories",
        image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800",
        icon: Shirt,
        count: "150+ Items",
        color: "from-pink-500 to-rose-600",
        bg: "bg-pink-50",
    },
    {
        name: "Home Appliances",
        description: "Everything for your home",
        image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800",
        icon: Refrigerator,
        count: "90+ Items",
        color: "from-cyan-500 to-blue-600",
        bg: "bg-cyan-50",
    },
];

const benefits = [
    {
        title: "Verified Sellers",
        description:
            "Shop with confidence through verified seller profiles and trusted community members.",
        icon: BadgeCheck,
        color: "text-blue-600",
        bg: "bg-blue-100",
    },
    {
        title: "Moderated Listings",
        description:
            "Our platform reviews product listings to maintain a safer and more reliable marketplace.",
        icon: ShieldCheck,
        color: "text-green-600",
        bg: "bg-green-100",
    },
    {
        title: "Secure Payments",
        description:
            "Enjoy a safer shopping experience with secure payment options and transaction protection.",
        icon: CreditCard,
        color: "text-violet-600",
        bg: "bg-violet-100",
    },
    {
        title: "Community Reviews",
        description:
            "Read genuine buyer feedback and make informed decisions before purchasing.",
        icon: Star,
        color: "text-amber-600",
        bg: "bg-amber-100",
    },
    {
        title: "AI Shopping Assistant",
        description:
            "Get smart product recommendations and instant shopping assistance with AI.",
        icon: Bot,
        color: "text-fuchsia-600",
        bg: "bg-fuchsia-100",
    },
];

const containerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.12,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 35 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, ease: "easeOut" as const },
    },
};

export default function AdditionalSecPage() {
    return (
        <div className="overflow-hidden">

            {/* ================= POPULAR CATEGORIES ================= */}

            <section className="relative bg-white py-20 sm:py-24 lg:py-28">

                <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-violet-100/70 blur-[100px]" />

                <div className="relative mx-auto max-w-7xl px-5 sm:px-8">

                    {/* Heading */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className="mb-14 text-center"
                    >
                        <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-700">
                            <Sparkles size={16} />
                            Explore Our Marketplace
                        </span>

                        <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl lg:text-5xl">
                            Popular{" "}
                            <span className="bg-linear-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                                Categories
                            </span>
                        </h2>

                        <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-gray-500 sm:text-lg">
                            Discover amazing deals across different categories.
                            Find exactly what you need, all in one place.
                        </p>
                    </motion.div>

                    {/* Category Cards */}
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.15 }}
                        className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
                    >
                        {categories.map((category) => {

                            return (
                                <motion.a
                                    key={category.name}
                                    href={`/products?category=${encodeURIComponent(category.name)}`}
                                    variants={itemVariants}
                                    whileHover={{ y: -9, scale: 1.02 }}
                                    whileTap={{ scale: 0.97 }}
                                    className="group relative overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100/70"
                                >
                                    {/* Category Image */}
                                    <div className="relative h-40 overflow-hidden">
                                        <Image
                                            src={category.image}
                                            alt={category.name}
                                            width={100}
                                            height={100}
                                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />

                                        {/* Image Overlay */}
                                        <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent" />

                                        {/* Explore Badge */}
                                        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-violet-700 backdrop-blur-sm">
                                            Explore
                                        </span>
                                    </div>

                                    {/* Card Content */}
                                    <div className="relative p-5">
                                        <h3 className="mb-2 text-lg font-bold text-gray-900 transition-colors group-hover:text-violet-700">
                                            {category.name}
                                        </h3>

                                        <p className="mb-5 min-h-10 text-sm leading-6 text-gray-500">
                                            {category.description}
                                        </p>

                                        <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                                            <span className="text-xs font-semibold text-violet-600">
                                                {category.count}
                                            </span>

                                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-50 text-violet-600 transition-all group-hover:bg-violet-600 group-hover:text-white">
                                                <ArrowUpRight size={17} />
                                            </div>
                                        </div>
                                    </div>
                                </motion.a>
                            );
                        })}
                    </motion.div>
                </div>
            </section>

            {/* ================= WHY CHOOSE BECHEDAW ================= */}

            <section className="relative overflow-hidden bg-[#f8f6ff] py-20 sm:py-24 lg:py-28">

                <div className="pointer-events-none absolute -right-40 top-10 h-96 w-96 rounded-full bg-purple-200/50 blur-[110px]" />
                <div className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-violet-200/50 blur-[110px]" />

                <div className="relative mx-auto max-w-7xl px-5 sm:px-8">

                    {/* Heading */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className="mx-auto mb-16 max-w-3xl text-center"
                    >
                        <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-violet-700">
                            <ShieldCheck size={16} />
                            Your Trust, Our Priority
                        </span>

                        <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl lg:text-5xl">
                            Why Choose{" "}
                            <span className="bg-linear-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                                Bechedaw.com?
                            </span>
                        </h2>

                        <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-gray-500 sm:text-lg">
                            We make buying and selling easier, safer, and
                            smarter with features designed around your needs.
                        </p>
                    </motion.div>

                    {/* Benefits */}
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.15 }}
                        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-6"
                    >
                        {benefits.map((benefit, index) => {
                            const Icon = benefit.icon;

                            return (
                                <motion.div
                                    key={benefit.title}
                                    variants={itemVariants}
                                    whileHover={{ y: -8 }}
                                    className={`group rounded-3xl border border-white bg-white p-7 shadow-sm transition-all duration-300 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100/60 ${index === 0 || index === 1
                                        ? "lg:col-span-3"
                                        : "lg:col-span-2"
                                        }`}
                                >

                                    <div className="mb-6 flex items-center justify-between">
                                        <div
                                            className={`flex h-14 w-14 items-center justify-center rounded-2xl ${benefit.bg} transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110`}
                                        >
                                            <Icon
                                                size={28}
                                                className={benefit.color}
                                                strokeWidth={1.8}
                                            />
                                        </div>

                                        <span className="text-3xl font-black text-gray-100 transition-colors group-hover:text-violet-100">
                                            0{index + 1}
                                        </span>
                                    </div>

                                    <h3 className="mb-3 text-xl font-bold text-gray-900 transition-colors group-hover:text-violet-700">
                                        {benefit.title}
                                    </h3>

                                    <p className="text-sm leading-7 text-gray-500">
                                        {benefit.description}
                                    </p>

                                    <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-violet-600">
                                        <CheckCircle2 size={17} />
                                        <span>Built for your confidence</span>
                                    </div>

                                </motion.div>
                            );
                        })}
                    </motion.div>

                    {/* Bottom Message */}
                    <motion.div
                        initial={{ opacity: 0, y: 25 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className="mt-14 flex flex-col items-center justify-center gap-3 text-center"
                    >
                        <div className="flex -space-x-2">
                            {[1, 2, 3, 4].map((item) => (
                                <div
                                    key={item}
                                    className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#f8f6ff] bg-violet-100 text-violet-700"
                                >
                                    <CheckCircle2 size={18} />
                                </div>
                            ))}
                        </div>

                        <p className="text-sm font-medium text-gray-600">
                            A smarter marketplace experience starts with Bechedaw.
                        </p>
                    </motion.div>

                </div>
            </section>

        </div>
    );
}
