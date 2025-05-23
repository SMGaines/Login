const mongoose = require('mongoose');

const { GBG }= require('../models/GBG');
const { Player } = require('../models/GBG');
const { Solution } = require('../models/GBG');
const { Vote } = require('../models/GBG');
const cache = require('../services/cache');
var numCacheHits=0;
var numCacheMisses=0;

exports.init=function()
{
  mongoose.connect(process.env.MONGO_URI, {})
      .then(() => {console.log('Database connected');})
      .catch((err) => console.log(err));
}

exports.getCacheHitPercentage=function()
{
  if (numCacheHits+numCacheMisses == 0)
    return 0;
  else
    return (100*(numCacheHits/(numCacheHits+numCacheMisses))).toFixed(1);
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

exports.getAllGBGs = async () => 
{
    try 
    {
      const cachedData=cache.get(CACHE_KEY_ALL_GBGS);
      if (cachedData)
      {
        numCacheHits++;
        return cachedData;
      }
      numCacheMisses++;
      const data = await GBG.find();
      cache.set(CACHE_KEY_ALL_GBGS,data);
      return data;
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
      const cacheKey=CACHE_KEY_GBG_PREFIX+gbgID;
      const cachedGBG = cache.get(cacheKey);
      if (cachedGBG) 
      {
        numCacheHits++;
        return cachedGBG;
      }
      numCacheMisses++;
      const gbg= await GBG.findById(gbgID);
      if (gbg)
        cache.set(cacheKey,gbg);
      return gbg;
    }
    catch(err)
    {
      console.log("db: findGBGByID: ERROR:["+err+"]");
      return null;
    }
}

exports.findSolutionsByGBGID= async (gbgID) => 
{
  try 
  {
    const cacheKey=CACHE_KEY_SOLUTIONS_PREFIX+gbgID;
    const cachedSolutions = cache.get(cacheKey);
    if (cachedSolutions) 
    {
      numCacheHits++;
      return cachedSolutions;
    }
    numCacheMisses++;
    const solutions = await Solution.find({ gbg: gbgID })
      //.populate('author') // Optional: populates author details from Player model
      //.populate('gbg')    // Optional: populates GBG details
      .sort({ createdAt: -1 }); // Optional: newest first
    if (solutions)
        cache.set(cacheKey,solutions);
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
    const cacheKey=CACHE_KEY_SOLUTION_PREFIX+solutionID;
    const cachedSolution= cache.get(cacheKey);
    if (cachedSolution) 
    {
      numCacheHits++;
      return cachedSolution;
    }
    numCacheMisses++;
    const solution = await Solution.findById(solutionID);
    if (solution)
      cache.set(cacheKey,solution);
    return solution;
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
      const cacheKey=CACHE_KEY_VOTE_PREFIX+solutionID;
      const cachedVotes = cache.get(cacheKey);
      if (cachedVotes) 
      {
        numCacheHits++;
        return cachedVotes;
      }
      numCacheMisses++;
      const votes = await Vote.find({ solution: solutionID });
      if (votes)
        cache.set(cacheKey,votes);
      return votes;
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
        cache.del(CACHE_KEY_ALL_GBGS); // Invalidate the cache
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
        cache.del(CACHE_KEY_SOLUTIONS_PREFIX+gbgID); // Invalidate the cache
        console.log("db: createNewSolution: Success");
        return 0;
    }
    catch(err)
    {
        console.log("db: createNewSolution:  ERROR:["+err+"]");
        return -1;
    }
}

exports.userHasVotedForThisSolution= async (solution, player) => 
{
  const votes = await Vote.find({ solution: solution, voter: player.id });
  return votes !=null && votes.length==0;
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
  cache.del(CACHE_KEY_VOTE_PREFIX+voteData.solution._id); 
  cache.del(CACHE_KEY_SOLUTION_PREFIX+voteData.solution._id); 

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