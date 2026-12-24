
// "use client";

// import { useState } from "react";
// import { authClient } from "@/src/lib/auth-client";
// import {
//     UserRound,
//     Mail,
//     Phone,
//     MapPin,
//     Camera,
//     FileText,
//     ShieldCheck,
//     Pencil,
//     X,
//     Save,
//     User,
// } from "lucide-react";
// import toast from "react-hot-toast";
// import Image from "next/image";

// export default function ProfilePage() {
//     const { data: session } = authClient.useSession();
//     const [isEditOpen, setIsEditOpen] = useState(false);

//     // Profile Image States
//     const [image, setImage] = useState<File | null>(null);
//     const [preview, setPreview] = useState("");


//     //Select Profile Image
//     const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//         const file = e.target.files?.[0];

//         if (!file) return;

//         if (!file.type.startsWith("image/")) {
//             toast.error("Please select a valid image");
//             return;
//         }

//         if (file.size > 5 * 1024 * 1024) {
//             toast.error("Image size must be less than 5MB");
//             return;
//         }

//         setImage(file);
//         setPreview(URL.createObjectURL(file));
//     };

//     // Remove Selected Image
//     const removeImage = () => {
//         if (preview) {
//             URL.revokeObjectURL(preview);
//         }

//         setImage(null);
//         setPreview("");
//     };

//     // Upload Image to ImgBB
//     const uploadImage = async (): Promise<string> => {
//         if (!image) return "";

//         const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

//         if (!apiKey) {
//             throw new Error("ImgBB API key is missing");
//         }

//         const formData = new FormData();
//         formData.append("image", image);

//         const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`,
//             {
//                 method: "POST",
//                 body: formData,
//             }
//         );

//         const result = await response.json();

//         if (!response.ok || !result.success) {
//             throw new Error(
//                 result.error?.message || "Image upload failed"
//             );
//         }

//         return result.data.url;
//     };

//     const handleUpdateprofile = async (e: React.FormEvent<HTMLFormElement>) => {

//         e.preventDefault()
//         const formData = new FormData(e.currentTarget)
//         const user = Object.fromEntries(formData.entries())
//         //console.log(userData)
//         let imageUrl = "";
//         try {
//             if (image) {
//                 imageUrl = await uploadImage();
//             }

//             await authClient.updateUser({
//                 ...user,
//                 image: imageUrl || undefined,
//             })
//             toast.success('Data update Successfully')
//             setIsEditOpen(false)
//         }
//         catch (error) {
//             console.error(error);
//             toast.error(error instanceof Error
//                 ? error.message
//                 : "Something went wrong!"
//             );
//         }
//     }


//     return (
//         <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
//             <div className="mx-auto max-w-5xl">

//                 {/* Header */}
//                 <div className="mb-8">
//                     <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
//                         My Profile
//                     </h1>
//                     <p className="mt-2 text-sm text-gray-500">
//                         Manage your personal information and profile details.
//                     </p>
//                 </div>

//                 {/* Profile Card */}
//                 <div className="overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm">

//                     {/* Banner */}
//                     <div className="h-36 bg-linear-to-r from-purple-700 via-purple-600 to-violet-500 sm:h-48" />

//                     <div className="px-5 pb-7 sm:px-8">

//                         {/* Profile Image & User Info */}
//                         <div className="flex flex-col gap-5 sm:flex-row sm:items-end">

//                             <div className="relative -mt-14 flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-purple-100 text-purple-600 shadow-md sm:-mt-16 sm:h-32 sm:w-32">

//                                 {session?.user.image ? (
//                                     <Image
//                                         src={session?.user.image}
//                                         alt="Profile Image"
//                                         width={300}
//                                         height={300}
//                                         className="h-full w-full object-cover"
//                                     />
//                                 ) : (
//                                     <UserRound size={58} strokeWidth={1.5} />
//                                 )}

//                                 <button
//                                     type="button"
//                                     aria-label="Upload profile image"
//                                     className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-purple-600 text-white shadow-md transition hover:bg-purple-700"
//                                 >
//                                     <Camera size={16} />
//                                 </button>
//                             </div>

//                             <div className="flex-1">
//                                 <div className="flex flex-wrap items-center gap-3">
//                                     <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
//                                         {session?.user.name || "user name"}
//                                     </h2>

//                                     <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-[10px] font-semibold capitalize text-purple-700 shadow-sm">
//                                         <ShieldCheck size={12} />
//                                         {(session?.user as { role?: string })?.role || "User"}
//                                     </span>
//                                 </div>
//                                 <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
//                                     <Mail size={15} />
//                                     {session?.user.email}
//                                 </p>
//                             </div>

//                             <div className="mb-1 flex items-center gap-2 self-start rounded-full bg-purple-50 px-4 py-2 text-sm font-medium text-purple-700 sm:self-auto">
//                                 <ShieldCheck size={17} />
//                                 Account Profile
//                             </div>
//                         </div>

//                         <div className="my-8 border-t border-gray-100" />

//                         {/* Personal Information */}
//                         <div>
//                             <div className="mb-6">
//                                 <h3 className="text-lg font-bold text-gray-900">
//                                     Personal Information
//                                 </h3>
//                                 <p className="mt-1 text-sm text-gray-500">
//                                     Your personal and contact information.
//                                 </p>
//                             </div>

//                             <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

//                                 <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
//                                     <div className="mb-3 flex items-center gap-2 text-purple-600">
//                                         <UserRound size={18} />
//                                         <span className="text-sm font-semibold">Full Name</span>
//                                     </div>
//                                     <p className="font-medium text-gray-800">
//                                         {session?.user.name || "user name"}
//                                     </p>
//                                 </div>

//                                 <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
//                                     <div className="mb-3 flex items-center gap-2 text-purple-600">
//                                         <Mail size={18} />
//                                         <span className="text-sm font-semibold">Email Address</span>
//                                     </div>
//                                     <p className="break-all font-medium text-gray-800">
//                                         {session?.user.email}
//                                     </p>
//                                 </div>

//                                 <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
//                                     <div className="mb-3 flex items-center gap-2 text-purple-600">
//                                         <Phone size={18} />
//                                         <span className="text-sm font-semibold">Phone Number</span>
//                                     </div>
//                                     <p className="font-medium text-gray-400">
//                                         Not provided yet
//                                     </p>
//                                 </div>

//                                 <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
//                                     <div className="mb-3 flex items-center gap-2 text-purple-600">
//                                         <MapPin size={18} />
//                                         <span className="text-sm font-semibold">Address</span>
//                                     </div>
//                                     <p className="font-medium text-gray-400">
//                                         Not provided yet
//                                     </p>
//                                 </div>
//                             </div>
//                         </div>

//                         {/* About */}
//                         <div className="mt-8">
//                             <div className="mb-4 flex items-center gap-2">
//                                 <FileText size={19} className="text-purple-600" />
//                                 <h3 className="text-lg font-bold text-gray-900">
//                                     About Me
//                                 </h3>
//                             </div>

//                             <div className="rounded-xl border border-gray-100 bg-gray-50 p-5">
//                                 <p className="text-sm leading-7 text-gray-500">
//                                     No personal description has been added yet.
//                                     Your personal introduction will appear here.
//                                 </p>
//                             </div>
//                         </div>

//                         {/* Edit Button */}
//                         <div className="mt-8 flex justify-end">
//                             <button
//                                 type="button"
//                                 onClick={() => setIsEditOpen(true)}
//                                 className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
//                             >
//                                 <Pencil size={16} />
//                                 Edit Profile
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* Edit Profile Dialog */}
//             {isEditOpen && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">

//                     <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">

//                         {/* Dialog Header */}
//                         <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white p-5">
//                             <div>
//                                 <h2 className="text-xl font-bold text-gray-900">
//                                     Edit Profile
//                                 </h2>
//                                 <p className="mt-1 text-sm text-gray-500">
//                                     Update your personal information
//                                 </p>
//                             </div>

//                             <button
//                                 type="button"
//                                 onClick={() => setIsEditOpen(false)}
//                                 className="rounded-full bg-gray-100 p-2 text-gray-600 transition hover:bg-purple-100 hover:text-purple-600"
//                             >
//                                 <X size={20} />
//                             </button>
//                         </div>

//                         {/* Dialog Form */}
//                         <form
//                             onSubmit={handleUpdateprofile}
//                             className="space-y-4 p-6"
//                         >

//                             {/* Profile Image */}
//                             <div className="flex flex-col items-center">
//                                 <div className="relative">
//                                     <div className="w-28 h-28 rounded-full border-4 border-purple-100 bg-purple-50 flex items-center justify-center overflow-hidden">
//                                         {preview ? (
//                                             <Image
//                                                 src={preview}
//                                                 alt="Profile Preview"
//                                                 width={300}
//                                                 height={300}
//                                                 className="w-full h-full object-cover"
//                                             />
//                                         ) : (
//                                             <User size={48} className="text-purple-300" />
//                                         )}
//                                     </div>

//                                     <label
//                                         htmlFor="profileImage"
//                                         className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center cursor-pointer shadow-lg transition"
//                                     >
//                                         <Camera size={18} />
//                                     </label>

//                                     {preview && (
//                                         <button
//                                             type="button"
//                                             onClick={removeImage}
//                                             className="absolute -top-1 -right-1 w-7 h-7 bg-gray-800 text-white rounded-full flex items-center justify-center hover:bg-purple-600"
//                                         >
//                                             <X size={15} />
//                                         </button>
//                                     )}
//                                 </div>

//                                 <input
//                                     id="profileImage"
//                                     type="file"
//                                     accept="image/*"
//                                     onChange={handleImageChange}
//                                     className="hidden"
//                                 />

//                                 <p className="mt-2 text-sm font-medium text-purple-600">
//                                     Change Profile Picture
//                                 </p>
//                             </div>

//                             {/* Name */}
//                             <div>
//                                 <label className="mb-2 block text-sm font-semibold text-gray-700">
//                                     Full Name
//                                 </label>
//                                 <div className="relative">
//                                     <UserRound className="absolute left-3 top-3.5 text-purple-500" size={19} />
//                                     <input
//                                         type="text"
//                                         name="name"
//                                         placeholder="Enter your full name"
//                                         className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
//                                     />
//                                 </div>
//                             </div>

//                             {/* Phone */}
//                             <div>
//                                 <label className="mb-2 block text-sm font-semibold text-gray-700">
//                                     Phone Number
//                                 </label>
//                                 <div className="relative">
//                                     <Phone className="absolute left-3 top-3.5 text-purple-500" size={19} />
//                                     <input
//                                         type="tel"
//                                         name="number"
//                                         placeholder="Enter your phone number"
//                                         className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
//                                     />
//                                 </div>
//                             </div>

//                             {/* Address */}
//                             <div>
//                                 <label className="mb-2 block text-sm font-semibold text-gray-700">
//                                     Address
//                                 </label>
//                                 <div className="relative">
//                                     <MapPin className="absolute left-3 top-3.5 text-purple-500" size={19} />
//                                     <input
//                                         type="text"
//                                         name="address"
//                                         placeholder="Enter your address"
//                                         className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
//                                     />
//                                 </div>
//                             </div>

//                             {/* About Me */}
//                             <div>
//                                 <label className="mb-2 block text-sm font-semibold text-gray-700">
//                                     About Me
//                                 </label>
//                                 <div className="relative">
//                                     <FileText className="absolute left-3 top-3.5 text-purple-500" size={19} />
//                                     <textarea
//                                         rows={4}
//                                         name="description"
//                                         placeholder="Write something about yourself..."
//                                         className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
//                                     />
//                                 </div>
//                             </div>

//                             {/* Dialog Buttons */}
//                             <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
//                                 <button
//                                     type="button"
//                                     onClick={() => setIsEditOpen(false)}
//                                     className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
//                                 >
//                                     Cancel
//                                 </button>

//                                 <button
//                                     type="submit"
//                                     className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
//                                 >
//                                     <Save size={18} />
//                                     Save Changes
//                                 </button>
//                             </div>

//                         </form>
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// }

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
import type { ReactNode } from "react";
import toast from "react-hot-toast";
import Image from "next/image";

type ProfileField = "name" | "number" | "address" | "description";

export default function ProfilePage() {
    const { data: session } = authClient.useSession();

    const profile = session?.user as {
        name?: string;
        email?: string;
        image?: string;
        role?: string;
        number?: string;
        address?: string;
        description?: string;
    } | undefined;

    const [editingField, setEditingField] = useState<ProfileField | null>(null);
    const [draft, setDraft] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const [preview, setPreview] = useState("");
    const [isImageUploading, setIsImageUploading] = useState(false);

    // Upload image to ImgBB
    const uploadImage = async (file: File): Promise<string> => {
        const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

        if (!apiKey) {
            throw new Error("ImgBB API key is missing");
        }

        const formData = new FormData();
        formData.append("image", file);

        const response = await fetch(
            `https://api.imgbb.com/1/upload?key=${apiKey}`,
            {
                method: "POST",
                body: formData,
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.error?.message || "Image upload failed"
            );
        }

        return result.data.url;
    };

    // Profile image update
    const handleImageChange = async (   e: React.ChangeEvent<HTMLInputElement> ) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select a valid image");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5MB");
            e.target.value = "";
            return;
        }

        const localPreview = URL.createObjectURL(file);
        setPreview(localPreview);
        setIsImageUploading(true);

        try {
            const imageUrl = await uploadImage(file);

            await authClient.updateUser({
                image: imageUrl,
            });

            setPreview("");
            URL.revokeObjectURL(localPreview);

            toast.success("Profile picture updated successfully");
        } catch (error) {
            URL.revokeObjectURL(localPreview);
            setPreview("");

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Image upload failed"
            );
        } finally {
            setIsImageUploading(false);
            e.target.value = "";
        }
    };

    // Individual field update
    const handleUpdateProfile = async (    field: ProfileField,   e: React.FormEvent<HTMLFormElement> ) => {
        e.preventDefault();

        if (!draft.trim()) {
            toast.error("This field cannot be empty");
            return;
        }

        setIsSaving(true);

        try {
            const updateData = {
                [field]: draft.trim(),
            };

            await authClient.updateUser(
                updateData as Parameters<typeof authClient.updateUser>[0]
            );

            toast.success("Profile updated successfully");

            setEditingField(null);
            setDraft("");
        } catch (error) {
            console.error(error);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong!"
            );
        } finally {
            setIsSaving(false);
        }
    };

    // Cancel editing
    const handleCancel = () => {
        setEditingField(null);
        setDraft("");
    };

    // Reusable editable field
    const renderEditableField = (
        label: string,
        field: ProfileField,
        value: string,
        icon: ReactNode,
        multiline = false
    ) => (
        <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-purple-600">
                    {icon}
                    <span className="text-sm font-semibold">{label}</span>
                </div>

                <button
                    type="button"
                    disabled={isSaving || isImageUploading}
                    onClick={() => {
                        setEditingField(field);
                        setDraft(value === "Not provided yet" ? "" : value);
                    }}
                    className="rounded-lg p-2 text-purple-600 transition hover:bg-purple-100"
                    aria-label={`Edit ${label}`}
                >
                    <Pencil size={16} />
                </button>
            </div>

            {editingField === field ? (
                <form
                    onSubmit={(e) => handleUpdateProfile(field, e)}
                    className="space-y-3"
                >
                    {multiline ? (
                        <textarea
                            autoFocus
                            rows={4}
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            placeholder={`Enter your ${label.toLowerCase()}`}
                            className="w-full resize-none rounded-lg border border-purple-200 bg-white p-3 text-sm text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                        />
                    ) : (
                        <input
                            autoFocus
                            type={field === "number" ? "tel" : "text"}
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            placeholder={`Enter your ${label.toLowerCase()}`}
                            className="w-full rounded-lg border border-purple-200 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                        />
                    )}

                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={isSaving}
                            className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-100"
                        >
                            <X size={14} />
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isSaving}
                            className="flex items-center gap-1 rounded-lg bg-purple-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-purple-700 disabled:opacity-50"
                        >
                            <Save size={14} />
                            {isSaving ? "Saving..." : "Save"}
                        </button>
                    </div>
                </form>
            ) : (
                <p className={`font-medium ${value === "Not provided yet"
                        ? "text-gray-400"
                        : "text-gray-800"
                    } ${multiline ? "text-sm leading-7 whitespace-pre-wrap" : "wrap-break-words"}`}>
                    {value}
                </p>
            )}
        </div>
    );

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

                            {/* Profile Image */}
                            <div className="relative -mt-14 flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-purple-100 text-purple-600 shadow-md sm:-mt-16 sm:h-32 sm:w-32">

                                {preview || profile?.image ? (
                                    <Image
                                        src={preview || profile!.image!}
                                        alt="Profile Image"
                                        width={300}
                                        height={300}
                                        unoptimized={!!preview}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <UserRound size={58} strokeWidth={1.5} />
                                )}

                                <label
                                    htmlFor="profileImage"
                                    className={`absolute bottom-1 right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-purple-600 text-white shadow-md transition hover:bg-purple-700 ${isImageUploading ? "opacity-60 pointer-events-none" : ""
                                        }`}
                                >
                                    <Camera size={16} />
                                </label>

                                <input
                                    id="profileImage"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    disabled={isImageUploading}
                                    className="hidden"
                                />
                            </div>

                            {/* User Info */}
                            <div className="flex-1">
                                <div className="flex flex-wrap items-center gap-3">
                                    <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
                                        {profile?.name || "User Name"}
                                    </h2>

                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-[10px] font-semibold capitalize text-purple-700 shadow-sm">
                                        <ShieldCheck size={12} />
                                        {profile?.role || "User"}
                                    </span>
                                </div>

                                <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                                    <Mail size={15} />
                                    {profile?.email}
                                </p>

                                {isImageUploading && (
                                    <p className="mt-2 text-xs font-medium text-purple-600">
                                        Uploading profile picture...
                                    </p>
                                )}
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
                                    Update each information individually.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                {/* Full Name */}
                                {renderEditableField(
                                    "Full Name",
                                    "name",
                                    profile?.name || "Not provided yet",
                                    <UserRound size={18} />
                                )}

                                {/* Email */}
                                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                                    <div className="mb-3 flex items-center gap-2 text-purple-600">
                                        <Mail size={18} />
                                        <span className="text-sm font-semibold">
                                            Email Address
                                        </span>
                                    </div>
                                    <p className="break-all font-medium text-gray-800">
                                        {profile?.email || "Not provided yet"}
                                    </p>
                                </div>

                                {/* Phone */}
                                {renderEditableField(
                                    "Phone Number",
                                    "number",
                                    profile?.number || "Not provided yet",
                                    <Phone size={18} />
                                )}

                                {/* Address */}
                                {renderEditableField(
                                    "Address",
                                    "address",
                                    profile?.address || "Not provided yet",
                                    <MapPin size={18} />
                                )}

                            </div>
                        </div>

                        {/* About Me */}
                        <div className="mt-8">
                            <div className="mb-4 flex items-center gap-2">
                                <FileText size={19} className="text-purple-600" />
                                <h3 className="text-lg font-bold text-gray-900">
                                    About Me
                                </h3>
                            </div>

                            {renderEditableField(
                                "About Me",
                                "description",
                                profile?.description || "Not provided yet",
                                <FileText size={18} />,
                                true
                            )}
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}