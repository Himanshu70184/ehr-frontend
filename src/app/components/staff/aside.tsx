"use client";

import Cookies from "js-cookie";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function StaffAside() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
     localStorage.clear(); // clear local storage
    Cookies.remove("token");       // remove token cookie
    Cookies.remove("role_id");     // optionally clear other auth cookies
    router.replace("/login");         // client-side redirect (no reload)
  };

  return (
    <aside className="w-64 h-[100vh] bg-white shadow-lg p-5 fixed">
      <h2>
        <img className="mx-auto" src="/img/Group 9.svg" alt="logo" />
      </h2>
      <nav className="mt-[92px]">
        <ul className="space-y-3">
          <li className="py-2">
            <Link
              href="/"
              className={`font-bold flex gap-2 ${
                pathname === "/" ? "text-[#034A3D]" : "text-[#555555]"
              }`}
            >
              <img src="/img/fi_5187508.png" alt="Dashboard" />
              Dashboard
            </Link>
          </li>
          <li className="py-2">
            <Link href="/appointments" className="flex gap-2 text-[#555555]">
              <img src="/img/fi_4526826.png" alt="my-appointments" />
              Appointments
            </Link>
          </li>
          <li className="py-2">
            <Link href="/doctors" className="flex gap-2 text-[#555555]">
              <img src="/img/fi_4526826.png" alt="doctors" />
              Doctors
            </Link>
          </li>
          {/* <li className="py-2">
            <Link href="/staff" className="flex gap-2 text-[#555555]">
              <img src="/img/fi_4526826.png" alt="staff" />
              Staff
            </Link>
          </li> */}
          <li className="py-2">
            <Link href="/patients" className="flex gap-2 text-[#555555]">
              <img src="/img/fi_4526826.png" alt="Patient" />
              Patients
            </Link>
          </li>
          <li className="py-2">
            <Link href="/notes" className="flex gap-2 text-[#555555]">
              <img src="/img/fi_4526826.png" alt="Notes" />
              Notes
            </Link>
          </li>
          <li className="py-2">
            <button
              type="button"
              onClick={handleLogout}
              className="flex gap-2 text-[#555555]"
            >
              <img src="/img/logout.png" alt="Logout" />
              Logout
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
}





