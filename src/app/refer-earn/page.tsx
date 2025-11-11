"use client";
import { useState } from "react";
import Aside from "../components/client/aside";
import Header from "../components/client/header";

export default function ReferandEarn(){
    const [isCopied, setIsCopied] = useState(false); 
    const [isCopiedCode,setIsCopiedCode]=useState(false);

    const handleCopy = () => {
      const textToCopy = "https://invitecodebyjohndoe.com/ujexnpyc";  
      
      navigator.clipboard.writeText(textToCopy).then(() => {
        setIsCopied(true);  
        setTimeout(() => setIsCopied(false), 2000);  
      }).catch((err) => {
        console.error("Failed to copy text: ", err);
      });
    };
    const handleCopy2=()=>{
      const textToCopy ="John123";
      navigator.clipboard.writeText(textToCopy).then(() => {
        setIsCopiedCode(true);  
        setTimeout(() => setIsCopiedCode(false), 2000);  
      }).catch((err) => {
        console.error("Failed to copy text: ", err);
      });
    }
    return(
        <>
            <div className="flex h-screen">
        {/* <Aside/> */}
        {/* <!-- Main Content --> */}
      <div className="flex-1 flex flex-col h-[100vh] ml-64">
        {/* <Header/> */}
         <div
          className="flex items-center justify-between py-6 border-b border-b-[#D9D9D9] border-solid px-7"
        >
          <div className="flex flex-col space-y-2">
            <h2 className="text-2xl text-[#034A3D]">Refer & Earn</h2>
            <p className="text-sm text-[#333333]">Dashboard &gt; My Profile</p>
          </div>
          <button
            className="flex items-center text-[#333333] text-sm font-medium gap-2 border border-[#1018280D] px-6 py-3 rounded"
            onClick={handleCopy2} >
            <img src="img/copy 1.png" alt="copy" /> Referral Code: John123
          </button>
        </div>
 
        {/* <!-- Form Section --> */}
        <main className="flex-1 p-6 pt-12 space-y-6 pb-12">
          <div className="bg-white h-[798px] shadow-lg rounded-lg p-6">
            <div
              className="bg-[#72C173] text-white p-6 rounded-lg flex items-center gap-5"
            >
              <div className="text-4xl">$20</div>
 
              <div>
                <h2 className="text-2xl font-medium">Welcome, John Doe</h2>
                <p className="text-base">
                  Earn rewards by referring your friends. Share your unique
                  referral link and get for each successful sign-up
                </p>
              </div>
            </div>
 
            <div className="border-b border-solid border-[#D9D9D9] pb-4">
              <h3 className="mt-4 font-normal text-2xl text-[#333333]">
                Refer a friend
              </h3>
              <p className="text-sm text-[#034A3D] font-medium">
                Share your referral code to your friend.
              </p>
            </div>
 
            <div className="mt-7">
              <label className="block text-[#00000099] text-base font-normal mb-2"
                >Invites Link</label>
              <div className="flex items-center gap-5 mt-1">
                <input
                  type="text"
                  className="w-1/2 p-3 border border-solid [#E0E0E0] bg-[#F8F8F8] rounded-md"
                  value="https://invitecodebyjohndoe.com/ujexnpyc"
                  readOnly/>
                <button
                  className="border border-[#034A3D] flex items-center gap-2 font-medium text-[#034A3D] px-4 py-3 rounded"
                  onClick={handleCopy}>
                  <img src="img/copy.png" alt="copy" />
                  {isCopied ? "LINK COPIED" : "COPY LINK"}
                </button>
              </div>
            </div>
 
            <div className="mt-11 flex space-x-7">
              <div className="w-1/3">
                <label
                  className="block text-[#00000099] mb-2 text-base font-medium"
                >
                  Email Invites</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full p-3 border border-solid [#E0E0E0] rounded-md"
                />
              </div>
              <div className="w-1/3">
                <label className="block text-[#00000099] mb-2 text-base font-medium"
                  >Email Invites</label
                >
                <div className="flex">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="w-full p-3 border border-solid [#E0E0E0] rounded-md"
                  />
                  <button
                    className="bg-[#F4F4F4] text-[#555555] text-base px-4 py-2 rounded ml-5"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
        </div>
        </div>
        </>
    )
}