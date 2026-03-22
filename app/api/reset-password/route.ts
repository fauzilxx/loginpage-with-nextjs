import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcrypt';

export async function POST(request: Request) {
  try {
    const { email, otp, newPassword } = await request.json();

    if (!email || !otp || !newPassword) {
      return NextResponse.json({ error: 'Email, OTP, and new password are required' }, { status: 400 });
    }

    // 1. Cari user berdasarkan email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // 2. Cari token (OTP) yang valid untuk user ini
    // Karena token tidak unique lagi, kita cari berdasarkan userId DAN token(otp)
    const tokenRecord = await prisma.token.findFirst({
      where: { 
        userId: user.id,
        token: otp 
      },
    });

    // 3. Validasi Token
    if (!tokenRecord) {
      return NextResponse.json({ error: 'Invalid OTP code' }, { status: 400 });
    }

    // 4. Cek apakah token sudah expired
    if (new Date() > tokenRecord.expiresAt) {
      // Hapus token yang sudah kadaluarsa
      await prisma.token.delete({ where: { id: tokenRecord.id } });
      return NextResponse.json({ error: 'OTP code has expired' }, { status: 400 });
    }

    // 5. Update Password User
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    // 6. Hapus semua token user ini agar secure
    await prisma.token.deleteMany({
      where: { userId: user.id },
    });

    return NextResponse.json({ message: 'Password has been reset successfully' });

  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
