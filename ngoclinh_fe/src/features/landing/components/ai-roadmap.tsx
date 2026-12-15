import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowDownRight, BookOpen, CalendarDays, FileSearch, MailOpen, MessagesSquare, ShieldCheck, Sparkles, Wallet, CalendarCheck } from "lucide-react";
import { AiDataDemo, AiFinanceDemo, AiActionDemo, AiTeachingDemo, AiLibraryDemo, AiBriefingDemo, AiModesDemo } from "./ai-roadmap-demos";

const chapters = [
  {id:"ai-data",number:"18.2",title:"Hiểu dữ liệu",icon:CalendarDays},
  {id:"ai-finance",number:"18.3",title:"Tài chính",icon:Wallet},
  {id:"ai-actions",number:"18.4",title:"Hành động",icon:CalendarCheck},
  {id:"ai-teaching",number:"18.5",title:"Giảng dạy",icon:BookOpen},
  {id:"ai-library",number:"18.6",title:"Hiểu tài liệu",icon:FileSearch},
  {id:"ai-proactive",number:"18.7",title:"Chủ động",icon:MailOpen},
  {id:"ai-modes",number:"18.8",title:"Có Mèo ở mọi nơi",icon:MessagesSquare},
];

function Chapter({index,heading,highlight,description,children,visual}:{index:number;heading:string;highlight:string;description:string;children:ReactNode;visual:ReactNode}){
  const chapter=chapters[index];
  const Icon=chapter.icon;
  return <section className={"section feature v4-feature future-feature ai-chapter"+(index%2?" reverse alt-bg":"")} id={chapter.id}>
    <div className="wrap feature-grid2 reveal">
      <div className="feature-copy">
        <div className="feature-label future-label"><Icon size={17} aria-hidden="true"/>{chapter.number} / {chapter.title.toLocaleUpperCase("vi-VN")} · DỰ KIẾN</div>
        <h2>{heading} <span className={"copy-em "+(index%2?"em-pink":"em-mint")}>{highlight}</span></h2>
        <p>{description}</p>{children}
      </div>
      <div className="visual object-visual">{visual}</div>
    </div>
  </section>;
}

export function AiRoadmap(){
  return <div className="ai-roadmap" data-testid="ai-roadmap">
    <section className="section future-feature ai-hero-section" id="future-ai">
      <div className="wrap ai-hero reveal">
        <div className="ai-hero-heading">
          <div className="future-kicker"><Sparkles size={16} aria-hidden="true"/>18.1 / MÈO AI · COMING SOON</div>
          <p className="future-hand">Mèo nghĩ cùng cô ♡</p>
          <h2>Cô cứ hỏi.<br/><span>Có Mèo đây!</span></h2>
          <p>Không chỉ là chatbot. Mèo AI được định hướng trở thành người bạn đồng hành hiểu dữ liệu, hỗ trợ giảng dạy và giúp cô thực hiện nghiệp vụ.</p>
        </div>
        <div className="ai-orbit" aria-label="Bốn khả năng chính của Mèo AI">
          <div className="ai-orbit-ring" aria-hidden="true"/>
          <div className="ai-orbit-avatar"><Image src="/images/landing/ec5cce034e.svg" width={180} height={180} alt="Mascot Mèo Béo"/><Sparkles size={32} aria-hidden="true"/></div>
          {([{t:"Hiểu dữ liệu",d:"Tra cứu nghiệp vụ",i:CalendarDays},{t:"Soạn bài",d:"Hỗ trợ giảng dạy",i:BookOpen},{t:"Hành động",d:"Cô xác nhận",i:CalendarCheck},{t:"Chủ động",d:"Gợi ý đúng lúc",i:MailOpen}]).map(({t,d,i:Icon},n)=><div className={"ai-orbit-card orbit-"+n} key={t}><Icon size={20} aria-hidden="true"/><b>{t}</b><small>{d}</small></div>)}
        </div>
        <div className="ai-hero-foot"><span><ShieldCheck size={19} aria-hidden="true"/>Admin Mèo là người hỗ trợ thật; Mèo AI là trợ lý tự động dự kiến.</span><a href="#chat">Chat hỗ trợ hiện tại ↗</a></div>
        <nav className="ai-chapter-index" aria-label="Các khả năng dự kiến của Mèo AI">{chapters.map(({id,number,title,icon:Icon})=><a href={"#"+id} key={id}><Icon size={17} aria-hidden="true"/><small>{number}</small><b>{title}</b><ArrowDownRight size={15} aria-hidden="true"/></a>)}</nav>
        <p className="ai-demo-note">Tất cả nội dung dưới đây là minh họa tính năng dự kiến, chưa phát hành.</p>
      </div>
    </section>
    <Chapter index={0} heading="Hỏi một câu," highlight="nắm được mọi thông tin." description="Tra cứu học sinh, lịch dạy, lịch sử buổi học và tìm khung giờ trống bằng ngôn ngữ tự nhiên." visual={<AiDataDemo/>}>
      <div className="ai-copy-query"><span>“Hôm nay mình dạy ai?”</span><span>“An đã học bao nhiêu buổi?”</span><span>“Ngày mai còn giờ nào trống?”</span><p className="future-hand">Không cần mở từng trang để tìm.</p></div>
    </Chapter>
    <Chapter index={1} heading="Những con số phức tạp," highlight="hiểu thật đơn giản." description="Tổng hợp học phí, tiền thực thu, công nợ, dự kiến học phí và giải thích cách tính dựa trên dữ liệu nghiệp vụ." visual={<AiFinanceDemo/>}>
      <div className="ai-copy-formula"><span>Phải thu</span><b>−</b><span>Đã thu</span><b>=</b><span>Còn nợ</span></div><p className="future-hand">Có thể soạn lời nhắc phụ huynh để cô kiểm tra.</p>
    </Chapter>
    <Chapter index={2} heading="Từ lời nói" highlight="đến hành động." description="Mèo chuẩn bị đề xuất tạo hồ sơ, chuyển lịch, xác nhận buổi học hoặc ghi nhận thanh toán. Gia sư kiểm tra rồi quyết định." visual={<AiActionDemo/>}>
      <ol className="ai-copy-flow">{["Hiểu yêu cầu","Kiểm tra dữ liệu và quyền","Xem trước thay đổi","Cô xác nhận"].map((item,i)=><li key={item}><b>{String(i+1).padStart(2,"0")}</b>{item}</li>)}</ol>
    </Chapter>
    <Chapter index={3} heading="Biến ý tưởng thành" highlight="những bài học thú vị." description="Hỗ trợ soạn giáo án, bài tập, đề kiểm tra, lời giải, flashcard và điều chỉnh độ khó. Khi có dữ liệu tiến độ và điểm danh, Mèo có thể hỗ trợ phân tích chuyên cần, kết quả và soạn nhận xét." visual={<AiTeachingDemo/>}>
      <div className="ai-copy-teaching"><BookOpen size={25} aria-hidden="true"/><b>Ý tưởng → Giáo án → Thực hành</b><span>Cô kiểm tra kiến thức và điều chỉnh cho phù hợp với học sinh.</span></div>
    </Chapter>
    <Chapter index={4} heading="Không cần nhớ tên file." highlight="Chỉ cần nhớ nội dung." description="Khi Kho tài liệu được triển khai, Mèo có thể tìm kiếm ngữ nghĩa, tóm tắt PDF, phân tích Word, Excel, ảnh và tạo nội dung từ tài liệu được phép truy cập." visual={<AiLibraryDemo/>}>
      <div className="ai-copy-filetypes">{["PDF","DOCX","XLSX","Ảnh"].map(t=><span key={t}>{t}</span>)}</div><a className="ai-cross-link" href="#future-library">↖ Xem Kho tài liệu dự kiến</a>
    </Chapter>
    <Chapter index={5} heading="Một lời nhắc nhỏ," highlight="đúng lúc cần thiết." description="Bản tin đầu ngày, tổng kết tuần hoặc tháng, nhắc buổi học chưa xác nhận, công nợ và phát hiện lịch bất hợp lý. Gia sư có thể chọn nội dung và tần suất nhắc." visual={<AiBriefingDemo/>}>
      <div className="ai-copy-letter"><MailOpen size={24} aria-hidden="true"/><p className="future-hand">Gửi cô, từ Mèo ♡</p><span>Những điều cần chú ý, được tổng hợp từ dữ liệu thay vì suy đoán.</span></div>
    </Chapter>
    <section className="section future-feature ai-modes-section" id="ai-modes">
      <div className="wrap">
        <div className="ai-modes-heading reveal"><div className="future-kicker"><MessagesSquare size={16} aria-hidden="true"/>18.8 / CÓ MÈO Ở MỌI NƠI · DỰ KIẾN</div><h2>Không cần rời khỏi <span>công việc đang làm.</span></h2><p>Bốn cách mở trợ lý, một trải nghiệm liền mạch.</p></div>
        <AiModesDemo/>
        <div className="ai-trust-strip reveal">{[{t:"Hội thoại",d:"Lịch sử, tìm kiếm, streaming và đa phương tiện."},{t:"Cá nhân hóa",d:"Cách xưng hô, phong cách và ghi nhớ có kiểm soát."},{t:"Bảo mật",d:"Phân quyền, xác nhận thay đổi, nguồn dữ liệu và Audit Log."}].map(a=><div key={a.t}><ShieldCheck size={20} aria-hidden="true"/><b>{a.t}</b><span>{a.d}</span></div>)}</div>
        <p className="ai-demo-note">Các khả năng đang được lên kế hoạch; chưa có lịch phát hành cố định.</p>
      </div>
    </section>
  </div>;
}
