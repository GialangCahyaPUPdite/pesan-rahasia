const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const BACKUP_FILE = path.join(__dirname, 'users_backup.txt');
const BACKUP_SECRET = '729SAJHJAKTIF739D';

function getBackupKey() {
    return crypto.createHash('sha256').update(BACKUP_SECRET).digest();
}

function readEncryptedBackup() {
    if (!fs.existsSync(BACKUP_FILE)) {
        console.log("File backup belum ada. Buat akun baru di halaman Admin terlebih dahulu.");
        return;
    }

    try {
        const fileContent = fs.readFileSync(BACKUP_FILE);
        const iv = fileContent.slice(0, 16);
        const encryptedText = fileContent.slice(16);
        const decipher = crypto.createDecipheriv('aes-256-cbc', getBackupKey(), iv);
        let decrypted = decipher.update(encryptedText, undefined, 'utf8');
        decrypted += decipher.final('utf8');
        
        const data = JSON.parse(decrypted);
        console.log("=== DAFTAR AKUN PESAN RAHASIA ===");
        console.table(data);
        console.log("=================================");
    } catch (e) {
        console.error("Gagal membuka kunci file. Sandi mungkin salah atau file rusak.");
    }
}

readEncryptedBackup();
