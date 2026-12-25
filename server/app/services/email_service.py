import json
import urllib.request
import urllib.error

from app.core.config import settings

BREVO_API_URL = "https://api.brevo.com/v3/smtp/email"


def _send_email(to_email: str, to_name: str, subject: str, html_body: str) -> bool:
    """Send email via Brevo HTTP API — works on all platforms including Render."""
    payload = {
        "sender": {
            "name": settings.EMAIL_FROM_NAME,
            "email": settings.EMAIL_FROM,
        },
        "to": [{"email": to_email, "name": to_name}],
        "subject": subject,
        "htmlContent": html_body,
    }

    data = json.dumps(payload).encode("utf-8")

    req = urllib.request.Request(
        BREVO_API_URL,
        data=data,
        headers={
            "accept": "application/json",
            "content-type": "application/json",
            "api-key": settings.BREVO_API_KEY,
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=10) as response:
            print(f"[EMAIL] Sent to {to_email} — status {response.status}")
            return True
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        print(f"[EMAIL ERROR] HTTP {e.code} sending to {to_email}: {body}")
        return False
    except Exception as e:
        print(f"[EMAIL ERROR] Failed to send to {to_email}: {e}")
        return False


def send_otp_email(to_email: str, full_name: str, otp: str) -> bool:
    subject = "Verify your LogicEMB account"
    html_body = f"""
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 0;">
        <tr><td align="center">
          <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
            <tr>
              <td style="background:linear-gradient(135deg,#F4511E,#E65100);padding:28px 32px;text-align:center;">
                <img src="https://logicemb.com/only%20logo.png" alt="LogicEMB" width="56" height="56" style="display:block;margin:0 auto 12px;border-radius:12px;background:#fff;padding:6px;" />
                <h1 style="color:#ffffff;margin:0;font-size:22px;letter-spacing:0.5px;">LogicEMB</h1>
                <p style="color:rgba(255,255,255,0.85);margin:4px 0 0;font-size:12px;">Electronics & Programming Learning Platform</p>
              </td>
            </tr>
            <tr>
              <td style="padding:36px 40px;">
                <h2 style="color:#071A30;margin:0 0 12px;font-size:20px;">Verify Your Email</h2>
                <p style="color:#555;line-height:1.6;margin:0 0 24px;">Hi <strong>{full_name}</strong>, use the OTP below to complete your account registration. It expires in <strong>10 minutes</strong>.</p>
                <div style="background:#f8f4f2;border:2px dashed #E65100;border-radius:10px;padding:24px;text-align:center;margin-bottom:28px;">
                  <p style="margin:0 0 8px;color:#888;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Your Verification Code</p>
                  <span style="font-size:44px;font-weight:bold;color:#E65100;letter-spacing:12px;">{otp}</span>
                </div>
                <p style="color:#888;font-size:13px;line-height:1.6;margin:0;">If you did not request this, you can safely ignore this email. Do not share this OTP with anyone.</p>
              </td>
            </tr>
            <tr>
              <td style="background:#f8f8f8;padding:20px 40px;text-align:center;border-top:1px solid #eee;">
                <p style="color:#aaa;font-size:12px;margin:0;">© 2024 LogicEMB &middot; <a href="https://logicemb.com" style="color:#E65100;text-decoration:none;">logicemb.com</a></p>
              </td>
            </tr>
          </table>
        </td></tr>
      </table>
    </body>
    </html>
    """
    return _send_email(to_email, full_name, subject, html_body)


def send_password_reset_email(to_email: str, full_name: str, reset_token: str) -> bool:
    reset_url = f"https://logicemb.com/reset-password?email={to_email}"
    subject = "Reset your LogicEMB password"
    html_body = f"""
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 0;">
        <tr><td align="center">
          <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
            <tr>
              <td style="background:linear-gradient(135deg,#F4511E,#E65100);padding:28px 32px;text-align:center;">
                <img src="https://logicemb.com/only%20logo.png" alt="LogicEMB" width="56" height="56" style="display:block;margin:0 auto 12px;border-radius:12px;background:#fff;padding:6px;" />
                <h1 style="color:#ffffff;margin:0;font-size:22px;letter-spacing:0.5px;">LogicEMB</h1>
                <p style="color:rgba(255,255,255,0.85);margin:4px 0 0;font-size:12px;">Electronics & Programming Learning Platform</p>
              </td>
            </tr>
            <tr>
              <td style="padding:36px 40px;">
                <h2 style="color:#071A30;margin:0 0 12px;font-size:20px;">Reset Your Password</h2>
                <p style="color:#555;line-height:1.6;margin:0 0 28px;">Hi <strong>{full_name}</strong>, we received a request to reset your password. Enter the OTP below on the reset page.</p>
                <div style="background:#f8f4f2;border:2px dashed #E65100;border-radius:10px;padding:24px;text-align:center;margin-bottom:28px;">
                  <p style="margin:0 0 8px;color:#888;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Password Reset OTP</p>
                  <span style="font-size:44px;font-weight:bold;color:#E65100;letter-spacing:12px;">{reset_token}</span>
                </div>
                <div style="text-align:center;margin-bottom:24px;">
                  <a href="{reset_url}" style="background:linear-gradient(135deg,#F4511E,#E65100);color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:8px;font-weight:bold;font-size:15px;display:inline-block;">Go to Reset Page</a>
                </div>
                <p style="color:#aaa;font-size:12px;margin:0;">If you did not request a password reset, ignore this email.</p>
              </td>
            </tr>
            <tr>
              <td style="background:#f8f8f8;padding:20px 40px;text-align:center;border-top:1px solid #eee;">
                <p style="color:#aaa;font-size:12px;margin:0;">© 2024 LogicEMB &middot; <a href="https://logicemb.com" style="color:#E65100;text-decoration:none;">logicemb.com</a></p>
              </td>
            </tr>
          </table>
        </td></tr>
      </table>
    </body>
    </html>
    """
    return _send_email(to_email, full_name, subject, html_body)


def send_welcome_email(to_email: str, full_name: str) -> bool:
    subject = "Welcome to LogicEMB! "
    html_body = f"""
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 0;">
        <tr><td align="center">
          <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
            <tr>
              <td style="background:linear-gradient(135deg,#F4511E,#E65100);padding:28px 32px;text-align:center;">
                <img src="https://logicemb.com/only%20logo.png" alt="LogicEMB" width="56" height="56" style="display:block;margin:0 auto 12px;border-radius:12px;background:#fff;padding:6px;" />
                <h1 style="color:#ffffff;margin:0;font-size:22px;letter-spacing:0.5px;">LogicEMB</h1>
                <p style="color:rgba(255,255,255,0.85);margin:4px 0 0;font-size:12px;">Electronics & Programming Learning Platform</p>
              </td>
            </tr>
            <tr>
              <td style="padding:36px 40px;">
                <h2 style="color:#071A30;margin:0 0 12px;font-size:20px;">Welcome aboard, {full_name}! </h2>
                <p style="color:#555;line-height:1.6;margin:0 0 20px;">Your account has been verified. You now have access to all LogicEMB learning resources.</p>
                <ul style="color:#555;line-height:2;padding-left:20px;margin:0 0 28px;">
                  <li>Technical tutorials across electronics and programming</li>
                  <li>Structured courses with practical learning content</li>
                  <li>PCB Design, Embedded Systems, Python, C/C++ &amp; more</li>
                </ul>
                <div style="text-align:center;">
                  <a href="https://logicemb.com/courses" style="background:linear-gradient(135deg,#F4511E,#E65100);color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:8px;font-weight:bold;font-size:15px;display:inline-block;">Start Learning</a>
                </div>
              </td>
            </tr>
            <tr>
              <td style="background:#f8f8f8;padding:20px 40px;text-align:center;border-top:1px solid #eee;">
                <p style="color:#aaa;font-size:12px;margin:0;">© 2024 LogicEMB &middot; <a href="https://logicemb.com" style="color:#E65100;text-decoration:none;">logicemb.com</a></p>
              </td>
            </tr>
          </table>
        </td></tr>
      </table>
    </body>
    </html>
    """
    return _send_email(to_email, full_name, subject, html_body)
