const ArtWork = require('../models/ArtWork');
const emailService = require('../services/emailService');

// Function to get users and render them with EJS

exports.adminMainPage=async (req, res) => 
{
  res.render('adminMain', {  }); // Pass the data to the EJS template
}

exports.adminGetAllArtworks = async (req, res) => 
{
  try 
  {
    const artWorks = await ArtWork.find(); // Fetch all users from DB
    res.render('adminViewArtWorks', { artWorks }); // Pass the data to the EJS template
  } 
  catch (error) 
  {
    res.status(500).send('Error fetching artWorks');
  }
};

exports.adminGetArtWorkById = async (req, res) => 
{
  try 
  {
    const artWork = await ArtWork.findById(req.query.id);
    if (!artWork) 
      return res.status(404).send('adminGetArtWorkById: ArtWork not found');

    res.render('adminViewArtWork', { artWork });
  } 
  catch (err) 
  {
    console.log("adminGetArtWorkById: "+err);
    res.status(500).send('adminGetArtWorkById: Error fetching ArtWork');
  }
};

exports.adminGetAddArtworkForm = (req, res) => 
{
  res.render('adminNewArtWork');
};

exports.adminEditArtworkForm = async (req, res) => 
{
  const artWork = await ArtWork.findById(req.query.id);
    if (!artWork) 
      return res.status(404).send('adminEditArtworkForm: ArtWork not found');

    res.render('adminEditArtWork', { artWork });
};

exports.adminPostNewArtwork = async (req, res) => 
{
  try 
  {
    const { name, description, artist, reservePrice, buyNowPrice} = req.body;
    const imageFile = req.files.image[0];
    const qrCodeFile = req.files.qrCode[0];

    const newArtWork = new ArtWork({name,description,artist,reservePrice,buyNowPrice, imageURL:'',qrCodeURL:'',offers: []});

    const uniqueArtWorkImageName = 'image_' + newArtWork._id;
    renameFile(imageFile.path,uniqueArtWorkImageName);
    newArtWork.imageURL = "/images/"+uniqueArtWorkImageName;

    const uniqueQRCodeImageName = 'qrCode_' + newArtWork._id;
    renameFile(qrCodeFile.path,uniqueQRCodeImageName);
    newArtWork.qrCodeURL = "/images/"+uniqueQRCodeImageName;

    await newArtWork.save();
    res.redirect('/adminGetAllArtWorks');
    console.log("postNewArtwork: "+name+" successfully saved");
  } 
  catch (err) 
  {
    console.error(err);
    res.status(500).send('Error saving artwork');
  }
};

exports.adminEditArtwork = async (req, res) => 
{
  try 
  {
    const { artworkID, name, description, artist, reservePrice, buyNowPrice } = req.body;
    const imageFile = req.files?.image?.[0];
    const qrCodeFile = req.files?.qrCode?.[0];

    // Find the existing artwork
    const artWork = await ArtWork.findById(artworkID);
    if (!artWork) {
      return res.status(404).send('Artwork not found');
    }

    // Update basic fields
    artWork.name = name;
    artWork.description = description;
    artWork.artist = artist;
    artWork.reservePrice = reservePrice;
    artWork.buyNowPrice = buyNowPrice;

    // Handle optional new image upload
    if (imageFile) {
      const uniqueImageName = 'image_' + artWork._id;
      renameFile(imageFile.path, uniqueImageName);
      artWork.imageURL = "/images/" + uniqueImageName;
    }

    // Handle optional new QR code upload
    if (qrCodeFile) {
      const uniqueQRCodeName = 'qrCode_' + artWork._id;
      renameFile(qrCodeFile.path, uniqueQRCodeName);
      artWork.qrCodeURL = "/images/" + uniqueQRCodeName;
    }

    await artWork.save();

    console.log("Artwork updated successfully:", name);
    res.redirect('/adminGetAllArtworks');
  } 
  catch (err) 
  {
    console.error(err);
    res.status(500).send('Error saving artwork');
  }
};

exports.getArtWorkById = async (req, res) => 
{
  try 
  {
    const artWork = await ArtWork.findById(req.query.id);
    if (!artWork) 
      return res.status(404).send('ArtWork not found');

    res.render('viewArtWork', { artWork });
  } 
  catch (err) 
  {
    console.log("getArtWorkById: "+err);
    res.status(500).send('Error fetching ArtWork');
  }
};

exports.getAllArtworks = async (req, res) => 
{
  try 
  {
    const artWorks = await ArtWork.find(); // Fetch all artWorks from DB
    res.render('viewArtWorks', { artWorks }); // Pass the data to the EJS template
  } 
  catch (error) 
  {
    res.status(500).send('getAllArtworks: Error fetching artWorks');
  }
};

exports.getMakeOfferForm = async (req, res) => 
{
  try 
  {
    const artWork = await ArtWork.findById(req.query.id);
    if (!artWork) 
      return res.status(404).send('getMakeOfferForm: ArtWork not found');

    res.render('makeOffer', { artWork });
  } 
  catch (err) 
  {
    console.log("getMakeOfferForm: "+err);
    res.status(500).send('getMakeOfferForm: Error fetching ArtWork');
  }
};

exports.adminDeleteArtworkConfirm = async (req, res) => 
{
  try 
  {
    const artWork = await ArtWork.findById(req.query.id);
    if (!artWork) 
      return res.status(404).send('deleteArtworkConfirm: ArtWork not found');

    res.render('adminDeleteArtworkConfirm', { artWork });
  } 
  catch (err) 
  {
    console.log("deleteArtworkConfirm: "+err);
    res.status(500).send('deleteArtworkConfirm: Error fetching ArtWork');
  }
};

exports.adminDeleteArtwork = async (req, res) => 
{
  try 
  {
    const artWork = await ArtWork.findById(req.query.id);
    if (!artWork) 
      return res.status(404).send('adminDeleteArtwork: ArtWork not found');

    //Delete
    await ArtWork.findByIdAndDelete(req.query.id);
    const artWorks = await ArtWork.find(); // Fetch all artWorks from DB

    res.render('adminViewArtworks', {artWorks, message: 'Artwork deleted successfully.' });
  } 
  catch (err) 
  {
    console.log("adminDeleteArtwork: "+err);
    res.status(500).send('adminDeleteArtwork: Error fetching ArtWork');
  }
};

exports.postNewOffer = async (req, res) => 
{
  try 
  {
    console.log("Making an offer for artwork: ["+req.body.artWorkID+"]");
    const { artWorkID, offerName, offerEmail, offerValue } = req.body;

    const artWork = await ArtWork.findById(artWorkID);
    if (!artWork) 
    {
      return res.status(404).send('Artwork not found: ['+artWorkID+"]");
    }
    var offer = {
      userName: offerName,
      emailAddress: offerEmail,
      offerValue: offerValue
    }
    artWork.offers.push(offer);
    await artWork.save();

    const emailResult = await emailService.sendEmail(
        offer.emailAddress,
        "New Offer Made on "+artWork.name,
        "Thanks "+offer.userName+",\n"+
        "Your offer of AUD "+offerValue+" for "+artWork.name+" has been received.\n"+
        "We will be in touch soon,\n"+
        "Joe Gaines"
    );

    if (!emailResult.success != 0) 
      return res.status(500).json({ message: 'Your offer has been saved, but the email confirmation failed to send.', error: emailResult.error });

    res.render('offerConfirmation', { artWork, offer });
  } 
  catch (err) 
  {
    console.error(err);
    res.status(500).send('Error saving offer');
  }
};

exports.emptyDB = async (req, res) => 
{
  console.log("Emptying database");
  await ArtWork.deleteMany();
}

function renameFile(oldPath,newName)
{
   const fs = require('fs');
   const path = require('path');
   const newPath = path.join(path.dirname(oldPath), newName);
   fs.renameSync(oldPath, newPath);
}