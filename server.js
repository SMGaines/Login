//JoeArt v1.0

const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const app = express();
const fs = require('fs');
const path = require('path');
const session = require('express-session');
const emailService = require('./services/emailService');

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

/* Cloud 
const http = require('http');
var server=http.createServer({
  }, app).listen(3001, () => {
    console.log('Listening on '+server.address().port);
    init();
  });
  */

/* LOCAL */
const https = require('https');
   
server=https.createServer
({
    key: fs.readFileSync('server.key'),
    cert: fs.readFileSync('server.cert')
    }, app).listen(31000, () => { 
    console.log('Listening on '+server.address().port);
    init();
});

app.use('/css',express.static(__dirname + '/css'));
app.use('/js',express.static(__dirname + '/js'));
app.use('/images',express.static(__dirname + '/images'));
app.use('/audio',express.static(__dirname + '/audio'));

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