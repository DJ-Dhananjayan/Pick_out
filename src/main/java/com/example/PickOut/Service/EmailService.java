package com.example.PickOut.Service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.name:PickOut}")
    private String appName;

    public void sendOtpEmail(String toEmail, String otp) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject(appName + " — Password Reset OTP");

            String html = """
                <!DOCTYPE html>
                <html>
                <head>
                  <meta charset="UTF-8">
                  <style>
                    body { margin: 0; padding: 0; background: #0d0d1a; font-family: 'Segoe UI', Arial, sans-serif; }
                    .container { max-width: 520px; margin: 40px auto; background: linear-gradient(135deg, #1a1a2e 0%%, #16213e 100%%); border-radius: 20px; overflow: hidden; border: 1px solid rgba(162,89,255,0.3); }
                    .header { background: linear-gradient(135deg, #7c3aed, #a259ff); padding: 36px 40px 28px; text-align: center; }
                    .logo { font-size: 28px; font-weight: 800; color: #fff; letter-spacing: -1px; }
                    .logo span { color: #ffd700; }
                    .tagline { color: rgba(255,255,255,0.8); font-size: 13px; margin-top: 4px; }
                    .body { padding: 40px; }
                    .greeting { color: #e2e2f0; font-size: 16px; margin-bottom: 8px; }
                    .message { color: #a0a0c0; font-size: 14px; line-height: 1.6; margin-bottom: 32px; }
                    .otp-box { background: rgba(162,89,255,0.12); border: 2px solid rgba(162,89,255,0.4); border-radius: 16px; padding: 24px; text-align: center; margin: 24px 0; }
                    .otp-label { color: #a0a0c0; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 12px; }
                    .otp-code { font-size: 48px; font-weight: 900; letter-spacing: 12px; color: #a259ff; font-family: 'Courier New', monospace; }
                    .expiry { color: #ff6b6b; font-size: 13px; margin-top: 12px; }
                    .divider { border: none; border-top: 1px solid rgba(162,89,255,0.15); margin: 28px 0; }
                    .footer-text { color: #606080; font-size: 12px; line-height: 1.6; text-align: center; }
                    .footer-text strong { color: #a0a0c0; }
                  </style>
                </head>
                <body>
                  <div class="container">
                    <div class="header">
                      <div class="logo">Pick<span>Out</span></div>
                      <div class="tagline">Talent Network</div>
                    </div>
                    <div class="body">
                      <p class="greeting">Password Reset Request</p>
                      <p class="message">
                        We received a request to reset the password for your PickOut account.
                        Use the code below to complete your password reset. This code expires in <strong style="color:#ffd700">10 minutes</strong>.
                      </p>
                      <div class="otp-box">
                        <div class="otp-label">Your verification code</div>
                        <div class="otp-code">%s</div>
                        <div class="expiry">⏱ Expires in 10 minutes</div>
                      </div>
                      <p class="message" style="margin-bottom:0;">
                        If you did not request a password reset, you can safely ignore this email.
                        Your password will remain unchanged.
                      </p>
                      <hr class="divider">
                      <p class="footer-text">
                        This email was sent from <strong>PickOut Talent Network</strong>.<br>
                        Do not share this code with anyone.
                      </p>
                    </div>
                  </div>
                </body>
                </html>
                """.formatted(otp);

            helper.setText(html, true);
            mailSender.send(message);

        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send email: " + e.getMessage(), e);
        }
    }
}
