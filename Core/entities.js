const entities = new Map();
window.entities = entities
const cards = require("../cards.json")

let playerId = null;
let tavernId = null;
let gameId = null;

function createEntity(id, attrs = {}){
    if(!id) return;
    if(attrs.type === "GAME") gameId = id; 
    const existing = entities.get(id)
    if(existing){
        if(attrs.cardId){
            existing.cardId = attrs.cardId;
            existing.card = cards.find(c => c.id === attrs.cardId);
        }
        for(const [k,v] of Object.entries(attrs)){
            if(k === "cardId") continue
            updateEntity(id, k, v)
        }
        return
    }
    const card = cards.find(c => c.id === attrs.cardId);


    entities.set(
        id, 
        {
        cardId: attrs.cardId || null,
        ...attrs,
        card,
        tags: {}
    }
    )
}

function updateEntity(id, tag, value){
    if(!id) return;
    let entity = entities.get(id);
    if(!entity){
        createEntity(id)
        entity = entities.get(id);
    }
    entity.tags[tag.toUpperCase()] = isNaN(value) ? value : Number(value);
}

function resetData(){
    entities.clear()
}

function getPlayers(){
    return [...entities.values()].filter(e =>
        e.tags?.CARDTYPE === "HERO" &&
        e.tags?.PLAYER_ID &&
        e.tags?.PLAYER_LEADERBOARD_PLACE
    ).map(p => ({
        name: p.tags.ENTITYNAME,
        playerId: p.tags.PLAYER_ID,
        place: p.tags.PLAYER_LEADERBOARD_PLACE,
        entity: p,
    })).sort((a,b) => a.place - b.place)
}

function getPlayerId(){
    playerId = [...entities.values()].find(e => e.type === "PLAYER")?.tags?.CONTROLLER || 1
    if(!playerId) return null
    return playerId
}
function getTavernId(){
    tavernId = [...entities.values()].find(e => e.type === "TAVERN")?.tags?.CONTROLLER || 9
    if(!tavernId) return null
    return tavernId
}
function getGameId(){
    return gameId || [...entities.values()].find(e => e.type === "GAME")?.tags?.ENTITY_ID || 1
}


module.exports = {
    entities,
    createEntity,
    updateEntity,
    resetData,
    getPlayers,
    getPlayerId,
    getTavernId,
    getGameId,
}