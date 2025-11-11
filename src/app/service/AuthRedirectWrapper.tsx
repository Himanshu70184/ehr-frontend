"use client";

import { ReactNode } from "react";
import useAuthRedirect from "../service/useAuthRedirect";

export default function AuthRedirectWrapper({ children }: { children: ReactNode }) {
  useAuthRedirect(); 
  return <>{children}</>;
}