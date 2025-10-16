const { Player } = require('../models/GBG');
const { Solution } = require('../models/GBG');
const { GBG } = require('../models/GBG');
const { Vote } = require('../models/GBG');
const db = require('../services/db');

exports.removeAllPlayers = async (req, res) => 
{
    console.log("Emptying players");
    await Player.deleteMany();
}