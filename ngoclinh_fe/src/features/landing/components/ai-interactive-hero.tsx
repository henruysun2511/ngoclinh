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
  return <svg className="ai-hero-mascot" viewBox="0 0 180 190" role="img" aria-label="Mèo Gầy AI, tai dài, áo vàng và khăn mint">
    <circle cx="94" cy="98" r="78" fill="#2d2540"/>
    <circle cx="90" cy="94" r="78" fill="var(--mint)" stroke="var(--border)" strokeWidth="2"/>
    <circle cx="90" cy="94" r="68" fill="#fffdfc" stroke="var(--border)" strokeDasharray="5 5" strokeWidth="1.5"/>
    <g stroke="#2d2540" strokeLinejoin="round">
      <path d="M112 153 Q151 165 147 127 Q145 114 137 122" fill="none" strokeWidth="8" strokeLinecap="round"/>
      <path d="M70 99 Q58 130 68 158 L81 169 L98 169 L112 158 Q122 130 108 99Z" fill="var(--primary)" strokeWidth="2.5"/>
      <path d="M58 61 L49 15 L79 39 Q90 36 101 39 L131 15 L122 61 Q135 100 90 111 Q45 100 58 61Z" fill="#fff5da" strokeWidth="2.5"/>
      <path className="ai-mascot-ear" d="M55 26 L61 48 L73 41Z" fill="var(--pink)" stroke="none"/>
      <path className="ai-mascot-ear right" d="M125 26 L119 48 L107 41Z" fill="var(--pink)" stroke="none"/>
      <g className="ai-mascot-eyes" stroke="none"><ellipse cx="75" cy="73" rx="3" ry="6" fill="#2d2540"/><ellipse cx="105" cy="73" rx="3" ry="6" fill="#2d2540"/></g>
      <path d="M85 84 H95 L90 89Z" fill="var(--pink)" stroke="none"/>
      <path d="M90 89 Q83 98 78 90 M90 89 Q97 98 102 90" fill="none" strokeWidth="2"/>
      <path d="M71 111 L108 111 L96 127 L90 120 L84 127Z" fill="var(--mint)" strokeWidth="2"/>
      <rect x="83" y="134" width="14" height="15" fill="white"/><text x="90" y="145" fontSize="9" fontWeight="800" textAnchor="middle" fill="#2d2540" stroke="none">AI</text>
      <path d="M141 32 L146 45 L159 50 L146 55 L141 68 L136 55 L123 50 L136 45Z" fill="var(--primary)" strokeWidth="1.5"/>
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
        <div className="future-kicker"><Sparkles size={16} aria-hidden="true"/>18.1 / MÈO GẦY AI <span className="ai-coming-tag">DỰ KIẾN</span></div>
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
          {scenarios.map(({title,desc,icon:Icon,tone},i)=><button key={title} type="button" className={"ai-lab-option tone-"+tone} aria-pressed={selected===i} onClick={()=>choose(i)}><span className="ai-lab-num"><Icon size={20} aria-hidden="true"/><small>18.{i+2}</small></span><span><b>{title}</b><small>{desc}</small></span><Sparkles className="ai-option-star" size={19} aria-hidden="true"/></button>)}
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
