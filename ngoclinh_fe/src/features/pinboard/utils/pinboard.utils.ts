import { WEEKDAYS_VI } from '../constant/pinboard.constant';

export function parseEventDate(iso?: string) {
  const d = iso ? new Date(`${iso}T00:00:00`) : new Date();
  if (Number.isNaN(d.getTime())) {
    const now = new Date();
    return {
      month: `Tháng ${now.getMonth() + 1}`,
      day: now.getDate(),
      weekday: WEEKDAYS_VI[now.getDay()],
    };
  }
  return {
    month: `Tháng ${d.getMonth() + 1}`,
    day: d.getDate(),
    weekday: WEEKDAYS_VI[d.getDay()],
  };
}

export function formatRemindDisplay(value?: string): string {
  if (!value) return 'Chưa đặt giờ';
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!m) return value;
  return `${m[3]}/${m[2]} · ${m[4]}:${m[5]}`;
}
