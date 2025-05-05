const {GBG}= require('../models/GBG');
const { Player } = require('../models/GBG');
const { Solution } = require('../models/GBG');
const { Vote } = require('../models/GBG');

const emailService = require('../services/emailService');

const crypto = require('crypto');

exports.dashboard = async (req, res) => 
{
  try 
  {
    const gbgs = await GBG.find();
    res.render('dashboard', { gbgs });
  } 
  catch (err) 
  {
    console.error('Dashboard access error:', err.message);
    res.render('auth/login', { redirect: (req.query.redirect || '/'), error: '' });
  }
};

exports.getAllGBGs = async (req, res) => 
{
  try 
  {
    const gbgs = await GBG.find(); // Fetch all users from DB
    res.render('adminViewArtWorks', { artWorks }); // Pass the data to the EJS template
  } 
  catch (error) 
  {
    res.status(500).send('Error fetching artWorks');
  }
};

exports.viewGBG = async (req, res) => 
{
  try 
  {
    const gbg = await GBG.findById(req.query.id);
    if (!gbg) 
      return res.status(404).send('GBG not found');
    const solutions = await getSolutionsByGbgId(req.query.id);
    res.render('viewGBG', { gbg, solutions });
  } 
  catch (err) 
  {
    console.log("viewGBG: "+err);
    res.status(500).send('viewGBG: Error fetching GBG');
  }
};

exports.renderNewGBGForm = (req, res) => 
{
  console.log("gbgController:renderNewGBGForm");
  res.render('newGBGForm',{ error: '' });
};

exports.createNewGBG = async (req, res) => 
{
  try 
  {
    var phrases=req.body.words;
    for (var i=0;i<phrases.length;i++)
    {
      console.log("Phrase: "+i+" :["+phrases[i]+"]");
      if (phrases[i].length < 3 || phrases[i].length > 20)
        return res.render('/newGBG', { error: 'Each phrase must be 3-20 chars' });
    }
    console.log("createNewGBG: ["+req.user.id+"]");
    // Create new question
    const gbg = new GBG({
      creator: req.user.id, // assumes authentication middleware sets req.user
      phrases: phrases
    });
  
    await gbg.save();

    res.redirect('/'); // or redirect to a questions list
  } catch (err) {
    console.error(err);
    res.status(500).send('Something went wrong while creating the question.');
  }
};

exports.renderNewGBGSolutionForm = async (req, res) => 
{
  try 
  {
    const gbg = await GBG.findById(req.query.id);
    if (!gbg) 
      return res.status(404).send('GBG not found');
    res.render('newGBGSolutionForm',{ gbg, error: '' });
  } 
  catch (err) 
  {
    console.log("viewGBG: "+err);
    res.status(500).send('viewGBG: Error fetching GBG');
  }
};

exports.newGBGSolution = async (req, res) => 
{
  try 
  {
    const from_via = normalizeArray(req.body.connectorsBeforeVia);
    const via_to = normalizeArray(req.body.connectorsAfterVia);
    const player=req.user;
    console.log(player+"/"+from_via[0]+"/"+via_to[0]+"/["+req.body.gbgID+"]");
    const solution = new Solution({
      gbg: req.body.gbgID,
      author: req.user.id, 
      phrasesFrom2Via: from_via,
      phrasesVia2To: via_to
    });
  
    await solution.save();
    res.redirect('viewGBG?id='+req.body.gbgID);
  } 
  catch (err) 
  {
    console.error(err);
    res.status(500).send('Something went wrong while creating the solution.');
  }
};

exports.renderScoreGBGSolutionForm = async (req, res) => 
{
  try 
  {
    const solution = await Solution.findById(req.query.id);
    if (!solution) 
      return res.status(404).send('Solution not found');
    res.render('scoreGBGSolutionForm',{ solution, error: '' });
  } 
  catch (err) 
  {
    console.log("renderScoreGBGSolutionForm: "+err);
    res.status(500).send('renderScoreGBGSolutionForm: Error fetching Solution');
  }
};

exports.scoreGBGSolution = async (req, res) => 
{
  try 
  {
    console.log("scoreGBGSolution: ["+req.body.solution+"]");
    const result = await createSolutionScore(req.body, req.user);
    const solution=await Solution.findById(req.body.solution)
    res.redirect('viewGBG?id='+solution.gbg);
  }
  catch(err)
  {
    console.log("scoreGBGSolution: ERROR:["+err+"]");
    res.render('scoreGBGSolutionForm',{ solution: await Solution.findById(req.body.solution), error: 'You have already voted for this solution' });
  }
}

createSolutionScore = async (voteData, player) => 
{
  console.log("createSolutionScore: ["+voteData+"] Player: ["+player.id+"]");
  const gbgScore = new Vote({
    voter: player.id, 
    solution: voteData.solution,
    scoreIntelligence: voteData.scoreIntelligence,
    scoreElegance: voteData.scoreElegance,
    scoreOriginality: voteData.scoreOriginality,
  });
  await gbgScore.save();
  await updateSolutionStats(gbgScore.solution);
  return gbgScore;
};

normalizeArray = (field) => Array.isArray(field) ? field : field ? [field] : [];

async function getSolutionsByGbgId(gbgId) 
{
  console.log("getSolutionsByGbgId: "+gbgId);
  try 
  {
    const solutions = await Solution.find({ gbg: gbgId })
      .populate('author') // Optional: populates author details from Player model
      .populate('gbg')    // Optional: populates GBG details
      .sort({ createdAt: -1 }); // Optional: newest first
      console.log("getSolutionsByGbgId: SL: "+solutions.length);
    return solutions;
  } 
  catch (err) 
  {
    console.error('Error fetching solutions:', err);
    throw err;
  }
}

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