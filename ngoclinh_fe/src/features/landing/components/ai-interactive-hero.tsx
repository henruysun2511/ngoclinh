"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowDownRight, ArrowUpRight, Sparkles, RotateCcw, CalendarDays, Wallet, CheckCircle2, BookOpen, FileSearch, MailOpen, MessagesSquare } from "lucide-react";

const scenarios = [
  {id:"ai-data",title:"Hiểu dữ liệu",desc:"Tra cứu nghiệp vụ",icon:CalendarDays,tone:"yellow",thought:"Tuần này còn buổi nào chưa xác nhận nhỉ?",question:"Tuần này mình còn buổi nào chưa xác nhận không?",reply:"Cô còn 2 buổi đang chờ xác nhận nè!",rows:[["14/12 · 19:00","Minh An"],["08/12 · 18:30","Bảo Bình"]],note:"Chỉ đọc dữ liệu mẫu, không tự thay đổi."},
  {id:"ai-finance",title:"Tài chính",desc:"Học phí và công nợ",icon:Wallet,tone:"mint",thought:"Tuần này ai chưa đóng học phí nhỉ?",question:"Tháng này còn khoản nào chưa thu?",reply:"Còn 500.000đ chưa thu của Minh An.",rows:[["Phải thu","1.100.000đ"],["Đã thu","600.000đ"],["Hạn thanh toán","20/12"]],note:"Số liệu minh họa từ sổ thu."},
  {id:"ai-actions",title:"Hành động",desc:"Cô xác nhận mới làm",icon:CheckCircle2,tone:"pink",thought:"Nhắc cô xác nhận buổi 19:00 nhé!",question:"Đánh dấu buổi 19:00 hôm nay là đã dạy giúp mình.",reply:"Mèo chuẩn bị xong rồi, cô kiểm tra nhé:",rows:[["Buổi học","Minh An · 19:00"],["Trạng thái","Chờ dạy → Đã dạy"],["Phí áp dụng","150.000đ"]],note:"Không thực hiện nghiệp vụ thật."},
  {id:"ai-teaching",title:"Giảng dạy",desc:"Soạn bài, hỗ trợ lớp",icon:BookOpen,tone:"yellow",thought:"Soạn bài Present Simple cho lớp 7…",question:"Soạn bài Present Simple cho bạn lớp 7 mất gốc.",reply:"Mèo gợi ý giáo án 30 phút:",rows:[["5 phút","Khởi động"],["15 phút","Cấu trúc S + V(s/es)"],["10 phút","Luyện 5 câu"]],note:"Bản nháp, cô kiểm tra trước khi dùng."},
  {id:"ai-library",title:"Hiểu tài liệu",desc:"Đọc file giúp cô",icon:FileSearch,tone:"mint",thought:"Tóm tắt đề cương Unit 3 cho cô…",question:"Tóm tắt tài liệu de-cuong-unit3.pdf giúp mình.",reply:"Đề cương mẫu có 3 ý chính:",rows:[["Ngữ pháp","Present Simple"],["Từ vựng","24 từ về thói quen"],["Kiểm tra","15 phút cuối tuần"]],note:"Nội dung viết sẵn, không đọc file thật."},
  {id:"ai-proactive",title:"Chủ động",desc:"Gợi ý đúng lúc",icon:MailOpen,tone:"pink",thought:"Buổi trước An còn yếu phần -s/-es.",question:"Mèo có gì nhắc mình không?",reply:"30 phút nữa cô có buổi với An. Mèo gom ghi chú mẫu rồi nè!",rows:[["Buổi trước","Ôn hiện tại đơn"],["Cần ôn","Thêm -s/-es"],["Bài tập","1 bài chưa chấm"]],note:"Thông báo mẫu, chưa chạy lịch tự động."},
  {id:"ai-modes",title:"Có Mèo ở mọi nơi",desc:"Gọi Mèo từ mọi trang",icon:MessagesSquare,tone:"yellow",thought:"Cô cứ làm việc, có Mèo ở đây!",question:"Mình gọi Mèo ở trang nào được?",reply:"Dự kiến cô có thể hỏi ngay tại trang đang làm.",rows:[["Trang riêng","Lịch sử hội thoại"],["Side Panel","Mở bên cạnh"],["Floating / Contextual","Hỏi ngay tại dữ liệu"]],note:"Bốn hình thức sử dụng dự kiến."},
];

function AnimatedMeo(){
  // The exact mascot paths from the existing landing SVG, with separate eye
  // and inner-ear groups so the logo silhouette and glasses stay unchanged.
  return <svg className="ai-hero-mascot" viewBox="-8 -8 116 116" role="img" aria-label="Mèo Béo đeo kính, cầm trà sữa">
    <circle cx="53" cy="53" r="53" fill="var(--border)"/>
    <circle cx="50" cy="50" r="53" fill="var(--mint)" stroke="var(--border)" strokeWidth="2"/>
    <g stroke="#2d2540" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 91q4-23 33-23t33 23" fill="#e88ec6"/>
      <path d="M19 41 13 12 39 26q11-4 22 0l26-14-6 29q9 12 1 26-10 14-32 14T18 67q-8-14 1-26Z" fill="#fff5da"/>
      <path className="ai-mascot-ear" d="m20 20 16 12-13 8Z" fill="#e88ec6" strokeWidth="1.5"/>
      <path className="ai-mascot-ear right" d="M80 20 64 32l13 8Z" fill="#e88ec6" strokeWidth="1.5"/>
      <rect x="23" y="43" width="23" height="17" rx="6" fill="#69dfe1"/>
      <rect x="54" y="43" width="23" height="17" rx="6" fill="#69dfe1"/>
      <path d="M46 50h8M29 47l5-2m26 2 5-2" fill="none"/>
      <g className="ai-mascot-eyes"><circle cx="36" cy="51" r="2" fill="#2d2540"/><circle cx="65" cy="51" r="2" fill="#2d2540"/></g>
      <path d="m47 61 3 3 3-3Z" fill="#e88ec6"/>
      <path d="M50 64q-6 8-11 1m11-1q6 8 11 1M15 53l-9-3m9 10-9 2m79-9 9-3m-9 10 9 2" fill="none"/>
      <path d="M66 84h17l-2 12H68Z" fill="#f6c964"/><path d="m75 84 3-13 6-3" fill="none"/>
    </g>
  </svg>;
}

export function AiInteractiveHero(){
  const [selected,setSelected]=useState(0);
  const [run,setRun]=useState(0);
  const [ready,setReady]=useState(true);
  const [action,setAction]=useState<"pending"|"confirmed"|"cancelled">("pending");
  const [thought,setThought]=useState(0);
  const [paused,setPaused]=useState(false);
  const sample=scenarios[selected];
  useEffect(()=>{
    if(run===0)return;
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const timer=window.setTimeout(()=>setReady(true),650);
    return ()=>window.clearTimeout(timer);
  },[run]);
  useEffect(()=>{
    if(paused||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const timer=window.setInterval(()=>{if(!document.hidden)setThought(old=>(old+1)%scenarios.length)},4500);
    return ()=>window.clearInterval(timer);
  },[paused]);
  function choose(index:number){
    setSelected(index);setThought(index);setAction("pending");
    setReady(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setRun(old=>old+1);
  }
  return <div className="wrap ai-hero ai-interactive-hero" data-testid="ai-interactive-hero">
    <div className="ai-hero-top">
      <div className="ai-hero-heading">
        <div className="future-kicker"><Sparkles size={16} aria-hidden="true"/>18.1 / MÈO AI <span className="ai-coming-tag">DỰ KIẾN</span></div>
        <p className="future-hand">Mèo nghĩ cùng cô ♡</p>
        <h2>Cô cứ hỏi.<br/><span>Có Mèo đây!</span></h2>
        <p>Không chỉ là chatbot. Mèo AI được định hướng trở thành người bạn đồng hành hiểu dữ liệu, hỗ trợ giảng dạy và giúp cô thực hiện nghiệp vụ.</p>
        <div className="ai-hero-note"><span>Admin Mèo là người hỗ trợ thật; Mèo AI là trợ lý tự động dự kiến.</span><a href="#chat">Chat hỗ trợ hiện tại <ArrowUpRight size={14} aria-hidden="true"/></a></div>
      </div>
      <div className={"ai-thinker"+(paused?" is-paused":"")}>
        <div className="ai-thought" aria-live="off">{scenarios[thought].thought}<i aria-hidden="true"/></div>
        <AnimatedMeo/>
        <button className="ai-motion-toggle" type="button" onClick={()=>setPaused(v=>!v)}>{paused?"Bật chuyển động":"Tạm dừng chuyển động"}</button>
      </div>
    </div>
    <div className="ai-hero-lab">
      <div className="ai-lab-menu">
        <h3 className="future-hand">Bảy việc Mèo sẽ làm cùng cô.</h3>
        <p>Chọn một khả năng để xem thử:</p>
        <div className="ai-lab-options" role="group" aria-label="Khả năng Mèo AI">
          {scenarios.map(({title,desc,icon:Icon,tone},i)=><button key={title} type="button" className={"ai-lab-option tone-"+tone} aria-pressed={selected===i} onClick={()=>choose(i)}><span className="ai-lab-num"><Icon size={20} aria-hidden="true"/><small>18.{i+2}</small></span><span><b>{title}</b><small>{desc}</small></span><Sparkles className="ai-option-star" size={19} aria-hidden="true"/></button>)}
        </div>
      </div>
      <div className="ai-lab-chat" aria-label="Cuộc trò chuyện minh họa với Mèo AI">
        <header><Image src="/images/landing/ec5cce034e.svg" width={42} height={42} alt=""/><div><b>Mèo AI</b><small>Trợ lý của cô Linh</small></div><span>MINH HỌA</span></header>
        <div className="ai-lab-thread" key={run} aria-live="polite">
          <div className="ai-lab-message user">{sample.question}</div>
          {ready?<div className="ai-lab-message assistant"><b>{sample.reply}</b><div className="ai-lab-result">{sample.rows.map(([label,value])=><div key={label}><span>{label}</span><strong>{value}</strong></div>)}{selected===1&&<div className="ai-lab-meter"><i/></div>}</div>
            {selected===2&&<div className="ai-lab-actions">{action==="pending"?<><button type="button" className="mini-btn mint" onClick={()=>setAction("confirmed")}>Cô xác nhận</button><button type="button" className="mini-btn" onClick={()=>setAction("cancelled")}>Để sau</button></>:<p role="status">{action==="confirmed"?"✓ Đã ghi nhận buổi học (minh họa).":"Mèo giữ nguyên dữ liệu mẫu."}</p>}</div>}
            <small>{sample.note}</small></div>:<div className="ai-lab-message assistant" role="status"><span className="ai-typing"><i/><i/><i/></span> Mèo đang nghĩ…</div>}
        </div>
        <footer><button className="mini-btn" type="button" onClick={()=>choose((selected+1)%scenarios.length)}><RotateCcw size={15} aria-hidden="true"/> Thử câu khác</button><a href={"#"+sample.id}>Xem chi tiết <ArrowDownRight size={17} aria-hidden="true"/></a></footer>
      </div>
    </div>
    <p className="ai-demo-note">Tất cả hội thoại là kịch bản minh họa, chưa kết nối AI hay dữ liệu thật.</p>
  </div>;
}
