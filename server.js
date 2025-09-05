const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3001;

// Middleware
app.use(express.json());
app.use(cors({ origin: '*' }));
app.use(express.static(__dirname)); // sirve index.html, app.js, sw.js, manifest, img/

// Conexión a MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '123456',
    database: 'todoapp', // tu base actual
    port: 3306
});

db.connect(err => {
    if (err) {
        console.error('Error conectando a MySQL:', err);
    } else {
        console.log('Conectado a MySQL 🚀');
    }
});

// --- Rutas API ---
app.get('/tasks', (req, res) => {
    db.query('SELECT * FROM tasks ORDER BY id DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err });
        res.json(results);
    });
});

app.post('/tasks', (req, res) => {
    const { description, text } = req.body; // acepta ambos nombres
    const tareaText = description || text;
    if (!tareaText || tareaText.trim() === '') {
        return res.status(400).json({ error: 'El texto de la tarea no puede estar vacío.' });
    }
    db.query('INSERT INTO tasks (description) VALUES (?)', [tareaText], (err, result) => {
        if (err) return res.status(500).json({ error: err });
        res.json({ id: result.insertId, description: tareaText });
    });
});

app.delete('/tasks/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM tasks WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).json({ error: err });
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Tarea no encontrada' });
        res.json({ success: true });
    });
});

app.put('/tasks/:id', (req, res) => {
    const { id } = req.params;
    const { description, text } = req.body;
    const tareaText = description || text;
    if (!tareaText || tareaText.trim() === '') {
        return res.status(400).json({ error: 'El texto de la tarea no puede estar vacío.' });
    }
    db.query('UPDATE tasks SET description = ? WHERE id = ?', [tareaText, id], (err, result) => {
        if (err) return res.status(500).json({ error: err });
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Tarea no encontrada' });
        res.json({ success: true });
    });
});

// Ruta raíz SPA
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Iniciar servidor
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
