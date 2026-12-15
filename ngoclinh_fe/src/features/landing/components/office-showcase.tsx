"use client";

import { useState } from "react";
import Image from "next/image";
import type { CSSProperties } from "react";
import { BookOpen, Calculator, CalendarDays, Coffee, CupSoda, FolderOpen, Headset, KeyRound, Palette, ShieldCheck, Sparkles, ChartNoAxesCombined } from "lucide-react";

const members = [
  {id:"gay",name:"Mèo Gầy",role:"Trợ lý điều hành AI",avatar:"/images/mascots/meo-gay/idle.svg",tone:"#69dfe1",icon:Sparkles,greeting:"Cô cứ hỏi, có Gầy đây!",mission:"Gầy tiếp nhận yêu cầu, điều phối các trợ lý và tổng hợp kết quả để cô dễ dàng làm việc."},
  {id:"beo",name:"Mèo Béo",role:"Trưởng phòng · Admin",avatar:"/images/landing/ec5cce034e.svg",tone:"#e88ec6",icon:Headset,greeting:"Chào cô, Béo đây!",mission:"Béo là Admin hỗ trợ thật. Béo quản trị hệ thống, tiếp nhận góp ý và giúp cô xử lý vấn đề kỹ thuật."},
  {id:"gac",name:"Mèo Gác",role:"Trưởng ban An ninh",avatar:"/images/mascots/meo-gac/idle.svg",tone:"#a9bde1",icon:ShieldCheck,greeting:"Chào cô Linh, Gác đây!",mission:"Cô cứ yên tâm làm việc nhé! Gác sẽ canh giữ cánh cửa văn phòng, xác thực đăng nhập, quản lý và thu hồi phiên, kiểm soát quyền truy cập, cảnh báo bất thường và bảo vệ tài khoản của cô. ♡"},
  {id:"muop",name:"Mèo Mướp",role:"Thư ký điều phối",avatar:"/images/mascots/meo-muop/idle.svg",tone:"#e88ec6",icon:CalendarDays,greeting:"Mướp chào cô Linh!",mission:"Mướp sẽ sắp xếp lịch dạy, tìm giờ trống, nhắc việc và chuẩn bị kế hoạch mỗi ngày."},
  {id:"mun",name:"Mèo Mun",role:"Kế toán trưởng",avatar:"/images/mascots/meo-mun/idle.svg",tone:"#f6c964",icon:Calculator,greeting:"Chào cô, Mun giữ sổ tiền nhé!",mission:"Mun sẽ theo dõi học phí, công nợ, doanh thu và đối soát các khoản thanh toán."},
  {id:"mot",name:"Mèo Mọt",role:"Trưởng ban học thuật",avatar:"/images/mascots/meo-mot/idle.svg",tone:"#d5c3eb",icon:BookOpen,greeting:"Mọt chào cô, mình cùng học nhé!",mission:"Mọt sẽ soạn giáo án, bài tập, đề kiểm tra và tìm phương pháp giảng dạy phù hợp."},
  {id:"ti",name:"Mèo Tí",role:"Theo dõi học sinh",avatar:"/images/mascots/meo-ti/idle.svg",tone:"#f8b9d5",icon:ChartNoAxesCombined,greeting:"Chào cô, Tí có mặt!",mission:"Tí sẽ theo dõi chuyên cần, tiến bộ và kết quả học tập, giúp cô tổng hợp nhận xét học sinh."},
  {id:"bong",name:"Mèo Bông",role:"Thủ thư",avatar:"/images/mascots/meo-bong/idle.svg",tone:"#69dfe1",icon:FolderOpen,greeting:"Chào cô đến thư viện của Bông!",mission:"Bông sẽ phân loại, sắp xếp và tìm lại giáo án, bài tập cùng các tài liệu giảng dạy."},
  {id:"tam-the",name:"Mèo Tam Thể",role:"Chuyên viên sáng tạo",avatar:"/images/mascots/meo-tam-the/idle.svg",tone:"#f6c964",icon:Palette,greeting:"Tam Thể chào cô!",mission:"Tam Thể sẽ giúp cô thiết kế học liệu, hình minh họa, flashcard, sticker và trang trí sổ."},
] as const;

function OfficeWall(){
  return <svg className="office-wall-art" viewBox="0 0 1060 156" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g stroke="#2d2540" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      <rect x="35" y="14" width="142" height="110" rx="3" fill="#fffdfc"/>
      <rect x="43" y="22" width="126" height="94" fill="#bde6e8"/>
      <circle cx="139" cy="43" r="13" fill="#f6c964" stroke="none"/>
      <path d="M43 98Q67 55 96 97Q128 62 169 95V116H43Z" fill="#9ac6a0" stroke="none"/>
      <path d="M106 22V116M43 68H169" stroke="#fffdfc" strokeWidth="6"/>
      <path d="M43 22Q63 35 66 55L43 79ZM169 22Q149 35 146 55L169 79Z" fill="#e88ec6"/>
      <rect x="376" y="18" width="316" height="70" rx="4" fill="#2d2540" stroke="none"/>
      <rect x="370" y="12" width="316" height="70" rx="4" fill="#f6c964"/>
      <text x="528" y="36" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2d2540" stroke="none" letterSpacing="2">PHÒNG LÀM VIỆC NHỎ</text>
      <text x="528" y="65" textAnchor="middle" fontSize="27" fontWeight="800" fill="#2d2540" stroke="none">MÈO OFFICE ♡</text>
      <rect x="224" y="26" width="98" height="73" fill="#fffdfc" transform="rotate(-4 273 62)"/>
      <path d="M237 44H307M237 60H298M237 76H302" stroke="#d4c4d5" strokeWidth="1.5"/>
      <rect x="235" y="34" width="23" height="24" fill="#e88ec6" transform="rotate(-5 246 46)"/>
      <rect x="281" y="65" width="29" height="24" fill="#69dfe1" transform="rotate(5 295 77)"/>
      <rect x="760" y="16" width="158" height="112" fill="#fffdfc"/>
      {[0,1].map(row=><g key={row} transform={"translate(0 "+row*49+")"}>{[0,1,2,3,4,5,6].map(i=><rect key={i} x={769+i*20} y={27+(i%3)*4} width="15" height={34-(i%3)*4} rx="1" fill={["#e88ec6","#69dfe1","#f6c964","#d5c3eb","#f6c964","#e88ec6","#69dfe1"][i]}/>)}<path d="M760 61H918V68H760Z" fill="#d4ae8e"/></g>)}
      <g transform="translate(938 13)"><rect x="0" y="0" width="98" height="130" rx="3" fill="#596a8c"/><rect x="9" y="10" width="80" height="120" fill="#a9bde1"/><rect x="22" y="22" width="54" height="35" rx="3" fill="#fffdfc"/><text x="49" y="36" textAnchor="middle" fontSize="9" fontWeight="800" fill="#2d2540" stroke="none">LỐI VÀO</text><path d="M42 42H56V50H42Z" fill="#f6c964"/><circle cx="75" cy="83" r="4" fill="#f6c964"/><path d="M14 65H84" stroke="#596a8c" strokeWidth="1.5"/><rect x="-18" y="65" width="14" height="23" rx="2" fill="#fffdfc"/><circle cx="-11" cy="72" r="3" fill="#69dfe1" strokeWidth="1"/></g>
      <path d="M0 143H1060V153H0Z" fill="#b98e78"/>
    </g>
  </svg>;
}

export function OfficeShowcase(){
  const [selected,setSelected]=useState<string|null>(null);
  return <div className="office-demo" data-testid="future-office-demo">
    <div className="office-scene">
      <div className="office-wall"><OfficeWall/><span className="office-wall-mobile">MÈO OFFICE ♡</span></div>
      <div className="office-room-grid">
        {members.map(m=>{
          const isSelected=selected===m.id;
          const isAdmin=m.id==="beo";
          const isSecurity=m.id==="gac";
          const Icon=m.icon;
          return <div key={m.id} className={"office-workplace"+(isAdmin?" office-admin":"")+(isSecurity?" office-security":"")+(isSelected?" is-selected":"")} style={{"--station-tone":m.tone} as CSSProperties}>
            <button type="button" className="office-station" aria-label={"Gặp "+m.name} aria-expanded={isSelected} aria-controls={isSelected?"office-greeting-"+m.id:undefined} onClick={()=>setSelected(old=>old===m.id?null:m.id)}>
              <span className="office-rug" aria-hidden="true"/>
              <span className="office-chair" aria-hidden="true"/>
              <Image className="office-avatar" src={m.avatar} alt="" width={112} height={112}/>
              {isAdmin&&<><span className="office-admin-badge" aria-hidden="true"><ShieldCheck size={14}/> ADMIN</span><Sparkles className="office-admin-sparkle" size={22} aria-hidden="true"/></>}
              {isSecurity&&<span className="office-security-badge" aria-hidden="true"><ShieldCheck size={14}/> AN NINH</span>}
              <span className="office-desk" aria-hidden="true">
                <span className="office-monitor"><Icon size={23}/><i/></span>
                <span className="office-book"/><span className="office-mug">{isAdmin?<CupSoda size={15}/>:isSecurity?<KeyRound size={15}/>:<Coffee size={15}/>}</span><span className="office-drawer"/>
              </span>
              <span className="office-nameplate"><b>{m.name}</b><small>{m.role}</small></span>
            </button>
            {isSelected&&<div className="office-greeting-bubble" id={"office-greeting-"+m.id} role="status"><b>{m.greeting}</b><p>{m.mission}</p></div>}
          </div>;
        })}
      </div>
      <div className="office-room-footer" aria-hidden="true"><span>♡</span><i/><Coffee size={19}/><span>Góc nghỉ một chút</span><i/><span>✦</span></div>
    </div>
    <p className="future-demo-caption">Chạm vào từng mèo để xem lời chào và biết mèo ấy phụ trách việc gì · Mèo Office là ý tưởng dự kiến.</p>
  </div>;
}
