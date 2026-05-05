"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/login");
      } else {
        switch (user.role) {
          case "student":
            router.push("/student");
            break;
          case "mentor":
          case "hod":
            router.push("/approvals");
            break;
          case "gatekeeper":
            router.push("/gate");
            break;
          case "admin":
            router.push("/admin");
            break;
          default:
            router.push("/login");
        }
      }
    }
  }, [user, isLoading, router]);

  return (
    <div className="flex flex-1 items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}
