import smtplib
import ssl
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

from app.core.config import settings


def _send_email(to_email: str, subject: str, html_body: str) -> bool:
    """Core function — sends email via Hostinger SMTP SSL on port 465."""
    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = f"{settings.EMAIL_FROM_NAME} <{settings.EMAIL_FROM}>"
        msg["To"] = to_email

        msg.attach(MIMEText(html_body, "html"))

        context = ssl.create_default_context()
        with smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT, context=context) as server:
            server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
            server.sendmail(settings.EMAIL_FROM, to_email, msg.as_string())

        return True

    except Exception as e:
        print(f"[EMAIL ERROR] Failed to send email to {to_email}: {e}")
        return False


def send_otp_email(to_email: str, full_name: str, otp: str) -> bool:
    """Send OTP verification email for signup."""
    subject = "Verify your LogicEMB account"
    html_body = f"""
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 0;">
        <tr>
          <td align="center">
            <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
              <!-- Header -->
              <tr>
                <td style="background:linear-gradient(135deg,#F4511E,#E65100);padding:32px;text-align:center;">
                  <h1 style="color:#ffffff;margin:0;font-size:24px;letter-spacing:1px;">LogicEMB</h1>
                  <p style="color:rgba(255,255,255,0.85);margin:6px 0 0;font-size:13px;">Electronics & Programming Learning Platform</p>
                </td>
              </tr>
              <!-- Body -->
              <tr>
                <td style="padding:36px 40px;">
                  <h2 style="color:#071A30;margin:0 0 12px;font-size:20px;">Verify Your Email</h2>
                  <p style="color:#555;line-height:1.6;margin:0 0 24px;">Hi <strong>{full_name}</strong>, use the OTP below to complete your account registration. It expires in <strong>10 minutes</strong>.</p>
                  <!-- OTP Box -->
                  <div style="background:#f8f4f2;border:2px dashed #E65100;border-radius:10px;padding:20px;text-align:center;margin-bottom:28px;">
                    <p style="margin:0 0 6px;color:#888;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Your OTP Code</p>
                    <span style="font-size:40px;font-weight:bold;color:#E65100;letter-spacing:10px;">{otp}</span>
                  </div>
                  <p style="color:#888;font-size:13px;line-height:1.6;margin:0;">If you did not request this, you can safely ignore this email. Do not share this OTP with anyone.</p>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td style="background:#f8f8f8;padding:20px 40px;text-align:center;border-top:1px solid #eee;">
                  <p style="color:#aaa;font-size:12px;margin:0;">© 2024 LogicEMB · <a href="https://logicemb.com" style="color:#E65100;text-decoration:none;">logicemb.com</a></p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
    """
    return _send_email(to_email, subject, html_body)


def send_password_reset_email(to_email: str, full_name: str, reset_token: str) -> bool:
    """Send password reset link email."""
    reset_url = f"https://logicemb.com/reset-password?token={reset_token}"
    subject = "Reset your LogicEMB password"
    html_body = f"""
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 0;">
        <tr>
          <td align="center">
            <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
              <!-- Header -->
              <tr>
                <td style="background:linear-gradient(135deg,#F4511E,#E65100);padding:32px;text-align:center;">
                  <h1 style="color:#ffffff;margin:0;font-size:24px;letter-spacing:1px;">LogicEMB</h1>
                  <p style="color:rgba(255,255,255,0.85);margin:6px 0 0;font-size:13px;">Electronics & Programming Learning Platform</p>
                </td>
              </tr>
              <!-- Body -->
              <tr>
                <td style="padding:36px 40px;">
                  <h2 style="color:#071A30;margin:0 0 12px;font-size:20px;">Reset Your Password</h2>
                  <p style="color:#555;line-height:1.6;margin:0 0 28px;">Hi <strong>{full_name}</strong>, click the button below to reset your password. This link expires in <strong>30 minutes</strong>.</p>
                  <!-- Button -->
                  <div style="text-align:center;margin-bottom:28px;">
                    <a href="{reset_url}" style="background:linear-gradient(135deg,#F4511E,#E65100);color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:8px;font-weight:bold;font-size:15px;display:inline-block;">Reset Password</a>
                  </div>
                  <p style="color:#888;font-size:13px;line-height:1.6;margin:0;">If the button doesn't work, copy this link:<br><a href="{reset_url}" style="color:#E65100;word-break:break-all;">{reset_url}</a></p>
                  <hr style="border:none;border-top:1px solid #eee;margin:24px 0;">
                  <p style="color:#aaa;font-size:12px;margin:0;">If you did not request a password reset, ignore this email. Your password will not change.</p>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td style="background:#f8f8f8;padding:20px 40px;text-align:center;border-top:1px solid #eee;">
                  <p style="color:#aaa;font-size:12px;margin:0;">© 2024 LogicEMB · <a href="https://logicemb.com" style="color:#E65100;text-decoration:none;">logicemb.com</a></p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
    """
    return _send_email(to_email, subject, html_body)


def send_welcome_email(to_email: str, full_name: str) -> bool:
    """Send welcome email after successful signup."""
    subject = "Welcome to LogicEMB! 🎉"
    html_body = f"""
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 0;">
        <tr>
          <td align="center">
            <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
              <!-- Header -->
              <tr>
                <td style="background:linear-gradient(135deg,#F4511E,#E65100);padding:32px;text-align:center;">
                  <h1 style="color:#ffffff;margin:0;font-size:24px;letter-spacing:1px;">LogicEMB</h1>
                  <p style="color:rgba(255,255,255,0.85);margin:6px 0 0;font-size:13px;">Electronics & Programming Learning Platform</p>
                </td>
              </tr>
              <!-- Body -->
              <tr>
                <td style="padding:36px 40px;">
                  <h2 style="color:#071A30;margin:0 0 12px;font-size:20px;">Welcome aboard, {full_name}! 🎉</h2>
                  <p style="color:#555;line-height:1.6;margin:0 0 20px;">Your account has been verified successfully. You now have access to all LogicEMB learning resources.</p>
                  <ul style="color:#555;line-height:2;padding-left:20px;margin:0 0 28px;">
                    <li>1000+ Tutorials on Electronics & Programming</li>
                    <li>100+ Structured Courses</li>
                    <li>PCB Design, Embedded Systems, Python, C/C++ & more</li>
                  </ul>
                  <div style="text-align:center;">
                    <a href="https://logicemb.com/courses" style="background:linear-gradient(135deg,#F4511E,#E65100);color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:8px;font-weight:bold;font-size:15px;display:inline-block;">Start Learning</a>
                  </div>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td style="background:#f8f8f8;padding:20px 40px;text-align:center;border-top:1px solid #eee;">
                  <p style="color:#aaa;font-size:12px;margin:0;">© 2024 LogicEMB · <a href="https://logicemb.com" style="color:#E65100;text-decoration:none;">logicemb.com</a></p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
    """
    return _send_email(to_email, subject, html_body)
