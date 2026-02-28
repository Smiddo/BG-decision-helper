const entities= require("./entities");

const combatSnapshots = new Map();
// key: opponentEntityId
// value: Array of snapshots

let currentCombat = null;

function startCombat(opponentEntityId, playerId) {
    currentCombat = {
        opponentEntityId,
        playerId,
        turn: Date.now(), // später echte Round-ID möglich
        board: []
    };
}

function getEnemyBoardSnapshot(){
    if(!currentCombat) return [];

    const tavernId =  entities.getTavernId() || [...entities.entities.values()].find(e => e.type==="TAVERN")?.tags?.CONTROLLER || 16;

    return [...entities.entities.values()].filter(e=>
        e.tags?.ZONE === "PLAY" &&
        Number(e.tags?.PLAYER) === Number(tavernId) &&
        e.card?.type === "MINION" &&
        !e.tags.CANT_ATTACK &&
        e.tags.ZONEPOS
    )   
}

function finalizeCombat() {
    if (!currentCombat) return;

    const snapshot = {
        ...currentCombat,
        board: getEnemyBoardSnapshot().map(m => ({
            entity: m,        
            name: m.card?.name,
            cardId: m.cardId,
            attack: m.tags?.ATK,
            health: m.tags?.HEALTH,
            premium: m.tags?.PREMIUM === 1,
            tech: m.tags?.TECH_LEVEL,
            zonePos: m.tags?.ZONE_POSITION
        }))
    };

    if (!combatSnapshots.has(currentCombat.opponentEntityId)) {
        combatSnapshots.set(currentCombat.opponentEntityId, []);
    }

    combatSnapshots.get(currentCombat.opponentEntityId).push(snapshot);
    console.log(debugSnapshots())
    currentCombat = null;
}

function getSnapshotsForOpponent(opponentEntityId) {
    return combatSnapshots.get(opponentEntityId) || [];
}

function debugSnapshots(){
    return combatSnapshots
}
module.exports = {
    startCombat,
    finalizeCombat,
    getSnapshotsForOpponent,
    debugSnapshots,
};