const { Player } = require('../models/GBG');
const { Solution } = require('../models/GBG');
const { GBG } = require('../models/GBG');
const { Vote } = require('../models/GBG');

exports.removeAllPlayers = async (req, res) => 
{
    console.log("Emptying players");
    await Player.deleteMany();
}

exports.removeAllGBGs = async (req, res) => 
{
      console.log("Emptying GBGs");
      await GBG.deleteMany();
}

exports.removeAllSolutions = async (req, res) => 
{
      console.log("Emptying solutions");
      await Solution.deleteMany();
}

exports.removeAllVotes = async (req, res) => 
{
      console.log("Emptying votes");
      await Vote.deleteMany();
}