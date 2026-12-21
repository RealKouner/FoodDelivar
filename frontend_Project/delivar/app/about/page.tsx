import next from "next";
import React from "react";
import Header from "../components/header"
import Footer from "../components/footer";

export default function About() {

    return (
        <div className="flex flex-col min-screen bg-gray-50 h-screen">
            <Header/>

            <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-8">
                <section className="text-center py-96 bg-gray-700 rounded-2xl mb-12 px-4 shadow-sm">
                    <p className="text-bold text-amber-400 text-xl">
                        ນີ້ແມ່ນໂປຣເຈັກກ່ຽວກັບ
                    </p>
                    <p className="text-red-600 text-bold text-xl">
                        Food Delivery Service <br />
                        ສັ່ງ / ຈ່າຍ / ຈົບ 
                    </p>
                    <p className="text-bold text-orange-600 text-xl">
                        Made By ທ້າວເພັດຕາວັນ ສູດທິຈັກ / mr Phettavanh Soutthichack
                    </p>
                </section>
            </main>

            <Footer/>
        </div>

    );
}