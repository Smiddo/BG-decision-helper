const entities = require("./entities")
function getBoard(){
    const playerId = entities.getPlayerId() || [...entities.entities.values()].find(e => e.type === "PLAYER")?.tags?.CONTROLLER || 8
    return [...entities.entities.values()].filter(e => 
        e.tags?.ZONE === "PLAY" &&
        Number(e.tags?.CONTROLLER) === Number(playerId) &&
        e.card &&
        e.card.type === "MINION" &&
        (e.tags.ATTACKING === null || e.tags.ATTACKING == undefined) &&
        e.tags.ZONE_POSITION
    )
}

function getShop(){
    const tavernId = entities.getTavernId() || [...entities.entities.values()].find(e => e.type === "TAVERN")?.tags?.CONTROLLER || 16
    return [...entities.entities.values()].filter(e => 
        e.card &&
        Number(e.tags?.CONTROLLER) === Number(tavernId) &&
        e.tags?.ZONE === "PLAY" &&
        (e.tags.CARDTYPE === "MINION" || e.tags.CARDTYPE === "BATTLEGROUND_SPELL") &&
        (e.tags.ATTACKING === null || e.tags.ATTACKING === undefined)&&
        e.tags.ZONE_POSITION &&
        e.tags.CANT_ATTACK

    )
}

function getEnemyBoard(){
    return [...entities.entities.values()].filter(e=>
        e.tags?.ZONE === "PLAY" &&
        Number(e.tags?.CONTROLLER) === Number(entities.getTavernId()) &&
        e.card?.type === "MINION" &&
        e.tags.COPIED_FROM_ENTITY_ID !==null&&
        e.tags.COPIED_FROM_ENTITY_ID !== undefined &&
        e.tags.PLAYER && Number(e.tags.PLAYER) !== Number(entities.getPlayerId()
        ) &&
        (e.tags.ATTACKING === 0 || e.tags.ATTACKING > 0)&&
        e.tags.ZONE_POSITION &&
        !e.tags.CANT_ATTACK
    )   
}



module.exports = {
    getBoard,
    getShop,
    getEnemyBoard,
}