
"use client";

import { useState } from "react";
import { authClient } from "@/src/lib/auth-client";
import {
    UserRound,
    Mail,
    Phone,
    MapPin,
    Camera,
    FileText,
    ShieldCheck,
    Pencil,
    X,
    Save,
} from "lucide-react";

export default function ProfilePage() {
    const { data: session } = authClient.useSession();
    const [isEditOpen, setIsEditOpen] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                        My Profile
                    </h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Manage your personal information and profile details.
                    </p>
                </div>

                {/* Profile Card */}
                <div className="overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm">

                    {/* Banner */}
                    <div className="h-36 bg-linear-to-r from-purple-700 via-purple-600 to-violet-500 sm:h-48" />

                    <div className="px-5 pb-7 sm:px-8">

                        {/* Profile Image & User Info */}
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-end">

                            <div className="-mt-14 flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-purple-100 text-purple-600 shadow-md sm:-mt-16 sm:h-32 sm:w-32">
                                <UserRound size={58} strokeWidth={1.5} />

                                <button
                                    type="button"
                                    aria-label="Upload profile image"
                                    className="absolute ml-24 mt-20 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-purple-600 text-white shadow-md transition hover:bg-purple-700 sm:ml-28 sm:mt-24"
                                >
                                    <Camera size={16} />
                                </button>
                            </div>

                            <div className="flex-1">
                                <div className="flex flex-wrap items-center gap-3">
                                    <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
                                        {session?.user.name}
                                    </h2>

                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-[10px] font-semibold capitalize text-purple-700 shadow-sm">
                                        <ShieldCheck size={12} />
                                        {(session?.user as { role?: string })?.role || "User"}
                                    </span>
                                </div>
                                <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                                    <Mail size={15} />
                                    {session?.user.email}
                                </p>
                            </div>

                            <div className="mb-1 flex items-center gap-2 self-start rounded-full bg-purple-50 px-4 py-2 text-sm font-medium text-purple-700 sm:self-auto">
                                <ShieldCheck size={17} />
                                Account Profile
                            </div>
                        </div>

                        <div className="my-8 border-t border-gray-100" />

                        {/* Personal Information */}
                        <div>
                            <div className="mb-6">
                                <h3 className="text-lg font-bold text-gray-900">
                                    Personal Information
                                </h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Your personal and contact information.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                                    <div className="mb-3 flex items-center gap-2 text-purple-600">
                                        <UserRound size={18} />
                                        <span className="text-sm font-semibold">Full Name</span>
                                    </div>
                                    <p className="font-medium text-gray-800">
                                        {session?.user.name}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                                    <div className="mb-3 flex items-center gap-2 text-purple-600">
                                        <Mail size={18} />
                                        <span className="text-sm font-semibold">Email Address</span>
                                    </div>
                                    <p className="break-all font-medium text-gray-800">
                                        {session?.user.email}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                                    <div className="mb-3 flex items-center gap-2 text-purple-600">
                                        <Phone size={18} />
                                        <span className="text-sm font-semibold">Phone Number</span>
                                    </div>
                                    <p className="font-medium text-gray-400">
                                        Not provided yet
                                    </p>
                                </div>

                                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                                    <div className="mb-3 flex items-center gap-2 text-purple-600">
                                        <MapPin size={18} />
                                        <span className="text-sm font-semibold">Address</span>
                                    </div>
                                    <p className="font-medium text-gray-400">
                                        Not provided yet
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* About */}
                        <div className="mt-8">
                            <div className="mb-4 flex items-center gap-2">
                                <FileText size={19} className="text-purple-600" />
                                <h3 className="text-lg font-bold text-gray-900">
                                    About Me
                                </h3>
                            </div>

                            <div className="rounded-xl border border-gray-100 bg-gray-50 p-5">
                                <p className="text-sm leading-7 text-gray-500">
                                    No personal description has been added yet.
                                    Your personal introduction will appear here.
                                </p>
                            </div>
                        </div>

                        {/* Edit Button */}
                        <div className="mt-8 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setIsEditOpen(true)}
                                className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
                            >
                                <Pencil size={16} />
                                Edit Profile
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Profile Dialog */}
            {isEditOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">

                    <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">

                        {/* Dialog Header */}
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white p-5">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">
                                    Edit Profile
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Update your personal information
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsEditOpen(false)}
                                className="rounded-full bg-gray-100 p-2 text-gray-600 transition hover:bg-purple-100 hover:text-purple-600"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Dialog Form */}
                        <form
                            onSubmit={(e) => e.preventDefault()}
                            className="space-y-5 p-6"
                        >

                            {/* Profile Image */}
                            <div className="flex flex-col items-center">
                                <div className="relative">
                                    <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-purple-100 bg-purple-50 text-purple-600">
                                        <UserRound size={48} />
                                    </div>

                                    <button
                                        type="button"
                                        className="absolute bottom-0 right-0 rounded-full bg-purple-600 p-2 text-white shadow-md hover:bg-purple-700"
                                    >
                                        <Camera size={17} />
                                    </button>
                                </div>

                                <p className="mt-2 text-sm font-medium text-purple-600">
                                    Change Profile Picture
                                </p>
                            </div>

                            {/* Name */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Full Name
                                </label>
                                <div className="relative">
                                    <UserRound className="absolute left-3 top-3.5 text-purple-500" size={19} />
                                    <input
                                        type="text"
                                        name="name"
                                        placeholder="Enter your full name"
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                                    />
                                </div>
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Phone Number
                                </label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-3.5 text-purple-500" size={19} />
                                    <input
                                        type="tel"
                                        name="number"
                                        placeholder="Enter your phone number"
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                                    />
                                </div>
                            </div>

                            {/* Address */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Address
                                </label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-3.5 text-purple-500" size={19} />
                                    <input
                                        type="text"
                                        name="address"
                                        placeholder="Enter your address"
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                                    />
                                </div>
                            </div>

                            {/* About Me */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    About Me
                                </label>
                                <div className="relative">
                                    <FileText className="absolute left-3 top-3.5 text-purple-500" size={19} />
                                    <textarea
                                        rows={4}
                                        name="description"
                                        placeholder="Write something about yourself..."
                                        className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                                    />
                                </div>
                            </div>

                            {/* Dialog Buttons */}
                            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setIsEditOpen(false)}
                                    className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    onClick={() => setIsEditOpen(false)}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
                                >
                                    <Save size={18} />
                                    Save Changes
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
