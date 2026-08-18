const { app, BrowserWindow } = require('electron');
const path = require('path');
const { migrate } = require('./src/backend/migrate');
const logger = require('./src/utils/logger');

function createWindow () {
  // Yeni bir masaüstü penceresi oluşturuyoruz
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Kendi tasarladığımız arayüzü yüklüyoruz
  mainWindow.loadFile('index.html');

  // CSS yerine Electron'un doğal zoom özelliğini kullanıyoruz (Responsive yapıyı bozmaz)
  mainWindow.webContents.once('did-finish-load', () => {
    mainWindow.webContents.setZoomFactor(0.75);
  });
}

// Uygulama hazır olduğunda pencereyi göster
app.whenReady().then(async () => {
  try {
    await migrate();
  } catch (e) {
    logger.error('Migration failed on startup', e);
  }
  createWindow();

  // Mac'te uygulama dock'ta açıkken pencere yoksa yeni pencere açma kuralı
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Mac hariç tüm pencereler kapatıldığında uygulamayı tamamen kapat
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});