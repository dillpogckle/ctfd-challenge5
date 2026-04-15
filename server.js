const express = require('express');
const { exec } = require('child_process');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();
const PORT = 3005;

const FLAG = 'flag{c00k13s_4nd_c0mm4nds_4r3_d4ng3r0us}';

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// Main dashboard
app.get('/', (req, res) => {
    if (!req.cookies.user_role) {
        res.cookie('user_role', 'guest', { httpOnly: false });
    }
    const role = req.cookies.user_role || 'guest';
    res.render('index', { role, flag: FLAG, output: null });
});

// Ping endpoint -- INTENTIONALLY VULNERABLE to command injection
app.post('/ping', (req, res) => {
    if (!req.cookies.user_role) {
        res.cookie('user_role', 'guest', { httpOnly: false });
    }
    const role = req.cookies.user_role || 'guest';
    const { target } = req.body;

    if (!target || !target.trim()) {
        return res.render('index', { role, flag: FLAG, output: 'Error: No target specified.' });
    }

    // VULNERABLE: user input inserted directly into shell command
    const cmd = `ping -c 4 ${target}`;

    exec(cmd, { timeout: 10000, cwd: __dirname }, (err, stdout, stderr) => {
        const output = (stdout + stderr).trim() || (err ? err.message : 'No output.');
        res.render('index', { role, flag: FLAG, output });
    });
});

app.listen(PORT, () => {
    console.log(`\n  [CTF Challenge 5] Running at http://localhost:${PORT}\n`);
});
