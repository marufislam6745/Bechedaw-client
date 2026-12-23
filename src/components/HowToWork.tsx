
"use client";

import { motion } from "framer-motion";
import {
    UserPlus,
    Search,
    ShieldCheck,
    PackageCheck,
    ArrowUpRight,
    ArrowRight,
    CheckCircle2,
    Sparkles,
} from "lucide-react";

const steps = [
    {
        number: "01",
        title: "Create Your Account",
        description:
            "Join Bechedaw as a Buyer or Seller. Create your account in just a few seconds and start your journey.",
        icon: UserPlus,
        tag: "Get Started",
        color: "from-violet-500 to-purple-600",
        light: "bg-violet-50",
    },
    {
        number: "02",
        title: "List or Discover",
        description:
            "Sell your pre-owned products by creating listings or explore thousands of interesting products.",
        icon: Search,
        tag: "Explore Products",
        color: "from-fuchsia-500 to-purple-600",
        light: "bg-fuchsia-50",
    },
    {
        number: "03",
        title: "Make a Secure Deal",
        description:
            "Connect with buyers and sellers, discuss product details, and make your transaction confidently.",
        icon: ShieldCheck,
        tag: "Stay Protected",
        color: "from-indigo-500 to-blue-600",
        light: "bg-indigo-50",
    },
    {
        number: "04",
        title: "Receive & Review",
        description:
            "Get your desired product, complete your purchase, and share your experience with the community.",
        icon: PackageCheck,
        tag: "Enjoy Shopping",
        color: "from-purple-500 to-pink-600",
        light: "bg-purple-50",
    },
];

const containerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.16,
        },
    },
};

const cardVariants = {
    hidden: {
        opacity: 0,
        y: 50,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.65,
            ease: "easeOut" as const,
        },
    },
};

export default function HowToWork() {
    return (
        <section className="relative isolate overflow-hidden bg-[#faf9ff] py-20 sm:py-24 lg:py-28">

            {/* Background Decorations */}
            <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-purple-200/40 blur-[100px]" />
            <div className="pointer-events-none absolute -right-40 bottom-10 h-96 w-96 rounded-full bg-violet-200/50 blur-[110px]" />

            <div className="relative mx-auto max-w-7xl px-5 sm:px-8">

                {/* Section Heading */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.7 }}
                    className="mx-auto mb-16 max-w-3xl text-center lg:mb-20"
                >
                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-4 py-2 shadow-sm">
                        <Sparkles size={16} className="text-violet-600" />
                        <span className="text-sm font-semibold text-violet-700">
                            Simple Process, Better Experience
                        </span>
                    </div>

                    <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
                        How{" "}
                        <span className="bg-linear-to-r from-violet-600 via-purple-600 to-fuchsia-500 bg-clip-text text-transparent">
                            Bechedaw
                        </span>{" "}
                        Works
                    </h2>

                    <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-gray-500 sm:text-lg">
                        Buying and selling pre-owned products has never
                        been easier. Follow four simple steps and
                        experience a smarter marketplace.
                    </p>
                </motion.div>

                {/* Steps Grid */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5"
                >

                    {/* Connecting Line - Desktop */}
                    <div className="absolute left-[12%] right-[12%] top-13.75 hidden h-0.5 border-t-2 border-dashed border-violet-200 lg:block" />

                    {steps.map((step, index) => {
                        const Icon = step.icon;

                        return (
                            <motion.div
                                key={step.number}
                                variants={cardVariants}
                                whileHover={{ y: -9 }}
                                className="group relative flex flex-col rounded-3xl border border-violet-100/80 bg-white p-6 shadow-[0_8px_35px_rgba(109,40,217,0.04)] transition-shadow duration-300 hover:border-violet-300 hover:shadow-[0_20px_45px_rgba(109,40,217,0.12)] sm:p-7"
                            >

                                {/* Top Row */}
                                <div className="relative z-10 mb-8 flex items-center justify-between">

                                    <div
                                        className={`flex h-17 w-17 items-center justify-center rounded-2xl bg-linear-to-br ${step.color} text-white shadow-lg shadow-violet-200 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110`}
                                    >
                                        <Icon size={30} strokeWidth={1.8} />
                                    </div>

                                    <span className="text-5xl font-black tracking-tighter text-violet-100 transition-colors duration-300 group-hover:text-violet-200">
                                        {step.number}
                                    </span>
                                </div>

                                {/* Tag */}
                                <div className="mb-4">
                                    <span className={`inline-flex rounded-full ${step.light} px-3 py-1 text-xs font-bold text-violet-700`}>
                                        {step.tag}
                                    </span>
                                </div>

                                {/* Text */}
                                <h3 className="mb-3 text-xl font-bold text-gray-900 transition-colors group-hover:text-violet-700">
                                    {step.title}
                                </h3>

                                <p className="flex-1 text-sm leading-7 text-gray-500">
                                    {step.description}
                                </p>

                                {/* Bottom */}
                                <div className="mt-7 flex items-center justify-between border-t border-gray-100 pt-5">
                                    <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                                        Step {index + 1}
                                    </span>

                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-50 text-violet-600 transition-all duration-300 group-hover:bg-violet-600 group-hover:text-white">
                                        <ArrowUpRight size={19} />
                                    </div>
                                </div>

                            </motion.div>
                        );
                    })}
                </motion.div>

                {/* Bottom CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 35 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    className="relative mt-16 overflow-hidden rounded-[2rem] bg-linear-to-br from-violet-700 via-purple-700 to-fuchsia-700 px-6 py-12 text-center shadow-2xl shadow-violet-200 sm:px-12 lg:mt-20 lg:py-14"
                >

                    {/* CTA Decorations */}
                    <div className="absolute -right-20 -top-32 h-72 w-72 rounded-full border-35 border-white/10" />
                    <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full border-35 border-white/10" />

                    <div className="relative z-10">
                        <div className="mb-5 flex justify-center">
                            <div className="rounded-2xl bg-white/15 p-3 text-white backdrop-blur-md">
                                <CheckCircle2 size={30} />
                            </div>
                        </div>

                        <h3 className="text-2xl font-extrabold text-white sm:text-3xl lg:text-4xl">
                            Ready to Start Your Journey?
                        </h3>

                        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-purple-100 sm:text-base">
                            Join our growing community and discover
                            amazing deals. Buy smarter, sell easier,
                            and make every transaction count.
                        </p>

                        <a
                            href="/signup"
                            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 text-sm font-bold text-violet-700 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-violet-50 hover:shadow-xl"
                        >
                            Join Bechedaw Today
                            <ArrowRight size={19} />
                        </a>
                    </div>
                </motion.div>

            </div>
        </section>
    );
}
