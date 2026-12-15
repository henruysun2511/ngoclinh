"use client";

import { useState } from "react";
import { BellRing, CalendarDays, Check, FileText, UserRound, Wallet } from "lucide-react";
import { StudentStatusBadge } from "@/features/students/components/student-status-badge";
import type { StudentStatus } from "@/features/students/types/student.types";
import { getNoticeSymbol } from "@/features/notifications/utils/notifications.utils";
import type { NotificationType } from "@/features/notifications/types/notifications.types";
import { AreaLineChart, DonutChart, StackedBarChart } from "@/features/reports/components/report-charts";

const students: {name: string; fee: string; status: StudentStatus; schedule: string; hours: string; color: string}[] = [
  {name:"Minh An",fee:"150.000đ",status:"ACTIVE",schedule:"Thứ 2 · Thứ 5",hours:"19:00 – 20:30",color:"var(--pink)"},
  {name:"Bảo Bình",fee:"200.000đ",status:"ACTIVE",schedule:"Thứ 3",hours:"18:30 – 19:30",color:"var(--mint)"},
  {name:"Minh Chi",fee:"180.000đ",status:"PAUSED",schedule:"Tạm nghỉ",hours:"—",color:"var(--primary)"},
];

export function StudentFoldersDemo() {
  const [selected, setSelected] = useState(0);
  const student = students[selected];
  return (
    <div className="desk-folders" data-testid="student-folders-demo">
      <div className="desk-folder-tabs" role="group" aria-label="Chọn hồ sơ học sinh mẫu">
        {students.map((item,index) => (
          <button key={item.name} type="button" aria-pressed={index===selected} style={{backgroundColor:item.color}} onClick={()=>setSelected(index)}>
            <span>HS {String(index+1).padStart(2,"0")}</span><b>{item.name}</b>
          </button>
        ))}
      </div>
      <div className="desk-folder-stack">
        <div className="desk-folder-back back-yellow" aria-hidden="true"/>
        <div className="desk-folder-back back-mint" aria-hidden="true"/>
        <div className="desk-folder-front" style={{backgroundColor:student.color}}>
          <div className="desk-folder-label">HỒ SƠ {String(selected+1).padStart(3,"0")}</div>
          <div className="desk-folder-sheet" aria-live="polite">
            <div className="desk-profile-head">
              <span className="desk-profile-avatar" style={{backgroundColor:student.color}}>{student.name.split(" ").slice(-1)[0][0]}</span>
              <div><h3>{student.name}</h3><StudentStatusBadge status={student.status}/></div>
            </div>
            <div className="desk-folder-fee"><small>MỨC PHÍ MỖI BUỔI</small><strong>{student.fee}</strong></div>
            <div className="desk-folder-row"><CalendarDays size={17} aria-hidden="true"/><div><small>Lịch cố định</small><b>{student.schedule}</b><span>{student.hours}</span></div></div>
            <div className="desk-folder-row"><FileText size={17} aria-hidden="true"/><div><b>Lịch sử mức học phí</b><small>Theo từng thời điểm hiệu lực</small></div></div>
            <div className="desk-folder-row"><Check size={17} aria-hidden="true"/><div><b>Lịch sử buổi học</b><small>Trạng thái và học phí áp dụng</small></div></div>
          </div>
        </div>
      </div>
      <p className="desk-hand desk-folder-note">Mỗi học sinh, một câu chuyện ♡</p>
    </div>
  );
}

const teaching = [
  {label:"Tuần 1",taught:6,absent:1,cancelled:0},
  {label:"Tuần 2",taught:8,absent:1,cancelled:1},
  {label:"Tuần 3",taught:6,absent:0,cancelled:0},
  {label:"Tuần 4",taught:8,absent:1,cancelled:0},
];
const statusSlices = [{label:"Đã dạy",value:28,color:"#98ece0"},{label:"Nghỉ học",value:3,color:"#f7b2c4"},{label:"Đã hủy",value:1,color:"#e7e2e9"}];
const income = [{label:"Tuần 1",value:600000},{label:"Tuần 2",value:900000},{label:"Tuần 3",value:700000},{label:"Tuần 4",value:1100000}];

export function ReportPostersDemo() {
  return (
    <div className="desk-reports" data-testid="report-posters-demo">
      <article className="desk-report-card desk-report-teaching">
        <span className="desk-washi" aria-hidden="true"/>
        <small>01 · HOẠT ĐỘNG GIẢNG DẠY</small><strong>28 <span>buổi đã dạy</span></strong>
        <StackedBarChart data={teaching}/>
      </article>
      <article className="desk-report-card desk-report-status">
        <small>02 · TRẠNG THÁI BUỔI</small>
        <DonutChart slices={statusSlices} centerLabel="32 buổi"/>
      </article>
      <article className="desk-report-card desk-report-fees">
        <small>03 · HỌC PHÍ</small>
        <div><span>Dự kiến chưa chốt</span><b>400.000đ</b></div>
        <div><span>Đã chốt</span><b>3.800.000đ</b></div>
        <div><span>Công nợ kỳ này</span><b>500.000đ</b></div>
      </article>
      <article className="desk-report-card desk-report-income">
        <small>04 · DÒNG TIỀN THỰC THU</small><strong>3.300.000đ</strong>
        <AreaLineChart data={income}/>
      </article>
      <p className="desk-hand">Nhìn lại một tháng thật chăm chỉ!</p>
    </div>
  );
}

const notices: {id:string;type:NotificationType;title:string;body:string;time:string}[] = [
  {id:"lesson",type:"BEFORE_LESSON",title:"Sắp đến giờ dạy",body:"Học sinh An · 19:00 – 20:30",time:"Trước 30 phút"},
  {id:"confirm",type:"CONFIRM_LESSON",title:"Buổi học cần xác nhận",body:"Ghi nhận kết quả buổi học đã qua giờ.",time:"Hôm nay"},
  {id:"billing",type:"BILLING",title:"Cuối tháng rồi nè!",body:"Đừng quên xem trước bảng học phí cuối kỳ.",time:"Nhắc tổng kết"},
  {id:"debt",type:"DEBT",title:"Công nợ cần lưu ý",body:"Có khoản học phí chưa thanh toán đủ.",time:"Theo hạn thanh toán"},
];

export function NotificationCardsDemo() {
  const [read,setRead] = useState<string[]>([]);
  return (
    <div className="desk-notices" data-testid="notification-cards-demo">
      <div className="desk-notice-heading"><span className="desk-hand">Những lời nhắc nhỏ ♡</span><span aria-live="polite">{notices.length-read.length} chưa đọc</span></div>
      {notices.map(item=>{
        const isRead=read.includes(item.id);
        const meta=getNoticeSymbol(item.type);
        return <button key={item.id} type="button" className={"desk-notice"+(isRead?" is-read":"")} aria-label={item.title+(isRead?" – Đã đọc":" – Đánh dấu đã đọc")} onClick={()=>setRead(old=>old.includes(item.id)?old:[...old,item.id])}>
          <span className={"desk-notice-icon "+meta.bgClass}>{meta.symbol}</span>
          <span className="desk-notice-text"><b>{item.title}</b><span>{item.body}</span><small>{item.time}</small></span>
          <span className={"desk-notice-status "+(isRead?"":"is-new")}>{isRead?"Đã đọc":"Mới"}</span>
        </button>;
      })}
      <div className="desk-notice-actions"><button type="button" className="mini-btn" onClick={()=>setRead(notices.map(n=>n.id))}>Đọc tất cả</button><button type="button" className="mini-btn" onClick={()=>setRead([])}>Đặt lại</button></div>
    </div>
  );
}

export function PersonalSettingsDemo() {
  const [minutes,setMinutes]=useState("30");
  const [unit,setUnit]=useState(true);
  const [notes,setNotes]=useState(true);
  const [debt,setDebt]=useState(false);
  return (
    <div className="desk-settings" data-testid="personal-settings-demo">
      <div className="desk-setting-profile"><span className="desk-profile-avatar"><UserRound size={25} aria-hidden="true"/></span><div><h3>Cô Linh</h3><small>Hồ sơ & ảnh đại diện · Gia sư</small></div><span className="desk-hand">Của riêng mình ♡</span></div>
      <div className="desk-setting-card setting-reminder">
        <BellRing size={22} aria-hidden="true"/><b>Nhắc giờ dạy</b>
        <label htmlFor="desk-reminder-minutes">Nhắc trước mỗi buổi</label>
        <select id="desk-reminder-minutes" value={minutes} onChange={event=>setMinutes(event.target.value)}>{["15","30","60"].map(m=><option key={m} value={m}>{m} phút</option>)}</select>
        <small>Trong ứng dụng</small>
      </div>
      <div className="desk-setting-card setting-period"><CalendarDays size={22} aria-hidden="true"/><b>Kỳ tổng kết</b><strong>Hàng tháng</strong><small>Ngày nhắc: 1 · 08:00</small></div>
      <div className="desk-setting-card setting-due"><Wallet size={20} aria-hidden="true"/><b>Thời hạn thanh toán</b><strong>7 ngày</strong><small>Sau khi chốt · cấu hình mẫu</small></div>
      <div className="desk-setting-card setting-template"><FileText size={20} aria-hidden="true"/><b>Mẫu bảng học phí</b>
        {([{label:"Hiển thị đơn giá",value:unit,set:setUnit},{label:"Hiển thị ghi chú buổi học",value:notes,set:setNotes},{label:"Hiển thị nợ kỳ trước",value:debt,set:setDebt}]).map(option=>
          <label className="desk-switch-row" key={option.label}><span>{option.label}</span><input type="checkbox" checked={option.value} onChange={event=>option.set(event.target.checked)}/></label>
        )}
        <small>Thay đổi thử · không lưu vào hệ thống</small>
      </div>
      <button type="button" className="mini-btn desk-setting-reset" onClick={()=>{setMinutes("30");setUnit(true);setNotes(true);setDebt(false);}}>Đặt lại mẫu</button>
    </div>
  );
}
