import { Lock } from 'lucide-react';

interface AuthFrameProps {
  title: string;
  description: string;
  panelTag?: string;
  children: React.ReactNode;
}

export function AuthFrame({
  title,
  description,
  panelTag = 'Mở sổ thôi nào!',
  children,
}: AuthFrameProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex flex-1 items-center py-[30px] pb-[38px] sm:py-[48px] sm:pb-[64px]">
        <div className="mx-auto grid w-full max-w-[1180px] grid-cols-1 items-center gap-[26px] px-[18px] sm:px-6 md:grid-cols-[1.05fr_0.95fr] md:gap-[34px] lg:gap-[76px] lg:px-[30px]">
          <section className="p-0 md:py-3 md:pr-2 md:pl-1">
            <span className="inline-block border-2 border-border bg-mint px-3 py-[3px] text-xs font-extrabold tracking-[0.05em] text-[#2d2540]">
              SỔ TAY GIA SƯ · GÓC LÀM VIỆC
            </span>
            <h1 className="mt-[10px] mb-[7px] max-w-none text-[32px] leading-[1.18] font-extrabold tracking-[-0.035em] sm:mt-[15px] sm:mb-[14px] sm:max-w-[12ch] md:text-[40px] lg:text-[clamp(35px,4.5vw,58px)]">
              Dạy học vui,{' '}
              <span className="highlight-text">quản lý nhẹ tênh!</span>
            </h1>
            <p className="max-w-[48ch] text-[13px] text-muted-foreground sm:text-[15px]">
              Lịch dạy, học sinh và học phí, tất cả nằm gọn trong một cuốn sổ
              nhỏ của cô.
            </p>

            <div className="relative mt-9 hidden max-w-[475px] pr-2 pb-[17px] pl-2 sm:block lg:pr-4">
              <div
                className="relative min-h-[238px] -rotate-2 border-2 border-[#2d2540] bg-white pt-[22px] pr-[10px] pb-[18px] pl-[47px] text-[#2d2540] shadow-[7px_7px_0_var(--pink)] lg:pr-[22px]"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(transparent 0 31px, rgba(60, 90, 200, 0.22) 31px 32px)',
                  backgroundPosition: '0 10px',
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 left-[34px] w-[2px] bg-[#e6395080]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-[13px] left-1/2 -ml-[52px] h-[26px] w-[105px] rotate-4 bg-[#69dfe1c9]"
                />
                <p className="font-hand text-[23px] leading-[32px]">
                  Sổ ghi nhớ của Ngọc Linh
                </p>
                <ul className="my-[9px] list-none p-0">
                  <li className="flex min-h-[32px] items-center gap-2.5 text-[14px] font-semibold">
                    <span className="text-[21px] text-pink-strong">✓</span> Lên
                    lịch dạy không trùng
                  </li>
                  <li className="flex min-h-[32px] items-center gap-2.5 text-[14px] font-semibold">
                    <span className="text-[21px] text-pink-strong">✓</span> Ghi
                    nhận từng buổi học
                  </li>
                  <li className="flex min-h-[32px] items-center gap-2.5 text-[14px] font-semibold">
                    <span className="text-[21px] text-pink-strong">✓</span> Học
                    phí về đúng hẹn
                  </li>
                </ul>
                <p className="mt-[10px] max-w-[220px] font-hand text-[20px] text-pink-strong">
                  Nhớ uống nước nữa nha!
                </p>
              </div>

              <div className="absolute -top-[14px] right-0 rotate-5 border-2 border-[#2d2540] bg-primary px-2.5 py-[3px] font-hand text-[20px] text-[#2d2540] shadow-[3px_3px_0_#2d2540]">
                +100 năng lượng!
              </div>

              <div className="absolute -right-[2px] -bottom-[12px] grid size-[96px] rotate-6 place-items-center rounded-full border-2 border-[#2d2540] bg-mint shadow-[4px_4px_0_#2d2540] lg:size-[122px]">
                <svg
                  viewBox="0 0 100 100"
                  role="img"
                  aria-label="Admin Mèo đeo kính, cầm trà sữa"
                  className="size-[85px] lg:size-[105px]"
                >
                  <g
                    stroke="#2d2540"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M17 91q4-23 33-23t33 23" fill="#e88ec6" />
                    <path
                      d="M19 41 13 12 39 26q11-4 22 0l26-14-6 29q9 12 1 26-10 14-32 14T18 67q-8-14 1-26Z"
                      fill="#fff5da"
                    />
                    <path
                      d="m20 20 16 12-13 8Z M80 20 64 32l13 8Z"
                      fill="#e88ec6"
                      strokeWidth="1.5"
                    />
                    <rect
                      x="23"
                      y="43"
                      width="23"
                      height="17"
                      rx="6"
                      fill="#69dfe1"
                    />
                    <rect
                      x="54"
                      y="43"
                      width="23"
                      height="17"
                      rx="6"
                      fill="#69dfe1"
                    />
                    <path
                      d="M46 50h8M29 47l5-2m26 2 5-2"
                      fill="none"
                    />
                    <circle cx="36" cy="51" r="2" fill="#2d2540" />
                    <circle cx="65" cy="51" r="2" fill="#2d2540" />
                    <path d="m47 61 3 3 3-3Z" fill="#e88ec6" />
                    <path
                      d="M50 64q-6 8-11 1m11-1q6 8 11 1M15 53l-9-3m9 10-9 2m79-9 9-3m-9 10 9 2"
                      fill="none"
                    />
                    <path d="M66 84h17l-2 12H68Z" fill="#f6c964" />
                    <path d="m75 84 3-13 6-3" fill="none" />
                  </g>
                </svg>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="auth-panel-title"
            className="relative mx-auto w-full max-w-[490px] self-center border-2 border-border bg-card p-[24px_20px] shadow-[5px_5px_0_var(--pink)] sm:p-[26px] sm:shadow-[8px_8px_0_var(--pink)] lg:p-8"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-[13px] left-[30px] h-[22px] w-[78px] -rotate-4 bg-[#69dfe1c9]"
            />
            <div className="mb-3.5 flex items-center gap-3">
              <div className="grid size-[43px] place-items-center rounded-full border-2 border-border bg-primary text-[#2d2540]">
                <Lock className="size-5" aria-hidden="true" />
              </div>
              <span className="font-hand text-[22px] text-pink-strong">
                {panelTag}
              </span>
            </div>
            <h2
              id="auth-panel-title"
              className="mb-[7px] text-[29px] leading-[1.18] font-extrabold tracking-[-0.035em] sm:text-[34px]"
            >
              {title}
            </h2>
            <p className="mb-[17px] text-[14px] text-muted-foreground sm:mb-6">
              {description}
            </p>
            {children}
            <p className="mt-[17px] text-center text-xs text-muted-foreground">
              Cần hỗ trợ? Admin Mèo luôn sẵn sàng trong trang quản trị. 🐾
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
