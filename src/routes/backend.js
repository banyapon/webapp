import { Router } from 'express';
import { db, FieldValue } from '../firebaseAdmin.js';
import dayjs from 'dayjs';
import multer from 'multer';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB
});

router.get('/', async (req, res) => {

  const q = (req.query.q || '').trim();
  const per = String(req.query.per || '10').toUpperCase(); 
  let page = parseInt(req.query.page || '1', 10);
  if (Number.isNaN(page) || page < 1) page = 1;
  
  const snap = await db.collection('news').orderBy('createdAt', 'desc').get();
  const raw = snap.docs.map(doc => {
    const d = doc.data() || {};
    return {
      id: doc.id,
      title: d.title || '',
      content: d.content || '',
      createdAt: d.createdAt?.toDate ? d.createdAt.toDate() : null,
      createdAtText: d.createdAt?.toDate
        ? dayjs(d.createdAt.toDate()).format('YYYY-MM-DD HH:mm')
        : ''
    };
  });

  let filtered = raw;
  if (q) {
    const ql = q.toLowerCase();
    filtered = raw.filter(it =>
      (it.title || '').toLowerCase().includes(ql) ||
      (it.content || '').toLowerCase().includes(ql)
    );
  }

  const total = filtered.length;
  const isAll = per === 'ALL';
  const perNum = isAll ? total : Math.max(1, parseInt(per, 10) || 10);

  const totalPages = isAll ? 1 : Math.max(1, Math.ceil(total / perNum));
  if (page > totalPages) page = totalPages;

  const start = isAll ? 0 : (page - 1) * perNum;
  const items = filtered.slice(start, start + perNum);

  //res.render('backend-dashboard', { items });
  res.render('backend-dashboard', {
    items,
    meta: {
      total,
      page,
      totalPages,
      per,
      perNum,
      q,
      startIndex: start // ใช้คำนวณลำดับรายการ
    },
    query: { q, per, page }
  });
});

router.get('/new', (req, res) => {
  res.render('backend-form', { item: null }); 
});


router.post('/create', upload.single('image'), async (req, res) => {
  try {
    const { title = '', excerpt = '', content = '' } = req.body;
    let imageURL = '';

    //อัปขึ้น Cloudinary
    if (req.file && req.file.buffer) {
      imageURL = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'contents', resource_type: 'image' },
          (err, result) => {
            if (err) return reject(err);
            resolve(result.secure_url);
          }
        );
        stream.end(req.file.buffer);
      });
    }

    //Firestore Upload
    const ref = await db.collection('contents').add({
      title: title.trim(),
      titleLower: title.trim().toLowerCase(),
      excerpt: excerpt.trim(),
      content: content.trim(),
      imageURL,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });

    await ref.update({ id: ref.id });

    return res.redirect('/backend');
  } catch (err) {
    console.error('Create error:', err);
    return res.status(500).send('Create failed');
  }
});

export default router;
