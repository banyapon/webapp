// src/middlewares/requireAuth.js
import admin from 'firebase-admin';

export async function requireAuth(req, res, next) {
  try {
    const sessionCookie = req.cookies?.session || '';
    if (!sessionCookie) return res.redirect('/login?error=Please+sign+in');

    const decoded = await admin.auth().verifySessionCookie(sessionCookie, true);
    // ใส่ user ไว้ใช้ต่อใน route อื่น ๆ ได้
    req.user = decoded;
    return next();
  } catch (err) {
    console.warn('requireAuth:', err?.message || err);
    return res.redirect('/login?error=Please+sign+in');
  }
}
