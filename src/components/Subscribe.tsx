'use client'
import React from 'react';
import { motion } from "framer-motion";
import { ArrowRight, Mail, Sparkles } from 'lucide-react';

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, ease: "easeOut" as const },
    },
};

const Subscribe = () => {
    return (
        <div className="relative overflow-hidden bg-white">
            <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
                {/* Newsletter Section */}
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={fadeUp}
                    className="relative -mt-1 border-b border-purple-100 py-12 md:py-16"
                >
                    <div className="overflow-hidden rounded-3xl bg-linear-to-br from-purple-700 via-purple-600 to-violet-600 p-7 shadow-xl shadow-purple-200/50 sm:p-10 md:p-12">

                        <div className="absolute" />

                        <div className="relative flex flex-col items-center justify-between gap-8 lg:flex-row">

                            <div className="max-w-xl text-center lg:text-left">
                                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white">
                                    <Sparkles size={15} />
                                    STAY CONNECTED
                                </div>

                                <h2 className="text-2xl font-extrabold text-white sm:text-3xl md:text-4xl">
                                    Get the Best Deals in Your Inbox!
                                </h2>

                                <p className="mt-3 text-sm leading-7 text-purple-100 sm:text-base">
                                    Subscribe to our newsletter and discover
                                    amazing deals, new arrivals and exclusive
                                    marketplace updates.
                                </p>
                            </div>

                            {/* Newsletter Form */}
                            <form
                                onSubmit={(e) => e.preventDefault()}
                                className="flex w-full max-w-md flex-col gap-3 rounded-2xl bg-white p-2 shadow-lg sm:flex-row"
                            >
                                <div className="flex flex-1 items-center gap-2 px-3">
                                    <Mail size={19} className="shrink-0 text-purple-500" />
                                    <input
                                        type="email"
                                        placeholder="Enter your email"
                                        className="w-full min-w-0 bg-transparent py-3 text-sm text-gray-700 outline-none placeholder:text-gray-400"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white transition hover:bg-purple-700"
                                >
                                    Subscribe
                                    <ArrowRight size={17} />
                                </button>
                            </form>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Subscribe;