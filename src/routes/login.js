import { Router } from 'express';

const router = Router();

// GET /login
router.get('/', (req, res) => {
  if (req.session?.user) return res.redirect('/backend');

  const appName = process.env.APP_NAME || 'Express Firebase Basic';
  const { msg = '', error = '' } = req.query;

  // หน้า login.ejs รองรับตัวแปร appName และ msg
  res.render('login', {
    appName,
    msg: error ? String(error) : String(msg)
  });
});

export default router;
