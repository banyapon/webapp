// src/routes/auth.js
import { Router } from 'express';
import admin from 'firebase-admin';

const router = Router();

// POST Google Method
router.post('/google', async (req, res) => {
  try {
    const { idToken } = req.body || {};
    if (!idToken) return res.status(400).json({ ok: false, error: 'Missing idToken' });

    const expiresIn = 1000 * 60 * 60 * 24 * 5; // 5 days
    const sessionCookie = await admin.auth().createSessionCookie(idToken, { expiresIn });

    res.cookie('session', sessionCookie, {
      maxAge: expiresIn,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return res.json({ ok: true, redirect: '/backend' });
  } catch (err) {
    console.error('POST /auth/google error:', err);
    return res.status(401).json({ ok: false, error: 'Invalid ID token' });
  }
});

//Email Method
router.post('/email', async (req, res) => {
  try {
    const { idToken } = req.body || {};
    if (!idToken) return res.status(400).json({ ok: false, error: 'Missing idToken' });

    const expiresIn = 1000 * 60 * 60 * 24 * 5; // 5 days
    const sessionCookie = await admin.auth().createSessionCookie(idToken, { expiresIn });

    res.cookie('session', sessionCookie, {
      maxAge: expiresIn,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return res.json({ ok: true, redirect: '/backend' });
  } catch (err) {
    console.error('POST /auth/email error:', err);
    return res.status(401).json({ ok: false, error: 'Invalid ID token' });
  }
});

// GET /auth/logout  (ล้างคุกกี้แล้วออก)
router.get('/logout', (req, res) => {
  res.clearCookie('session', { path: '/' });
  return res.redirect('/login?msg=Signed+out');
});

export default router;
