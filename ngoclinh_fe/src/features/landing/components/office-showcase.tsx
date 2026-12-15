"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Headset, Sparkles, Coffee, RotateCcw } from "lucide-react";

const members = [
  {name:"Mèo Béo",role:"Admin · Người hỗ trợ thật",avatar:"/images/landing/ec5cce034e.svg",greeting:"Cô Linh cần Béo hỗ trợ gì không?",actions:[
    {label:"Gửi phản hồi",answer:"Đây sẽ là nơi cô gửi góp ý để Béo cải thiện cuốn sổ gia sư."},
    {label:"Báo lỗi hệ thống",answer:"Cô có thể mô tả lỗi và gửi thông tin cho Admin kiểm tra."},
    {label:"Chat với Admin",answer:"Kết nối với kênh hỗ trợ hiện tại của Mèo Béo."}
  ]},
  {name:"Mèo Gầy",role:"Trợ lý AI · Dự kiến",avatar:"/images/mascots/meo-gay/idle.svg",greeting:"Hôm nay cô muốn Gầy giúp việc gì?",actions:[
    {label:"Kiểm tra lịch dạy",answer:"Ví dụ: hôm nay cô có 2 buổi, lúc 18:00 và 20:00."},
    {label:"Tổng hợp học phí",answer:"Ví dụ: tháng này đã thu 6.900.000đ, còn 1.500.000đ phải thu."},
    {label:"Soạn giáo án",answer:"Ví dụ: giáo án Present Simple gồm khởi động, kiến thức và luyện tập."}
  ]}
] as const;

function RoomArt(){
  return <svg className="office-room-art" viewBox="0 0 720 444" aria-hidden="true">
    <defs>
      <pattern id="office-floor" width="86" height="30" patternUnits="userSpaceOnUse"><rect width="86" height="30" fill="#ecd7be"/><path d="M0 0H86M43 0V15M0 15H86M0 15V30" stroke="#d0b394" strokeWidth="1.3"/></pattern>
      <pattern id="office-wall" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#f9e8f0"/><path d="M14 0V28" stroke="#eed5e3" strokeWidth="1"/></pattern>
      <pattern id="office-rug" width="21" height="21" patternUnits="userSpaceOnUse"><rect width="21" height="21" fill="#f6d4e8"/><path d="M10.5 3L18 10.5 10.5 18 3 10.5Z" stroke="#d9a8c9" strokeWidth=".8" fill="none"/></pattern>
    </defs>
    <g stroke="#2d2540" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      <rect x="2" y="2" width="716" height="440" rx="7" fill="url(#office-wall)"/>
      <path d="M3 177H717V441H3Z" fill="url(#office-floor)"/>
      <path d="M3 177H717V186H3Z" fill="#b98e78"/>
      <rect x="23" y="22" width="133" height="125" rx="3" fill="#fffdfc"/>
      <rect x="31" y="30" width="117" height="109" fill="#bde6e8"/>
      <circle cx="120" cy="52" r="14" fill="#f6c964" stroke="none"/>
      <path d="M31 114Q56 64 86 112Q116 77 148 113V139H31Z" fill="#9ac6a0" stroke="none"/>
      <path d="M89.5 30V139M31 84H148" stroke="#fffdfc" strokeWidth="6"/>
      <path d="M31 30Q52 40 55 67L31 91ZM148 30Q127 40 124 67L148 91Z" fill="#e88ec6"/>
      <rect x="205" y="21" width="310" height="47" rx="4" fill="#2d2540" stroke="none"/>
      <rect x="201" y="17" width="310" height="47" rx="4" fill="#f6c964"/>
      <text x="356" y="37" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2d2540" stroke="none" letterSpacing="2">PHÒNG LÀM VIỆC NHỎ</text>
      <text x="356" y="54" textAnchor="middle" fontSize="17" fontWeight="800" fill="#2d2540" stroke="none">MÈO OFFICE ♡</text>
      <rect x="291" y="83" width="133" height="76" fill="#fffdfc" transform="rotate(-2 357 121)"/>
      <path d="M308 103H407M308 119H398M308 135H389" stroke="#d4c4d5" strokeWidth="1.5"/>
      <rect x="304" y="91" width="25" height="24" fill="#f6c964" transform="rotate(-5 316 103)"/>
      <rect x="382" y="119" width="27" height="24" fill="#69dfe1" transform="rotate(5 395 131)"/>
      <text x="357" y="128" textAnchor="middle" fontSize="10" fill="#c9468f" stroke="none">việc nhỏ hôm nay</text>
      <rect x="565" y="22" width="132" height="127" fill="#fffdfc"/>
      {[0,1].map(row=><g key={row} transform={"translate(0 "+row*55+")"}>{[0,1,2,3,4,5].map((i)=><rect key={i} x={573+i*19} y={35+(i%3)*5} width="15" height={40-(i%3)*5} rx="1" fill={["#e88ec6","#69dfe1","#f6c964","#d5c3eb","#f6c964","#e88ec6"][i]}/>)}<path d="M565 75H697V81H565Z" fill="#d4ae8e"/></g>)}
      <rect x="230" y="292" width="260" height="136" rx="28" fill="url(#office-rug)" stroke="#c28caa" strokeDasharray="4 5"/>
      <ellipse cx="360" cy="381" rx="89" ry="24" fill="#b99782" opacity=".28" stroke="none"/>
      <path d="M291 352V390M429 352V390" stroke="#88614f" strokeWidth="6"/>
      <ellipse cx="360" cy="349" rx="78" ry="31" fill="#d8b18d"/>
      <rect x="323" y="332" width="39" height="26" rx="2" fill="#fffdfc" transform="rotate(-12 342 345)"/>
      <path d="M330 340L354 335M331 345L355 340M332 350L356 345" stroke="#c5b8c7" strokeWidth="1"/>
      <path d="M383 333H405V352Q394 360 383 352ZM405 337Q420 337 411 348H405" fill="#f6c964"/>
      <path d="M390 329Q382 320 392 313M399 328Q391 319 401 311" fill="none" stroke="#fffdfc" strokeWidth="2"/>
      <g transform="translate(16 324)"><path d="M16 55Q-1 26 24 15Q43 28 29 55M27 55Q29 9 51 3Q68 27 41 55M37 55Q60 29 72 41Q69 58 45 65" fill="#87b78e"/><path d="M8 55H58L51 98H15Z" fill="#e88ec6"/><path d="M6 55H60V65H6Z" fill="#f6c964"/></g>
      <g transform="translate(626 318)"><rect x="4" y="14" width="63" height="94" rx="4" fill="#d4ae8e"/><path d="M5 45H66M5 76H66"/><path d="M24 30H46M24 60H46M24 91H46" strokeWidth="3"/><rect x="15" y="0" width="40" height="15" fill="#69dfe1"/><path d="M35 0V-12" fill="none"/></g>
    </g>
  </svg>;
}

export function OfficeShowcase(){
  const [selected,setSelected]=useState<0|1>(0);
  const [action,setAction]=useState<number|null>(null);
  const member=members[selected];
  return <div className="office-demo" data-testid="future-office-demo">
    <div className="office-scene">
      <RoomArt/>
      {members.map((m,i)=><button key={m.name} type="button" className={"office-station station-"+i} aria-label={"Gặp "+m.name} aria-pressed={selected===i} onClick={()=>{setSelected(i===0?0:1);setAction(null);}}>
        <span className="office-bubble">{selected===i?"Chào cô Linh!":i===0?"Hỗ trợ cô ♡":"Gầy ở đây!"}</span>
        <span className="office-chair"/>
        <Image className="office-avatar" src={m.avatar} alt="" width={112} height={112}/>
        <span className="office-desk"><span className="office-monitor"><i/><b/></span><span className="office-book"/><span className="office-mug"><Coffee size={15} aria-hidden="true"/></span><span className="office-drawer"/></span>
        <span className="office-nameplate"><b>{m.name}</b><small>{i===0?"ADMIN":"TRỢ LÝ AI"}</small></span>
      </button>)}
      <span className="office-common-note">Góc nghỉ một chút ♡</span>
    </div>
    <div className={"office-request tone-"+selected}>
      <div className="office-request-head"><Image src={member.avatar} width={46} height={46} alt=""/><div><b>{member.name}</b><small>{member.role}</small></div><span>MINH HỌA</span></div>
      <p className="office-greeting">{member.greeting}</p>
      <div className="office-actions" role="group" aria-label={"Yêu cầu mẫu cho "+member.name}>
        {member.actions.map((a,i)=><button type="button" key={a.label} aria-pressed={action===i} onClick={()=>setAction(i)}>{a.label}<ArrowUpRight size={13} aria-hidden="true"/></button>)}
      </div>
      <div className="office-answer" aria-live="polite">{action===null?<span>Chọn một việc để xem cách văn phòng hỗ trợ cô.</span>:<><span>{member.actions[action].answer}</span><button type="button" aria-label="Đặt lại yêu cầu mẫu" onClick={()=>setAction(null)}><RotateCcw size={15}/></button></>}</div>
      <a className="office-detail" href={selected===0?"#chat":"#future-ai"}>{selected===0?<Headset size={14}/>:<Sparkles size={14}/>} {selected===0?"Xem hỗ trợ Admin hiện tại":"Khám phá Mèo Gầy AI"} <ArrowUpRight size={13}/></a>
    </div>
    <p className="future-demo-caption">Bấm vào từng nhân vật để gặp gỡ · Kịch bản minh họa, không gửi yêu cầu thật.</p>
  </div>;
}
