const express = require('express');
const {requireRole} = require('../middleware/auth');

const router = express.Router();
const EVENT_TYPES = ['REGISTER', 'LOGIN_SUCCESS', 'LOGIN_FAILED', 'ACCESS_DENIED', 'ADMIN_DELETE_POST', 'ADMIN_DELETE_COMMENT'];

router.get('/admin/logs', requireRole('admin'), async (req, res) => { //View security logs
    const type = EVENT_TYPES.includes(req.query.type) ? req.query.type : null; //accepts only the given types of security events
    const logs = await req.app.locals.eventLogger.getRecent(100,type);
    res.render('adminLogs', {
        title: 'Security Logs', 
        logs, 
        eventTypes: EVENT_TYPES,
        selected: type
    });
});

module.exports = router;