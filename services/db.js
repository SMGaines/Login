const mongoose = require('mongoose');

const { Player } = require('../models/GBG');

const cache = require('../services/cache');
const { response } = require('express');


exports.init=function()
{
  mongoose.connect(process.env.MONGO_URI, {})
      .then(() => {console.log('Database connected');})
      .catch((err) => console.log(err));
}

exports.createPlayer = async (username, email, password) => 
{ 
    try 
    {
        const player = new Player({ username, email, password });
        await player.save();         
        return 0;
    } 
    catch (err) 
    {
      console.error("db: createPlayer: Error creating player:", err);
      return -1;
  }
}
// ********* WAZNY
exports.loginPlayer= async (email,password) => 
{
    try 
    {
        const player = await Player.findOne({ email });
        if (!player)
            return null;
        var validPassword=await player.comparePassword(password);
        if (!validPassword)
            return null;
        return player;
    }
    catch(err)
    {
        console.error("db: loginPlayer: Error logging in player:", err);
        return null;
    }
}

exports.setResetPasswordToken = async (email,hash) => 
{
    try 
    {
        const player = await Player.findOne({ email });
        if (!player) 
        {
            console.log("db: setResetPasswordToken: Unknown player: ["+email+"]");
            return -1;
        }
           
        player.resetPasswordToken = hash;
        player.resetPasswordExpires = Date.now() + 3600000;
        await player.save();
        console.log("db: setResetPasswordToken: Success: ["+email+"]");
        return 0;
    }
    catch(err)
    {
        console.error("db: setResetPasswordToken: Error: ", err);
        return -1;
    }
}

exports.resetPassword = async (hash,newPassword) => 
{
    try 
    {
        const player = await Player.findOne({
            resetPasswordToken: hash,
            resetPasswordExpires: { $gt: Date.now() },
        });

        if (!player) 
        {
            console.log("db: resetPassword: Invalid or expired token");
            return -1;
        } 

        player.password = newPassword;
        player.resetPasswordToken = undefined;
        player.resetPasswordExpires = undefined;
        await player.save();
        console.error("db: resetPassword: Success:");
    }
    catch(err)
    {
        console.error("db: resetPassword: Error: ", err);
        return -1;
    }
}

exports.findPlayerByID = async (playerID) => 
{
    try 
    {
      return await Player.findById(playerID);
    }
    catch(err)
    {
      console.log("db: findPlayerByID: ERROR:["+err+"]");
      return null;
    }
}

exports.getPlayerNameFromID = async (playerID) => 
{
    try 
    {
      const player= await Player.findById(playerID);
      return player.username;
    }
    catch(err)
    {
      console.log("db: findPlayerByID: ERROR:["+err+"]");
      return "";
    }
}