const db = require('../services/db');
const MSG_SCORE_SUBMITTED=1;
const userMsg=["","Score submitted"];

exports.dashboard = async (req, res) => 
{
  try
  {
    const gbgs = await db.getAllGBGs();
    if (gbgs==null)
    {
      console.error('gbgController: GBGs null:', err.message);
      res.redirect('/');
    }
    else
      res.render('dashboard', { gbgs }); 
  }
  catch(err)
  {
    console.error('gbgController: Dashboard access error:', err.message);
    res.render('auth/login', { redirect: (req.query.redirect || '/'), error: '' });
  }
};

exports.guide = async (req, res) => 
{
  res.render('guide', {  }); 
};

exports.viewGBG = async (req, res) => 
{
  try 
  {
    const gbg = await db.findGBGByID(req.query.id);
    if (!gbg) 
    {
      res.redirect('/'); 
      return;
    }
    var solutions = await db.findSolutionsByGBGID(req.query.id);
    if (!solutions) 
      solutions=[];
    const msgNum=req.query.msg;
    const msgStr=getUserMsg(msgNum);

    res.render('viewGBG', { gbg, solutions, error: msgStr });
  } 
  catch (err) 
  {
    console.log("viewGBG: "+err);
    res.status(500).send('viewGBG: Error fetching GBG');
  }
};

exports.renderNewGBGForm = (req, res) => 
{
  res.render('newGBGForm',{ error: '' });
};

exports.createNewGBG = async (req, res) => 
{
  try 
  {
    var phrases=req.body.words;
    for (var i=0;i<phrases.length;i++)
    {
      if (phrases[i].length < 3 || phrases[i].length > 20)
        return res.render('newGBGForm', { error: 'Each phrase must be 3-20 chars' });
    }
    const playerName = await db.getPlayerNameFromID(req.user.id);
    if (playerName!="")
    {
      console.log("gbgController: createNewGBG: ["+playerName+"]");
      var result= await db.createNewGBG(req.user.id,playerName,phrases,req.body.comment || "");
    }
    else
      console.log("gbgController: createNewGBG: Failed to find player: ["+req.user.id+"]");

    res.redirect('/'); // or redirect to a questions list
  } 
  catch (err) 
  {
    console.log("gbgController: createNewGBG: Error: ["+err+"]");
    res.redirect('/'); 
  }
};

exports.renderNewGBGSolutionForm = async (req, res) => 
{
  try 
  {
    const gbg = await db.findGBGByID(req.query.gbgID);
    if (!gbg) 
    {
      console.log("gbgController: renderNewGBGSolutionForm: Unknown GBG");
      res.redirect('/'); 
      return;
    }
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

    var result=await db.createNewSolution(req.body.gbgID,req.user.id,from_via,via_to,req.body.comment);

    res.redirect('viewGBG?id='+req.body.gbgID);
  } 
  catch (err) 
  {
    console.error(err);
    res.status(500).send('gbgController: newGBGSolution: Error creating the solution.');
  }
};

exports.renderScoreGBGSolutionForm = async (req, res) => 
{
  try 
  {
    const gbg = await db.findGBGByID(req.query.gbgID);
    if (!gbg) 
    {
      console.log("gbgController: renderScoreGBGSolutionForm: Unknown GBG");
      res.redirect('/'); 
      return;
    }
    const solution = await db.findSolutionByID(req.query.solutionID);
    if (!solution) 
      return res.status(404).send('Solution not found');

    res.render('scoreGBGSolutionForm',{ gbg,solution, error: '' });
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
    const solution=await db.findSolutionByID(req.body.solution);
    const gbg = await db.findGBGByID(solution.gbg);
    if (solution.author==req.user.id)
    {
      console.log("db: scoreGBGSolution: Voting for own solution by "+req.user.username);
      res.render('scoreGBGSolutionForm',{ gbg:gbg, solution: solution, error: "You can't vote for your own solution" });
      return;
    }
    if (!db.userHasVotedForThisSolution(solution,req.user))
    {
      const result = await db.createSolutionScore(req.body, req.user);
      res.redirect('viewGBG?id='+solution.gbg+"&msg="+MSG_SCORE_SUBMITTED);
    }
    else
    {
      console.log("db: scoreGBGSolution: Duplicate vote by "+req.user.username);
      res.render('scoreGBGSolutionForm',{ gbg:gbg, solution: solution, error: 'You have already voted for this solution' });
    }
  }
  catch(err)
  {
    console.log("scoreGBGSolution: ERROR:["+err+"]");
    res.render('scoreGBGSolutionForm',{ solution: await db.findSolutionByID(req.body.solution), error: 'You have already voted for this solution' });
  }
}

exports.viewSolutionScores= async(req,res) =>
{
  try
  {
    console.log("gbgController: viewSolutionScores: ["+req.query.gbgID+"]");
    const gbg = await db.findGBGByID(req.query.gbgID);
    if (!gbg) 
    {
      console.log("gbgController: viewSolutionScores: Unknown GBG");
      res.redirect('/'); 
      return;
    }    
    const solution=await db.findSolutionByID(req.query.solutionID);
    var votes=await db.findVotesBySolutionID(req.query.solutionID);
    if (votes==null)
      votes=[];
    res.render('viewSolutionScores',{ solution, gbg, votes, error: '' });
  }
  catch(err)
  {
    console.log("viewSolutionScores: ERROR:["+err+"]");
   res.redirect('/'); 
  }
}

getUserMsg=function(msgNum)
{
  if (!msgNum)
    return "";
  switch(msgNum)
  {
    case MSG_SCORE_SUBMITTED: return "Score submitted";
    default: return "";
  }
}

normalizeArray = (field) => Array.isArray(field) ? field : field ? [field] : [];