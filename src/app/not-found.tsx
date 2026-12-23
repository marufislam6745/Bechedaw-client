
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    Home,
    Search,
    Sparkles,
} from "lucide-react";
import Image from "next/image";

export default function NotFound() {
    return (
        <main className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-white px-5 py-16">
            {/* Background Decorations */}
            <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-purple-100/70 blur-3xl" />
            <div className="absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-violet-100/70 blur-3xl" />

            <div className="relative mx-auto w-full max-w-2xl text-center">
                {/* Animated Icon */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6 }}
                    className="relative mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-[30px] bg-purple-50 shadow-xl shadow-purple-200"
                >
                    
                    <Image
                        src="/bechedaw-icon.png"
                        alt="Bechedaw Logo"
                        width={65}
                        height={65}
                        priority
                        className="h-14 w-14 object-contain transition-transform duration-300 group-hover:scale-110"
                    />

                    <motion.span
                        animate={{ rotate: [0, 15, -15, 0], y: [0, -5, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute -right-3 -top-3 rounded-full bg-white p-2 text-purple-600 shadow-lg"
                    >
                        <Sparkles size={20} />
                    </motion.span>
                </motion.div>

                {/* 404 Text */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-8xl font-black tracking-tight text-purple-600 sm:text-9xl"
                >
                    404
                </motion.h1>

                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="mt-4 text-2xl font-extrabold text-gray-900 sm:text-3xl"
                >
                    Oops! Page Not Found
                </motion.h2>

                <motion.p
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-500 sm:text-base"
                >
                    The page you are looking for might have been removed,
                    had its name changed, or is temporarily unavailable.
                </motion.p>

                {/* Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row"
                >
                    <Link
                        href="/"
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-200 transition-all duration-300 hover:-translate-y-1 hover:bg-purple-700 sm:w-auto"
                    >
                        <Home size={18} />
                        Back to Home
                    </Link>

                    <button
                        onClick={() => window.history.back()}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-purple-200 bg-white px-7 py-3.5 text-sm font-semibold text-purple-700 transition-all duration-300 hover:-translate-y-1 hover:bg-purple-50 sm:w-auto"
                    >
                        <ArrowLeft size={18} />
                        Go Back
                    </button>
                </motion.div>

                {/* Bottom Message */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="mt-14 flex items-center justify-center gap-2 text-sm text-gray-400"
                >
                    <Search size={16} />
                    <span>
                        Lost something? Let`s get you back to shopping!
                    </span>
                </motion.div>

                <p className="mt-5 text-sm font-bold tracking-wide text-gray-900">
                    Beche<span className="text-purple-600">daw</span>
                </p>
            </div>
        </main>
    );
}
