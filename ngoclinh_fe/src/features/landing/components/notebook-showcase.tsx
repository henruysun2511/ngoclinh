"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { BookOpen, Bookmark, ChevronLeft, ChevronRight, Plus, RotateCcw, CalendarDays, UserRound, Wallet } from "lucide-react";

type Paper = "lined" | "grid" | "dots" | "rose";
type NotePage = { title:string; category:string; paper:Paper; body:string; marked:boolean; kind:"day"|"lesson"|"plan"|"personal"|"blank" };
type Flip = { from:number; to:number; activeTo?:number; direction:1|-1; progress:number; settling:boolean; commit:boolean };
const seed:NotePage[]=[
  {title:"Thứ Ba, 15 tháng 12 ✦",category:"Một ngày của Linh",paper:"lined",body:"Một ngày thật nhẹ nhàng.\nHôm nay mình sẽ dạy thật vui và nhớ dành một chút thời gian cho bản thân.",marked:true,kind:"day"},
  {title:"Nhật ký giảng dạy",category:"Những điều cần nhớ",paper:"dots",body:"Mục tiêu: ôn thì hiện tại đơn, luyện 5 câu hỏi và giao bài tập về nhà.",marked:false,kind:"lesson"},
  {title:"Kế hoạch tuần tới",category:"Công việc",paper:"grid",body:"Chuẩn bị flashcard Unit 3.\nIn bài tập cho lớp 7A.\nXem lại lịch dạy tuần tới.",marked:false,kind:"plan"},
  {title:"Một chút cho mình ♡",category:"Cá nhân",paper:"rose",body:"Hôm nay đã làm tốt rồi.\nDành một chút thời gian cho bản thân.\nUống trà, đọc sách, nghỉ ngơi.",marked:false,kind:"personal"},
];
const papers:{value:Paper;label:string}[]=[{value:"lined",label:"Kẻ ngang"},{value:"grid",label:"Ô vuông"},{value:"dots",label:"Chấm bi"},{value:"rose",label:"Hồng"}];

function PhotoArt(){return <svg viewBox="0 0 160 108" role="img" aria-label="Góc học nhỏ bên cửa sổ">
  <rect width="160" height="108" fill="#d8ecec"/><rect x="10" y="8" width="92" height="76" fill="#fff9e8" stroke="#2d2540" strokeWidth="2"/>
  <rect x="15" y="13" width="82" height="66" fill="#a8d8df"/><circle cx="79" cy="28" r="12" fill="#f6c964"/>
  <path d="M15 68Q39 30 58 67Q78 41 97 65V79H15Z" fill="#92b4a1"/><path d="M56 13V79M15 45H97" stroke="#fff9e8" strokeWidth="4"/>
  <path d="M0 88H160V108H0Z" fill="#c99e80"/><path d="M113 48L112 24 124 34Q135 30 145 34L153 24 151 48Q159 67 133 68Q106 68 113 48Z" fill="#fff2d6" stroke="#2d2540" strokeWidth="2"/>
  <path d="M119 47q4-5 7 0M138 47q4-5 7 0M131 53l4 0" stroke="#2d2540" fill="none" strokeWidth="1.6"/>
  <path d="M120 67Q132 75 146 67L150 86H115Z" fill="#e88ec6" stroke="#2d2540"/><rect x="26" y="78" width="48" height="8" rx="1" fill="#e88ec6" stroke="#2d2540"/><rect x="29" y="70" width="42" height="8" rx="1" fill="#69dfe1" stroke="#2d2540"/>
  <path d="M83 70h16l-2 17H85zM99 73q12 0 4 8h-5" fill="#fff2d6" stroke="#2d2540"/><path d="M90 66q-5-5 1-10" fill="none" stroke="#fff" strokeWidth="2"/>
</svg>}
function Flowers(){return <svg viewBox="0 0 95 136" aria-hidden="true">
  <g fill="none" stroke="#798767" strokeWidth="1.7" strokeLinecap="round"><path d="M51 130Q43 68 22 20M51 130Q57 61 65 9M51 130Q75 90 83 46M51 130Q32 92 12 65"/><path d="M47 110q-24-3-22-19q19 3 22 19M54 99q20-15 25-4q-10 12-25 4M43 76q-19-8-14-16q16 4 14 16" fill="#a5ae83"/></g>
  {[[22,20],[28,32],[33,44],[39,56],[65,9],[63,23],[60,35],[58,48],[83,46],[79,58],[74,68],[12,65],[21,77],[30,89]].map(([x,y],i)=><g key={i} transform={"translate("+x+" "+y+") rotate("+(i%2?20:-22)+")"}><ellipse cx="-3" cy="0" rx="4" ry="6" fill="#9c83ad"/><ellipse cx="3" cy="-3" rx="3.7" ry="6" fill="#c1a1cb"/><ellipse cy="-6" rx="3.3" ry="5" fill="#ad91b8"/></g>)}
</svg>}

function PageArt({page,number,active=false,preview=false,checks,onCheck,onSelect,onChange}:{page?:NotePage;number:number;active?:boolean;preview?:boolean;checks:boolean[];onCheck?:(i:number)=>void;onSelect?:()=>void;onChange?:(changes:Partial<NotePage>)=>void}){
  if(!page)return <div className="journal-page paper-lined journal-empty"><span>Những trang còn đang chờ… ♡</span></div>;
  return <article className={"journal-page paper-"+page.paper+" kind-"+page.kind+(active?" is-active":"")} onFocus={onSelect}>
    <header className="journal-page-head"><span>MÈO BÉO · {page.category}</span><span>12 / 2026</span></header>
    {page.marked&&<span className="journal-ribbon" aria-hidden="true">♥</span>}
    {preview?<div className="journal-title">{page.title}</div>:<input className="journal-title" aria-label={"Tiêu đề trang "+number} value={page.title} maxLength={70} onChange={e=>onChange?.({title:e.target.value})}/>}
    {preview?<div className="journal-writing">{page.body}</div>:<textarea className="journal-writing" aria-label={"Nội dung trang "+number} value={page.body} maxLength={500} onChange={e=>onChange?.({body:e.target.value})} placeholder="Viết điều cô muốn nhớ…"/>}
    {page.kind==="day"&&<>
      <div className="journal-collage">
        <div className="journal-sticky"><b>Việc nhỏ hôm nay</b>{["Soạn bài cho An","Chuẩn bị đề ôn","Uống đủ nước"].map((item,i)=><label key={item} className={checks[i]?"checked":""}>{preview?<span>{checks[i]?"☑":"□"}</span>:<input type="checkbox" checked={checks[i]} onChange={()=>onCheck?.(i)}/>}<span>{item}</span></label>)}</div>
        <figure className="journal-photo"><PhotoArt/><figcaption>góc học nhỏ ♡</figcaption></figure>
      </div>
      <div className="journal-quote"><p>Chậm một chút cũng được,<br/>miễn là vẫn tiến về phía trước.</p><Flowers/></div>
      <div className="journal-day-sign">♡ một ngày đáng nhớ.</div>
    </>}
    {page.kind==="lesson"&&<>
      <div className="journal-widgets">
        <div className="journal-widget"><small><UserRound size={13}/> HỌC SINH</small><b>Minh An</b><span>Tiếng Anh · Lớp 7</span><span>150.000đ / buổi</span><em>Đang học</em></div>
        <div className="journal-widget"><small><CalendarDays size={13}/> LỊCH DẠY</small><b>Thứ Ba, 15/12</b><span>19:00 – 20:30</span><span>Tiếp theo: Thứ Năm</span><em>19:00</em></div>
      </div>
      <div className="journal-lesson-bottom"><div className="journal-widget tuition"><small><Wallet size={13}/> HỌC PHÍ · BẢN CHỤP</small><b>Tháng 12</b><div><span>Phải thu</span><strong>1.200.000đ</strong></div><div><span>Đã thu</span><strong>750.000đ</strong></div><div><span>Còn nợ</span><strong>450.000đ</strong></div></div><div className="journal-envelope" aria-hidden="true"><i/><span>♡</span><small>Gửi Linh</small></div></div>
      <div className="journal-day-sign">✦ Mỗi buổi dạy, một niềm vui.</div>
    </>}
    {page.kind==="plan"&&<><div className="journal-week">{["T2","T3","T4","T5","T6","T7","CN"].map((d,i)=><div key={d}><b>{d}</b><span>{i===0||i===3?"Dạy An":i===1?"Lớp 7A":i===5?"Ôn bài":"♡"}</span></div>)}</div><div className="journal-sticky plan"><b>Nhắc mình một chút</b><p>Chuẩn bị bài trước một ngày. Để dành một khoảng trống nghỉ ngơi.</p></div><div className="journal-day-sign">✦ Mỗi ngày một bước nhỏ.</div></>}
    {page.kind==="personal"&&<><div className="journal-personal-art"><Flowers/><span>Điều nhỏ xinh<br/>cũng đáng được nhớ.</span></div><figure className="journal-photo personal"><PhotoArt/><figcaption>một góc bình yên</figcaption></figure><div className="journal-day-sign">♡ gửi mình, từ mình.</div></>}
    <footer className="journal-page-foot">— {String(number).padStart(2,"0")} —</footer>
  </article>;
}

export function NotebookShowcase(){
  const [pages,setPages]=useState(seed);
  const [index,setIndex]=useState(0);
  const [active,setActive]=useState(0);
  const [single,setSingle]=useState(false);
  const [flip,setFlip]=useState<Flip|null>(null);
  const [checks,setChecks]=useState([true,false,false]);
  const drag=useRef<{id:number;x:number;width:number;direction:1|-1;target:number}|null>(null);
  const step=single?1:2;
  const start=single?index:Math.floor(index/2)*2;
  const busy=flip!==null;
  useEffect(()=>{
    const m=window.matchMedia("(max-width: 640px)");
    const sync=()=>{setSingle(m.matches);setFlip(null);drag.current=null;};
    sync();m.addEventListener("change",sync);return()=>m.removeEventListener("change",sync);
  },[]);
  useEffect(()=>{
    if(!flip?.settling)return;
    const timer=window.setTimeout(()=>{
      if(flip.commit){setIndex(flip.to);setActive(flip.activeTo??flip.to);}
      setFlip(null);
    },480);
    return()=>window.clearTimeout(timer);
  },[flip]);
  function update(i:number,changes:Partial<NotePage>){setPages(old=>old.map((p,n)=>n===i?{...p,...changes}:p));setActive(i);}
  function destination(dir:1|-1){return start+dir*step;}
  function canTurn(dir:1|-1){const to=destination(dir);return to>=0&&to<pages.length;}
  function turn(to:number,activeTo=to){
    if(busy||to<0||to>=pages.length||to===start)return;
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setIndex(to);setActive(activeTo);return;}
    setFlip({from:start,to,activeTo,direction:to>start?1:-1,progress:0,settling:true,commit:true});
  }
  function jump(i:number){if(busy)return;const to=single?i:Math.floor(i/2)*2;if(to===start){setActive(i);return;}turn(to,i);}
  function begin(e:ReactPointerEvent<HTMLButtonElement>,dir:1|-1){
    if(busy||!canTurn(dir)||e.button!==0)return;
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const width=e.currentTarget.closest(".journal-spread")?.getBoundingClientRect().width||320;
    drag.current={id:e.pointerId,x:e.clientX,width:width/step,direction:dir,target:destination(dir)};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e:ReactPointerEvent<HTMLButtonElement>){
    const d=drag.current;if(!d||d.id!==e.pointerId)return;
    const progress=Math.max(0,Math.min(.95,(d.x-e.clientX)*d.direction/d.width));
    if(Math.abs(d.x-e.clientX)<5&&!flip)return;
    setFlip({from:start,to:d.target,direction:d.direction,progress,settling:false,commit:false});
  }
  function finish(e:ReactPointerEvent<HTMLButtonElement>,cancel=false){
    const d=drag.current;if(!d||d.id!==e.pointerId)return;
    drag.current=null;
    const progress=Math.max(0,Math.min(.95,(d.x-e.clientX)*d.direction/d.width));
    const tap=Math.abs(d.x-e.clientX)<5;
    setFlip({from:start,to:d.target,direction:d.direction,progress,settling:true,commit:!cancel&&(tap||progress>=.22)});
  }
  function addPage(){
    if(busy||pages.length>=6)return;
    const i=pages.length;setPages(old=>[...old,{title:"Trang ghi chú mới",category:"Ghi chú",paper:"lined",body:"",marked:false,kind:"blank"}]);setIndex(i);setActive(i);
  }
  const selected=pages[active]||pages[start];
  function renderPage(i:number,preview=false){return <PageArt page={pages[i]} number={i+1} active={!preview&&i===active} preview={preview} checks={checks} onSelect={()=>setActive(i)} onChange={changes=>update(i,changes)} onCheck={n=>setChecks(old=>old.map((v,j)=>j===n?!v:v))}/>;}
  const left=flip?(single?flip.to:flip.direction===1?flip.from:flip.to):start;
  const right=flip?(flip.direction===1?flip.to+1:flip.from+1):start+1;
  const front=flip?(single?flip.from:flip.direction===1?flip.from+1:flip.from):0;
  const back=flip?(single?flip.to:flip.direction===1?flip.to:flip.to+1):0;
  function corner(dir:1|-1){return <button type="button" className={"journal-corner "+(dir===1?"next":"prev")} aria-label={dir===1?"Lật góc trang sang trang sau":"Lật góc trang về trang trước"} disabled={!canTurn(dir)||!!flip?.settling} onPointerDown={e=>begin(e,dir)} onPointerMove={move} onPointerUp={e=>finish(e)} onPointerCancel={e=>finish(e,true)} onClick={e=>{if(e.detail===0||window.matchMedia("(prefers-reduced-motion: reduce)").matches)turn(destination(dir))}}><span aria-hidden="true">{dir===1?"↗":"↖"}</span></button>;}
  const angle=flip?-flip.direction*180*flip.progress:0;
  const flipStyle=flip?{"--flip-start":angle+"deg","--flip-end":(flip.commit?-flip.direction*180:0)+"deg",transform:"rotateY("+angle+"deg)"} as CSSProperties:undefined;
  return <div className="notebook-demo journal-demo" data-testid="future-notebook-demo" onKeyDown={e=>{if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return;if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();turn(destination(e.key==="ArrowRight"?1:-1));}}}>
    <div className="journal-desk-top"><span className="journal-tag"><BookOpen size={17} aria-hidden="true"/> NHẬT KÝ THÁNG 12</span><span className="journal-desk-hand">viết một chút, vui một chút ♡</span></div>
    <div className={"journal-book-space"+(single?" is-single":"")}>
      <div className="journal-spread" data-testid="notebook-spread" data-flipping={busy}>
        <div className="journal-leaves" aria-hidden={busy?true:undefined}>
          <div className="journal-leaf left">{renderPage(left,busy)}</div>
          {!single&&<div className="journal-leaf right">{renderPage(right,busy)}</div>}
        </div>
        {!single&&<div className="journal-binding" aria-hidden="true">{Array.from({length:9},(_,i)=><i key={i}/>)}</div>}
        {flip&&<div className={"journal-flip "+(flip.direction===1?"forward":"backward")+(flip.settling?" settling":"")} style={flipStyle} aria-hidden="true"><div className="journal-face front">{renderPage(front,true)}</div><div className="journal-face back">{renderPage(back,true)}</div></div>}
        {corner(-1)}{corner(1)}
      </div>
    </div>
    <div className="journal-navigation">
      <button type="button" className="mini-btn" aria-label="Trang trước" disabled={busy||!canTurn(-1)} onClick={()=>turn(destination(-1))}><ChevronLeft size={19}/></button>
      <span aria-live="polite">Trang {start+1}{!single&&start+1<pages.length?"–"+(start+2):""} / {pages.length}</span>
      <button type="button" className="mini-btn" aria-label="Trang sau" disabled={busy||!canTurn(1)} onClick={()=>turn(destination(1))}><ChevronRight size={19}/></button>
    </div>
    <div className="journal-thumbnails" role="group" aria-label="Chọn trang ghi chú mẫu">{pages.map((p,i)=><button type="button" className={"journal-thumb paper-"+p.paper} key={i} aria-pressed={i===active} aria-label={"Mở trang "+(i+1)+": "+p.title} disabled={busy} onClick={()=>jump(i)}><i/><small>{String(i+1).padStart(2,"0")}{p.marked?" ♥":""}</small></button>)}</div>
    <div className="journal-controls">
      <div className="journal-paper-options" role="group" aria-label="Chọn loại giấy">{papers.map(p=><button type="button" key={p.value} className={"paper-"+p.value} disabled={busy} aria-pressed={selected.paper===p.value} onClick={()=>update(active,{paper:p.value})}>{p.label}</button>)}</div>
      <div className="journal-actions"><button type="button" className="mini-btn" disabled={busy} aria-pressed={selected.marked} aria-label={selected.marked?"Bỏ đánh dấu trang":"Đánh dấu trang"} onClick={()=>update(active,{marked:!selected.marked})}><Bookmark size={15} fill={selected.marked?"currentColor":"none"}/> Đánh dấu</button><button type="button" className="mini-btn mint" disabled={busy||pages.length>=6} onClick={addPage}><Plus size={15}/> Thêm trang</button><button type="button" className="mini-btn" disabled={busy} onClick={()=>{setPages(seed);setIndex(0);setActive(0);setChecks([true,false,false]);}}><RotateCcw size={14}/> Đặt lại</button></div>
    </div>
    <p className="future-demo-caption">Bấm hoặc kéo góc giấy để lật trang · Có thể sửa chữ, tick checklist và đánh dấu · Dữ liệu mẫu, không lưu thật.</p>
  </div>;
}
