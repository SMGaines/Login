const { GBG }= require('../models/GBG');
const { Player } = require('../models/GBG');
const { Solution } = require('../models/GBG');
const { Vote } = require('../models/GBG');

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

exports.getAllGBGs = async () => 
{
    try 
    {
        return await GBG.find();
    }
    catch(err)
    {
      console.log("db: getAllGBGs: ERROR:["+err+"]");
      return null;
    }
}

exports.findGBGByID = async (gbgID) => 
{
    try 
    {
        return await GBG.findById(gbgID);
    }
    catch(err)
    {
      console.log("db: findGBGByID: ERROR:["+err+"]");
      return null;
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

exports.findSolutionsByGBGID= async (gbgID) => 
{
  try 
  {
    const solutions = await Solution.find({ gbg: gbgID })
      .populate('author') // Optional: populates author details from Player model
      .populate('gbg')    // Optional: populates GBG details
      .sort({ createdAt: -1 }); // Optional: newest first
    return solutions;
  } 
  catch (err) 
  {
    console.error('Error fetching solutions:', err);
    return null;
  }
}

exports.findSolutionByID = async (solutionID) => 
{
    try 
    {
        return await Solution.findById(solutionID);
    }
    catch(err)
    {
      console.log("db: findSolutionByID: ERROR:["+err+"]");
      return null;
    }
}

exports.findVotesBySolutionID = async (solutionID) => 
{
    try 
    {
      return await Vote.find({ solution: solutionID });
    }
    catch(err)
    {
      console.log("db: findVotesBySolutionID: ERROR:["+err+"]");
      return null;
    }
}

exports.createNewGBG = async (creatorID,creatorName,phrases,comment) => 
{
    try 
    {     
        const gbg = new GBG({
            creator: creatorID,
            creator_name: creatorName,
            phrases: phrases,
            comment: comment || ""
        });
  
        await gbg.save();
        console.log("db: createNewGBG: Success");
        return 0;
    }
    catch(err)
    {
        console.log("db: createNewGBG:  ERROR:["+err+"]");
        return -1;
    }
}

exports.createNewSolution = async (gbgID,authorID,phrases1,phrases2,comment) => 
{
    try 
    {
        const solution = new Solution({
        gbg: gbgID,
        author: authorID, 
        phrasesFrom2Via: phrases1,
        phrasesVia2To: phrases2,
        comment:comment
        });
  
        await solution.save();
        console.log("db: createNewSolution: Success");
        return 0;
    }
    catch(err)
    {
        console.log("db: createNewSolution:  ERROR:["+err+"]");
        return -1;
    }
}

exports.createSolutionScore = async (voteData, player) => 
{
  const gbgScore = new Vote({
    voter: player.id, 
    voterName:player.username,
    comment:voteData.comment,
    solution: voteData.solution,
    scoreIntelligence: voteData.scoreIntelligence,
    scoreElegance: voteData.scoreElegance,
    scoreOriginality: voteData.scoreOriginality,
  });
  await gbgScore.save();
  await updateSolutionStats(gbgScore.solution);
  return gbgScore;
};

const updateSolutionStats = async (solutionId) => 
{
  const stats = await Vote.aggregate([
  { $match: { solution: solutionId } },
    {
      $group: {
        _id: "$solution",
        avgIntelligence: { $avg: "$scoreIntelligence" },
        avgOriginality: { $avg: "$scoreOriginality" },
        avgElegance: { $avg: "$scoreElegance" },
        voteCount: { $sum: 1 }
      }
    }
  ]);

  if (stats.length) 
  {
    const { avgIntelligence, avgOriginality, avgElegance, voteCount } = stats[0];
    await Solution.findByIdAndUpdate(solutionId, {
      avgIntelligence,
      avgOriginality,
      avgElegance,
      voteCount
    });
  }
};