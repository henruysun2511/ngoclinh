"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MessageSquarePlus } from "lucide-react";
import { useAuthStore } from "@/features/auth/store/useAuthStore";
import { FeedbackDialog } from "@/features/feedback/components/feedback-dialog";

export function DiscoverActions() {
  const authenticated = useAuthStore(
    (state) => state.status === "authenticated",
  );
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="actions">
        <Link
          className="btn discover-primary"
          href={authenticated ? "/dashboard" : "/login"}
          prefetch={false}
        >
          {authenticated ? "Vào tổng quan" : "Đăng nhập vào sổ tay"}
        </Link>
        <button
          className="btn discover-feedback"
          type="button"
          onClick={() => setOpen(true)}
        >
          <MessageSquarePlus className="icon" aria-hidden />
          Góp ý cho Admin Mèo
        </button>
        <a className="discover-explore" href="#features">
          Khám phá lại các tính năng <ArrowRight className="icon" aria-hidden />
        </a>
      </div>
      <FeedbackDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
