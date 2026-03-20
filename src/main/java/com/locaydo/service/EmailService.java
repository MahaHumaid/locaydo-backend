package com.locaydo.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Async
    public void sendVerificationEmail(String to, String username, String token) {
        String url = "http://localhost:8088/api/auth/verify-email?token=" + token;
        String html = """
            <div dir="rtl" style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
              <div style="background:linear-gradient(135deg,#1e40af,#3b82f6);padding:32px;text-align:center;border-radius:12px 12px 0 0">
                <h1 style="color:white;margin:0">Locaydo</h1>
                <p style="color:#bfdbfe">سوق غزة المحلي</p>
              </div>
              <div style="background:#f8fafc;padding:32px;border:1px solid #e2e8f0;border-radius:0 0 12px 12px">
                <h2>مرحباً %s!</h2>
                <p>تم إنشاء حسابك بنجاح. يمكنك تسجيل الدخول الآن.</p>
              </div>
            </div>""".formatted(username);
        trySend(to, "Locaydo — أهلاً بك!", html);
    }

    @Async
    public void sendPasswordResetEmail(String to, String username, String token) {
        String url = "http://localhost:8088/reset-password?token=" + token;
        String html = """
            <div dir="rtl" style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
              <div style="background:#dc2626;padding:32px;text-align:center;border-radius:12px 12px 0 0">
                <h1 style="color:white;margin:0">إعادة تعيين كلمة المرور</h1>
              </div>
              <div style="background:#f8fafc;padding:32px;border:1px solid #e2e8f0;border-radius:0 0 12px 12px">
                <h2>مرحباً %s!</h2>
                <p>اضغط على الرابط لإعادة تعيين كلمة المرور:</p>
                <a href="%s" style="background:#dc2626;color:white;padding:12px 24px;border-radius:8px;text-decoration:none">إعادة التعيين</a>
                <p style="color:#94a3b8;font-size:13px;margin-top:16px">صالح لساعة واحدة.</p>
              </div>
            </div>""".formatted(username, url);
        trySend(to, "Locaydo — إعادة تعيين كلمة المرور", html);
    }

    private void trySend(String to, String subject, String html) {
        try {
            var msg = mailSender.createMimeMessage();
            var helper = new MimeMessageHelper(msg, true, "UTF-8");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);
            mailSender.send(msg);
            log.info("Email sent to: {}", to);
        } catch (Exception e) {
            // لا نرمي exception — الإيميل اختياري
            log.warn("Email not sent to {} ({}). Configure mail settings to enable.", to, e.getMessage());
        }
    }
}
