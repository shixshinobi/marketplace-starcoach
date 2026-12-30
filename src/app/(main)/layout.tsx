import type { ReactNode } from "react";
import { AppFrame } from "@/components/AppFrame/AppFrame";

export default function MainLayout({ children }: { children: ReactNode }) {
  return <AppFrame>{children}</AppFrame>;
}
