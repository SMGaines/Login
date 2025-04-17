const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema
({
    userName: { type: String, required: true },
    emailAddress: { type: String, required: true },
    offerValue: { type: Number, required: true, min: 1 },
    date: { type: Date, default: Date.now }
});

const artWorkSchema = new mongoose.Schema
({
  name: { type: String, required: true },
  description: { type: String, required: true },
  artist: { type: String, required: true },
  imageURL: { type: String, required: true },
  qrCodeURL: { type: String, required: true },
  reservePrice: { type: Number, default:1, required: true },
  buyNowPrice: { type: Number },
  offers: [offerSchema]
});

const ArtWork = mongoose.model("ArtWork", artWorkSchema);

module.exports = ArtWork;