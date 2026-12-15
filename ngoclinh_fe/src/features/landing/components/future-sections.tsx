import { ArrowDownRight, BookOpen, ClipboardCheck, Folders, Sparkles, Building2 } from "lucide-react";
import { AttendanceShowcase, LibraryShowcase } from "./future-showcases";
import { NotebookShowcase } from "./notebook-showcase";
import { OfficeShowcase } from "./office-showcase";
import { AiRoadmap } from "./ai-roadmap";

const links = [
  {id:"future-attendance",label:"Điểm danh",icon:ClipboardCheck},
  {id:"future-library",label:"Kho tài liệu",icon:Folders},
  {id:"future-notebook",label:"Sổ ghi chú",icon:BookOpen},
  {id:"future-ai",label:"Mèo Gầy AI",icon:Sparkles},
  {id:"future-office",label:"Mèo Office",icon:Building2},
];

export function FutureSections() {
  return (
    <div className="future-roadmap" id="coming-soon">
      <div className="wrap future-intro-wrap">
        <div className="future-intro reveal">
          <div className="future-intro-copy">
            <div className="future-kicker"><Sparkles size={16} aria-hidden="true"/> COMING SOON · NHỮNG Ý TƯỞNG MỚI</div>
            <p className="future-hand">Một chút hé lộ về tương lai…</p>
            <h2>Cuốn sổ nhỏ <span>vẫn đang lớn lên.</span></h2>
            <p>Mèo Béo đang ấp ủ thêm những công cụ để mỗi ngày giảng dạy trở nên nhẹ nhàng và thú vị hơn.</p>
            <p className="future-disclaimer">Tính năng dự kiến · Chưa phát hành · Chưa có lịch ra mắt cố định.</p>
          </div>
          <div className="future-intro-cards">
            {links.map(({id,label,icon:Icon},i)=><a key={id} href={"#"+id} className={"future-intro-card future-intro-card-"+i}><Icon size={29} aria-hidden="true"/><b>{label}</b><ArrowDownRight size={18} aria-hidden="true"/></a>)}
          </div>
        </div>
      </div>
      <section className="section feature v4-feature future-feature" id="future-attendance">
        <div className="wrap feature-grid2 reveal">
          <div className="feature-copy">
            <div className="feature-label future-label"><ClipboardCheck size={17} aria-hidden="true"/> 16 / ĐIỂM DANH · DỰ KIẾN</div>
            <h2>Từng buổi có mặt, <span className="copy-em em-mint">từng bước trưởng thành.</span></h2>
            <p>Theo dõi sự tham gia và chuyên cần của học sinh, kể cả khi giảng dạy theo nhóm hoặc lớp. Điểm danh học sinh khác với xác nhận gia sư đã dạy buổi học.</p>
            <div className="future-copy-attendance">
              <div><span className="future-copy-check">✓</span><b>Ghi nhận từng học sinh</b><p>Có mặt, đi muộn, vắng có phép hoặc không phép.</p></div>
              <div><span className="future-copy-check">✓</span><b>Nhìn lại quá trình chuyên cần</b><p>Lịch sử, ghi chú vắng mặt và thống kê theo lớp.</p></div>
              <div><span className="future-copy-check">✓</span><b>Gắn với buổi học</b><p>Điểm danh hàng loạt và xuất báo cáo dự kiến.</p></div>
            </div>
          </div>
          <div className="visual object-visual"><AttendanceShowcase/></div>
        </div>
      </section>
      <section className="section feature reverse alt-bg v4-feature future-feature" id="future-library">
        <div className="wrap feature-grid2 reveal">
          <div className="feature-copy">
            <div className="feature-label future-label"><Folders size={17} aria-hidden="true"/> 17 / KHO TÀI LIỆU · DỰ KIẾN</div>
            <h2>Mọi tài liệu, đều có <span className="copy-em em-pink">một nơi thuộc về.</span></h2>
            <p>Một thư viện riêng để lưu giữ giáo án, bài tập, đề kiểm tra và những tài liệu giảng dạy cần dùng lại.</p>
            <div className="future-copy-library">
              <div className="future-tree-label"><Folders size={18} aria-hidden="true"/> Thư viện của cô</div>
              <div className="future-tree-line"><b>Sắp xếp</b><span>Thư mục nhiều cấp, di chuyển, đổi tên, phân loại.</span></div>
              <div className="future-tree-line"><b>Tìm lại</b><span>Tìm kiếm, tag, yêu thích và xem trước tài liệu.</span></div>
              <div className="future-tree-line"><b>Dùng lại</b><span>Liên kết học sinh, buổi học và Góc ghi chú.</span></div>
              <p className="future-hand">Một nơi cho mọi tài liệu ♡</p>
            </div>
          </div>
          <div className="visual object-visual"><LibraryShowcase/></div>
        </div>
      </section>
      <section className="section feature v4-feature future-feature" id="future-notebook">
        <div className="wrap feature-grid2 journal-feature-grid reveal">
          <div className="feature-copy">
            <div className="feature-label future-label"><BookOpen size={17} aria-hidden="true"/> 18 / SỔ GHI CHÚ · DỰ KIẾN</div>
            <h2>Ghi lại những điều nhỏ, <span className="copy-em em-mint">lưu giữ những điều quan trọng.</span></h2>
            <p>Một cuốn sổ riêng cho những ghi chép công việc, giảng dạy và cá nhân. Mở sổ, lật từng trang và nhìn lại những điều cô đã ghi theo thời gian.</p>
            <div className="notebook-copy">
              <div><span>01</span><div><b>Những trang sổ của riêng cô</b><p>Nhiều cuốn sổ, bìa riêng, mục lục, đánh dấu trang và tìm kiếm.</p></div></div>
              <div><span>02</span><div><b>Viết theo cách mình thích</b><p>Viết tay, gõ chữ, chọn giấy, thêm ảnh, sticker và trang trí.</p></div></div>
              <div><span>03</span><div><b>Lưu lại từng chặng đường</b><p>Ghi chép buổi dạy, tiến bộ học sinh và những điều đáng nhớ; có thể đính kèm dữ liệu nghiệp vụ khi được triển khai.</p></div></div>
            </div>
            <p className="future-hand">Góc ghi chú để ghim điều cần nhớ. Sổ ghi chú để lưu lại từng trang ♡</p>
            <a className="notebook-pinboard-link" href="#pinboard">Xem Góc ghi chú hiện tại ↗</a>
          </div>
          <div className="visual object-visual"><NotebookShowcase/></div>
        </div>
      </section>
      <AiRoadmap />
      <section className="section feature reverse alt-bg v4-feature future-feature" id="future-office">
        <div className="wrap feature-grid2 office-feature-grid reveal">
          <div className="feature-copy">
            <div className="feature-label future-label"><Building2 size={17} aria-hidden="true"/> 20 / MÈO OFFICE · DỰ KIẾN</div>
            <p className="future-hand">Một văn phòng nhỏ, dành riêng cho cô ♡</p>
            <h2>Mỗi người một việc, <span className="copy-em em-mint">cùng cô mỗi ngày.</span></h2>
            <p>Ghé phòng làm việc của Mèo Béo và Mèo Gầy. Một không gian tương tác để gặp gỡ, chọn người hỗ trợ phù hợp và theo dõi công việc, thay vì phải tìm qua nhiều màn hình.</p>
            <div className="office-copy-members">
              <div><span><Building2 size={19} aria-hidden="true"/></span><div><b>Mèo Béo · Trưởng phòng</b><p>Admin là người hỗ trợ thật, tiếp nhận phản hồi và vấn đề hệ thống.</p></div></div>
              <div><span><Sparkles size={19} aria-hidden="true"/></span><div><b>Mèo Gầy · Trợ lý AI</b><p>Hỗ trợ lịch dạy, tài chính, học liệu và các nghiệp vụ dự kiến.</p></div></div>
            </div>
            <p className="office-copy-future">Dự kiến có thể trang trí văn phòng, thay đổi không gian theo thời gian, hiển thị trạng thái công việc và đón thêm thành viên chuyên trách.</p>
          </div>
          <div className="visual object-visual"><OfficeShowcase/></div>
        </div>
      </section>
    </div>
  );
}
