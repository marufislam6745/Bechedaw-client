
"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { authClient } from "../lib/auth-client";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "./ui/avatar";
import { MdLogout } from "react-icons/md";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";


const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const router = useRouter();
    const pathname = usePathname();

    const navLinks = [
        { name: "Home", href: "/" },
        { name: "Browse Listings", href: "/browselisting" },
        { name: "Categories", href: "/categories" },
    ];

    const { data: session } = authClient.useSession()

    const handleLogout = async () => {
        await authClient.signOut()
        setIsOpen(false)
        router.push('/')
        router.refresh()
    }

    // The three dashboards ship their own sidebar + navigation menu.
    if (pathname.startsWith('/dashboard')) {
        return null
    }

    return (
        <nav className="w-full bg-white shadow-sm border-b border-purple-100">
            <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
                <div className="flex h-16 items-center justify-between">

                    {/* Logo */}
                    <Link
                        href="/"
                        className="group flex shrink-0 items-center gap-2.5"
                    >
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
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex items-center gap-9">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                className="text-gray-600 font-medium hover:text-purple-700 transition-colors"
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    {/* Desktop Auth Buttons */}
                    <div className="hidden md:flex">
                        {
                            session?.user ?

                                <DropdownMenu>
                                    <DropdownMenuTrigger render={
                                        <Button variant="ghost" className="rounded-full p-1">
                                            <Avatar>
                                                <AvatarImage
                                                    src={session?.user.image || ''}
                                                    alt="profileimage"
                                                    className="grayscale"
                                                />
                                                <AvatarFallback>
                                                    {session?.user?.name?.charAt(0)?.toUpperCase() || "U"}
                                                </AvatarFallback>
                                                <AvatarBadge className="bg-green-600 dark:bg-green-800" />
                                            </Avatar>
                                        </Button>
                                    } />

                                    <DropdownMenuContent className="w-64 bg-white text-black" align="end">

                                        <DropdownMenuGroup>
                                            <DropdownMenuLabel className="font-bold text-base">
                                                {session?.user?.name}
                                            </DropdownMenuLabel>

                                            <DropdownMenuLabel className="text-gray-500 font-normal text-xs">
                                                {session?.user?.email}
                                            </DropdownMenuLabel>

                                        </DropdownMenuGroup>

                                        <DropdownMenuSeparator />

                                        <DropdownMenuGroup>

                                            <Link href="/dashboard">
                                                <DropdownMenuLabel className="font-bold text-base">
                                                    Dashboard
                                                </DropdownMenuLabel>
                                            </Link>

                                        </DropdownMenuGroup>                                 

                                        <DropdownMenuGroup>

                                            <Link href="/profile">
                                                <DropdownMenuLabel className="font-bold text-base">
                                                    Profile
                                                </DropdownMenuLabel>
                                            </Link>

                                        </DropdownMenuGroup>

                                        <DropdownMenuSeparator />

                                        <DropdownMenuGroup>
                                            <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer text-base flex items-center">
                                                <MdLogout /> Log out
                                            </DropdownMenuItem>
                                        </DropdownMenuGroup>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                                :
                                <div className="hidden lg:flex items-center gap-4">
                                    <Link
                                        href="/login"
                                        className="px-5 py-2.5 font-semibold text-purple-700 hover:text-purple-900 transition"
                                    >
                                        Sign In
                                    </Link>

                                    <Link
                                        href="/signup"
                                        className="px-6 py-2.5 rounded-lg bg-purple-700 text-white font-semibold hover:bg-purple-800 transition shadow-md shadow-purple-200"
                                    >
                                        Sign Up
                                    </Link>
                                </div>
                        }
                    </div>


                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="lg:hidden text-purple-700 p-2"
                        aria-label="Toggle navigation menu"
                        aria-expanded={isOpen}
                    >
                        {isOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>

                {/* Mobile & Tablet Menu */}
                {isOpen && (
                    <div className="lg:hidden border-t border-purple-100 py-5 space-y-4">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                onClick={() => setIsOpen(false)}
                                className="block text-gray-700 font-medium hover:text-purple-700 py-2"
                            >
                                {link.name}
                            </Link>
                        ))}

                        <div>
                            {
                                session?.user ?

                                    <DropdownMenu>
                                        <DropdownMenuTrigger render={
                                            <Button variant="ghost" className="rounded-full p-1">
                                                <Avatar>
                                                    <AvatarImage
                                                        src={session?.user.image || ''}
                                                        alt="profileimage"
                                                        className="grayscale"
                                                    />
                                                    <AvatarFallback>
                                                        {session?.user?.name?.charAt(0)?.toUpperCase() || "U"}
                                                    </AvatarFallback>
                                                    <AvatarBadge className="bg-green-600 dark:bg-green-800" />
                                                </Avatar>
                                            </Button>
                                        } />

                                        <DropdownMenuContent className="w-64 bg-white text-black" align="end">

                                            <DropdownMenuGroup>
                                                <DropdownMenuLabel className="font-bold text-base">
                                                    {session?.user?.name}
                                                </DropdownMenuLabel>

                                                <DropdownMenuLabel className="text-gray-500 font-normal text-xs">
                                                    {session?.user?.email}
                                                </DropdownMenuLabel>

                                            </DropdownMenuGroup>

                                            <DropdownMenuSeparator />

                                            <DropdownMenuGroup>

                                                <Link href="/dashboard">
                                                    <DropdownMenuLabel className="font-bold text-base">
                                                        Dashboard
                                                    </DropdownMenuLabel>
                                                </Link>

                                            </DropdownMenuGroup>

                                            <DropdownMenuGroup>

                                                <Link href="/profile">
                                                    <DropdownMenuLabel className="font-bold text-base">
                                                        Profile
                                                    </DropdownMenuLabel>
                                                </Link>

                                            </DropdownMenuGroup>

                                            <DropdownMenuSeparator />

                                            <DropdownMenuGroup>
                                                <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer text-base flex items-center">
                                                    <MdLogout /> Log out
                                                </DropdownMenuItem>
                                            </DropdownMenuGroup>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                    :
                                    <div className="flex flex-col sm:flex-row gap-3 pt-3">
                                        <Link
                                            href="/login"
                                            onClick={() => setIsOpen(false)}
                                            className="text-center px-5 py-3 rounded-lg border border-purple-700 text-purple-700 font-semibold hover:bg-purple-50"
                                        >
                                            Sign In
                                        </Link>

                                        <Link
                                            href="/signup"
                                            onClick={() => setIsOpen(false)}
                                            className="text-center px-5 py-3 rounded-lg bg-purple-700 text-white font-semibold hover:bg-purple-800"
                                        >
                                            Sign Up
                                        </Link>
                                    </div>
                            }
                        </div>

                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
