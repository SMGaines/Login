var context = (typeof global != "undefined") ? global : window;

context.DATA_FILE_SUFFIX=".db";
context.IMAGE_BASE_URL="/images";
context.IMAGE_SUFFIX=".png";
context.MONGO_DB_NAME="ArtOffers";
context.MONGO_ARTWORK_COLLECTION="ArtWorks";
context.MONGO_OFFERS_COLLECTION="offers";

context.ERROR = Object.freeze(
{
    OK: 0,
    CONNECTION_FAILED: 1
});

context.ARTWORK_DATA = Object.freeze(
{
    DB_FILENAME: "artWorks"+DATA_FILE_SUFFIX,
    PREFIX: "ArtWork",
    ARTIST: "Artist",
    IMAGE_NAME: "ImageName",
    BLURB: "Blurb",
    ID: "ID",
    FIELD_DELIMITER: ","
});

context.OFFER_DATA = Object.freeze(
{
    FIELD_DELIMITER: "/",
    DB_FILENAME: "offers"+DATA_FILE_SUFFIX,
    NUM_FIELDS: 3 // ArtWork ID, Bidder, Bid
});

context.Offer=function(anID,aName,aValue)
{
    this.artWorkID=anID;
    this.name=aName;
    this.value=aValue;
}

context.GroupedOffer=function(artWorkData,offerList)
{
  this.artWorkData=artWorkData;
  this.offerList=offerList;
}