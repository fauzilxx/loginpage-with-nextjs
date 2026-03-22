import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  try {
    // 1. Validasi Input
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 });
    }

    // 2. Cek apakah user ada di database
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Security Best Practice:
    // Jika user tidak ditemukan, jangan beritahu "Email tidak terdaftar".
    // Beritahu pesan sukses palsu agar hacker tidak bisa menebak email yang valid.
    if (!user) {
      console.log(`Password reset requested for non-existent email: ${email}`);
      return NextResponse.json({ 
        message: "If an account with that email exists, we have sent a password reset link." 
      });
    }

    // 3. Buat Kode OTP (6 digit angka)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const tokenExpiration = new Date(Date.now() + 1000 * 60 * 15); // Valid 15 menit

    // 4. Bersihkan token lama (jika ada) demi kebersihan database
    await prisma.token.deleteMany({
      where: { userId: user.id }
    });

    // 5. Simpan OTP ke Database (sebagai token)
    await prisma.token.create({
      data: {
        token: otp, // Simpan OTP di kolom token
        userId: user.id,
        expiresAt: tokenExpiration,
      },
    });

    // 6. Konfigurasi Pengiriman Email (Nodemailer)
    // NOTE: Anda HARUS mengisi variable environment (.env) agar ini bekerja
    const transporter = nodemailer.createTransport({
      service: 'gmail', // Contoh pakai Gmail
      auth: {
        user: process.env.EMAIL_USER, // Email pengirim
        pass: process.env.EMAIL_PASS, // App Password (bukan password login biasa)
      },
    });

    // Development Mode: Cetak OTP di terminal jika SMTP belum disetting
    if (process.env.NODE_ENV !== 'production') {
      console.log("========================================");
      console.log("RESET PASSWORD OTP (DEV MODE):");
      console.log(otp);
      console.log("========================================");
    }

    // Kirim Email (Hanya jalan jika ada env EMAIL_USER)
    if (process.env.EMAIL_USER) {
      await transporter.sendMail({
        from: `"Support Team" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Reset Password OTP',
        html: `
          <h3>Reset Password</h3>
          <p>Anda meminta untuk mereset password akun Anda.</p>
          <p>Gunakan kode OTP berikut untuk melanjutkan proses reset password:</p>
          <h2 style="letter-spacing: 5px; background: #eee; padding: 10px; display: inline-block;">${otp}</h2>
          <p>Kode ini akan kadaluarsa dalam 15 menit.</p>
          <p>Jika Anda tidak meminta ini, abaikan saja email ini.</p>
        `,
      });
    }

    return NextResponse.json({ 
      message: "If an account with that email exists, we have sent an OTP code." 
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
