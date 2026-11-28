const express = require('express'); 
const path = require('path');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const Database = require('./db/database');
const securityEvents = require('./services/securityEvents');
const EventLogger = require('./services/eventLogger');

if (!process.env.SESSION_SECRET){ //fail securely if secret isn't set
    console.error('SESSION_SECRET is not set. Copy .env.example to .env');
    process.exit(1);
}

const app = express();
const PORT = 3000;
const eventLogger = new EventLogger(Database.getInstance(), securityEvents);
app.locals.eventLogger = eventLogger;


app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({extended: false}));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    store: new SQLiteStore({
        db: 'sessions.db', dir:'.'
    }),
    secret: process.env.SESSION_SECRET,
    resave: false, 
    saveUninitialized: false
}));

app.use((req, res, next) => { // navigation bar is available to user
    res.locals.user = req.session.user || null;
    next();
}) 

app.use(require('./routes/auth'));
app.use(require('./routes/posts'));
app.use(require('./routes/admin'));


app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).send('Error occured, try again')
})

app.listen(PORT, () => console.log(`Running at http//localhost:${PORT}`));