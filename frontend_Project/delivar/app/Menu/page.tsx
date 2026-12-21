"use client";

import { useEffect, useMemo, useRef, useState, DragEvent, ChangeEvent } from "react";
import Image from "next/image";
import Header from "../components/header";
import Footer from "../components/footer";
import { getFoodListUrl, getUploadFoodUrl } from "../lib/food-api";

interface FoodItem {
    fid: number;
    FoodName: string;
    FoodPrice: string;
    FoodImg: string;
}

export default function MenuManage() {
    const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
    const [foodListError, setFoodListError] = useState("");
    const [FoodName, setFoodName] = useState("");
    const [FoodPrice, setFoodPrice] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Image states
    const [FoodImg, setFoodImg] = useState<File | null>(null);
    const [fileError, setFileError] = useState("");
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const API_URL = getFoodListUrl();
    const UPLOAD_URL = getUploadFoodUrl();

    const MAX_FILE_SIZE = 15 * 1024 * 1024;

    useEffect(() => {
        fetch(API_URL)
            .then((res) => {
                if (!res.ok) throw new Error(`Food API returned HTTP ${res.status}`);
                return res.json();
            })
            .then((data: unknown) => {
                if (!Array.isArray(data)) {
                    throw new Error("Food API returned an invalid response");
                }
                setFoodItems(data);
            })
            .catch((err: unknown) => {
                console.error("Error fetching data:", err);
                setFoodListError(err instanceof Error ? err.message : "Could not load food items");
            });
    }, [API_URL]);

    const previewUrl = useMemo(
        () => (FoodImg ? URL.createObjectURL(FoodImg) : null),
        [FoodImg]
    );

    useEffect(() => {
        if (!previewUrl) return;
        return () => URL.revokeObjectURL(previewUrl);
    }, [previewUrl]);

    useEffect(() => {
        const prevent = (e: globalThis.DragEvent) => e.preventDefault();
        window.addEventListener("dragover", prevent);
        window.addEventListener("drop", prevent);
        return () => {
            window.removeEventListener("dragover", prevent);
            window.removeEventListener("drop", prevent);
        };
    }, []);

    const clearSelectedImage = () => {
        setFoodImg(null);
        setFileError("");
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const selectPngFile = (file: File) => {
        setFileError("");
        const isPng = file.type === "image/png" || file.name.toLowerCase().endsWith(".png");
        if (!isPng) {
            setFileError(`Only .png files are allowed. You selected: ${file.name}`);
            return;
        }
        if (file.size > MAX_FILE_SIZE) {
            setFileError(`File is too large (${(file.size / (1024 * 1024)).toFixed(2)} MB). Max size is 15 MB.`);
            return;
        }
        setFoodImg(file);
    };



    // --- Drag and Drop Handlers ---
    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setIsDragging(false);
        }
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            selectPngFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            selectPngFile(e.target.files[0]);
        }
    };

    const handleAddFood = async () => {
        const trimmedName = FoodName.trim();
        const trimmedPrice = FoodPrice.trim();
        if (!trimmedName || !trimmedPrice) return alert("ກະລຸນາປ້ອນຂໍ້ມູນທັງໝົດ");

        setIsSubmitting(true);
        try {
            let imagePath = "";

            if (FoodImg) {
                const formData = new FormData();
                formData.append("FoodImg", FoodImg);
                formData.append("name", trimmedName);

                const uploadRes = await fetch(UPLOAD_URL, {
                    method: "POST",
                    body: formData,
                });

                const uploadData = await uploadRes.json().catch(() => ({}));
                if (!uploadRes.ok) {
                    return alert(uploadData.error || "Failed to upload image");
                }

                if (typeof uploadData.path === "string" && uploadData.path.length > 0) {
                    imagePath = uploadData.path.startsWith("/")
                        ? uploadData.path
                        : `/${uploadData.path}`;
                }
            }

            const res = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    FoodName: trimmedName,
                    FoodPrice: trimmedPrice,
                    FoodImg: imagePath,
                }),
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                return alert(errorData.error || "Failed to add food");
            }

            const newFood = await res.json();
            setFoodItems((prev) => [...prev, newFood]);

            setFoodName("");
            setFoodPrice("");
            clearSelectedImage();
        } catch (error) {
            console.error("Error adding food:", error);
            alert("ເກີດຂໍ້ຜິດພາດໃນການເພີ່ມເມນູ (Error adding food)");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteFood = async (id: number | string) => {
        if (!window.confirm("ທ່ານຕ້ອງການລຶບເມນູນີ້ແທ້ບໍ່? (Are you sure you want to delete this?)")) {
            return;
        }

        try {
            const res = await fetch(`${API_URL}/${id}`, {
                method: "DELETE",
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                return alert(errorData.error || "Failed to delete food");
            }

            // Remove the deleted item from the state instantly
            setFoodItems((prev) => prev.filter((item) => item.fid !== id));
        } catch (error) {
            console.error("Error deleting food:", error);
            alert("ເກີດຂໍ້ຜິດພາດໃນການລຶບ (Error deleting food)");
        }
    };

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow px-6 pb-8">
                <h1 className="text-3xl font-bold mb-6 mt-4 py-2">ຈັດການເມນູອາຫານ</h1>

                {/* --- Drag & Drop Upload Zone --- */}
                <div
                    role="button"
                    tabIndex={0}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            fileInputRef.current?.click();
                        }
                    }}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`mb-2 border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                        isDragging ? "border-blue-500 bg-blue-50" : "border-gray-400 bg-gray-50 hover:bg-gray-100"
                    }`}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".png,image/png"
                        className="hidden"
                        onChange={handleFileChange}
                    />
                    {!FoodImg || !previewUrl ? (
                        <div className="flex flex-col items-center text-center pointer-events-none">
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">
                                {isDragging ? "Drop your PNG here!" : "Drag & Drop PNG Pictures Only"}
                            </h2>
                            <p className="text-gray-500 text-sm mb-4">Only .png files (max 15 MB)</p>

                            <span className="text-gray-400 text-sm mb-4">— or —</span>

                            <span className="bg-blue-600 text-white px-6 py-2 rounded-lg shadow font-medium">
                                Choose from Computer
                            </span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-4 w-full max-w-md">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={previewUrl}
                                alt={FoodImg.name}
                                className="w-20 h-20 object-cover rounded-lg border border-gray-300 bg-white shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                                <p className="font-semibold text-gray-800 truncate">
                                    {FoodImg.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                    {(FoodImg.size / (1024 * 1024)).toFixed(2)} MB · Ready to upload
                                </p>
                                <div className="mt-2 flex gap-3 text-sm">
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            fileInputRef.current?.click();
                                        }}
                                        className="text-blue-600 hover:underline font-medium"
                                    >
                                        Change
                                    </button>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            clearSelectedImage();
                                        }}
                                        className="text-red-600 hover:underline font-medium"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                {fileError && (
                    <p role="alert" className="mb-4 text-sm text-red-600 font-medium">{fileError}</p>
                )}    
                <div className="mt-4 mb-6 flex gap-4">
                    <input
                        type="text"
                        placeholder="ຊື່ອາຫານ (Food Name)"
                        className="border border-gray-300 p-2 rounded w-full max-w-xs"
                        value={FoodName}
                        onChange={(e) => setFoodName(e.target.value)}
                    />
                    <input
                        type="text"
                        placeholder="ລາຄາ (Price)"
                        className="border border-gray-300 p-2 rounded w-full max-w-xs"
                        value={FoodPrice}
                        onChange={(e) => setFoodPrice(e.target.value)}
                    />
                    <button
                        onClick={handleAddFood}
                        disabled={isSubmitting}
                        className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 disabled:opacity-50 font-bold whitespace-nowrap"
                    >
                        {isSubmitting ? "ກຳລັງເພີ່ມ..." : "ເພີ່ມເມນູ"}
                    </button>
                </div>

                <table className="min-w-full bg-white border border-gray-200 mb-8">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="py-2 px-4 border-b text-left">ຊື່ອາຫານ</th>
                            <th className="py-2 px-4 border-b text-left">ລາຄາ</th>
                            <th className="py-2 px-4 border-b text-left">ຮູບພາບ (Image)</th>
                            <th className="py-2 px-4 border-b text-center">ຈັດການ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {foodListError && (
                            <tr>
                                <td role="alert" colSpan={4} className="py-4 text-center text-red-600">
                                    Could not load the menu. Check that the food API is running and reachable.
                                    {" "}{foodListError}
                                </td>
                            </tr>
                        )}
                        {foodItems.map((item) => {
                            const imageSrc = item.FoodImg
                                ? item.FoodImg.startsWith("/")
                                    ? item.FoodImg
                                    : `/${item.FoodImg}`
                                : "";

                            return (
                                <tr key={item.fid} className="hover:bg-gray-50">
                                    <td className="py-2 px-4 border-b">{item.FoodName}</td>
                                    <td className="py-2 px-4 border-b">{item.FoodPrice} LAK</td>
                                    <td className="py-2 px-4 border-b text-gray-500">
                                        {imageSrc ? (
                                            <div className="flex items-center gap-3">
                                                <Image
                                                    src={imageSrc}
                                                    alt={item.FoodName}
                                                    width={48}
                                                    height={48}
                                                    unoptimized
                                                    className="w-12 h-12 object-cover rounded border border-gray-200"
                                                />
                                                <span className="text-xs break-all">{item.FoodImg}</span>
                                            </div>
                                        ) : (
                                            "-"
                                        )}
                                    </td>
                                    <td className="py-2 px-4 border-b text-center">
                                        <button
                                            onClick={() => handleDeleteFood(item.fid)}
                                            className="bg-red-500 text-white px-4 py-1 rounded hover:bg-red-600 text-sm font-semibold transition"
                                        >
                                            ລຶບ
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </main>
            <Footer />
        </div>
    );
}