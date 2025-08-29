import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';
import cookieParser from 'cookie-parser';
import webRouter from './routes/web.js';
//เพิ่มตรงนี้
import backendRouter from './routes/backend.js';
import loginRouter from './routes/login.js';

import authRouter from './routes/auth.js';
import { requireAuth } from './util/requireAuth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cookieParser())

// View engine = EJS
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');


// Static files
app.use(express.static(path.join(__dirname, '../public')));

// Parse form & JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Routes
app.use('/', webRouter);

app.use('/backend',requireAuth, backendRouter);
app.use('/login', loginRouter);
app.use('/auth', authRouter);
app.use('/backend', requireAuth, backendRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running: http://localhost:${PORT}`);
});

