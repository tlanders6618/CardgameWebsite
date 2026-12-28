"use strict";

//imports
const path=require("path");
const fs=require("fs");
const mongoose=require("mongoose");
const paths=require("./paths.js");
const NONE=paths.FLAG;

//global variables
require("dotenv").config({ path: path.resolve(__dirname, paths.pathToEnv) }); //remove once transitioning to Render
const writerConnection=process.env.MONGOWRITER;

async function update(versionNumber) //version number is a string
{
	//load up validity enums and also init default value for N/A variable
	const file=fs.readFileSync(path.resolve(__dirname, paths.pathToValid), "utf8");
	const valid=JSON.parse(file);
	
	//get database ready
	await mongoose.connect(writerConnection, { serverSelectionTimeoutMS: 5000 });
	const collectionName=versionNumber;
	
	//get schemas ready	
	let powerSchema=new mongoose.Schema
	(
		{
			type: {type: String, required: true},
			chance: {type: Number, default: NONE},
			status: {type: String},
			strength: {type: Number, default: NONE},
			target: {type: String, default: "match"},
			duration: {type: Number, default: NONE},
			condition: {type: String}
			//cannot add power to schema until after schema is created, so do it below
		}
	);	
	powerSchema.add({ power: [powerSchema] }); //array will always be a singleton due to way parsing code works
	let abilitySchema=new mongoose.Schema
	(
		{
			abilityName: {type: String, required: true},
			abilityPowers: {type: [powerSchema]},
			abilityCooldown: {type: Number, min: 0, required: true},
			abilityDamage: {type: Number, min: 0, required: true},
			abilityType: {type: String, enum: valid.abilityTypes},
			abilityDesc: {type: String, required: true}
		}
	);
	let cardSchema=new mongoose.Schema
	(
		{
			characterIndex: {type: Number, min: -45, max: 250, unique: true, required: true}, //update max as needed
			characterName: {type: String, required: true}, 
			characterVariant: {type: String, required: true},
			characterHealth: {type: Number, min: 0, max: 5000, required: true},
			characterReleased: {type: String, enum: valid.updates, required: true},
			characterAbilities: {type: [abilitySchema], required: true},
			characterColor: {type: String, required: true}, 
			characterTags: {type: [String], enum: [...valid.updates, ...valid.roleTags, ...valid.powerTags], required: true}
		}
	);
	
	//get JSON for requested update
	const updateFile=fs.readFileSync(path.resolve(__dirname, paths.pathToJSON+versionNumber+".json"), "utf8");
	const cards=JSON.parse(updateFile); //array of character schema objects
	
	//upload to database
	let Card;
	if (mongoose.models.Card) //avoid recreating schema if it already exists
	{
		Card=mongoose.models.Card;
	}
	else
	{
		mongoose.pluralize(null); //no longer adds "s" to end of collection name
		Card=mongoose.model(collectionName, cardSchema);
	}
	for (let obj of cards)
	{
		if (await Card.findOneAndReplace({characterIndex: obj.characterIndex}, obj)==null)
		{
			await Card.create(obj); //only insert if object isn't already in the collection
		}	
	}
	
	mongoose.disconnect()
}

function main()
{
	const updates=JSON.parse(fs.readFileSync(path.resolve(__dirname, paths.pathToValid), "utf8")).updates;
	if (process.argv.length!=3)
	{
		process.stdout.write("Error. You must run this file like 'node JSONToDatabase.js versionNumber'.");
		process.exit(0);
	}
	else if (Number.isNaN(Number.parseFloat(process.argv[2])))
	{
		process.stdout.write("Error. versionNumber must be a float.");
		process.exit(0);
	}
	else if (updates.includes(process.argv[2])===false)
	{
		process.stdout.write("Error. Invalid versionReleased provided.");
		process.exit(0);
	}
	else
	{
		update(process.argv[2]);
	}	
}

main();