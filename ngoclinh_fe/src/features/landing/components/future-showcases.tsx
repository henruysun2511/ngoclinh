"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, BookOpen, CalendarDays, Check, FileText, FolderOpen, ImageIcon, ListChecks, Sparkles, Wallet } from "lucide-react";

const attendanceStates = ["có mặt", "vắng", "muộn"] as const;
const attendanceNames = [
  "Nguyễn Minh An", "Trần Gia Bảo", "Lê Thu Cúc", "Phạm Quốc Dũng",
  "Đỗ Ngọc Hà", "Vũ Khánh Huyền", "Bùi Tuấn Kiệt", "Hoàng Mai Linh",
];
const initialAttendance = [0, 0, 0, 1, 0, 0, 2, 0];

export function AttendanceShowcase() {
  const [marks, setMarks] = useState(initialAttendance);
  const present = marks.filter(mark => mark === 0).length;

  return (
    <div className="future-attendance" data-testid="future-attendance-demo">
      <div className="future-attendance-paper">
        <span className="future-attendance-tape" aria-hidden="true" />
        <span className="future-attendance-score" aria-live="polite">
          Có mặt {present}/{attendanceNames.length}
        </span>
        <h3 className="future-attendance-title">Lớp 7A – Thứ Ba</h3>
        <ol className="future-attendance-list">
          {attendanceNames.map((name, index) => (
            <li key={name} style={{animationDelay:`${index*45}ms`}}>
              <button
                type="button"
                className="future-attendance-row"
                aria-label={name + ": " + attendanceStates[marks[index]]}
                onClick={() => setMarks(old => old.map((mark, i) => i === index ? (mark + 1) % attendanceStates.length : mark))}
              >
                <span className="future-attendance-name">{index + 1}. {name}</span>
                <span key={marks[index]} className="future-attendance-mark" data-attendance-state={marks[index]}>{attendanceStates[marks[index]]}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p className="future-attendance-hint">Bấm vào tên để đổi: có mặt → vắng → muộn.</p>
      <div className="future-attendance-actions">
        <button type="button" className="mini-btn mint" onClick={() => setMarks(attendanceNames.map(() => 0))}>Cả lớp có mặt</button>
        <button type="button" className="mini-btn" onClick={() => setMarks(initialAttendance)}>Đặt lại</button>
      </div>
    </div>
  );
}

const folders = [
  {name:"Giáo án",color:"#f6c964",files:[{name:"Giáo án Unit 01.docx",type:"Word",size:"240 KB"},{name:"Giáo án Unit 02.docx",type:"Word",size:"310 KB"},{name:"Kế hoạch giảng dạy.pdf",type:"PDF",size:"1.2 MB"}]},
  {name:"Bài tập",color:"#e88ec6",files:[{name:"Bài tập ngữ pháp.pdf",type:"PDF",size:"850 KB"},{name:"Bài tập từ vựng.docx",type:"Word",size:"120 KB"}]},
  {name:"Đề kiểm tra",color:"#69dfe1",files:[{name:"Đề kiểm tra số 01.pdf",type:"PDF",size:"520 KB"},{name:"Đáp án.docx",type:"Word",size:"65 KB"}]},
  {name:"Hình ảnh",color:"#cbb4e9",files:[{name:"Flashcard animals.png",type:"PNG",size:"2.1 MB"},{name:"Vocabulary.jpg",type:"JPG",size:"800 KB"}]},
];

export function LibraryShowcase() {
  const [selected,setSelected] = useState(0);
  const folder=folders[selected];
  return (
    <div className="future-library" data-testid="future-library-demo">
      <div className="future-folder-grid" role="group" aria-label="Chọn thư mục tài liệu mẫu">
        {folders.map((item,i)=><button type="button" className="future-folder" key={item.name} aria-pressed={selected===i} onClick={()=>setSelected(i)} style={{backgroundColor:item.color}}>
          <span className="future-folder-paper" aria-hidden="true"><i/><i/><i/></span>
          <span className="future-folder-face" style={{backgroundColor:item.color}}><FolderOpen size={20} aria-hidden="true"/><b>{item.name}</b><small>{item.files.length} tài liệu</small>{selected===i&&<span className="future-folder-check" aria-hidden="true">✓</span>}</span>
        </button>)}
      </div>
      <div className="future-library-list">
        <header><FolderOpen size={20} aria-hidden="true"/><h3>{folder.name}</h3><small>{folder.files.length} tệp mẫu</small></header>
        <ul key={selected} aria-live="polite">{folder.files.map(file=><li key={file.name}><span className={"future-file-icon type-"+file.type.toLowerCase()}>{file.type==="PNG"||file.type==="JPG"?<ImageIcon size={20} aria-hidden="true"/>:<FileText size={20} aria-hidden="true"/>}</span><span><b>{file.name}</b><small>{file.type} · {file.size}</small></span></li>)}</ul>
      </div>
      <p className="future-demo-caption">Mở thư mục để xem danh sách mẫu · chưa có tệp tải lên hoặc tải xuống.</p>
    </div>
  );
}

const prompts = [
  {q:"Hôm nay mình có lịch dạy gì?",a:"Cô có 2 buổi dạy hôm nay nhé!",items:["18:00 – 19:30 · Minh An","20:00 – 21:00 · Bảo Bình"]},
  {q:"Tháng này còn bao nhiêu học phí chưa thu?",a:"Theo dữ liệu minh họa, cô còn 500.000đ cần thu.",items:["Phải thu: 4.200.000đ","Đã thu: 3.700.000đ","Còn nợ: 500.000đ"]},
  {q:"Giúp mình soạn bài thì hiện tại đơn.",a:"Mèo gợi ý giáo án 60 phút:",items:["10 phút · Ôn tập","15 phút · Giải thích cấu trúc","25 phút · Bài tập thực hành","10 phút · Tổng kết"]},
  {q:"Tổng kết công việc hôm nay giúp mình.",a:"Đây là tổng kết ngày minh họa của cô:",items:["2 buổi đã dạy","3 công việc hoàn thành","1 công việc cần xử lý"]},
];

export function AiShowcase() {
  const [selected,setSelected]=useState(0);
  const sample=prompts[selected];
  return (
    <div className="future-ai" data-testid="future-ai-demo">
      <div className="future-ai-stage">
        <span className="future-ai-edition">MÈO LAB / Ý TƯỞNG SỐ 18</span>
        <span className="future-ai-preview">Bản xem trước</span>
        <div className="future-ai-orbit" aria-hidden="true" />
        <span className="future-ai-satellite satellite-calendar" aria-hidden="true"><CalendarDays size={21}/><span>Lịch dạy</span></span>
        <span className="future-ai-satellite satellite-idea" aria-hidden="true"><Sparkles size={21}/><span>Ý tưởng!</span></span>
        <span className="future-ai-satellite satellite-book" aria-hidden="true"><BookOpen size={21}/></span>
        <div className="future-ai-avatar"><Image src="/images/landing/ec5cce034e.svg" alt="Mèo Béo" width={148} height={148}/><span className="future-ai-star" aria-hidden="true">✦</span></div>
        <header className="future-ai-header"><small>MỘT CHÚT PHÉP MÀU CHO NGÀY DẠY</small><h3>Mèo nghĩ cùng cô<span aria-hidden="true">✧</span></h3><p>Cô mang câu hỏi, Mèo góp ý tưởng.</p></header>
      </div>
      <div className="future-ai-workspace">
        <div className="future-ai-prompts" role="group" aria-label="Câu hỏi minh họa"><small>HÔM NAY CÔ CẦN GÌ?</small><div className="future-ai-tabs">{prompts.map((item,i)=>{
          const Icon=[CalendarDays,Wallet,BookOpen,ListChecks][i];
          return <button type="button" key={item.q} aria-label={item.q} aria-pressed={selected===i} onClick={()=>setSelected(i)}><Icon size={17} aria-hidden="true"/><span>{["Lịch dạy","Học phí","Soạn bài","Tổng kết"][i]}</span></button>;
        })}</div></div>
        <div className="future-ai-thread" key={selected}>
          <div className="future-ai-question"><span>CÔ HỎI</span><p>{sample.q}</p><ArrowUpRight size={18} aria-hidden="true"/></div>
          <div className="future-ai-answer" aria-live="polite" aria-atomic="true"><div className="future-ai-answer-heading"><b><Sparkles size={16} aria-hidden="true"/> Mèo có ý này…</b><small>TRẢ LỜI MẪU</small></div><p>{sample.a}</p><ul>{sample.items.map((item,i)=><li key={item} style={{animationDelay:`${180+i*90}ms`}}><Check size={16} aria-hidden="true"/><span>{item}</span></li>)}</ul><span className="future-ai-signature" aria-hidden="true">Gửi cô, từ Mèo ♡</span></div>
        </div>
      </div>
      <p className="future-demo-caption">Câu trả lời viết sẵn · chưa kết nối mô hình AI hoặc dữ liệu cá nhân.</p>
    </div>
  );
}
