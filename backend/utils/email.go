package utils

import (
	"fmt"
	"net/smtp"

	"github.com/yourusername/medicare-pro-backend/config"
)

// SendOTPEmail dispatches a formatted HTML email containing the OTP code via SMTP.
func SendOTPEmail(toEmail, otpCode string) error {
	from := config.Cfg.SMTPEmail
	password := config.Cfg.SMTPPassword
	smtpHost := config.Cfg.SMTPHost
	smtpPort := config.Cfg.SMTPPort

	subject := "MediCare Pro — Password Reset OTP"
	htmlBody := fmt.Sprintf(`
		<div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #f8fafc; border-radius: 16px;">
			<div style="text-align: center; margin-bottom: 24px;">
				<h1 style="color: #0f766e; margin: 0;">MediCare Pro</h1>
				<p style="color: #64748b; font-size: 14px;">Password Reset Request</p>
			</div>
			<div style="background: white; border-radius: 12px; padding: 24px; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
				<p style="color: #334155; font-size: 14px; margin-bottom: 16px;">Use the following OTP to reset your password. This code expires in <strong>10 minutes</strong>.</p>
				<div style="background: linear-gradient(135deg, #0f766e, #0284c7); color: white; font-size: 32px; font-weight: bold; letter-spacing: 8px; padding: 16px 24px; border-radius: 12px; display: inline-block;">
					%s
				</div>
				<p style="color: #94a3b8; font-size: 12px; margin-top: 16px;">If you did not request this, please ignore this email.</p>
			</div>
		</div>
	`, otpCode)

	// Construct MIME headers for HTML email
	message := fmt.Sprintf(
		"From: MediCare Pro <%s>\r\nTo: %s\r\nSubject: %s\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=\"UTF-8\"\r\n\r\n%s",
		from, toEmail, subject, htmlBody,
	)

	auth := smtp.PlainAuth("", from, password, smtpHost)
	addr := fmt.Sprintf("%s:%s", smtpHost, smtpPort)

	return smtp.SendMail(addr, auth, from, []string{toEmail}, []byte(message))
}
