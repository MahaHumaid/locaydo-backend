package com.locaydo.service;

import com.locaydo.dto.*;
import com.locaydo.model.User;
import com.locaydo.repository.UserRepository;
import com.locaydo.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final AuthenticationManager authManager;
    private final UserDetailsService userDetailsService;
    private final EmailService emailService;

    @Transactional
    public MessageResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail()))
            throw new RuntimeException("البريد الإلكتروني مستخدم بالفعل");
        if (userRepository.existsByUsername(req.getUsername()))
            throw new RuntimeException("اسم المستخدم مأخوذ بالفعل");
        if (!req.getPassword().equals(req.getConfirmPassword()))
            throw new RuntimeException("كلمتا المرور غير متطابقتين");

        User user = new User();
        user.setUsername(req.getUsername());
        user.setEmail(req.getEmail());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setActive(true);
        userRepository.save(user);

        // إيميل اختياري — لا يوقف التسجيل لو فشل
        try {
            emailService.sendVerificationEmail(user.getEmail(), user.getUsername(), user.getEmailVerificationToken());
        } catch (Exception e) {
            log.warn("Email send skipped: {}", e.getMessage());
        }

        return new MessageResponse("تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.");
    }

    @Transactional
    public MessageResponse verifyEmail(String token) {
        User user = userRepository.findByEmailVerificationToken(token)
                .orElseThrow(() -> new RuntimeException("رمز التحقق غير صحيح أو منتهي الصلاحية"));
        user.setActive(true);
        user.setEmailVerificationToken(null);
        userRepository.save(user);
        return new MessageResponse("تم تأكيد البريد! يمكنك الآن تسجيل الدخول.");
    }

    @Transactional
    public AuthResponse login(LoginRequest req) {
        try {
            authManager.authenticate(
                    new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword()));
        } catch (BadCredentialsException | DisabledException e) {
            throw new RuntimeException("البريد الإلكتروني أو كلمة المرور غير صحيحة");
        }
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("المستخدم غير موجود"));

        UserDetails ud = userDetailsService.loadUserByUsername(req.getEmail());
        String token = jwtUtils.generateToken(ud);
        Long sellerId = user.getSellerProfile() != null ? user.getSellerProfile().getId() : null;

        return new AuthResponse(token, user.getId(), user.getUsername(), user.getEmail(),
                user.getSellerProfile() != null, sellerId);
    }

    @Transactional
    public MessageResponse forgotPassword(ForgotPasswordRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("لا يوجد حساب بهذا البريد الإلكتروني"));
        user.setPasswordResetToken(UUID.randomUUID().toString());
        user.setPasswordResetExpiry(LocalDateTime.now().plusHours(1));
        userRepository.save(user);
        try {
            emailService.sendPasswordResetEmail(user.getEmail(), user.getUsername(), user.getPasswordResetToken());
        } catch (Exception e) {
            log.warn("Password reset email skipped: {}", e.getMessage());
        }
        return new MessageResponse("تم إرسال رابط إعادة التعيين إلى بريدك.");
    }

    @Transactional
    public MessageResponse resetPassword(ResetPasswordRequest req) {
        User user = userRepository.findByPasswordResetToken(req.getToken())
                .orElseThrow(() -> new RuntimeException("الرمز غير صحيح أو منتهي الصلاحية"));
        if (user.getPasswordResetExpiry().isBefore(LocalDateTime.now()))
            throw new RuntimeException("انتهت صلاحية الرابط. اطلب رابطاً جديداً.");
        user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        user.setPasswordResetToken(null);
        user.setPasswordResetExpiry(null);
        userRepository.save(user);
        return new MessageResponse("تم تغيير كلمة المرور بنجاح!");
    }

    @Transactional
    public MessageResponse deleteAccount(Long userId) {
        userRepository.deleteById(userId);
        return new MessageResponse("تم حذف الحساب بنجاح.");
    }

    @Transactional
    public User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("المستخدم غير موجود"));
    }
}
