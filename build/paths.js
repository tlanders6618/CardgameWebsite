const FLAG=616;
const EMPTY="blank";
const pathToCards="../Cards/Cards.txt";
const pathToJSON="../Cards/"
const pathToMongoStuff="../mongoStuff/"
const pathToEnv=pathToMongoStuff+"mongo.env";
const pathToValid=pathToMongoStuff+"valid.json";
const pathToMappings=pathToMongoStuff+"mapping.json";
const pathToFavicon="../favicon_io/";
const pathToImages="../images/";
//const pathToWebPages="../webPages/";
const pathToWebPages="./webPages/";
const pathToGlossary=pathToWebPages+"glossary/";

module.exports=
{ 
	FLAG, EMPTY, pathToCards, pathToJSON, pathToMongoStuff, pathToEnv, pathToValid, pathToMappings, 
	pathToFavicon, pathToImages, pathToWebPages, pathToGlossary
};
