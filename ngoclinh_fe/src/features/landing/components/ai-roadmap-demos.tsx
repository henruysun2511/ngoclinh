"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowDown, CalendarDays, Check, FileText, Search, Sparkles, Wallet, Coffee, ClipboardCheck, MessageCircle, Apple, BookOpen, FolderOpen, Clock, UserRound, BellRing, PanelRight } from "lucide-react";

function SampleNote(){return <p className="ai-demo-note">Dữ liệu và câu trả lời mẫu · chưa kết nối mô hình AI.</p>}
function Gay({mood="idle"}:{mood?:"idle"|"thinking"|"found"|"done"}){return <div className="ai-speaker"><Image src={"/images/mascots/meo-gay/"+mood+".svg"} width={32} height={32} alt=""/><b>Mèo Gầy AI</b><span>✦</span></div>}
const dataQuestions=[
  {label:"Lịch dạy",q:"Hôm nay mình dạy những ai?",a:"Cô có 2 buổi dạy hôm nay nhé!",rows:[["Minh An","18:00 – 19:30"],["Bảo Bình","20:00 – 21:00"]]},
  {label:"Học sinh",q:"Tháng này An đã học bao nhiêu buổi?",a:"An đã hoàn thành 8 buổi học.",rows:[["Đã dạy","8 buổi"],["Nghỉ học","1 buổi"],["Chờ dạy","2 buổi"]]},
  {label:"Giờ trống",q:"Ngày mai mình còn khung giờ nào trống?",a:"Có 2 khoảng trống trong lịch mẫu.",rows:[["Buổi chiều","14:00 – 17:00"],["Buổi tối","20:30 – 22:00"]]},
];
export function AiDataDemo(){
  const [selected,setSelected]=useState(0);const q=dataQuestions[selected];
  return <div className="ai-object ai-data ai-dossier" data-testid="ai-data-demo"><div className="ai-paper-label"><CalendarDays size={18} aria-hidden="true"/><span>TRÍCH TỪ SỔ GIA SƯ</span><b>01</b></div>
    <div className="ai-demo-tabs" role="group" aria-label="Câu hỏi tra cứu mẫu">{dataQuestions.map((item,i)=><button type="button" key={item.label} aria-pressed={i===selected} onClick={()=>setSelected(i)}>{item.label}</button>)}</div>
    <div className="ai-query-slip"><Search size={17} aria-hidden="true"/>{q.q}</div><Gay mood="found"/>
    <div className="ai-answer" aria-live="polite"><p>{q.a}</p>{q.rows.map(([n,v])=><div className="ai-data-row" key={n}><span className="ai-data-icon">{selected===1?<BookOpen size={19} aria-hidden="true"/>:selected===2?<Clock size={19} aria-hidden="true"/>:<UserRound size={19} aria-hidden="true"/>}</span><div><b>{n}</b><small>{selected===0?"Buổi học theo lịch":selected===1?"Thống kê tháng":"Khung giờ mẫu"}</small></div><span>{v}</span></div>)}</div><SampleNote/>
  </div>;
}

const financeData=[{label:"Tháng 12",total:8400000,paid:6900000,students:3},{label:"Tháng 11",total:7800000,paid:7200000,students:2}];
const money=(n:number)=>n.toLocaleString("vi-VN")+"đ";
export function AiFinanceDemo(){
  const [selected,setSelected]=useState(0);const f=financeData[selected];const ratio=f.paid/f.total*100;
  return <div className="ai-object ai-finance ai-ledger" data-testid="ai-finance-demo"><div className="ai-paper-label"><Wallet size={18} aria-hidden="true"/><span>SỔ TÀI CHÍNH · KỲ MẪU</span><b>02</b></div>
    <div className="ai-ledger-title"><h3>Tổng kết {f.label.toLowerCase()}</h3><Gay mood="found"/></div>
    <div className="ai-demo-tabs" role="group" aria-label="Kỳ tài chính mẫu">{financeData.map((item,i)=><button type="button" key={item.label} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{item.label}</button>)}</div>
    <div className="ai-finance-stats" aria-live="polite">{[["Phải thu",money(f.total)],["Đã thu",money(f.paid)],["Còn nợ",money(f.total-f.paid)],["Chưa đóng đủ",f.students+" học sinh"]].map(([n,v])=><div key={n}><small>{n}</small><b>{v}</b></div>)}</div>
    <div className="ai-donut-row"><div className="ai-donut" style={{background:"conic-gradient(#69dfe1 "+ratio+"%, #e88ec6 0)"}}><div><b>{ratio.toFixed(1).replace(".",",")}%</b><small>Đã thu</small></div></div><div><p><i className="ai-legend-mint"/> Đã thu</p><p><i className="ai-legend-pink"/> Còn nợ</p></div></div>
    <p className="ai-finance-insight"><Sparkles size={17} aria-hidden="true"/> Còn {f.students} học sinh chưa đóng đủ. Cô có thể yêu cầu Gầy soạn lời nhắc.</p><SampleNote/>
  </div>;
}
export function AiActionDemo(){
  const [status,setStatus]=useState<"pending"|"confirmed"|"cancelled">("pending");
  return <div className="ai-action" data-testid="ai-action-demo"><div className="ai-question">Chuyển buổi học của An từ thứ Hai sang thứ Tư giúp mình.</div><Gay mood={status==="confirmed"?"done":status==="cancelled"?"idle":"thinking"}/>
    <div className="ai-action-ticket"><header><CalendarDays size={21} aria-hidden="true"/><b>Đề xuất chuyển lịch</b><small>{status==="pending"?"CHỜ XÁC NHẬN":status==="confirmed"?"ĐÃ XÁC NHẬN MẪU":"ĐÃ HỦY"}</small></header>
      <div className="ai-calendar-transfer"><div className="ai-action-before"><small>LỊCH HIỆN TẠI</small><strong>T2</strong><b>Thứ Hai</b><span>19:00 – 20:30</span><small>Minh An</small></div><ArrowDown className="ai-down" size={24} aria-hidden="true"/><div className="ai-action-after"><small>LỊCH ĐỀ XUẤT</small><strong>T4</strong><b>Thứ Tư</b><span>19:00 – 20:30</span><small>Minh An</small></div></div><p className="ai-conflict-ok"><Check size={16} aria-hidden="true"/> Không trùng lịch trong dữ liệu mẫu</p>
      {status==="pending"?<div className="ai-action-buttons"><button className="mini-btn mint" type="button" onClick={()=>setStatus("confirmed")}>Xác nhận chuyển lịch</button><button className="mini-btn" type="button" onClick={()=>setStatus("cancelled")}>Hủy</button></div>:<div className="ai-action-buttons"><p role="status">{status==="confirmed"?"Đã chuyển lịch trong bản minh họa.":"Đã hủy, không thay đổi lịch mẫu."}</p><button className="mini-btn" type="button" onClick={()=>setStatus("pending")}>Đặt lại</button></div>}
    </div><SampleNote/>
  </div>;
}
const lessons=[["10 phút","Khởi động","Ôn tập từ vựng"],["15 phút","Kiến thức mới","Công thức và cách dùng"],["25 phút","Thực hành","Chia động từ, đặt câu"],["10 phút","Tổng kết","Kiểm tra nhanh"]];
export function AiTeachingDemo(){
  const [flipped,setFlipped]=useState(false);const [answer,setAnswer]=useState("");
  return <div className="ai-teaching" data-testid="ai-teaching-demo">
    <article className="ai-lesson-paper"><i className="ai-washi" aria-hidden="true"/><small><Sparkles size={15} aria-hidden="true"/> GIÁO ÁN GẦY ĐỀ XUẤT</small><h3>Present Simple</h3><p>Tiếng Anh lớp 7 · 60 phút</p><div className="ai-lesson-bar" aria-hidden="true"><i/><i/><i/><i/></div>{lessons.map(([time,title,detail],i)=><div key={title} className="ai-lesson-row"><i className={"lesson-dot-"+i}/><div><b>{title}</b><small>{detail}</small></div><span>{time}</span></div>)}</article>
    <div className="ai-teaching-cards"><button className="ai-flashcard" type="button" aria-label="Lật flashcard" onClick={()=>setFlipped(!flipped)}><small>FLASHCARD · BẤM ĐỂ LẬT</small><span className="ai-apple-art" aria-hidden="true"><Apple size={54} strokeWidth={1.5}/></span><b>{flipped?"Quả táo":"Apple"}</b><span>{flipped?"Tiếng Việt":"Tiếng Anh"} ↻</span></button>
      <article className="ai-exercise"><small><BookOpen size={14} aria-hidden="true"/> BÀI TẬP MẪU</small><b>She ___ to school.</b>{["go","goes","going"].map(item=><button key={item} type="button" aria-pressed={answer===item} onClick={()=>setAnswer(item)}>{answer===item?"●":"○"} {item}</button>)}{answer&&<p role="status">{answer==="goes"?"✓ Chính xác!":"Thử lại nhé."}</p>}</article></div><SampleNote/>
  </div>;
}
const docs=[{name:"Giáo án Present Simple.docx",path:"Giáo án / Tiếng Anh 7",summary:"Cấu trúc câu khẳng định, phủ định, nghi vấn và hoạt động luyện tập 60 phút."},{name:"Bài tập hiện tại đơn.pdf",path:"Bài tập / Ngữ pháp",summary:"Bài chia động từ, chọn đáp án và viết câu."},{name:"Present Simple Flashcards.pdf",path:"Flashcard / Ngữ pháp",summary:"Thẻ từ vựng về thói quen hằng ngày, kèm câu ví dụ."}];
export function AiLibraryDemo(){
  const [selected,setSelected]=useState<number|null>(null);
  return <div className="ai-object ai-library-demo ai-library-folder" data-testid="ai-library-demo"><div className="ai-folder-tab"><FolderOpen size={19} aria-hidden="true"/> TÀI LIỆU GIẢNG DẠY</div><div className="ai-query-slip"><Search size={16} aria-hidden="true"/> Tìm tài liệu về thì hiện tại đơn.</div><Gay mood="found"/><p>Gầy tìm thấy 3 tài liệu mẫu phù hợp.</p>{docs.map((doc,i)=><button className="ai-file" type="button" key={doc.name} aria-expanded={selected===i} onClick={()=>setSelected(selected===i?null:i)}><span className={"ai-file-cover cover-"+i}><FileText size={23} aria-hidden="true"/><small>{i===0?"DOCX":"PDF"}</small></span><span><b>{doc.name}</b><small>{doc.path}</small></span><span aria-hidden="true">{selected===i?"−":"+"}</span></button>)}{selected!==null&&<div className="ai-file-summary" role="status"><b>Tóm tắt mẫu</b><p>{docs[selected].summary}</p></div>}<SampleNote/></div>;
}
const briefing=[{t:"Lịch dạy hôm nay",d:"3 buổi dạy · buổi đầu 08:00",icon:CalendarDays},{t:"Học phí cần lưu ý",d:"2 khoản đã quá hạn thanh toán",icon:Wallet},{t:"Buổi học chưa xác nhận",d:"1 buổi hôm qua cần kiểm tra",icon:ClipboardCheck},{t:"Khoảng nghỉ nhỏ",d:"15:30 – 17:00 còn trống",icon:Coffee}];
export function AiBriefingDemo(){
  const [opened,setOpened]=useState(true);
  return <div className="ai-briefing" data-testid="ai-briefing-demo"><div className={"ai-envelope"+(opened?" is-open":"")}><span className="ai-envelope-flap" aria-hidden="true"/><button type="button" className="ai-envelope-toggle" aria-expanded={opened} onClick={()=>setOpened(!opened)}><MessageCircle size={19} aria-hidden="true"/>{opened?"Gấp thư lại":"Mở thư của Gầy"}<span>✉</span></button>{opened&&<article className="ai-letter"><span className="ai-letter-postmark" aria-hidden="true">MÈO GẦY<br/>♡</span><Gay mood="idle"/><h3>Chào buổi sáng, cô Linh!</h3><small>BẢN TIN ĐẦU NGÀY · MINH HỌA</small>{briefing.map(({t,d,icon:Icon})=><div className="ai-letter-row" key={t}><Icon size={22} aria-hidden="true"/><div><b>{t}</b><p>{d}</p></div></div>)}<p className="future-hand">Chúc cô một ngày thật vui nhé ♡</p></article>}</div><SampleNote/></div>;
}
const modes=[["Trang AI riêng","Hội thoại đầy đủ và lịch sử chat."],["Side Panel","Mở cạnh trang đang làm việc."],["Floating Assistant","Mascot nổi trên mọi trang."],["Contextual AI","Hỏi từ dữ liệu đang xem."]];
export function AiModesDemo(){
  return <div className="ai-mode-grid" data-testid="ai-modes-demo">{modes.map(([title,desc],i)=><article key={title} className={"ai-mode-card mode-card-"+i}>
    <header><span>0{i+1}</span><h3>{title}</h3></header>
    <div className={"ai-mini-screen mode-"+i} aria-hidden="true">
      <div className="ai-mini-side"><b><BookOpen size={13}/> Mèo Béo.</b>{["Tổng quan","Học sinh","Lịch dạy","Học phí","Mèo Gầy AI"].map((n,j)=><span className={j===(i===0?4:1)?"active":""} key={n}>{n}</span>)}</div>
      <div className="ai-mini-main"><div className="ai-mini-head"><b>{i===0?"Mèo Gầy AI":"Học sinh"}</b><BellRing size={12}/></div>{i===0?<><p className="ai-mini-welcome">Cô cứ hỏi, có Gầy đây ♡</p><div className="ai-mini-chat"><span>Hôm nay có lịch gì?</span><span>2 buổi dạy · 18:00, 20:00</span></div><div className="ai-mini-input">Chọn câu hỏi mẫu…</div></>:<><div className="ai-mini-student"><span>A</span><div><b>Nguyễn Minh An</b><small>Đang học</small></div></div><div className="ai-mini-detail"><small>Học phí mỗi buổi</small><b>150.000đ</b></div><div className="ai-mini-detail"><small>Lịch cố định</small><b>Thứ 2 · Thứ 5</b></div></>}</div>
      {i===1?<div className="ai-mini-panel"><b><PanelRight size={12}/> Mèo Gầy AI</b><span>An học mấy buổi?</span><span>8 buổi đã dạy.</span></div>:i===2?<div className="ai-mini-float"><span>Có Gầy đây!</span><Image src="/images/mascots/meo-gay/idle.svg" width={42} height={42} alt="Mèo Gầy"/></div>:i===3?<div className="ai-mini-context">✦ Hỏi Mèo Gầy AI về An</div>:null}
    </div><p>{desc}</p>
  </article>)}</div>;
}
