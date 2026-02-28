const { ipcRenderer } = require("electron");
const {getBoard, getShop , getEnemyBoard} = require("./Core/board");
const { processLine } = require("./Core/lineProcessor")
const renderer = require("./Core/renderer")
const combatState = require("./Core/combatState")

const fs = require("fs");
const entities = require("./Core/entities");



let currentLogPath = null;
let currentWatcher = null;

const logsRoot = "D:\\Hearthstone\\Logs";

function getNewestLogFolder() {
    const folders = fs.readdirSync(logsRoot)
        .map(name => ({
            name,
            path: `${logsRoot}\\${name}`,
            stats: fs.statSync(`${logsRoot}\\${name}`)
        }))
        .filter(f => f.stats.isDirectory())
        .sort((a, b) => b.stats.mtime - a.stats.mtime);

    return folders.length > 0 ? folders[0].path : null;
}


function startLogWatcher(logPath) {
    if (currentWatcher) {
        currentWatcher.close();
    }

    currentLogPath = logPath;
    console.log(currentLogPath)

    console.log("Watching:", logPath);

    let lastSize = fs.existsSync(logPath)
        ? fs.statSync(logPath).size
        : 0;

    currentWatcher = fs.watch(logPath, (eventType) => {
        if (eventType !== "change") return;

        const stats = fs.statSync(logPath);
        const newSize = stats.size;

        if (newSize < lastSize) {
            lastSize = newSize;
            return;
        }

        const stream = fs.createReadStream(logPath, {
            start: lastSize,
            end: newSize
        });

        let buffer = "";

        stream.on("data", chunk => {
            buffer += chunk.toString();
        });

        stream.on("end", () => {
            const lines = buffer.split("\n");

            for (const line of lines) {
                const content = line.split("() - ")[1];
                if (!content) continue;

                processLine(content);
            }

            lastSize = newSize;
        });
    });
}

fs.watch(logsRoot, (eventType, filename) => {
    if (eventType !== "rename") return;

    const newestFolder = getNewestLogFolder();
    if (!newestFolder) return;

    const newLogPath = `${newestFolder}\\Power.log`;
    console.log("found new path:", newLogPath)

    if (newLogPath !== currentLogPath) {
        console.log("New Hearthstone session detected");
        if(!fs.existsSync(newLogPath)){
            fs.writeFileSync(newLogPath, "")
            console.log("created Power.log")
        }        
        startLogWatcher(newLogPath);
    }
});

const newestFolder = getNewestLogFolder();
if (newestFolder) {
    console.log("watching", newestFolder, "Power.log")
    startLogWatcher(`${newestFolder}\\Power.log`);
}



window.debugState = () => {
    console.log("Personal PlayerID:", entities.getPlayerId());
    console.log("Game id:", entities.getGameId())
    console.log("Board:", getBoard(), "playerId type:", typeof(entities.getPlayerId()));
    console.log("Enemy Board:", getEnemyBoard())
    console.log("Shop:", getShop().map(s => ({
        name: s.card.name,
        zone: s.tags.ZONE,
        tags: s.tags
    })));
    console.log("Players:", entities.getPlayers());
    console.log("combatState:", [...combatState.debugSnapshots().entries()])
    console.log("tavern:", entities.getTavernId())
};

