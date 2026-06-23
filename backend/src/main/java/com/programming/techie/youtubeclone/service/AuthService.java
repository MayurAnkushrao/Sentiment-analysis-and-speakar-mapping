package com.programming.techie.youtubeclone.service;

import com.programming.techie.youtubeclone.dto.*;
import com.programming.techie.youtubeclone.model.*;
import com.programming.techie.youtubeclone.repository.*;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Properties;
import java.util.Random;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final OtpRepository otpRepository;
    private final JavaMailSenderImpl mailSender;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthService(UserRepository userRepository, OtpRepository otpRepository, JavaMailSender mailSender) {
        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        
        // Configure Gmail SMTP Server Settings programmatically
        JavaMailSenderImpl gMailSender = (JavaMailSenderImpl) mailSender;
        gMailSender.setHost("smtp.gmail.com");
        gMailSender.setPort(587);
        gMailSender.setUsername("mayurankushrao2004@gmail.com");
        
        // ⚠️ REPLACE THIS with your generated 16-character Google App Password (no spaces)
        gMailSender.setPassword("lkknaknwjdowabod"); 

        Properties props = gMailSender.getJavaMailProperties();
        props.put("mail.smtp.auth", "true");
        props.put("mail.smtp.starttls.enable", "true");
        props.put("mail.smtp.starttls.required", "true");
        props.put("mail.debug", "true"); // Enables helpful mail logs in your console

        this.mailSender = gMailSender;
    }

    @Transactional
    public String registerIntent(RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            return "❌ Error: Email already registered!";
        }

        // Generate clean 6 digit numeric code
        String otp = String.format("%06d", new Random().nextInt(999999));
        
        // Wipe out past pending tokens to avoid collision states
        otpRepository.deleteByEmail(request.getEmail());

        OtpVerification verification = new OtpVerification();
        verification.setEmail(request.getEmail());
        verification.setOtp(otp);
        verification.setExpiryTime(LocalDateTime.now().plusMinutes(5)); // Valid for 5 Minutes
        verification.setFirstName(request.getFirstName());
        verification.setLastName(request.getLastName());
        
        // Securely hash password right away
        verification.setPassword(passwordEncoder.encode(request.getPassword()));

        otpRepository.save(verification);
        sendOtpEmail(request.getEmail(), otp);

        return "📩 OTP sent successfully to your email.";
    }

    @Transactional
    public String verifyAndCreateUser(VerifyOtpRequest request) {
        Optional<OtpVerification> recordOpt = otpRepository.findByEmail(request.getEmail());

        if (recordOpt.isEmpty()) return "❌ Verification session not found.";
        OtpVerification record = recordOpt.get();

        if (record.getExpiryTime().isBefore(LocalDateTime.now())) {
            otpRepository.delete(record);
            return "❌ OTP has expired. Please register again.";
        }

        if (!record.getOtp().equals(request.getOtp())) {
            return "❌ Invalid OTP code supplied.";
        }

        // Commit transaction and save user details
        User user = new User();
        user.setEmail(record.getEmail());
        user.setFirstName(record.getFirstName());
        user.setLastName(record.getLastName());
        user.setPassword(record.getPassword());
        userRepository.save(user);

        // Clear verification cache trace
        otpRepository.delete(record);
        return "✅ Verification successful! Account active.";
    }

    public String login(LoginRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());
        if (userOpt.isEmpty()) return "❌ Invalid Email or Password.";

        User user = userOpt.get();
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return "❌ Invalid Email or Password.";
        }

        return "🎉 Login Successful! Welcome " + user.getFirstName();
    }

    private void sendOtpEmail(String toEmail, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("mayurankushrao2004@gmail.com");
        message.setTo(toEmail);
        message.setSubject("MOCTALE Security Code Initialization");
        message.setText("Welcome to Moctale AI.\n\nYour 6-digit email registration security access code is: " + otp + "\n\nThis verification window expires in 5 minutes.");
        mailSender.send(message);
    }
}