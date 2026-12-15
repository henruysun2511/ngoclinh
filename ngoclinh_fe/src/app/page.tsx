import type { Metadata } from "next";
import { LandingPage } from "@/features/landing/landing-page";
import { siteUrl } from "@/config/site";

const title = "Mèo Béo · Sổ tay gia sư";
const description =
  "Học sinh, lịch dạy, học phí và những điều nhỏ bé mỗi ngày. Mèo Béo giữ phần nhớ, cô có thêm thời gian cho việc mình yêu.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  robots: { index: true, follow: true },
  ...(siteUrl ? { metadataBase: siteUrl, alternates: { canonical: "/" } } : {}),
  openGraph: {
    title,
    description,
    type: "website",
    locale: "vi_VN",
    siteName: "Mèo Béo",
    ...(siteUrl
      ? {
          url: "/",
          images: [
            {
              url: "/images/landing/share.png",
              width: 1200,
              height: 630,
              alt: title,
            },
          ],
        }
      : {}),
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    ...(siteUrl
      ? { images: [new URL("/images/landing/share.png", siteUrl).href] }
      : {}),
  },
};

export default function HomePage() {
  return <LandingPage />;
}
