
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
    ArrowRight,
    Mail,
    Phone,
    MapPin,
    Clock,
    MessageCircle,
    Send,
    Headphones,
    ShieldCheck,
    ChevronDown,
    ShoppingBag,
    CheckCircle2,
} from "lucide-react";

const contactInfo = [
    {
        icon: Mail,
        title: "Email Us",
        description: "Our team is ready to help.",
        value: "support@bechedaw.com",
        href: "mailto:support@bechedaw.com",
    },
    {
        icon: Phone,
        title: "Call Us",
        description: "Talk directly with our team.",
        value: "+880 1XXX-XXXXXX",
        href: "tel:+8801XXXXXXXXX",
    },
    {
        icon: MapPin,
        title: "Our Location",
        description: "We are here to serve you.",
        value: "Bangladesh",
        href: null,
    },
    {
        icon: Clock,
        title: "Working Hours",
        description: "We are available to assist.",
        value: "Saturday – Thursday",
        href: null,
    },
];

const faqs = [
    {
        question: "How can I become a seller on Bechedaw?",
        answer:
            "Create an account and visit the Become a Seller section from your user dashboard. Submit your application for admin review.",
    },
    {
        question: "How can I track my order?",
        answer:
            "Visit your dashboard and open the My Orders section to view your order details and current status.",
    },
    {
        question: "How can I report a problem with a product?",
        answer:
            "You can contact our support team using the contact form and provide your product or order details.",
    },
    {
        question: "How can I get help with payments?",
        answer:
            "Contact our support team with your order information and payment details so we can assist you.",
    },
];

const fadeUp = {
    hidden: { opacity: 0, y: 25 },
    visible: { opacity: 1, y: 0 },
};

export default function ContactPage() {
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // Connect this form to your backend contact API.
        console.log("Contact Form Data:", formData);
    };

    return (
        <main className="min-h-screen overflow-hidden bg-white text-gray-900">

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-linear-to-br from-purple-50 via-white to-purple-100">
                <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-purple-200/40 blur-3xl" />

                <div className="relative mx-auto max-w-7xl px-5 py-20 text-center sm:px-8 lg:py-24">
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={fadeUp}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white px-4 py-2 text-sm font-semibold text-purple-700">
                            <MessageCircle size={16} />
                            Contact Bechedaw
                        </span>

                        <h1 className="mx-auto mt-7 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                            Let&apos;s Start a
                            <span className="block text-purple-700">
                                Conversation.
                            </span>
                        </h1>

                        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-600 sm:text-lg">
                            Have a question, suggestion or need assistance?
                            We would love to hear from you. Our team is here
                            to make your Bechedaw experience better.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Contact Information */}
            <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {contactInfo.map((item, index) => (
                        <motion.div
                            key={item.title}
                            initial={{ opacity: 0, y: 25 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-purple-200 hover:shadow-lg"
                        >
                            <div className="mb-5 inline-flex rounded-xl bg-purple-50 p-3.5">
                                <item.icon size={25} className="text-purple-700" />
                            </div>

                            <h3 className="text-lg font-bold">{item.title}</h3>

                            <p className="mt-2 text-sm text-gray-500">
                                {item.description}
                            </p>

                            {item.href ? (
                                <a
                                    href={item.href}
                                    className="mt-4 inline-block break-all text-sm font-semibold text-purple-700 hover:text-purple-900"
                                >
                                    {item.value}
                                </a>
                            ) : (
                                <p className="mt-4 text-sm font-semibold text-purple-700">
                                    {item.value}
                                </p>
                            )}
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Contact Form Section */}
            <section className="bg-gray-50 py-20 lg:py-24">
                <div className="mx-auto grid max-w-7xl items-start gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">

                    {/* Left Content */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={fadeUp}
                    >
                        <span className="font-semibold uppercase tracking-widest text-purple-700">
                            Get In Touch
                        </span>

                        <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
                            We&apos;re Always Happy to Hear From You.
                        </h2>

                        <p className="mt-6 leading-8 text-gray-600">
                            Whether you are a buyer looking for assistance,
                            a seller needing support or simply want to share
                            feedback, feel free to contact us.
                        </p>

                        <div className="mt-9 space-y-6">
                            {[
                                {
                                    icon: Headphones,
                                    title: "Friendly Support",
                                    description:
                                        "Get help with your marketplace experience.",
                                },
                                {
                                    icon: ShieldCheck,
                                    title: "Your Trust Matters",
                                    description:
                                        "We take your concerns and feedback seriously.",
                                },
                                {
                                    icon: CheckCircle2,
                                    title: "We're Here to Help",
                                    description:
                                        "Our goal is to make buying and selling easier.",
                                },
                            ].map((item) => (
                                <div key={item.title} className="flex gap-4">
                                    <div className="h-fit rounded-xl bg-purple-100 p-3">
                                        <item.icon className="text-purple-700" size={23} />
                                    </div>

                                    <div>
                                        <h3 className="font-bold">{item.title}</h3>
                                        <p className="mt-1 text-sm leading-6 text-gray-500">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-10 rounded-2xl bg-purple-700 p-7 text-white">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-white/15 p-3">
                                    <ShoppingBag size={25} />
                                </div>
                                <h3 className="text-xl font-bold">
                                    Love Bechedaw?
                                </h3>
                            </div>

                            <p className="mt-4 leading-7 text-purple-100">
                                Explore our marketplace and discover a smarter
                                way to buy and sell pre-owned products.
                            </p>

                            <Link
                                href="/category"
                                className="mt-6 inline-flex items-center gap-2 font-semibold hover:gap-3 transition-all"
                            >
                                Explore Marketplace <ArrowRight size={18} />
                            </Link>
                        </div>
                    </motion.div>

                    {/* Contact Form */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="rounded-3xl border border-gray-100 bg-white p-6 shadow-xl shadow-purple-100/40 sm:p-9"
                    >
                        <div className="mb-8">
                            <h3 className="text-2xl font-bold">
                                Send Us a Message
                            </h3>
                            <p className="mt-2 text-sm text-gray-500">
                                Fill out the form below and we&apos;ll get back to you.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Enter your name"
                                        required
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm outline-none transition placeholder:text-gray-400 focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="Enter your email"
                                        required
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm outline-none transition placeholder:text-gray-400 focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    Subject
                                </label>
                                <select
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm outline-none transition focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100"
                                >
                                    <option value="">Select a subject</option>
                                    <option value="General Inquiry">General Inquiry</option>
                                    <option value="Buyer Support">Buyer Support</option>
                                    <option value="Seller Support">Seller Support</option>
                                    <option value="Payment Issue">Payment Issue</option>
                                    <option value="Order Issue">Order Issue</option>
                                    <option value="Technical Problem">Technical Problem</option>
                                    <option value="Feedback">Feedback & Suggestions</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    Your Message
                                </label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    rows={6}
                                    placeholder="Write your message here..."
                                    required
                                    className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm outline-none transition placeholder:text-gray-400 focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100"
                                />
                            </div>

                            <button
                                type="submit"
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-6 py-4 font-semibold text-white shadow-lg shadow-purple-200 transition hover:bg-purple-800"
                            >
                                Send Message
                                <Send size={18} />
                            </button>

                            <p className="text-center text-xs text-gray-400">
                                Your information will be handled with care.
                            </p>
                        </form>
                    </motion.div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="mx-auto max-w-4xl px-5 py-20 sm:px-8 lg:py-24">
                <div className="mb-12 text-center">
                    <span className="font-semibold uppercase tracking-widest text-purple-700">
                        FAQs
                    </span>

                    <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
                        Frequently Asked Questions
                    </h2>

                    <p className="mt-4 text-gray-500">
                        Find quick answers to common questions.
                    </p>
                </div>

                <div className="space-y-4">
                    {faqs.map((faq, index) => (
                        <div
                            key={faq.question}
                            className="overflow-hidden rounded-2xl border border-gray-200 bg-white"
                        >
                            <button
                                type="button"
                                onClick={() =>
                                    setOpenFaq(openFaq === index ? null : index)
                                }
                                aria-expanded={openFaq === index}
                                className="flex w-full items-center justify-between gap-4 p-5 text-left sm:p-6"
                            >
                                <span className="font-semibold text-gray-800">
                                    {faq.question}
                                </span>

                                <ChevronDown
                                    size={20}
                                    className={`shrink-0 text-purple-700 transition-transform ${openFaq === index ? "rotate-180" : ""
                                        }`}
                                />
                            </button>

                            {openFaq === index && (
                                <div className="border-t border-gray-100 px-5 py-5 text-sm leading-7 text-gray-600 sm:px-6">
                                    {faq.answer}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </section>

            {/* Bottom CTA */}
            <section className="px-5 pb-20 sm:px-8 lg:pb-28">
                <div className="mx-auto max-w-7xl rounded-3xl bg-linear-to-r from-purple-800 to-purple-600 px-6 py-14 text-center sm:px-12 lg:py-16">
                    <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
                        Ready to Join Our Community?
                    </h2>

                    <p className="mx-auto mt-5 max-w-xl leading-7 text-purple-100">
                        Start exploring, buying and selling with Bechedaw.
                        Your next great deal is just around the corner.
                    </p>

                    <Link
                        href="/signup"
                        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3.5 font-bold text-purple-800 transition hover:bg-purple-50"
                    >
                        Get Started Now <ArrowRight size={18} />
                    </Link>
                </div>
            </section>

        </main>
    );
}
