class EventLogger{
    constructor(db, events){
        this.db = db;
        events.on('security', (data) => this.onEvent(data));
    }

    static clean(value) {
        if (value === undefined || value === null) return null;
        return String(value).replace(/[\r\n]+/g, ' ').slice(0,200);
    }

    async onEvent({eventType, userId, username, ip, details}) {
        try{
            await this.db.run(
                'INSERT INTO security_logs (event_type, user_id, username, ip_address, details) VALUES (?,?,?,?,?)',
                [eventType, userId ?? null, EventLogger.clean(username), EventLogger.clean(ip), EventLogger.clean(details)]
            );
        }catch (err) {
            console.error('Failed to write security log', err.message); //secure fail for logging
        }
    }

    getRecent(limit = 100, eventType = null) {
        if (eventType){
            return this.db.all(
                'SELECT * FROM security_logs WHERE event_type = ? ORDER BY timestamp DESC, id DESC LIMIT ?',
                [eventType, limit]
            );
        }
        return this.db.all('SELECT * FROM security_logs ORDER BY timestamp DESC, id DESC LIMIT ?', [limit]);
    }
}
module.exports = EventLogger;