"use client";

import { useState } from "react";
import { BookOpen, Bookmark, ChevronLeft, ChevronRight, PenLine, Plus, RotateCcw } from "lucide-react";

type Paper = "lined" | "grid" | "dots";
type NotePage = { id: number; title: string; date: string; category: string; paper: Paper; body: string; bookmarked: boolean };

const initialPages: NotePage[] = [
  {id:1,title:"Sau buổi dạy",date:"15.12.2026",category:"Giảng dạy",paper:"lined",body:"An đã nhớ cách thêm -s/-es.\nBuổi sau luyện thêm câu phủ định.\n\nMột bước nhỏ, tiến bộ mỗi ngày ♡",bookmarked:true},
  {id:2,title:"Những việc cần nhớ",date:"16.12.2026",category:"Công việc",paper:"grid",body:"□ Chuẩn bị flashcard Unit 3\n□ In bài tập cho lớp 7A\n□ Xem lại lịch dạy tuần tới",bookmarked:false},
  {id:3,title:"Gửi mình một chút dịu dàng",date:"16.12.2026",category:"Cá nhân",paper:"dots",body:"Hôm nay đã làm tốt rồi.\nDành một chút thời gian cho bản thân.\n\nUống trà, đọc sách, nghỉ ngơi.",bookmarked:false},
];
const paperOptions: {value:Paper;label:string}[] = [{value:"lined",label:"Kẻ ngang"},{value:"grid",label:"Ô vuông"},{value:"dots",label:"Chấm bi"}];

export function NotebookShowcase(){
  const [pages,setPages]=useState<NotePage[]>(initialPages);
  const [index,setIndex]=useState(0);
  const page=pages[index];
  function update(changes:Partial<NotePage>){
    setPages(old=>old.map((item,i)=>i===index?{...item,...changes}:item));
  }
  function addPage(){
    if(pages.length>=6)return;
    setPages(old=>[...old,{id:old.length+1,title:"Trang ghi chú mới",date:"16.12.2026",category:"Ghi chú",paper:"lined",body:"",bookmarked:false}]);
    setIndex(pages.length);
  }
  return <div className="notebook-demo" data-testid="future-notebook-demo">
    <div className="notebook-cover">
      <div className="notebook-cover-sticker" aria-hidden="true"><BookOpen size={19}/> SỔ CỦA LINH ♡</div>
      <div className="notebook-tabs" role="group" aria-label="Chọn trang ghi chú mẫu">
        {pages.map((item,i)=><button type="button" key={item.id} className={"notebook-tab tone-"+i%3} aria-pressed={index===i} onClick={()=>setIndex(i)} title={item.title}>{String(i+1).padStart(2,"0")}{item.bookmarked&&<span aria-hidden="true">♥</span>}</button>)}
      </div>
      <div className={"notebook-sheet paper-"+page.paper}>
        <div className="notebook-binding" aria-hidden="true">{Array.from({length:8},(_,i)=><i key={i}/>)}</div>
        <div className="notebook-washi" aria-hidden="true"/>
        <div className="notebook-page-meta"><span>{page.date} · {page.category}</span><button type="button" className="notebook-bookmark" aria-pressed={page.bookmarked} aria-label={page.bookmarked?"Bỏ đánh dấu trang":"Đánh dấu trang"} onClick={()=>update({bookmarked:!page.bookmarked})}><Bookmark size={21} fill={page.bookmarked?"currentColor":"none"} aria-hidden="true"/></button></div>
        <label className="sr-only" htmlFor="notebook-title">Tiêu đề ghi chú</label><input id="notebook-title" value={page.title} maxLength={70} onChange={e=>update({title:e.target.value})} className="notebook-page-title"/>
        <label className="sr-only" htmlFor="notebook-body">Nội dung ghi chú</label><textarea id="notebook-body" value={page.body} maxLength={500} onChange={e=>update({body:e.target.value})} placeholder="Ghi điều cô muốn nhớ…" className="notebook-writing" rows={6}/>
        <div className="notebook-paper-footer"><span><PenLine size={13} aria-hidden="true"/> Chạm vào giấy để viết</span><span>{String(index+1).padStart(2,"0")}</span></div>
      </div>
    </div>
    <div className="notebook-controls">
      <div className="notebook-paper-options" role="group" aria-label="Chọn loại giấy">{paperOptions.map(item=><button type="button" key={item.value} aria-pressed={page.paper===item.value} onClick={()=>update({paper:item.value})}>{item.label}</button>)}</div>
      <div className="notebook-page-nav"><button type="button" aria-label="Trang trước" disabled={index===0} onClick={()=>setIndex(i=>i-1)}><ChevronLeft size={20}/></button><span aria-live="polite">Trang {index+1}/{pages.length}</span><button type="button" aria-label="Trang sau" disabled={index===pages.length-1} onClick={()=>setIndex(i=>i+1)}><ChevronRight size={20}/></button></div>
      <div className="notebook-extra-actions"><button type="button" className="mini-btn mint" disabled={pages.length>=6} onClick={addPage}><Plus size={15} aria-hidden="true"/> Thêm trang</button><button type="button" className="mini-btn" onClick={()=>{setPages(initialPages);setIndex(0)}}><RotateCcw size={14} aria-hidden="true"/> Đặt lại</button></div>
    </div>
    <p className="future-demo-caption">Sổ minh họa · nội dung chỉ giữ trong phiên xem trang, không lưu dữ liệu thật.</p>
  </div>;
}
