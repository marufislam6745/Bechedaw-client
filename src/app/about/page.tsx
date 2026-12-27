
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    ArrowRight,
    ShieldCheck,
    CreditCard,
    Star,
    Bot,
    PackageCheck,
    Search,
    Target,
    Heart,
    Users,
    ShoppingBag,
    RefreshCw,
    CheckCircle2,
} from "lucide-react";

const features = [
    {
        icon: ShieldCheck,
        title: "Verified Sellers",
        description:
            "Shop confidently with our seller verification system and trusted community.",
    },
    {
        icon: CreditCard,
        title: "Secure Payments",
        description:
            "Enjoy a convenient and secure payment experience when purchasing products.",
    },
    {
        icon: Star,
        title: "Reviews & Ratings",
        description:
            "Make smarter purchasing decisions with genuine buyer feedback.",
    },
    {
        icon: Bot,
        title: "AI Shopping Assistant",
        description:
            "Get intelligent assistance to discover products and find what you need.",
    },
    {
        icon: PackageCheck,
        title: "Order Management",
        description:
            "Easily manage, track and organize your buying and selling activities.",
    },
    {
        icon: Search,
        title: "Easy Product Discovery",
        description:
            "Find products quickly with powerful search, filters and categories.",
    },
];

const categories = [
    {
        name: "Electronics",
        image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=700",
    },
    {
        name: "Furniture",
        image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700",
    },
    {
        name: "Vehicles",
        image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=700",
    },
    {
        name: "Fashion",
        image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700",
    },
];

const steps = [
    {
        number: "01",
        title: "Create Your Account",
        description: "Join Bechedaw as a buyer or seller in just a few steps.",
    },
    {
        number: "02",
        title: "Explore or List Products",
        description: "Discover great deals or list your pre-owned products.",
    },
    {
        number: "03",
        title: "Make Secure Transactions",
        description: "Connect with sellers and complete your purchases.",
    },
    {
        number: "04",
        title: "Receive & Review",
        description: "Receive your product and share your experience.",
    },
];

const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 },
};

export default function AboutPage() {
    return (
        <main className="min-h-screen overflow-hidden bg-white text-gray-900">

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-linear-to-br from-purple-50 via-white to-purple-100">
                <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">

                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={fadeUp}
                        transition={{ duration: 0.7 }}
                    >
                        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white px-4 py-2 text-sm font-semibold text-purple-700">
                            <ShoppingBag size={16} />
                            Welcome to Bechedaw
                        </span>

                        <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                            Giving Every Product
                            <span className="block text-purple-700">
                                A Second Chance.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-xl text-base leading-8 text-gray-600 sm:text-lg">
                            Bechedaw is your trusted community marketplace to buy and
                            sell pre-owned products. Discover amazing deals, connect
                            with trusted sellers and make every transaction meaningful.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-4">
                            <Link
                                href="/category"
                                className="inline-flex items-center gap-2 rounded-xl bg-purple-700 px-7 py-3.5 font-semibold text-white shadow-lg shadow-purple-200 transition hover:bg-purple-800"
                            >
                                Explore Marketplace
                                <ArrowRight size={18} />
                            </Link>

                            <Link
                                href="/signup"
                                className="rounded-xl border border-purple-200 bg-white px-7 py-3.5 font-semibold text-purple-700 transition hover:bg-purple-50"
                            >
                                Join Our Community
                            </Link>
                        </div>

                        <div className="mt-10 flex flex-wrap gap-6">
                            {[
                                { icon: ShieldCheck, text: "Trusted Community" },
                                { icon: RefreshCw, text: "Sustainable Shopping" },
                                { icon: Heart, text: "Built for Everyone" },
                            ].map((item) => (
                                <div key={item.text} className="flex items-center gap-2">
                                    <item.icon size={18} className="text-purple-700" />
                                    <span className="text-sm font-medium text-gray-600">
                                        {item.text}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                        className="relative"
                    >
                        <div className="absolute -left-8 -top-8 h-40 w-40 rounded-full bg-purple-200/50 blur-3xl" />

                        <div className="relative grid grid-cols-2 gap-4">
                            <Image
                                src="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=700"
                                alt="Electronics marketplace"
                                width={500}
                                height={550}
                                className="h-64 w-full rounded-3xl object-cover shadow-xl sm:h-80"
                            />
                            <Image
                                src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700"
                                alt="Furniture marketplace"
                                width={500}
                                height={550}
                                className="mt-10 h-64 w-full rounded-3xl object-cover shadow-xl sm:h-80"
                            />
                        </div>

                        <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 rounded-2xl border border-purple-100 bg-white p-4 shadow-xl sm:left-0 sm:translate-x-0">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-purple-100 p-3">
                                    <ShoppingBag className="text-purple-700" />
                                </div>
                                <div>
                                    <p className="font-bold text-gray-900">
                                        Buy. Sell. Connect.
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        Everything in one place
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Who We Are */}
            <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
                <div className="grid items-center gap-14 lg:grid-cols-2">

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={fadeUp}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="font-semibold uppercase tracking-widest text-purple-700">
                            Who We Are
                        </span>

                        <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
                            A Marketplace Built Around People.
                        </h2>

                        <p className="mt-6 leading-8 text-gray-600">
                            Bechedaw.com is a community-driven marketplace designed
                            to make buying and selling pre-owned products simple,
                            accessible and trustworthy.
                        </p>

                        <p className="mt-4 leading-8 text-gray-600">
                            We bring buyers and sellers together through an organized
                            platform where unused products can find new owners.
                            Whether you want to save money or earn from products you
                            no longer need, Bechedaw makes it easier.
                        </p>

                        <div className="mt-8 space-y-4">
                            {[
                                "A simple and organized shopping experience",
                                "A trusted environment for buyers and sellers",
                                "A smarter way to reuse and resell products",
                            ].map((text) => (
                                <div key={text} className="flex items-center gap-3">
                                    <CheckCircle2 className="shrink-0 text-purple-700" size={20} />
                                    <span className="text-gray-700">{text}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    <div className="grid grid-cols-2 gap-4">
                        <Image
                            src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=700"
                            alt="Online shopping"
                            width={500}
                            height={500}
                            className="h-64 w-full rounded-3xl object-cover sm:h-80"
                        />
                        <Image
                            src="https://images.unsplash.com/photo-1556761175-b413da4baf72?w=700"
                            alt="Community business"
                            width={500}
                            height={500}
                            className="mt-10 h-64 w-full rounded-3xl object-cover sm:h-80"
                        />
                    </div>
                </div>
            </section>

            {/* Mission and Vision */}
            <section className="bg-purple-50 py-20 lg:py-24">
                <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 md:grid-cols-2">

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={fadeUp}
                        className="rounded-3xl bg-white p-8 shadow-sm sm:p-10"
                    >
                        <div className="mb-6 inline-flex rounded-2xl bg-purple-100 p-4">
                            <Target size={30} className="text-purple-700" />
                        </div>

                        <h3 className="text-2xl font-bold">Our Mission</h3>

                        <p className="mt-4 leading-8 text-gray-600">
                            To create a trusted and accessible marketplace where
                            everyone can buy affordable products, sell unused items
                            and enjoy a better shopping experience.
                        </p>
                    </motion.div>

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={fadeUp}
                        transition={{ delay: 0.15 }}
                        className="rounded-3xl bg-purple-700 p-8 text-white shadow-sm sm:p-10"
                    >
                        <div className="mb-6 inline-flex rounded-2xl bg-white/15 p-4">
                            <Users size={30} />
                        </div>

                        <h3 className="text-2xl font-bold">Our Vision</h3>

                        <p className="mt-4 leading-8 text-purple-100">
                            To become a reliable community marketplace where
                            sustainable shopping, trusted connections and
                            opportunities are available to everyone.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Features */}
            <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
                <div className="mx-auto mb-14 max-w-2xl text-center">
                    <span className="font-semibold uppercase tracking-widest text-purple-700">
                        Why Choose Us
                    </span>

                    <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
                        Everything You Need in One Marketplace
                    </h2>

                    <p className="mt-5 leading-7 text-gray-600">
                        We combine useful technology and community-driven features
                        to make your buying and selling experience better.
                    </p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {features.map((feature, index) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, y: 25 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.08 }}
                            className="group rounded-2xl border border-gray-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-purple-200 hover:shadow-xl hover:shadow-purple-100/60"
                        >
                            <div className="mb-6 inline-flex rounded-2xl bg-purple-50 p-4 transition group-hover:bg-purple-700">
                                <feature.icon
                                    size={27}
                                    className="text-purple-700 transition group-hover:text-white"
                                />
                            </div>

                            <h3 className="text-xl font-bold">
                                {feature.title}
                            </h3>

                            <p className="mt-3 leading-7 text-gray-600">
                                {feature.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Categories */}
            <section className="bg-gray-50 py-20 lg:py-24">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                    <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                        <div>
                            <span className="font-semibold uppercase tracking-widest text-purple-700">
                                Explore Marketplace
                            </span>
                            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
                                Discover Different Categories
                            </h2>
                            <p className="mt-4 text-gray-600">
                                Find something useful for every part of your life.
                            </p>
                        </div>

                        <Link
                            href="/category"
                            className="inline-flex items-center gap-2 font-semibold text-purple-700 hover:text-purple-900"
                        >
                            View All Products <ArrowRight size={18} />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
                        {categories.map((category, index) => (
                            <motion.div
                                key={category.name}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="group relative overflow-hidden rounded-2xl"
                            >
                                <Image
                                    src={category.image}
                                    alt={category.name}
                                    width={500}
                                    height={600}
                                    className="h-56 w-full object-cover transition duration-500 group-hover:scale-110 sm:h-72"
                                />

                                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-transparent to-transparent" />

                                <h3 className="absolute bottom-5 left-5 text-xl font-bold text-white">
                                    {category.name}
                                </h3>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
                <div className="mb-14 text-center">
                    <span className="font-semibold uppercase tracking-widest text-purple-700">
                        Simple Process
                    </span>

                    <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
                        How Bechedaw Works
                    </h2>

                    <p className="mt-4 text-gray-600">
                        Getting started with Bechedaw is simple and convenient.
                    </p>
                </div>

                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                    {steps.map((step, index) => (
                        <motion.div
                            key={step.number}
                            initial={{ opacity: 0, y: 25 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="relative rounded-2xl border border-gray-100 bg-white p-7 shadow-sm"
                        >
                            <span className="text-4xl font-extrabold text-purple-200">
                                {step.number}
                            </span>

                            <h3 className="mt-5 text-lg font-bold">
                                {step.title}
                            </h3>

                            <p className="mt-3 text-sm leading-7 text-gray-600">
                                {step.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="px-5 pb-20 sm:px-8 lg:pb-28">
                <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-linear-to-br from-purple-800 to-purple-600 px-6 py-16 text-center sm:px-12 lg:py-20">
                    <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
                    <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-purple-300/20 blur-3xl" />

                    <div className="relative mx-auto max-w-2xl">
                        <h2 className="text-3xl font-extrabold text-white sm:text-5xl">
                            Be Part of Something Better.
                        </h2>

                        <p className="mt-6 leading-8 text-purple-100">
                            Whether you want to buy something special or sell
                            something you no longer need, Bechedaw is the place
                            to start.
                        </p>

                        <div className="mt-9 flex flex-wrap justify-center gap-4">
                            <Link
                                href="/signup"
                                className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-bold text-purple-800 transition hover:bg-purple-50"
                            >
                                Get Started <ArrowRight size={18} />
                            </Link>

                            <Link
                                href="/category"
                                className="rounded-xl border border-white/40 px-7 py-3.5 font-bold text-white transition hover:bg-white/10"
                            >
                                Explore Products
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

        </main>
    );
}
