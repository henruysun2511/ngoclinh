"use client";

import { useState } from "react";
import { FileText, FolderOpen, ImageIcon } from "lucide-react";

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

