const entities = require("./entities");
const combatState = require("./combatState");
const state = require("./state")


let playerEntityId = null;
let playerPersonalID = null;
let gameId = null;
let gameEntityId = null;
let inCombat = false;
let currentOpponentEntityId = null;

function handleFullEntity(content){
    if(!content) return;
    //Game entity
    const match = content.match(/GameEntity EntityID=(\d+)/i);
    if(match){
        gameEntityId = match[1];
        console.log("gameEntityId: ", gameEntityId)
        state.dispatch({
            type: "GameEntityId",
            entityId: gameEntityId,
        })
        return;
    } 

    const id = extractEntityId(content) || content.match(/\bID=(\d+)\b/i)?.[1];


    const cardId = content.match(/\bCardID=([A-Z0-9_]+)\b/i)?.[1];

    const playerId = content.match(/EntityID=(\d+) PlayerID=\d+ GameAccountId=\[hi=\d{2,}/i)?.[1];
    //const playerEntityId = content.match(/\bEntityId=(\d+)\b/i)?.[1]

    const tavernId = content.match(/EntityID=(\d+) PlayerID=(\d+) GameAccountId=\[hi=0 lo=0\]/i)?.[1];

    const block = content.match(/\[(.*)\]/)?.[1]
    if(block){
        if(playerId){
            state.dispatch({type: "PlayerId", entityId: playerId})
            return
        }
        if(tavernId){
            state.dispatch({type: "TavernId", entityId: tavernId})
            return
        }
        const entityName = block?.match(/entityName=(.*?)\s(?=id=)/)?.[1];
        const zone = block?.match(/\bzone=([A-Z_]+)/)?.[1];
        const player = block?.match(/\bplayer=(\d+)/)?.[1];
        const zonePos = block?.match(/\bzonePos=(\d+)/)?.[1];
        const attrs = {entityName, zone, player, zonePos, cardId}
        state.dispatch({type: "UPDATING", entityId: id, attrs})
        return
    }
    if(playerId){
        state.dispatch({type: "PlayerId", entityId: playerId})
        return
    }
    if(tavernId){
        state.dispatch({type: "TavernId", entityId: tavernId})
        return
    }
    if(id && cardId){
        state.dispatch({type: "regularEntry", entityId: id, cardId})
        return
    }

}

function extractEntityId(content) {
    if(content.includes("Entity=GameEntity")){
        const game = [...entities.entities.values()].find(e => e.tags?.CARDTYPE === "GAME");
        if(game){
            const nextMatch = content.match(/Entity=GameEntity tag=NEXT_STEP value=([A-Za-z0-9_]+)/i)
            const match = content.match(/Entity=GameEntity tag=STEP value=([A-Za-z0-9_]+)/i)
            if(nextMatch) console.log("Next step:", nextMatch[1])
            else if(match) console.log("STEP:", match[1])
        }
        return gameEntityId
    }
    if(content.includes("Entity=Smidda#2960")){
        return playerEntityId || "PLAYER"
    }
    const enemyMatch = content.match(/Entity=.*\stag=BACON_CURRENT_COMBAT_PLAYER_ID value=(\d+)/i);
    if(enemyMatch){
        const playerId = Number(enemyMatch[1]);

        if(playerId === 0){
            combatState.finalizeCombat();
            currentOpponentEntityId = null;
            inCombat = false;
        } else {
            const enemyEntity = [...entities.entities.values()]
                .find(e => e.tags?.PLAYER_ID === playerId)?.tags?.ENTITY_ID;

            currentOpponentEntityId = enemyEntity;
            inCombat = true;

            combatState.startCombat(enemyEntity, playerId);
        }
    }

    const playerId = content.match(/EntityID=(\d+) PlayerID=(\d+) GameAccountId=\[hi=\d{2,}/i);
    if(playerId){
        playerPersonalID = playerId[2]
        playerEntityId = playerId[1]
        return playerId[1]
    }

    const tavernId = content.match(/EntityID=(\d+) PlayerID=(\d+) GameAccountId=\[hi=0 lo=0\]/i);
    if(tavernId){
        gameId = tavernId[2]
        return tavernId[1]
    } 
    return (
        content.match(/EntityId=(\d+)/i)?.[1] ||
        content.match(/Entity=([A-Za-z0-0_]+)/i)?.[1] ||
        content.match(/\bID=(\d+)\b/i)?.[1] ||
        null
    );
}

function handleTagChange(content, entity = null){
    if(!content) return
    const entityId = entity || extractEntityId(content)
    const tag = content.match(/\btag=([A-Z0-9_]+)\b/i)?.[1];
    const value = content.match(/\bvalue=([^\s]+)/)?.[1];
    state.dispatch({
        type: "TAG_CHANGE",
        entityId,
        tag,
        value
    })
}

let currentEntity = null;
function processLine(content){
    if(!content) return;
    const c = content.trim()

    if(c.includes("_ENTITY") || c.startsWith("Player EntityID")){
        handleFullEntity(c)
        currentEntity = extractEntityId(c)
        return;
    }

    if(c.startsWith("CREATE_GAME")){
        entities.resetData()
        playerPersonalID = null;
        gameId = null;
        gameEntityId = null;
        currentEntity = null;
        return;
    }

    if(c.startsWith("TAG_CHANGE")){
        handleTagChange(c)
        return;
    }
    if(c.trim().startsWith("tag=") && currentEntity){
        handleTagChange(c, currentEntity)
        return;
    }
    if(!c.startsWith("tag=")){
        currentEntity = null
        return;
    }
}

module.exports = {
    processLine,
}