import {
  Bell,
  Calendar,
  CalendarCheck2,
  CalendarDays,
  Check,
  Flower2,
  ImagePlus,
  Link2,
  ListTodo,
  Mail,
  Music,
  Pencil,
  Plus,
  Spline,
  Stamp,
  Target,
  UserRound,
  Wallet,
} from "lucide-react";

// Match the icons in the workspace pinboard toolbar.
const tools = [
  ["Giấy note", Plus],
  ["Polaroid", ImagePlus],
  ["Phong bì", Mail],
  ["Tem thư", Stamp],
  ["Hoa khô", Flower2],
  ["Dây liên kết", Link2],
  ["Dây treo", Spline],
  ["Vẽ tay", Pencil],
  ["Phát nhạc", Music],
  ["Checklist", Check],
  ["Mục tiêu", Target],
  ["Lịch xé", Calendar],
] as const;

export function PinboardTools({ compact = false }: { compact?: boolean }) {
  const items = compact
    ? tools.filter((_, index) => [0, 1, 2, 3, 4, 5, 7].includes(index))
    : tools;
  return (
    <div className={compact ? "board-tools" : "pin-library"}>
      {items.map(([label, Icon]) => (
        <div className={compact ? "pin-tool" : "pin-tile"} key={label}>
          <Icon className="pin-react-icon" aria-hidden="true" />
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

const smartTools = [
  ["Nhắc việc / Lặp lại", Bell],
  ["Ghi chú học sinh", UserRound],
  ["Ghim buổi học", CalendarDays],
  ["Ghim công nợ", Wallet],
  ["Ghim công việc", ListTodo],
  ["Thói quen & cảm hứng", CalendarCheck2],
] as const;

export function PinboardSmartTools() {
  return (
    <div className="pin-special">
      {smartTools.map(([label, Icon]) => (
        <span className="tag mint" key={label}>
          <Icon className="pin-react-icon" aria-hidden="true" />
          {label}
        </span>
      ))}
    </div>
  );
}
