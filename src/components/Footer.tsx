
"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
    Mail,
    Heart,
    ShieldCheck,
    Package,
    Headphones,
} from "lucide-react";
import { FaFacebook } from "react-icons/fa";
import { BsInstagram, BsTwitterX, BsYoutube } from "react-icons/bs";
import Image from "next/image";

const quickLinks = [
    { name: "Home", href: "/" },
    { name: "All Products", href: "/browselisting" },
    { name: "Categories", href: "/categories" },
    { name: "About Us", href: "/about" },
    { name: "Contact Us", href: "/contact" },
];

const categories = [
    { name: "Electronics", href: "/categories/electronics" },
    { name: "Fashion & Clothing", href: "/categories/fashion" },
    { name: "Shoes & Footwear", href: "/categories/shoes" },
    { name: "Home & Living", href: "/categories/home-living" },
    { name: "Accessories", href: "/categories/accessories" },
];

const supportLinks = [
    { name: "Help Center", href: "/help" },
    { name: "FAQs", href: "/faq" },
    { name: "Privacy Policy", href: "/privacy-policy" },
    { name: "Terms & Conditions", href: "/terms" },
    { name: "Return Policy", href: "/return-policy" },
];

const socialLinks = [
    {
        icon: FaFacebook,
        href: "https://facebook.com",
        label: "Facebook",
    },
    {
        icon: BsInstagram,
        href: "https://instagram.com",
        label: "Instagram",
    },
    {
        icon: BsTwitterX,
        href: "https://twitter.com",
        label: "Twitter",
    },
    {
        icon: BsYoutube,
        href: "https://youtube.com",
        label: "YouTube",
    },
];

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, ease: "easeOut" as const },
    },
};

export default function Footer() {
    return (
        <footer className="relative overflow-hidden border-t border-purple-100 bg-white">

            {/* Background Decorations */}
            <div className="pointer-events-none absolute -left-32 bottom-0 h-72 w-72 rounded-full bg-purple-100/50 blur-3xl" />
            <div className="pointer-events-none absolute -right-32 top-0 h-72 w-72 rounded-full bg-violet-100/50 blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-5 sm:px-8">

                

                {/* Main Footer Content */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.1 }}
                    variants={{
                        hidden: {},
                        visible: {
                            transition: { staggerChildren: 0.12 },
                        },
                    }}
                    className="grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8"
                >

                    {/* Brand */}
                    <motion.div variants={fadeUp} className="lg:col-span-2">

                        <Link href="/" className="inline-flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 transition-all duration-300 group-hover:bg-purple-100">
                                <Image
                                    src="/bechedaw-icon.png"
                                    alt="Bechedaw Logo"
                                    width={65}
                                    height={65}
                                    priority
                                    className="h-10 w-10 object-contain transition-transform duration-300 group-hover:scale-110"
                                />
                            </div>

                            <span className="text-2xl font-extrabold tracking-tight text-gray-900">
                                Beche<span className="text-purple-600">daw</span>
                            </span>
                        </Link>

                        <p className="mt-5 max-w-sm text-sm leading-7 text-gray-500">
                            Bechedaw is your trusted online marketplace
                            to buy and sell pre-loved products. Discover
                            amazing products, connect with sellers and
                            enjoy smarter shopping.
                        </p>

                        {/* Trust Badges */}
                        <div className="mt-6 flex flex-wrap gap-3">
                            <div className="flex items-center gap-2 rounded-xl border border-purple-100 bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700">
                                <ShieldCheck size={16} />
                                Safe Shopping
                            </div>

                            <div className="flex items-center gap-2 rounded-xl border border-purple-100 bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700">
                                <Package size={16} />
                                Easy Selling
                            </div>
                        </div>

                        {/* Social Links */}
                        <div className="mt-7 flex gap-3">
                            {socialLinks.map((social) => {
                                const Icon = social.icon;

                                return (
                                    <a
                                        key={social.label}
                                        href={social.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={social.label}
                                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-100 bg-white text-purple-600 transition-all duration-300 hover:-translate-y-1 hover:border-purple-600 hover:bg-purple-600 hover:text-white"
                                    >
                                        <Icon size={19} />
                                    </a>
                                );
                            })}
                        </div>
                    </motion.div>

                    {/* Quick Links */}
                    <motion.div variants={fadeUp}>
                        <h3 className="mb-6 text-base font-bold text-gray-900">
                            Quick Links
                        </h3>

                        <ul className="space-y-4">
                            {quickLinks.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-gray-500 transition hover:pl-1 hover:text-purple-600"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* Categories */}
                    <motion.div variants={fadeUp}>
                        <h3 className="mb-6 text-base font-bold text-gray-900">
                            Categories
                        </h3>

                        <ul className="space-y-4">
                            {categories.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-gray-500 transition hover:pl-1 hover:text-purple-600"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* Support */}
                    <motion.div variants={fadeUp}>
                        <h3 className="mb-6 text-base font-bold text-gray-900">
                            Customer Support
                        </h3>

                        <ul className="space-y-4">
                            {supportLinks.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-gray-500 transition hover:pl-1 hover:text-purple-600"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        {/* Contact */}
                        <div className="mt-7 space-y-4">
                            <div className="flex items-start gap-3 text-sm text-gray-500">
                                <Mail size={17} className="mt-0.5 shrink-0 text-purple-600" />
                                support@bechedaw.com
                            </div>

                            <div className="flex items-start gap-3 text-sm text-gray-500">
                                <Headphones size={17} className="mt-0.5 shrink-0 text-purple-600" />
                                We`re here to help
                            </div>
                        </div>
                    </motion.div>
                </motion.div>

                {/* Bottom Footer */}
                <div className="flex flex-col items-center justify-between gap-5 border-t border-purple-100 py-6 text-center sm:flex-row sm:text-left">

                    <p className="text-sm text-gray-500">
                        © {new Date().getFullYear()}{" "}
                        <span className="font-bold text-purple-600">
                            Bechedaw
                        </span>
                        . All rights reserved.
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-gray-500">
                        <Link
                            href="/privacy-policy"
                            className="transition hover:text-purple-600"
                        >
                            Privacy Policy
                        </Link>

                        <Link
                            href="/terms"
                            className="transition hover:text-purple-600"
                        >
                            Terms of Service
                        </Link>

                        <span className="flex items-center gap-1.5">
                            Made with
                            <Heart size={14} className="fill-purple-600 text-purple-600" />
                            for everyone
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
