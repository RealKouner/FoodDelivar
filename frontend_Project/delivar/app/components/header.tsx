'use client'

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation"; // FIXED: Changed from "next/router" to "next/navigation"

interface Admin {
    AdminName : string
    Role : string
}

export default function Header() {
    const [isOpen, setIsOpen] = useState(false);
    const [Authen, setAuthen] = useState<Admin[]>([]);
    const [adminInput, setAdminInput] = useState("");
    const [RoleInput, setRoleInput] = useState("");

    const router = useRouter();

    const handleMenuClick = () => {
        if (Authen.length > 0) {
            router.push("/Menu");
        } else {
            setIsOpen(true);
        }
    };

    const handleLogin = () => {
        if (adminInput === "root" && RoleInput === "1234") {
            setAuthen([{ AdminName: "Admin", Role: "Administrator" }]);
            setIsOpen(false);
            router.push("/Menu"); 
        } else {
            alert("ຊື່ຜູ້ໃຊ້ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ (Invalid credentials)");
        }
    };

    return (
        <>
            <div className="bg-gray-800 h-11 m-0 p-1">
                <nav className="hidden md:flex space-x-8 text-lg font-medium text-amber-700">
                    <Link href="/" className="hover:text-orange-200 transition">ໜ້າທໍາອິດ</Link>
                
                    <button 
                        onClick={handleMenuClick} 
                        className="hover:text-orange-200 transition font-medium"
                    >
                        ເພີ່ມເມນູ
                    </button>
                    
                    <Link href="/about" className="hover:text-orange-200 transition">ກ່ຽວກັບເຮົາ</Link>                </nav>
            </div>

            {/* RESTORED: Added back your Login Modal that was missing */}
            {isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-96 flex flex-col gap-4">
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">ເຂົ້າສູ່ລະບົບ (Login)</h2>
                        
                        <input 
                            type="text" 
                            placeholder="ຊື່ຜູ້ໃຊ້ (Admin)" 
                            className="border border-gray-300 p-2 rounded text-black focus:outline-none focus:border-blue-500"
                            value={adminInput}
                            onChange={(e) => setAdminInput(e.target.value)}
                        />
                        <input 
                            type="password" 
                            placeholder="ລະຫັດຜ່ານ (Password)" 
                            className="border border-gray-300 p-2 rounded text-black focus:outline-none focus:border-blue-500"
                            value={RoleInput}
                            onChange={(e) => setRoleInput(e.target.value)}
                        />
                        
                        <div className="flex justify-end gap-3 mt-4">
                            <button 
                                onClick={() => setIsOpen(false)} 
                                className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400 font-semibold transition"
                            >
                                ຍົກເລີກ (Cancel)
                            </button>
                            <button 
                                onClick={handleLogin} 
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 font-semibold transition"
                            >
                                ເຂົ້າສູ່ລະບົບ (Login)
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );     
}