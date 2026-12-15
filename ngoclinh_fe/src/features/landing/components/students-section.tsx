/* Feature layout from ngoclinh_ui/ngoclinh-landing-v4.html. */
import { StudentFoldersDemo } from "./desk-showcases";

export function StudentsSection() {
  return (
    <section
      className="section feature reverse alt-bg v4-feature"
      id="students"
    >
      <div className="wrap feature-grid2 reveal">
        <div className="feature-copy">
          <div className="feature-label">
            <svg
              aria-hidden="true"
              className="icon"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <circle cx="9" cy="8" r="3"></circle>
              <path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 5a3 3 0 0 1 0 6m2 3a4 4 0 0 1 4 4v2"></path>
            </svg>
            {" 04 / HỌC SINH"}
          </div>
          <h2>
            {"Mỗi học sinh, một "}
            <span className="copy-em em-pink">{"trang sổ riêng."}</span>
          </h2>
          <p>
            {
              "Không còn những mẩu thông tin rời rạc. Hồ sơ, lịch sử học và mức phí được đặt cạnh nhau."
            }
          </p>
          <div className="copy-module copy-folder">
            <div className="folder-tab">{"HỒ SƠ HỌC SINH"}</div>
            <div className="folder-paper">
              <div className="folder-top">
                <span className="folder-stamp">
                  <svg
                    aria-hidden="true"
                    className="icon"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="9" cy="8" r="3"></circle>
                    <path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 5a3 3 0 0 1 0 6m2 3a4 4 0 0 1 4 4v2"></path>
                  </svg>
                </span>
                <div>
                  <b>{"Những điều cần nhớ"}</b>
                  <small>{"Mỗi bạn một hồ sơ riêng"}</small>
                </div>
              </div>
              <div className="folder-line">
                <span className="folder-num">{"01"}</span>
                <div>
                  <b>{"Hồ sơ"}</b>
                  <span>{"Quản lý hồ sơ và tìm kiếm học sinh"}</span>
                </div>
              </div>
              <div className="folder-line">
                <span className="folder-num">{"02"}</span>
                <div>
                  <b>{"Trạng thái"}</b>
                  <span>{"Theo dõi đang học, tạm nghỉ, ngừng học"}</span>
                </div>
              </div>
              <div className="folder-line">
                <span className="folder-num">{"03"}</span>
                <div>
                  <b>{"Lịch sử học phí"}</b>
                  <span>{"Lưu lịch sử mức phí và học phí từng kỳ"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          className="visual object-visual"
        >
          <StudentFoldersDemo />
          <div className="visual-caption">
            {"Mô phỏng giao diện · không phải dữ liệu thật"}
          </div>
        </div>
      </div>
    </section>
  );
}
