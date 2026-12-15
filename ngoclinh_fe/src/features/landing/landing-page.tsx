import "./landing.css";
import "./features-v4.css";
import "./showcase.css";
import "./desk-showcases.css";
import "./future-showcases.css";
import "./notebook-showcase.css";
import "./ai-roadmap.css";
import "./office-showcase.css";
import { LandingHeader } from "./components/header";
import { LandingFooter } from "./components/footer";
import { HeroSection } from "./components/hero-section";
import { HeroFootSection } from "./components/hero-foot-section";
import { FeaturesSection } from "./components/features-section";
import { DashboardSection } from "./components/dashboard-section";
import { StudentsSection } from "./components/students-section";
import { ScheduleSection } from "./components/schedule-section";
import { SessionsSection } from "./components/sessions-section";
import { TuitionSection } from "./components/tuition-section";
import { PaymentsSection } from "./components/payments-section";
import { ReportsSection } from "./components/reports-section";
import { JourneySection } from "./components/journey-section";
import { TasksSection } from "./components/tasks-section";
import { NotificationsSection } from "./components/notifications-section";
import { PinboardSection } from "./components/pinboard-section";
import { ChatSection } from "./components/chat-section";
import { SettingsSection } from "./components/settings-section";
import { AdminSection } from "./components/admin-section";
import { FutureSections } from "./components/future-sections";
import { DiscoverSection } from "./components/discover-section";
import { LandingScrollAnimations } from "./components/scroll-animations";

export function LandingPage() {
  return (
    <div className="landing creative-landing" id="top">
      <LandingScrollAnimations />
      <a className="skip" href="#main">
        Đến nội dung chính
      </a>
      <LandingHeader />
      <main id="main">
        <HeroSection />
        <HeroFootSection />
        <FeaturesSection />
        <DashboardSection />
        <StudentsSection />
        <ScheduleSection />
        <SessionsSection />
        <TuitionSection />
        <PaymentsSection />
        <ReportsSection />
        <JourneySection />
        <TasksSection />
        <NotificationsSection />
        <PinboardSection />
        <ChatSection />
        <SettingsSection />
        <AdminSection />
        <FutureSections />
        <DiscoverSection />
      </main>
      <LandingFooter />
    </div>
  );
}
