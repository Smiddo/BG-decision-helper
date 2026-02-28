const entities = require("./entities");

let scheduled = false;
function dispatch(event){
    reducer(event);
    if(!scheduled){
        scheduled = true;
        setTimeout(() => {
            notify();
            scheduled = false;
        }, 0)
    }
}

function reducer(event){

    switch(event.type){
        case "TAG_CHANGE":
            entities.updateEntity(event.entityId, event.tag, event.value);
            break
        case "GameEntityId":
            entities.createEntity(event.entityId, {type: "GAME"})
            break;
        case "PlayerId":
            entities.createEntity(event.entityId, {type: "PLAYER"});
            break;
        case "TavernId":
            entities.createEntity(event.entityId, {type: "TAVERN"});
            break;
        case "UPDATING":
            entities.createEntity(event.entityId, event.attrs);
            break;
        case "regularEntry":
            entities.createEntity(event.entityId, {cardId: event.cardId})
            break;

    }
}

const listeners = new Set()
function subscribe(listener){
    listeners.add(listener)
    console.log(listener, "has subscribed")
}

function notify(){
    for(const listener of listeners){
        listener()
    }
}


module.exports = {
    subscribe,
    dispatch,
}