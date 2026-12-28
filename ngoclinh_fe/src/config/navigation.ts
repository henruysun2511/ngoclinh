import {
  LayoutDashboard,
  UsersRound,
  CalendarDays,
  BookOpenCheck,
  Bell,
  Wallet,
  CreditCard,
  ChartNoAxesCombined,
  Settings2,
  UserRound,
  ShieldCheck,
  MessageSquareHeart,
  ListTodo,
  Megaphone,
  Sparkles,
  Pin,
  ScrollText,
  MessageSquarePlus,
  Globe,
  Inbox,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { UserRole } from "@/features/users/types/user.types";
export interface NavigationItem {
  href: string;
  label: string;
  icon: LucideIcon;
  group?: "KHÔNG GIAN LÀM VIỆC" | "TÀI CHÍNH" | "HỆ THỐNG";
  roles?: UserRole[];
}
export const navigation: NavigationItem[] = [
  {
    href: "/dashboard",
    label: "Tổng quan",
    icon: LayoutDashboard,
    group: "KHÔNG GIAN LÀM VIỆC",
  },
  {
    href: "/reports",
    label: "Báo cáo",
    icon: ChartNoAxesCombined,
    group: "KHÔNG GIAN LÀM VIỆC",
    roles: ["tutor"],
  },
  {
    href: "/students",
    label: "Học sinh",
    icon: UsersRound,
    group: "KHÔNG GIAN LÀM VIỆC",
    roles: ["tutor"],
  },
  {
    href: "/schedule",
    label: "Lịch dạy",
    icon: CalendarDays,
    group: "KHÔNG GIAN LÀM VIỆC",
    roles: ["tutor"],
  },
  {
    href: "/sessions",
    label: "Buổi học",
    icon: BookOpenCheck,
    group: "KHÔNG GIAN LÀM VIỆC",
    roles: ["tutor"],
  },
  {
    href: "/tasks",
    label: "Sổ công việc",
    icon: ListTodo,
    group: "KHÔNG GIAN LÀM VIỆC",
    roles: ["tutor"],
  },
  {
    href: "/pinboard",
    label: "Góc ghi chú",
    icon: Pin,
    group: "KHÔNG GIAN LÀM VIỆC",
  },
  {
    href: "/intro-page",
    label: "Trang giới thiệu",
    icon: Globe,
    group: "KHÔNG GIAN LÀM VIỆC",
    roles: ["tutor"],
  },
  {
    href: "/contacts",
    label: "Liên hệ tư vấn",
    icon: Inbox,
    group: "KHÔNG GIAN LÀM VIỆC",
    roles: ["tutor"],
  },
  {
    href: "/tuition",
    label: "Học phí",
    icon: Wallet,
    group: "TÀI CHÍNH",
    roles: ["tutor"],
  },
  {
    href: "/payments",
    label: "Thanh toán",
    icon: CreditCard,
    group: "TÀI CHÍNH",
    roles: ["tutor"],
  },
  {
    href: "/notifications",
    label: "Thông báo",
    icon: Bell,
    group: "HỆ THỐNG",
    roles: ["tutor"],
  },
  {
    href: "/settings",
    label: "Cài đặt",
    icon: Settings2,
    group: "HỆ THỐNG",
    roles: ["tutor"],
  },
  {
    href: "/chat",
    label: "Admin Mèo hỗ trợ",
    icon: MessageSquareHeart,
    group: "HỆ THỐNG",
  },
  {
    href: "/admin/users",
    label: "Tài khoản",
    icon: ShieldCheck,
    group: "HỆ THỐNG",
    roles: ["admin"],
  },
  {
    href: "/admin/broadcast",
    label: "Thông điệp",
    icon: Megaphone,
    group: "HỆ THỐNG",
    roles: ["admin"],
  },
  {
    href: "/admin/mini-broadcast",
    label: "Thông điệp mini",
    icon: Sparkles,
    group: "HỆ THỐNG",
    roles: ["admin"],
  },
  {
    href: "/admin/feedback",
    label: "Góp ý & đề xuất",
    icon: MessageSquarePlus,
    group: "HỆ THỐNG",
    roles: ["admin"],
  },
  {
    href: "/admin/audit-logs",
    label: "Audit Log",
    icon: ScrollText,
    group: "HỆ THỐNG",
    roles: ["admin"],
  },
  {
    href: "/profile",
    label: "Hồ sơ cá nhân",
    icon: UserRound,
    group: "HỆ THỐNG",
  },
];
