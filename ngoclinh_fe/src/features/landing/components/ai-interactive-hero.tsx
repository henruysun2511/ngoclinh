"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowDownRight, ArrowUpRight, Sparkles, RotateCcw, CalendarDays, Wallet, CheckCircle2, BookOpen, FileSearch, MailOpen, MessagesSquare } from "lucide-react";

const scenarios = [
  {id:"ai-data",title:"Hiểu dữ liệu",desc:"Tra cứu nghiệp vụ",icon:CalendarDays,tone:"yellow",thought:"Tuần này còn buổi nào chưa xác nhận nhỉ?",question:"Tuần này mình còn buổi nào chưa xác nhận không?",reply:"Cô còn 2 buổi đang chờ xác nhận nè!",rows:[["14/12 · 19:00","Minh An"],["08/12 · 18:30","Bảo Bình"]],note:"Chỉ đọc dữ liệu mẫu, không tự thay đổi."},
  {id:"ai-finance",title:"Tài chính",desc:"Học phí và công nợ",icon:Wallet,tone:"mint",thought:"Tuần này ai chưa đóng học phí nhỉ?",question:"Tháng này còn khoản nào chưa thu?",reply:"Còn 500.000đ chưa thu của Minh An.",rows:[["Phải thu","1.100.000đ"],["Đã thu","600.000đ"],["Hạn thanh toán","20/12"]],note:"Số liệu minh họa từ sổ thu."},
  {id:"ai-actions",title:"Hành động",desc:"Cô xác nhận mới làm",icon:CheckCircle2,tone:"pink",thought:"Nhắc cô xác nhận buổi 19:00 nhé!",question:"Đánh dấu buổi 19:00 hôm nay là đã dạy giúp mình.",reply:"Gầy chuẩn bị xong rồi, cô kiểm tra nhé:",rows:[["Buổi học","Minh An · 19:00"],["Trạng thái","Chờ dạy → Đã dạy"],["Phí áp dụng","150.000đ"]],note:"Không thực hiện nghiệp vụ thật."},
  {id:"ai-teaching",title:"Giảng dạy",desc:"Soạn bài, hỗ trợ lớp",icon:BookOpen,tone:"yellow",thought:"Soạn bài Present Simple cho lớp 7…",question:"Soạn bài Present Simple cho bạn lớp 7 mất gốc.",reply:"Gầy gợi ý giáo án 30 phút:",rows:[["5 phút","Khởi động"],["15 phút","Cấu trúc S + V(s/es)"],["10 phút","Luyện 5 câu"]],note:"Bản nháp, cô kiểm tra trước khi dùng."},
  {id:"ai-library",title:"Hiểu tài liệu",desc:"Đọc file giúp cô",icon:FileSearch,tone:"mint",thought:"Tóm tắt đề cương Unit 3 cho cô…",question:"Tóm tắt tài liệu de-cuong-unit3.pdf giúp mình.",reply:"Đề cương mẫu có 3 ý chính:",rows:[["Ngữ pháp","Present Simple"],["Từ vựng","24 từ về thói quen"],["Kiểm tra","15 phút cuối tuần"]],note:"Nội dung viết sẵn, không đọc file thật."},
  {id:"ai-proactive",title:"Chủ động",desc:"Gợi ý đúng lúc",icon:MailOpen,tone:"pink",thought:"Buổi trước An còn yếu phần -s/-es.",question:"Gầy có gì nhắc mình không?",reply:"30 phút nữa cô có buổi với An. Gầy gom ghi chú mẫu rồi nè!",rows:[["Buổi trước","Ôn hiện tại đơn"],["Cần ôn","Thêm -s/-es"],["Bài tập","1 bài chưa chấm"]],note:"Thông báo mẫu, chưa chạy lịch tự động."},
  {id:"ai-modes",title:"Có Gầy ở mọi nơi",desc:"Gọi Gầy từ mọi trang",icon:MessagesSquare,tone:"yellow",thought:"Cô cứ làm việc, có Gầy ở đây!",question:"Mình gọi Gầy ở trang nào được?",reply:"Dự kiến cô có thể hỏi ngay tại trang đang làm.",rows:[["Trang riêng","Lịch sử hội thoại"],["Side Panel","Mở bên cạnh"],["Floating / Contextual","Hỏi ngay tại dữ liệu"]],note:"Bốn hình thức sử dụng dự kiến."},
];

function AnimatedGay(){
  // Same geometry as public/images/mascots/meo-gay/full-body.svg.
  return <svg className="ai-hero-mascot" viewBox="-6 -6 112 112" role="img" aria-label="Mèo Gầy AI, tai dài, áo vàng và khăn mint">
    <circle cx="50" cy="50" r="53" fill="#98ece0" stroke="#2d2540" strokeWidth="2"/><g stroke="#2d2540" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
<path d="M63 83q17 7 18-8 0-5-4-5" fill="none" strokeWidth="5"/>
<path d="M42 60q-8 8-7 19l3 9 1 8h9l2-8 2 8h9l1-8 3-9q1-11-7-19Z" fill="#f6c964"/>
<path d="m40 73-2 13m22-13 2 13" fill="none" strokeWidth="1.8"/>
<g transform="translate(9 -1) scale(.82)"><path d="M28 40 23 8 42 24Q50 21 58 24L77 8 72 40Q82 54 71 67 63 77 50 78 37 77 29 67 18 54 28 40Z" fill="#fff5da"/>
<path className="ai-mascot-ear" d="M29 16 40 28 31 35Z" fill="#e88ec6" strokeWidth="1.5"/>
<path className="ai-mascot-ear right" d="M71 16 60 28 69 35Z" fill="#e88ec6" strokeWidth="1.5"/>
<path d="M31 54 22 51m9 10-8 2m46-9 9-3m-9 10 8 2" fill="none" strokeWidth="2"/>
<g className="ai-mascot-eyes"><ellipse cx="38" cy="49" rx="2.6" ry="3.4" fill="#2d2540" stroke="none"/><ellipse cx="62" cy="49" rx="2.6" ry="3.4" fill="#2d2540" stroke="none"/></g>
<path d="M35 43q3-2 6-1m18 0q3-1 6 1" fill="none" strokeWidth="1.5"/>
<path d="M47 58 50 61 53 58Z" fill="#e88ec6" strokeWidth="1.8"/>
<path d="M50 61q-5 7-10 2m10-2q5 7 10 2" fill="none" strokeWidth="2.2"/></g>
<path d="M39 65q11 5 22 0l-3 9-8-3-8 3Z" fill="#69dfe1" strokeWidth="2"/>
<path d="m50 71 4 8 5-2-2-8" fill="#69dfe1" strokeWidth="1.8"/>
<path d="M47 82q3-5 6 0-3 5-6 0Z" fill="#fff5da" strokeWidth="1.4"/>
<path d="M87 16q2 7 8 9-6 2-8 9-2-7-8-9 6-2 8-9Z" fill="#f6c964" strokeWidth="1.5"/></g>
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
        <div className="future-kicker"><Sparkles size={16} aria-hidden="true"/>19.1 / MÈO GẦY AI <span className="ai-coming-tag">DỰ KIẾN</span></div>
        <p className="future-hand">Gầy nghĩ cùng cô ♡</p>
        <h2>Cô cứ hỏi.<br/><span>Có Gầy đây!</span></h2>
        <p>Không chỉ là chatbot. Mèo Gầy AI được định hướng trở thành người bạn đồng hành hiểu dữ liệu, hỗ trợ giảng dạy và giúp cô thực hiện nghiệp vụ.</p>
        <div className="ai-hero-note"><Image src="/images/landing/ec5cce034e.svg" width={38} height={38} alt="Admin Mèo Béo"/><span>Mèo Béo là Admin hỗ trợ thật; Mèo Gầy là trợ lý AI dự kiến.</span><a href="#chat">Chat hỗ trợ hiện tại <ArrowUpRight size={14} aria-hidden="true"/></a></div>
      </div>
      <div className={"ai-thinker"+(paused?" is-paused":"")}>
        <div className="ai-thought" aria-live="off">{scenarios[thought].thought}<i aria-hidden="true"/></div>
        <AnimatedGay/>
        <button className="ai-motion-toggle" type="button" onClick={()=>setPaused(v=>!v)}>{paused?"Bật chuyển động":"Tạm dừng chuyển động"}</button>
      </div>
    </div>
    <div className="ai-hero-lab">
      <div className="ai-lab-menu">
        <h3 className="future-hand">Bảy việc Gầy sẽ làm cùng cô.</h3>
        <p>Chọn một khả năng để xem thử:</p>
        <div className="ai-lab-options" role="group" aria-label="Khả năng Mèo Gầy AI">
          {scenarios.map(({title,desc,icon:Icon,tone},i)=><button key={title} type="button" className={"ai-lab-option tone-"+tone} aria-pressed={selected===i} onClick={()=>choose(i)}><span className="ai-lab-num"><Icon size={20} aria-hidden="true"/><small>19.{i+2}</small></span><span><b>{title}</b><small>{desc}</small></span><Sparkles className="ai-option-star" size={19} aria-hidden="true"/></button>)}
        </div>
      </div>
      <div className="ai-lab-chat" aria-label="Cuộc trò chuyện minh họa với Mèo Gầy AI">
        <header><Image src={"/images/mascots/meo-gay/"+(!ready?"thinking":action==="confirmed"?"done":action==="cancelled"?"idle":"found")+".svg"} width={42} height={42} alt="Mèo Gầy"/><div><b>Mèo Gầy AI</b><small>Trợ lý của cô Linh</small></div><span>MINH HỌA</span></header>
        <div className="ai-lab-thread" key={run} aria-live="polite">
          <div className="ai-lab-message user">{sample.question}</div>
          {ready?<div className="ai-lab-message assistant"><b>{sample.reply}</b><div className="ai-lab-result">{sample.rows.map(([label,value])=><div key={label}><span>{label}</span><strong>{value}</strong></div>)}{selected===1&&<div className="ai-lab-meter"><i/></div>}</div>
            {selected===2&&<div className="ai-lab-actions">{action==="pending"?<><button type="button" className="mini-btn mint" onClick={()=>setAction("confirmed")}>Cô xác nhận</button><button type="button" className="mini-btn" onClick={()=>setAction("cancelled")}>Để sau</button></>:<p role="status">{action==="confirmed"?"✓ Đã ghi nhận buổi học (minh họa).":"Gầy giữ nguyên dữ liệu mẫu."}</p>}</div>}
            <small>{sample.note}</small></div>:<div className="ai-lab-message assistant" role="status"><span className="ai-typing"><i/><i/><i/></span> Gầy đang nghĩ…</div>}
        </div>
        <footer><button className="mini-btn" type="button" onClick={()=>choose((selected+1)%scenarios.length)}><RotateCcw size={15} aria-hidden="true"/> Thử câu khác</button><a href={"#"+sample.id}>Xem chi tiết <ArrowDownRight size={17} aria-hidden="true"/></a></footer>
      </div>
    </div>
    <p className="ai-demo-note">Tất cả hội thoại là kịch bản minh họa, chưa kết nối AI hay dữ liệu thật.</p>
  </div>;
}
