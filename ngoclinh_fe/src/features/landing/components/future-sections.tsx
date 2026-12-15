import { ArrowDownRight, ArrowUpRight, ClipboardCheck, Folders, Sparkles } from "lucide-react";
import { AttendanceShowcase, LibraryShowcase, AiShowcase } from "./future-showcases";

const links = [
  {id:"future-attendance",label:"Điểm danh",icon:ClipboardCheck},
  {id:"future-library",label:"Kho tài liệu",icon:Folders},
  {id:"future-ai",label:"Mèo AI",icon:Sparkles},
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
      <section className="section feature v4-feature future-feature" id="future-ai">
        <div className="wrap feature-grid2 reveal">
          <div className="feature-copy">
            <div className="feature-label future-label"><Sparkles size={17} aria-hidden="true"/> 18 / MÈO AI · DỰ KIẾN</div>
            <h2>Một trợ lý nhỏ, giúp bạn <span className="copy-em em-mint">làm những việc lớn.</span></h2>
            <p>Trợ lý AI dự kiến giúp tra cứu lịch, tổng hợp học phí, soạn giáo án và tìm tài liệu ngay trong sổ tay gia sư.</p>
            <div className="future-copy-ai">
              <div><Sparkles size={18} aria-hidden="true"/><b>Hỏi về công việc</b><span>Lịch dạy, học phí, công nợ.</span></div>
              <div><Sparkles size={18} aria-hidden="true"/><b>Chuẩn bị bài dạy</b><span>Giáo án, bài tập và đề kiểm tra.</span></div>
              <div><Sparkles size={18} aria-hidden="true"/><b>Tìm và tổng hợp</b><span>Tài liệu, kế hoạch, tổng kết ngày.</span></div>
            </div>
            <div className="future-ai-distinction"><b>Admin Mèo ≠ Mèo AI</b><p>Admin Mèo là người hỗ trợ thật. Mèo AI là trợ lý tự động dự kiến; chỉ truy cập dữ liệu được phép và yêu cầu xác nhận trước thao tác thay đổi.</p><a href="#chat">Xem chat hỗ trợ hiện tại <ArrowUpRight size={14} aria-hidden="true"/></a></div>
          </div>
          <div className="visual object-visual"><AiShowcase/></div>
        </div>
      </section>
    </div>
  );
}
