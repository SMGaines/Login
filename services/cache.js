const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 60 * 5 }); // cache expires after 5 minutes
module.exports = cache;

global.CACHE_KEY_ALL_GBGS="ALL_GBGS";
global.CACHE_KEY_GBG_PREFIX="GBG_";
global.CACHE_KEY_SOLUTIONS_PREFIX="SOLUTIONS_";
global.CACHE_KEY_SOLUTION_PREFIX="SOLUTION_";
global.CACHE_KEY_VOTE_PREFIX="VOTE_";