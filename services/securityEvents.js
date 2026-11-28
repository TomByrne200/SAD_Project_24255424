const EventSender = require('events');

class SecurityEvents extends EventSender {
    record(eventType, data = {}){ //routes calls when a security action occurs
        this.emit('security', {eventType, ...data});
    }
}

module.exports = new SecurityEvents(); // produces one instance for the whole app