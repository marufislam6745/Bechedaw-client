
"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, User, UserCircle } from "lucide-react";
import { authClient } from "@/src/lib/auth-client";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";


export default function SignUpPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [role, setRole] = useState("user");

    const router = useRouter()

    const handlesignUp = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const userData = Object.fromEntries(formData.entries()) as { name: string, email: string, password: string, role: string }
        //console.log(userData)

        const { data, error } = await authClient.signUp.email({
            ...userData,
            callbackURL: '/dashboard'
        })
        if (data) {
            // Registered sellers start in `pending` — the Seller Dashboard
            // unlocks once an admin activates the account.
            if (userData.role === 'seller') {
                toast.success("Seller account created — pending activation")
            } else {
                toast.success("Account create Successfully")
            }
            // New accounts land on their own role dashboard immediately.
            router.push('/')
            router.refresh()
        }
        if (error) {
            toast.error(error.message || 'Something error!')
        }
    }

    const handleGooglebtn = async () => {
        await authClient.signIn.social({
            provider: "google"
        })
    }

    return (
        <main className="min-h-screen bg-white flex items-center justify-center px-4 py-10">
            <div className="w-full max-w-lg">
                <div className="bg-white rounded-[2rem] border border-purple-100 shadow-2xl shadow-purple-200/50 p-4 sm:p-6 lg:p-8">
                    {/* Logo */}
                    <Link href="/" className="flex justify-center mb-7">
                        <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-purple-500 to-purple-800 flex items-center justify-center shadow-lg shadow-purple-200">
                            <span className="text-white text-3xl font-bold">M</span>
                        </div>
                    </Link>

                    {/* Heading */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">
                            Welcome Back!
                        </h1>
                        <p className="text-gray-500 mt-2">
                            Sign Up to continue to your account.
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handlesignUp} className="space-y-4">

                        {/* Name */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Full Name
                            </label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-500" size={20} />
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Enter your name"
                                    required
                                    className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-purple-600 focus:ring-4 focus:ring-purple-100 transition"
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-500" size={20} />
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    required
                                    className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-purple-600 focus:ring-4 focus:ring-purple-100 transition"
                                />
                            </div>
                        </div>

                        {/* Role Selection */}
                        <div className="space-y-2">
                            <label className="text-base font-semibold text-gray-700">
                                Select Your Role
                            </label>

                            <div className="relative">
                                <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-500" size={20}></UserCircle>
                                <select
                                    name="role"
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    required
                                    className="w-full pl-12 py-4 rounded-2xl bg-gray-50 border border-gray-200 text-base text-gray-700 outline-none transition-all duration-300 focus:bg-white focus:border-purple-600 focus:ring-4 focus:ring-purple-100 hover:border-purple-300 cursor-pointer"
                                >
                                    <option value="admin">Admin</option>
                                    <option value="user">User</option>
                                    <option value="seller">Seller</option>
                                </select>
                            </div>
                        </div>


                        {/* Password */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-500" size={20} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    required
                                    placeholder="Enter your password"
                                    className="w-full pl-12 pr-12 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-purple-600 focus:ring-4 focus:ring-purple-100 transition"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>


                        {/* Sign In */}
                        <button
                            type="submit"
                            className="w-full py-3.5 rounded-xl bg-purple-700 text-white font-semibold hover:bg-purple-800 transition shadow-lg shadow-purple-200"
                        >
                            Create Account
                        </button>

                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-4 my-6">
                        <div className="flex-1 h-px bg-gray-200" />
                        <span className="text-sm text-gray-400">OR</span>
                        <div className="flex-1 h-px bg-gray-200" />
                    </div>

                    {/* Google */}
                    <button
                        type="button"
                        onClick={handleGooglebtn}
                        className="w-full flex items-center justify-center gap-3 py-3.5 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-purple-50 hover:border-purple-200 transition"
                    >
                        <svg width="21" height="21" viewBox="0 0 48 48">
                            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
                            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.28 5.64c4.25-3.92 7.49-9.72 7.49-17.29Z" />
                            <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.94 23.94 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z" />
                            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.92-5.79l-7.28-5.64c-2.02 1.35-4.61 2.15-8.64 2.15-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48Z" />
                        </svg>
                        Continue with Google
                    </button>

                    {/* Signup */}
                    <p className="text-center text-sm text-gray-600 mt-8">
                        Don`t have an account?{" "}
                        <Link href="/login" className="text-purple-700 font-bold hover:text-purple-900">
                            Sign In
                        </Link>
                    </p>
                </div>
            </div>
        </main>
    );
}
