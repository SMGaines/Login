const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const app = express();
const fs = require('fs');
const path = require('path');
const session = require('express-session');
const emailService = require('./services/emailService');
const attachPlayer = require('./middleware/auth');

dotenv.config();

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, ''))); // for /images
app.set('view engine', 'ejs');
app.set('views', './views');

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: true,
}));

const https = require('https');
const cookieParser = require('cookie-parser');
app.use(cookieParser());

app.use('/css',express.static(__dirname + '/css'));
app.use('/js',express.static(__dirname + '/js'));
app.use('/images',express.static(__dirname + '/images'));
app.use('/audio',express.static(__dirname + '/audio'));
app.use(attachPlayer);

init=function()
{
  console.log("server: init");
  initDB();
  emailService.init();
}

initDB=function()
{
  mongoose.connect(process.env.MONGO_URI, {})
    .then(() => {console.log('MongoDB connected');})
    .catch((err) => console.log(err));
}

// Routes
const indexRoutes = require('./routes/index');
app.use('/', indexRoutes);

const server=https.createServer
({
    key: fs.readFileSync('server.key'),
    cert: fs.readFileSync('server.cert')
    }, app).listen(31000, () => { 
    console.log('Listening on '+server.address().port);
    init();
});