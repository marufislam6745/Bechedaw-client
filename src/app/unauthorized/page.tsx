
import Link from "next/link";
import {
    ShieldAlert,
    Home,
    ArrowLeft,
    Headset,
} from "lucide-react";
import Image from "next/image";

export default function UnauthorizedPage() {
    return (
        <main className="min-h-screen bg-linear-to-br from-violet-50 via-white to-purple-100 flex items-center justify-center p-5">

            <div className="w-full max-w-xl">

                {/* Logo */}
                <Link href="/" className="flex items-center justify-center gap-2 mb-10">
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

                {/* Content */}
                <div className="bg-white rounded-3xl shadow-xl shadow-violet-200/50 border border-violet-100 p-7 sm:p-12 text-center">

                    <div className="mx-auto w-32 h-32 rounded-full bg-violet-100 flex items-center justify-center mb-7">
                        <ShieldAlert
                            size={75}
                            strokeWidth={1.5}
                            className="text-violet-600"
                        />
                    </div>

                    <span className="inline-block px-4 py-1.5 rounded-full bg-red-50 text-red-600 text-sm font-semibold mb-5">
                        403 - Forbidden
                    </span>

                    <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
                        Access Denied!
                    </h1>

                    <p className="text-gray-500 leading-7 mb-8 max-w-md mx-auto">
                        Sorry! You don`t have permission to access
                        this page. Please contact the administrator
                        or sign in with an authorized account.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-3 justify-center">

                        <Link
                            href="/"
                            className="flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold px-6 py-3.5 rounded-xl transition"
                        >
                            <Home size={19} />
                            Back to Home
                        </Link>

                        <Link
                            href="/login"
                            className="flex items-center justify-center gap-2 border border-violet-200 text-violet-700 hover:bg-violet-50 font-semibold px-6 py-3.5 rounded-xl transition"
                        >
                            <ArrowLeft size={19} />
                            Sign In
                        </Link>

                    </div>

                    <div className="border-t border-gray-100 mt-9 pt-6">
                        <Link
                            href="/contact"
                            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-violet-600 transition"
                        >
                            <Headset size={17} />
                            Need help? Contact Support
                        </Link>
                    </div>

                </div>

                <p className="text-center text-sm text-gray-400 mt-7">
                    © {new Date().getFullYear()} Bechedaw.com.
                    All rights reserved.
                </p>

            </div>
        </main>
    );
}
