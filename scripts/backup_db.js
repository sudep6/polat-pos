const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'polat_pos.db');
const backupsDir = path.join(__dirname, '..', 'backups');

if (!fs.existsSync(backupsDir)) fs.mkdirSync(backupsDir);

const dest = path.join(backupsDir, `polat_pos_${Date.now()}.db`);

fs.copyFile(dbPath, dest, (err) => {
  if (err) {
    console.error('Backup failed', err);
    process.exit(1);
  }
  console.log('Backup saved to', dest);
});
