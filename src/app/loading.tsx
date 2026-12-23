
"use client";

import { motion } from "framer-motion";
import { ShoppingBag, Sparkles } from "lucide-react";

export default function Loading() {
    return (
        <div className="relative flex min-h-[75vh] items-center justify-center overflow-hidden bg-white px-5">

            {/* Background Decorations */}
            <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-purple-100/60 blur-3xl" />
            <div className="absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-violet-100/60 blur-3xl" />

            <div className="relative flex w-full max-w-md flex-col items-center text-center">

                {/* Logo Animation */}
                <motion.div
                    animate={{
                        y: [0, -10, 0],
                        rotate: [0, -5, 5, 0],
                    }}
                    transition={{
                        duration: 2.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-purple-600 text-white shadow-xl shadow-purple-200"
                >
                    <ShoppingBag size={38} strokeWidth={1.8} />

                    <motion.div
                        animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute -right-2 -top-2 rounded-full bg-purple-100 p-2 text-purple-600"
                    >
                        <Sparkles size={16} />
                    </motion.div>
                </motion.div>

                {/* Brand */}
                <motion.h1
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 text-3xl font-extrabold tracking-tight text-gray-900"
                >
                    Beche
                    <span className="text-purple-600">daw</span>
                </motion.h1>

                {/* Loading Text */}
                <motion.h2
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="mt-5 text-lg font-bold text-purple-600"
                >
                    Getting things ready...
                </motion.h2>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                    Please wait while we prepare your shopping experience.
                </p>

                {/* Loading Bar */}
                <div className="mt-8 h-2 w-full overflow-hidden rounded-full bg-purple-100">
                    <motion.div
                        animate={{ x: ["-100%", "250%"] }}
                        transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className="h-full w-1/3 rounded-full bg-purple-600"
                    />
                </div>

                {/* Loading Dots */}
                <div className="mt-5 flex items-center gap-2">
                    {[0, 1, 2].map((dot) => (
                        <motion.span
                            key={dot}
                            animate={{
                                y: [0, -7, 0],
                                opacity: [0.4, 1, 0.4],
                            }}
                            transition={{
                                duration: 0.8,
                                repeat: Infinity,
                                delay: dot * 0.2,
                            }}
                            className="h-2 w-2 rounded-full bg-purple-600"
                        />
                    ))}
                </div>

                <p className="mt-6 text-xs text-gray-400">
                    Discover more. Shop smarter. Sell better.
                </p>
            </div>
        </div>
    );
}
