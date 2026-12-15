"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, ClipboardCheck, FileText, FolderOpen, ImageIcon, Sparkles } from "lucide-react";

const attendanceStates = ["Chưa điểm danh", "Có mặt", "Đi muộn", "Vắng có phép", "Vắng không phép"] as const;
const symbols = ["—", "✓", "!", "P", "×"];
const pupils = ["Minh An", "Bảo Bình", "Minh Chi", "Khánh Mai"];
const dates = ["03", "07", "10", "14", "17"];
const initialAttendance = [[1,1,1,1,0],[1,2,1,1,0],[1,1,3,1,0],[1,1,1,4,0]];

export function AttendanceShowcase() {
  const [cells,setCells] = useState(initialAttendance);
  const counts = attendanceStates.map((_,i)=>cells.flat().filter(value=>value===i).length);
  return (
    <div className="future-attendance" data-testid="future-attendance-demo">
      <div className="future-attendance-book">
        <div className="future-book-rings" aria-hidden="true">{Array.from({length:8},(_,i)=><i key={i}/>)}</div>
        <header className="future-attendance-head">
          <div><small>SỔ ĐIỂM DANH · 12/2026</small><h3>Lớp Tiếng Anh</h3></div>
          <ClipboardCheck size={30} aria-hidden="true"/>
        </header>
        <div className="future-attendance-scroll" role="region" aria-label="Bảng điểm danh mẫu" tabIndex={0}>
          <table className="future-attendance-table">
            <caption className="sr-only">Điểm danh minh họa theo học sinh và ngày trong tháng 12</caption>
            <thead><tr><th scope="col">Học sinh</th>{dates.map(day=><th scope="col" key={day}>{day}/12</th>)}</tr></thead>
            <tbody>{pupils.map((name,i)=><tr key={name}><th scope="row">{name}</th>{cells[i].map((state,j)=><td key={dates[j]}><button type="button" data-attendance-state={state} aria-label={name+" – "+dates[j]+"/12: "+attendanceStates[state]} title={attendanceStates[state]} onClick={()=>setCells(old=>old.map((row,ri)=>ri===i?row.map((value,ci)=>ci===j?(value+1)%attendanceStates.length:value):row))}>{symbols[state]}</button></td>)}</tr>)}</tbody>
          </table>
        </div>
        <div className="future-attendance-legend">{attendanceStates.map((state,i)=><span key={state}><i data-attendance-state={i}>{symbols[i]}</i>{state}</span>)}</div>
        <div className="future-attendance-totals" aria-live="polite">
          <div><b>{counts[1]}</b><small>Có mặt</small></div>
          <div><b>{counts[2]}</b><small>Đi muộn</small></div>
          <div><b>{counts[3]+counts[4]}</b><small>Vắng</small></div>
        </div>
        <div className="future-demo-actions"><small>Bấm vào ô để đổi trạng thái.</small><button type="button" className="mini-btn" onClick={()=>setCells(initialAttendance)}>Đặt lại</button></div>
      </div>
      <p className="future-demo-caption">Mô phỏng điểm danh · không lưu dữ liệu thật.</p>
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
        <ul aria-live="polite">{folder.files.map(file=><li key={file.name}><span className={"future-file-icon type-"+file.type.toLowerCase()}>{file.type==="PNG"||file.type==="JPG"?<ImageIcon size={20} aria-hidden="true"/>:<FileText size={20} aria-hidden="true"/>}</span><span><b>{file.name}</b><small>{file.type} · {file.size}</small></span></li>)}</ul>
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
      <header className="future-ai-header">
        <div className="future-ai-avatar"><Image src="/images/landing/ec5cce034e.svg" alt="Mèo Béo" width={84} height={84}/><Sparkles size={23} aria-hidden="true"/></div>
        <div><small>TRỢ LÝ ĐANG ĐƯỢC ẤP Ủ</small><h3>Mèo AI <span>✦</span></h3><p>Người bạn nhỏ của cô gia sư</p></div>
      </header>
      <div className="future-ai-thread">
        <div className="future-ai-question">{sample.q}</div>
        <div className="future-ai-answer" aria-live="polite"><b><Sparkles size={16} aria-hidden="true"/> Mèo AI · Trả lời mẫu</b><p>{sample.a}</p><ul>{sample.items.map(item=><li key={item}>{item}</li>)}</ul></div>
      </div>
      <div className="future-ai-prompts" role="group" aria-label="Câu hỏi minh họa"><small>THỬ CHỌN MỘT CÂU HỎI</small>{prompts.map((item,i)=><button type="button" key={item.q} aria-pressed={selected===i} onClick={()=>setSelected(i)}><span>{item.q}</span><ArrowUpRight size={16} aria-hidden="true"/></button>)}</div>
      <p className="future-demo-caption">Câu trả lời viết sẵn · chưa kết nối mô hình AI hoặc dữ liệu cá nhân.</p>
    </div>
  );
}
