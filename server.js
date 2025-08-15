const express = require('express');
const fs = require('fs');
const path = require('path');
const session = require('express-session');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(session({
    secret: 'mi_secreto_super_seguro',
    resave: false,
    saveUninitialized: true
}));

// Credenciales
const USUARIO = 'admin';
const CLAVE = '1234';

// 🚀 Redirigir siempre a login si no está logueado
app.get('/', (req, res) => {
    if (req.session.logueado) {
        res.redirect('/index.html');
    } else {
        res.redirect('/login.html');
    }
});

// Login
app.post('/login', (req, res) => {
    const { usuario, clave } = req.body;
    if (usuario === USUARIO && clave === CLAVE) {
        req.session.logueado = true;
        res.json({ success: true });
    } else {
        res.json({ success: false });
    }
});

// Proteger acceso a index.html
app.get('/index.html', (req, res, next) => {
    if (req.session.logueado) {
        next();
    } else {
        res.redirect('/login.html');
    }
});

// Guardar texto
app.post('/save', (req, res) => {
    if (!req.session.logueado) return res.status(401).json({ message: 'No autorizado' });
    const { content } = req.body;
    fs.writeFileSync('documento.txt', content, 'utf8');
    res.json({ message: 'Texto guardado en la nube ✅' });
});

// Cargar texto
app.get('/load', (req, res) => {
    if (!req.session.logueado) return res.status(401).json({ message: 'No autorizado' });
    if (fs.existsSync('documento.txt')) {
        const data = fs.readFileSync('documento.txt', 'utf8');
        res.json({ content: data });
    } else {
        res.json({ content: '' });
    }
});

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
