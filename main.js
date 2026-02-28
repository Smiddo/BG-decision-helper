const { app, BrowserWindow } = require("electron");
const path = require("path");
require("electron-reload")(__dirname, {
  electron: require(`${__dirname}/node_modules/electron`)
});
const fs = require("fs");
function createWindow() {
  const win = new BrowserWindow({
    width: 1920,
    height: 1080,
    transparent: false,
    frame: true,
    alwaysOnTop: false,
    hasShadow: false,
    resizable: true,
    webPreferences: {
      contextIsolation: false,
      nodeIntegration: true,
    }
  });

    win.loadFile("index.html");
    
    win.webContents.openDevTools();

  //win.setIgnoreMouseEvents(true);
}

app.whenReady().then(createWindow);




const { log } = require("console");


function watchLog(win) {
  fs.watchFile(logPath, { interval: 500 }, () => {
    const content = fs.readFileSync(logPath, "utf8");

    const shopCards = [];

    const lines = content.split("\n");
    for (const line of lines) {
      if (line.includes("TAG_CHANGE") && line.includes("ZONE_POSITION")) {
        // super primitive test extraction
        const match = line.match(/cardId=([A-Z0-9_]+)/i);
        if (match) shopCards.push(match[1]);
      }
    }

    win.webContents.send("shop-update", shopCards.slice(-7));
  });
}

