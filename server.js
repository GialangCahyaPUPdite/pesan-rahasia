const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;
const USERS_FILE = path.join(__dirname, 'users.json');
const BACKUP_FILE = path.join(__dirname, 'users_backup.txt');
const BACKUP_SECRET = '729SAJHJAKTIF739D';

// Crypto Helpers
function hashPassword(plain) {
    return crypto.createHash('sha256').update(plain).digest('hex');
}

function getBackupKey() {
    return crypto.createHash('sha256').update(BACKUP_SECRET).digest();
}

function readEncryptedBackup() {
    if (!fs.existsSync(BACKUP_FILE)) return {};
    try {
        const fileContent = fs.readFileSync(BACKUP_FILE);
        const iv = fileContent.slice(0, 16);
        const encryptedText = fileContent.slice(16);
        const decipher = crypto.createDecipheriv('aes-256-cbc', getBackupKey(), iv);
        let decrypted = decipher.update(encryptedText, undefined, 'utf8');
        decrypted += decipher.final('utf8');
        return JSON.parse(decrypted);
    } catch (e) {
        console.error("Failed to decrypt backup:", e.message);
        return {};
    }
}

function writeEncryptedBackup(plainUsersObj) {
    const text = JSON.stringify(plainUsersObj, null, 2);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', getBackupKey(), iv);
    let encrypted = cipher.update(text, 'utf8');
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    
    // Prepend IV to the encrypted buffer
    const result = Buffer.concat([iv, encrypted]);
    fs.writeFileSync(BACKUP_FILE, result);
}

// Middleware
app.use(express.json());
app.use(express.static(__dirname));

// Helper to read/write users
function getUsers() {
    if (!fs.existsSync(USERS_FILE)) {
        return {};
    }
    const data = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(data);
}

function saveUsers(users) {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// --- REST API for Admin ---
app.get('/api/users', (req, res) => {
    // Admin only sees hashes/masked, not plain text
    const users = getUsers();
    const masked = {};
    for(const key in users) {
        masked[key] = "[Terenkripsi]";
    }
    res.json(masked);
});

app.post('/api/users', (req, res) => {
    const { id, pass } = req.body;
    if (!id || !pass) return res.status(400).json({ error: 'ID and Password required' });
    
    const users = getUsers();
    if (users[id]) return res.status(400).json({ error: 'User already exists' });

    // Save Hash to DB
    users[id] = hashPassword(pass);
    saveUsers(users);

    // Save plain text to Encrypted Backup
    const plainBackup = readEncryptedBackup();
    plainBackup[id] = pass;
    writeEncryptedBackup(plainBackup);

    res.json({ success: true });
});

app.delete('/api/users/:id', (req, res) => {
    const { id } = req.params;
    
    const users = getUsers();
    if (users[id]) {
        delete users[id];
        saveUsers(users);
    }

    const plainBackup = readEncryptedBackup();
    if(plainBackup[id]) {
        delete plainBackup[id];
        writeEncryptedBackup(plainBackup);
    }

    res.json({ success: true });
});

// --- Socket.IO for Chat ---
// Map to keep track of connected users: { userId: socketId }
const connectedUsers = {};

io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Handle user login
    socket.on('login', ({ userId, pass }) => {
        const users = getUsers();
        const hashedPass = hashPassword(pass);
        if (users[userId] && users[userId] === hashedPass) {
            connectedUsers[userId] = socket.id;
            socket.emit('login_success');
            console.log(`User ${userId} logged in.`);
        } else {
            socket.emit('login_error', 'ID ATAU PASSWORD SALAH!');
        }
    });

    // Handle sending message (E2E Encrypted Payload)
    socket.on('sendMessage', (data) => {
        const { from, to, text, time } = data;
        
        const targetSocketId = connectedUsers[to];
        if (targetSocketId) {
            // Relay the message to the receiver
            io.to(targetSocketId).emit('receiveMessage', {
                id: Date.now(),
                from,
                to,
                text,
                time
            });
        } else {
            // If receiver is offline, notify sender (optional)
            // For simplicity, we just won't deliver it right now.
            // In a real app, you might save it to an offline queue.
            socket.emit('system_message', `User ${to} sedang offline. Pesan tidak terkirim.`);
        }
    });

    socket.on('disconnect', () => {
        console.log(`Socket disconnected: ${socket.id}`);
        // Remove from connectedUsers
        for (const [userId, socketId] of Object.entries(connectedUsers)) {
            if (socketId === socket.id) {
                delete connectedUsers[userId];
                console.log(`User ${userId} went offline.`);
                break;
            }
        }
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`To access from other devices, use http://<YOUR_IP_ADDRESS>:${PORT}`);
});
