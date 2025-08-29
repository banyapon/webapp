import { Router } from 'express';
import { db } from '../firebaseAdmin.js';
import dayjs from 'dayjs';

const router = Router();

router.get('/', async (req, res) => {
  const snapshot = await db.collection('news')
    .orderBy('createdAt', 'desc')
    .limit(10)
    .get();

  const items = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAtText: doc.data().createdAt?.toDate ? dayjs(doc.data().createdAt.toDate()).format('YYYY-MM-DD HH:mm') : ''
  }));

  res.render('index', { items });
});

export default router;