import { SendMailOptions } from '../../../infrastructures/mailer/interfaces/send-mail-options.interface';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function passwordResetMail(
  email: string,
  otp: string,
  minutes: number,
): SendMailOptions {
  const safeOtp = escapeHtml(otp);
  const safeEmail = escapeHtml(email);

  return {
    to: email,
    subject: `[Sổ gia sư] Mã OTP đặt lại mật khẩu: ${otp}`,
    text: `Xin chào ${email},\n\nMã OTP đặt lại mật khẩu tài khoản Sổ gia sư của bạn là: ${otp}\nMã có hiệu lực trong ${minutes} phút và chỉ sử dụng một lần.\nNếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email.`,
    html: `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>Đặt lại mật khẩu | Sổ gia sư</title>
<style>
  @media screen and (max-width:480px) {
    .outer {padding:24px 14px!important;}
    .pad {padding-left:22px!important;padding-right:22px!important;}
    .heading {font-size:29px!important;line-height:38px!important;}
    .code {font-size:36px!important;letter-spacing:6px!important;}
    .brand {font-size:19px!important;}
  }
</style>
</head>
<body style="margin:0;padding:0;background:#fffdfc;color:#2d2540;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;">
<div style="font-family:Arial,Helvetica,sans-serif;display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">Mã xác nhận đặt lại mật khẩu của bạn có hiệu lực trong ${minutes} phút.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#fffdfc" style="font-family:Arial,Helvetica,sans-serif;background-color:#fffdfc;background-image:linear-gradient(rgba(232,142,198,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(232,142,198,.16) 1px,transparent 1px);background-size:28px 28px;">
<tr><td class="outer" align="center" style="font-family:Arial,Helvetica,sans-serif;padding:48px 22px;">
<!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0" style="font-family:Arial,Helvetica,sans-serif;"><tr><td style="font-family:Arial,Helvetica,sans-serif;"><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-family:Arial,Helvetica,sans-serif;max-width:560px;">
<tr><td style="font-family:Arial,Helvetica,sans-serif;padding:0 0 22px 2px;">
<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="font-family:Arial,Helvetica,sans-serif;"><tr>
<td valign="middle" style="font-family:Arial,Helvetica,sans-serif;padding-right:11px;"><div style="font-family:Arial,Helvetica,sans-serif;width:29px;height:29px;background:#e88ec6;border:2px solid #2d2540;border-radius:50% 50% 50% 4px;transform:rotate(-8deg);font-size:0;line-height:0;">&nbsp;</div></td>
<td valign="middle" class="brand" style="font-family:Arial,Helvetica,sans-serif;font-size:22px;line-height:26px;font-weight:700;letter-spacing:-.5px;color:#2d2540;">Sổ gia sư</td>
</tr></table>
</td></tr>
<tr><td style="font-family:Arial,Helvetica,sans-serif;padding:0 6px 6px 0;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="font-family:Arial,Helvetica,sans-serif;border:2px solid #2d2540;background:#fff;box-shadow:6px 6px 0 #e88ec6;">
<tr><td class="pad" style="font-family:Arial,Helvetica,sans-serif;padding:26px 34px 0;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-family:Arial,Helvetica,sans-serif;"><tr><td align="left" valign="middle" style="font-family:Arial,Helvetica,sans-serif;"><span style="font-family:Arial,Helvetica,sans-serif;display:inline-block;background:#f6c964;border:1.5px solid #2d2540;padding:4px 10px;font-size:11px;line-height:16px;font-weight:700;letter-spacing:.6px;">BẢO MẬT TÀI KHOẢN</span></td><td align="right" valign="middle" style="font-family:Arial,Helvetica,sans-serif;color:#5d566e;font-size:12px;font-weight:700;">01 / Xác minh</td></tr></table>
</td></tr>
<tr><td class="pad" style="font-family:Arial,Helvetica,sans-serif;padding:20px 34px 0;">
<h1 class="heading" style="font-family:Arial,Helvetica,sans-serif;margin:0;color:#2d2540;font-size:35px;line-height:45px;font-weight:700;letter-spacing:-.3px;">Đặt lại <span style="font-family:Arial,Helvetica,sans-serif;background:#f6c964;background:linear-gradient(transparent 62%,#f6c964 62% 93%,transparent 93%);padding:0 2px;">mật khẩu</span></h1>
<p style="font-family:Arial,Helvetica,sans-serif;margin:9px 0 0;color:#5d566e;font-size:15px;line-height:24px;">Khôi phục quyền truy cập vào tài khoản của bạn.</p>
</td></tr>
<tr><td class="pad" style="font-family:Arial,Helvetica,sans-serif;padding:24px 34px 22px;font-size:15px;line-height:25px;color:#2d2540;">
<p style="font-family:Arial,Helvetica,sans-serif;margin:0 0 12px;">Xin chào <strong style="font-family:Arial,Helvetica,sans-serif;overflow-wrap:anywhere;word-break:break-word;color:#2d2540;">${safeEmail}</strong>,</p>
<p style="font-family:Arial,Helvetica,sans-serif;margin:0;">Bạn vừa yêu cầu đặt lại mật khẩu trên Sổ gia sư. Hãy nhập mã xác nhận dưới đây vào màn hình khôi phục mật khẩu để tiếp tục.</p>
</td></tr>
<tr><td class="pad" style="font-family:Arial,Helvetica,sans-serif;padding:0 34px 25px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#69dfe1" style="font-family:Arial,Helvetica,sans-serif;border:2px solid #2d2540;background:#69dfe1;box-shadow:4px 4px 0 #2d2540;">
<tr><td align="center" style="font-family:Arial,Helvetica,sans-serif;padding:19px 12px 6px;color:#2d2540;font-size:12px;line-height:18px;font-weight:700;letter-spacing:1.1px;">MÃ XÁC NHẬN OTP</td></tr>
<tr><td align="center" class="code" style="padding:0 8px 6px 16px;font-family:'Courier New',Courier,monospace;font-size:49px;line-height:64px;font-weight:700;letter-spacing:9px;font-variant-numeric:tabular-nums;color:#2d2540;white-space:nowrap;">${safeOtp}</td></tr>
<tr><td align="center" style="font-family:Arial,Helvetica,sans-serif;padding:0 12px 20px;font-size:13px;line-height:20px;color:#2d2540;">Hiệu lực <strong style="font-family:Arial,Helvetica,sans-serif;">${minutes} phút</strong> &nbsp;·&nbsp; Chỉ sử dụng một lần</td></tr>
</table>
</td></tr>
<tr><td class="pad" style="font-family:Arial,Helvetica,sans-serif;padding:0 34px 29px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-family:Arial,Helvetica,sans-serif;"><tr>
<td width="4" bgcolor="#e88ec6" style="font-family:Arial,Helvetica,sans-serif;background:#e88ec6;font-size:0;line-height:0;">&nbsp;</td>
<td style="font-family:Arial,Helvetica,sans-serif;padding:2px 0 2px 13px;"><p style="font-family:Arial,Helvetica,sans-serif;margin:0 0 4px;font-size:14px;line-height:21px;font-weight:700;color:#2d2540;">Giữ mã này cho riêng bạn.</p><p style="font-family:Arial,Helvetica,sans-serif;margin:0;font-size:13px;line-height:21px;color:#5d566e;">Không chia sẻ mã OTP với bất kỳ ai. Nếu không yêu cầu đặt lại mật khẩu, bạn có thể bỏ qua email này.</p></td>
</tr></table>
</td></tr>
</table>
</td></tr>
<tr><td align="left" style="font-family:Arial,Helvetica,sans-serif;padding:22px 2px 0;font-size:12px;line-height:20px;color:#5d566e;">
<strong style="font-family:Arial,Helvetica,sans-serif;color:#2d2540;font-size:13px;">Sổ gia sư</strong><br>Email tự động từ hệ thống quản lý gia sư. Vui lòng không trả lời.
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>`,
  };
}
