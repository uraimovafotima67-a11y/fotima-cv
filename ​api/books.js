const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 4000),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'test',
    ssl: {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true
    },
    waitForConnections: true,
    connectionLimit: 5
});

module.exports = async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method === 'GET') {
        try {
            const [rows] = await pool.query(
                'SELECT id, reader_name, book_title, author, note, created_at FROM books ORDER BY id DESC'
            );
            return res.status(200).json(rows);
        } catch (err) {
            console.error('GET /api/books xatosi:', err);
            return res.status(500).json({ error: 'Bazadan kitoblarni olishda xatolik yuz berdi' });
        }
    }

    if (req.method === 'POST') {
        try {
            const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
            const { reader_name, book_title, author, note } = body;

            if (!reader_name || !book_title || !note) {
                return res.status(400).json({ error: 'Ism, kitob nomi va taassurot majburiy' });
            }

            const [result] = await pool.query(
                'INSERT INTO books (reader_name, book_title, author, note) VALUES (?, ?, ?, ?)',
                [reader_name.trim(), book_title.trim(), author ? author.trim() : null, note.trim()]
            );

            return res.status(201).json({
                id: result.insertId,
                reader_name: reader_name.trim(),
                book_title: book_title.trim(),
                author: author ? author.trim() : null,
                note: note.trim()
            });
        } catch (err) {
            console.error('POST /api/books xatosi:', err);
            return res.status(500).json({ error: 'Bazaga kitob yozishda xatolik yuz berdi' });
        }
    }

    return res.status(405).json({ error: 'Method not allowed' });
};
