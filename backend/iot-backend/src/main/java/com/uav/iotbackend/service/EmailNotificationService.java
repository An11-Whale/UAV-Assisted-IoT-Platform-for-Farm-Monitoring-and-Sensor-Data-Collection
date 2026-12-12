package com.uav.iotbackend.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.*;
import java.net.Socket;
import java.nio.charset.StandardCharsets;

@Service
@Slf4j
public class EmailNotificationService {

    @Value("${alert.mail.smtp-host:}")
    private String smtpHost;

    @Value("${alert.mail.smtp-port:25}")
    private int smtpPort;

    @Value("${alert.mail.from:noreply@uav-farm.local}")
    private String fromAddress;

    public boolean sendAlertEmail(String to, String subject, String body) {
        if (smtpHost == null || smtpHost.isBlank() || to == null || to.isBlank()) {
            log.info("[ALERT EMAIL SKIPPED] SMTP chưa cấu hình hoặc thiếu người nhận: to={}, subject={}", to, subject);
            return false;
        }
        try (Socket socket = new Socket(smtpHost, smtpPort);
             BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
             BufferedWriter out = new BufferedWriter(new OutputStreamWriter(socket.getOutputStream(), StandardCharsets.UTF_8))) {
            socket.setSoTimeout(3000);
            in.readLine();
            sendCmd(out, in, "HELO uav-iot-backend");
            sendCmd(out, in, "MAIL FROM:<" + fromAddress + ">");
            sendCmd(out, in, "RCPT TO:<" + to + ">");
            sendCmd(out, in, "DATA");
            out.write("From: " + fromAddress + "\r\n");
            out.write("To: " + to + "\r\n");
            out.write("Subject: " + subject + "\r\n");
            out.write("Content-Type: text/plain; charset=UTF-8\r\n\r\n");
            out.write(body + "\r\n.\r\n");
            out.flush();
            in.readLine();
            sendCmd(out, in, "QUIT");
            log.info("[ALERT EMAIL SENT] to={}, subject={}", to, subject);
            return true;
        } catch (Exception e) {
            log.warn("[ALERT EMAIL FAILED] to={}, error={}", to, e.getMessage());
            return false;
        }
    }

    private void sendCmd(BufferedWriter out, BufferedReader in, String cmd) throws IOException {
        out.write(cmd + "\r\n");
        out.flush();
        in.readLine();
    }
}
