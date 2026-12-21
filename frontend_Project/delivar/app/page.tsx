'use client';

import Footer from "./components/footer";
import Header from "./components/header";
import { useState, useEffect } from "react";
import Image from "next/image";
import { getFoodListUrl } from "./lib/food-api";


interface FoodItem {
  fid: number;
  FoodName: string;
  FoodPrice: string;
  FoodImg: string;
}

 interface CartItem extends FoodItem {
      quantity: number;
    }


export default function Home() {

    const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
    const [foodListError, setFoodListError] = useState("");
    const [isLoadingFoodItems, setIsLoadingFoodItems] = useState(true);
    const [cartItem, setcartItem] = useState<CartItem[]>([]);
    const [showSlip, setshowSlip] = useState(false)
    const [confirmBuy, setConfirmBuy] = useState(false)
    
    const totalItem = cartItem.reduce((total, item) => total + item.quantity, 0);

    useEffect(() => {
        fetch(getFoodListUrl())
          .then((response) => {
            if (!response.ok) {
              throw new Error(`Food API returned HTTP ${response.status}`);
            }
            return response.json();
          })
          .then((data: unknown) => {
            if (!Array.isArray(data)) {
              throw new Error("Food API returned an invalid response");
            }
            setFoodItems(data);
          })
          .catch((err: unknown) => {
            console.error("Error fetching food items:", err);
            setFoodListError(err instanceof Error ? err.message : "Could not load food items");
          })
          .finally(() => setIsLoadingFoodItems(false));
    }, []);
  // ຕົວຢ່າງຂໍ້ມູນອາຫານ
   const addToCart = (item: FoodItem) => {
    setcartItem((prevCart) => {
      const existItem = prevCart.find((cartItem) => cartItem.fid === item.fid);
      
      if (existItem) {
        return prevCart.map((cartItem) => 
          cartItem.fid === item.fid 
          ? { ...cartItem, quantity: cartItem.quantity + 1} 
          : cartItem
        )
      }
      return [...prevCart, { ...item,quantity:1}];
   })
   }
   const DecOnCart = (fid: number) => {
    setcartItem((prevCart) => 
        prevCart
         .map((item) => 
            item.fid === fid ? {...item, quantity: item.quantity -1 } : item
         )
         .filter((item) => item.quantity > 0)
      );   
   };
   const grandTotal = cartItem.reduce((total, item) => {
    return total + (parseInt(item.FoodPrice) * item.quantity);
   }, 0);

  return (
    <div className="flex flex-col min-screen bg-gray-50 h-screen">
      {/* ແທນທີ່ Header */}
      <Header />

      {/* ສ່ວນເນື້ອຫາຫຼັກ (Main Content) */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-8">
        
        {/* Hero Section */}
        <section className="text-center py-12 bg-orange-100 rounded-3xl mb-12 px-4 shadow-sm">
          {cartItem.length === 0 ? (
            <>
            <h1 className="text-4xl md:text-5xl font-extrabold text-orange-600 mb-4">
              ຫິວຕອນໃດ ກະສັ່ງຕອນນັ້ນ
            </h1>
              <p className="text-lg text-gray-800 max-w-md mx-auto font-medium">
                ສົ່ງກົງເຖິງໜ້າບ້ານທ່ານ ພາຍໃນ 30 ນາທີ.
              </p>
            </>
          ) : (
            <div className="bg-white p-6 rounded-2xl max-w-md mx-auto shadow-sm text-left border border-orange-200">
              <h3 className="font-bold text-gray-800 text-lg mb-3 flex justify-between ">
                <span> List Your Item</span>
                <span className="bg-orange-500 text-white px-2 py-0.5 text-xs rounded-full flex item-center">
                  Total {totalItem}
                </span>
              </h3>
        
              <ul className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {cartItem.map((cartItem) => (
                  <li key={cartItem.fid} className="flex justify-between item-center text-gray-700 border-b pb-1 border-gray-100">
                    <span className="font-medium">{cartItem.FoodName}</span>
                    <div className="flex item-center gap-3">
                      <span className="text-gray-500">
                      {cartItem.FoodPrice} <strong className="text-orange-600">x{cartItem.quantity} <button onClick={() => DecOnCart(cartItem.fid)} className="px-2 py-0.5 bg-gray-100 hover:bg-red text-red-600 rounded-lg text-sm font-bold">ລົດ</button></strong>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              <button onClick={() => setshowSlip(true)} className="mt-4 w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-xl text-sm font-medium transition">
                Purchase
                </button>
                {showSlip && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white w-96 max-h-[80vh] overflow-y-auto p-6 flex flex-col  justify-center items-center rounded-2xl ">
                      <h3 className="text-emerald-400 font-bold">Your Purchase Order :</h3>
                      <ul className="space-y-2 max-h-40 overflow-y-auto pr-1 w-36">
                        {cartItem.map((cartItem) => (
                          <li key={cartItem.fid} className="max-h-[250px] overflow-y-auto w-full">
                            <span className="font medium text-black">{cartItem.FoodName}                         
                            </span>
                            <div className="flex item-center gap-3">
                              <span className="text-gray-500">
                                x{cartItem.quantity}                          
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                      <ul>
                            <span className="text-red-400 mt-16 ">
                              <br />
                              <br />
                              {grandTotal.toLocaleString()} LAK
                            </span>
                      </ul>
                      <button onClick={() => {setConfirmBuy(true), setshowSlip(false)}} className="mt-4 w-40 bg-gray-700 hover:bg-green-700 hover:text-bold text-white py-2 rounded-xl text-sm font-medium transition">Buy</button>
                      
                      <button onClick={() => setshowSlip(false)} className="mt-4 w-40 bg-gray-700 hover:bg-red-700 hover:text-bold text-white py-2 rounded-xl text-sm font-medium transition">Close</button>
                    </div>
                  </div>
                )}
                {confirmBuy && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                          <div className="bg-white w-96 h-[80vh] overflow-y-auto p-6 flex flex-col  justify-center items-center rounded-2xl ">
                              <Image src="/Checked.png" alt="Checked" width={500} height={500} />
                              Sucess Payment!
                              <button onClick={() => {setConfirmBuy(false), setcartItem([])}} className="mt-4 w-40 bg-gray-700 hover:bg-green-700 hover:text-bold text-white py-2 rounded-xl text-sm font-medium transition">Okay</button>
                            </div> 
                                       
                        </div>
                        
                      )}
                <button onClick={() => setcartItem([])} className="mt-4 w-full text-center text-xs text-red-500 hover:underline  hover:font-bold ">
                    Delete All Order Item 
                </button>
                </div>
          )}
        </section>
        <section id="menu" className="mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 border-l-4 border-orange-500 pl-3">
            ເມນູຍອດຮິດ
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {foodListError && (
              <p role="alert" className="col-span-full text-center text-red-600">
                Could not load the menu. Check that the food API is running and reachable.
                {" "}{foodListError}
              </p>
            )}
            {isLoadingFoodItems && (
              <p className="col-span-full text-center text-gray-500">Loading menu...</p>
            )}
            {!isLoadingFoodItems && !foodListError && foodItems.length === 0 && (
              <p className="col-span-full text-center text-gray-500">No food items found.</p>
            )}
            {foodItems.map((item) => (
    
              <div key={item.fid} className="bg-white p-4 rounded-2xl shadow-sm hover:shadow-md transition text-center border border-gray-100">
                {item.FoodImg ? (
                  <Image src={item.FoodImg.startsWith('/') ? item.FoodImg : `/${item.FoodImg}`} alt={item.FoodName} width={100} height={100} className="mx-auto mb-4" />
                ) : (
                  <div className="w-[100px] h-[100px] mx-auto mb-4 bg-gray-100 rounded-lg flex items-center justify-center text-xs text-gray-400">
                    No Image
                  </div>
                )}
                <h3 className="font-semibold text-lg text-gray-800">{item.FoodName}</h3>
                <p className="text-orange-500 font-bold mt-1">{item.FoodPrice} LAK</p>
                <button onClick={() => addToCart(item)} className="mt-4 w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-xl text-sm font-medium transition">
                  ສັ່ງຊື້ເລີຍ
                </button>
              </div>
            ))}
          </div>
        </section>

      </main>


      <Footer />
      
    </div>
  );
}