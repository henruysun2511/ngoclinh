import { AiInteractiveHero } from "./ai-interactive-hero";
import type { ReactNode } from "react";
import { BookOpen, CalendarDays, FileSearch, MailOpen, MessagesSquare, ShieldCheck, Wallet, CalendarCheck } from "lucide-react";
import { AiDataDemo, AiFinanceDemo, AiActionDemo, AiTeachingDemo, AiLibraryDemo, AiBriefingDemo, AiModesDemo } from "./ai-roadmap-demos";

const chapters = [
  {id:"ai-data",number:"18.2",title:"Hiểu dữ liệu",icon:CalendarDays},
  {id:"ai-finance",number:"18.3",title:"Tài chính",icon:Wallet},
  {id:"ai-actions",number:"18.4",title:"Hành động",icon:CalendarCheck},
  {id:"ai-teaching",number:"18.5",title:"Giảng dạy",icon:BookOpen},
  {id:"ai-library",number:"18.6",title:"Hiểu tài liệu",icon:FileSearch},
  {id:"ai-proactive",number:"18.7",title:"Chủ động",icon:MailOpen},
  {id:"ai-modes",number:"18.8",title:"Có Gầy ở mọi nơi",icon:MessagesSquare},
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
      <AiInteractiveHero />
    </section>
    <Chapter index={0} heading="Hỏi một câu," highlight="nắm được mọi thông tin." description="Gầy giúp cô tra cứu học sinh, lịch dạy, lịch sử buổi học và tìm khung giờ trống bằng ngôn ngữ tự nhiên." visual={<AiDataDemo/>}>
      <div className="ai-copy-query"><span>“Hôm nay mình dạy ai?”</span><span>“An đã học bao nhiêu buổi?”</span><span>“Ngày mai còn giờ nào trống?”</span><p className="future-hand">Không cần mở từng trang để tìm.</p></div>
    </Chapter>
    <Chapter index={1} heading="Những con số phức tạp," highlight="hiểu thật đơn giản." description="Gầy tổng hợp học phí, tiền thực thu, công nợ, dự kiến học phí và giải thích cách tính dựa trên dữ liệu nghiệp vụ." visual={<AiFinanceDemo/>}>
      <div className="ai-copy-formula"><span>Phải thu</span><b>−</b><span>Đã thu</span><b>=</b><span>Còn nợ</span></div><p className="future-hand">Có thể soạn lời nhắc phụ huynh để cô kiểm tra.</p>
    </Chapter>
    <Chapter index={2} heading="Từ lời nói" highlight="đến hành động." description="Gầy chuẩn bị đề xuất tạo hồ sơ, chuyển lịch, xác nhận buổi học hoặc ghi nhận thanh toán. Gia sư kiểm tra rồi quyết định." visual={<AiActionDemo/>}>
      <ol className="ai-copy-flow">{["Hiểu yêu cầu","Kiểm tra dữ liệu và quyền","Xem trước thay đổi","Cô xác nhận"].map((item,i)=><li key={item}><b>{String(i+1).padStart(2,"0")}</b>{item}</li>)}</ol>
    </Chapter>
    <Chapter index={3} heading="Biến ý tưởng thành" highlight="những bài học thú vị." description="Cùng Gầy soạn giáo án, bài tập, đề kiểm tra, lời giải, flashcard và điều chỉnh độ khó. Khi có dữ liệu tiến độ và điểm danh, Gầy có thể hỗ trợ phân tích chuyên cần, kết quả và soạn nhận xét." visual={<AiTeachingDemo/>}>
      <div className="ai-copy-teaching"><BookOpen size={25} aria-hidden="true"/><b>Ý tưởng → Giáo án → Thực hành</b><span>Cô kiểm tra kiến thức và điều chỉnh cho phù hợp với học sinh.</span></div>
    </Chapter>
    <Chapter index={4} heading="Không cần nhớ tên file." highlight="Chỉ cần nhớ nội dung." description="Khi Kho tài liệu được triển khai, Gầy có thể tìm kiếm ngữ nghĩa, tóm tắt PDF, phân tích Word, Excel, ảnh và tạo nội dung từ tài liệu được phép truy cập." visual={<AiLibraryDemo/>}>
      <div className="ai-copy-filetypes">{["PDF","DOCX","XLSX","Ảnh"].map(t=><span key={t}>{t}</span>)}</div><a className="ai-cross-link" href="#future-library">↖ Xem Kho tài liệu dự kiến</a>
    </Chapter>
    <Chapter index={5} heading="Một lời nhắc nhỏ," highlight="đúng lúc cần thiết." description="Gầy gửi bản tin đầu ngày, tổng kết tuần hoặc tháng, nhắc buổi học chưa xác nhận, công nợ và phát hiện lịch bất hợp lý. Gia sư có thể chọn nội dung và tần suất nhắc." visual={<AiBriefingDemo/>}>
      <div className="ai-copy-letter"><MailOpen size={24} aria-hidden="true"/><p className="future-hand">Gửi cô, từ Gầy ♡</p><span>Những điều cần chú ý, được tổng hợp từ dữ liệu thay vì suy đoán.</span></div>
    </Chapter>
    <section className="section future-feature ai-modes-section" id="ai-modes">
      <div className="wrap">
        <div className="ai-modes-heading reveal"><div className="future-kicker"><MessagesSquare size={16} aria-hidden="true"/>18.8 / CÓ GẦY Ở MỌI NƠI · DỰ KIẾN</div><h2>Không cần rời khỏi <span>công việc đang làm.</span></h2><p>Bốn cách gọi Mèo Gầy AI, một trải nghiệm liền mạch.</p></div>
        <AiModesDemo/>
        <div className="ai-trust-strip reveal">{[{t:"Hội thoại",d:"Lịch sử, tìm kiếm, streaming và đa phương tiện."},{t:"Cá nhân hóa",d:"Cách xưng hô, phong cách và ghi nhớ có kiểm soát."},{t:"Bảo mật",d:"Phân quyền, xác nhận thay đổi, nguồn dữ liệu và Audit Log."}].map(a=><div key={a.t}><ShieldCheck size={20} aria-hidden="true"/><b>{a.t}</b><span>{a.d}</span></div>)}</div>
        <p className="ai-demo-note">Các khả năng đang được lên kế hoạch; chưa có lịch phát hành cố định.</p>
      </div>
    </section>
  </div>;
}
