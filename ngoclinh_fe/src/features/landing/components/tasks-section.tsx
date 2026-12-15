/* Feature layout from ngoclinh_ui/ngoclinh-landing-v4.html. */
import { TaskBoardDemo } from "./task-board-demo";

export function TasksSection() {
  return (
    <section className="section feature reverse alt-bg v4-feature" id="tasks">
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
              <path d="M9 6h12M9 12h12M9 18h12M3 6l1 1 2-3M3 12l1 1 2-3M3 18l1 1 2-3"></path>
            </svg>
            {" 10 / SỔ CÔNG VIỆC"}
          </div>
          <h2>
            {"Từng việc nhỏ, "}
            <span className="copy-em em-yellow">{"một ngày thật gọn."}</span>
          </h2>
          <p>
            {
              "Để những điều cần làm có một chỗ riêng, thay vì phải nhớ tất cả trong đầu."
            }
          </p>
          <div className="copy-module copy-tasks">
            <div className="task-paper">
              <span className="paper-tape"></span>
              <div className="task-paper-title">{"Danh sách nhỏ của cô ♡"}</div>
              <div className="task-line">
                <span className="paper-check">{"✓"}</span>
                <span>{"Chế độ hôm nay, Kanban và danh sách"}</span>
              </div>
              <div className="task-line">
                <span className="paper-check">{"✓"}</span>
                <span>
                  {"Theo dõi hạn, mức ưu tiên, trạng thái và học sinh"}
                </span>
              </div>
              <div className="task-line">
                <span className="paper-check">{"✓"}</span>
                <span>{"Công việc tự tạo và công việc từ hệ thống"}</span>
              </div>
              <div className="task-paper-foot">
                {"Từng việc một, rồi sẽ xong!"}
              </div>
            </div>
          </div>
        </div>
        <div
          className="visual object-visual"
        >
          <TaskBoardDemo />
          <div className="visual-caption">
            {"Mô phỏng giao diện · không phải dữ liệu thật"}
          </div>
        </div>
      </div>
    </section>
  );
}
