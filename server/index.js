import express from 'express';
import cors from 'cors';
import { createPool } from 'mysql2/promise';
import log4js from 'log4js';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

const {
  DB_HOST = 'tidb',
  DB_PORT = '4000',
  DB_USER = 'root',
  DB_PASSWORD = '',
  DB_NAME = 'appdb',
  PORT = 8080
} = process.env;

const logger = log4js.getLogger();
logger.level = 'info';

const pool = createPool({
  host: DB_HOST,
  port: Number(DB_PORT),
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10
});

const app = express();
app.use(cors());
app.use(express.json());

async function auth(req, res, next) {
  const h = req.headers['authorization'] || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'missing token' });
  const [rows] = await pool.query('SELECT id, username FROM users WHERE token = ?', [token]);
  if (!rows.length) return res.status(401).json({ error: 'invalid token' });
  req.user = rows[0];
  next();
}

app.post('/login', async (req, res) => {
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });
  try {
    const [rows] = await pool.query('SELECT id, password_hash FROM users WHERE username = ?', [username]);
    if (!rows.length) return res.status(401).json({ error: 'invalid credentials' });
    const ok = await bcrypt.compare(password, rows[0].password_hash);
    if (!ok) return res.status(401).json({ error: 'invalid credentials' });
    const token = uuidv4();
    await pool.query('UPDATE users SET token = ? WHERE id = ?', [token, rows[0].id]);
    logger.info({ timestamp: new Date().toISOString(), user_id: rows[0].id, action: 'login', ip });
    res.json({ token });
  } catch (e) {
    logger.error({ error: e.message });
    res.status(500).json({ error: 'internal error' });
  }
});

app.get('/me', auth, async (req, res) => {
  res.json({ id: req.user.id, username: req.user.username });
});

app.listen(PORT, () => {
  logger.info({ message: `API listening on :${PORT}` });
});
