"use strict";

//imports
const path=require("path");
const fs=require("fs");
const express=require("express");
const handler=express();
const router=express.Router();
const mongoose=require("mongoose");
const paths=require("./paths.js");
const topBars=require("./topBar.js");
const favicon=require("./favicon.js");

//global vars
const portNumber= process.env.PORT || 61616;

/* 
	displayCards will be a map of (int index, string html), holding the HTML required to display each character 
	on the site's main page.
	fullCards will also be a map, holding the HTML required to display a character's card and abilities in full,
	after clicking on their displayCard from the main page.
	collectionsInfo is an array of data objects about each collection in the database, not the actual collections,
	but this is still useful and necessary for performing search operations on all the collections.
*/
let displayCards=undefined;
let fullDisplayCards=undefined; 
let collectionsInfo=undefined;

/*
	The glossary is just a giant html string contains each definition within a div.
	Due to its small size, all sorting/filtering is handled by a local <script> in the glossary webpage.
*/
let glossary=undefined;


//comment out the below line once transitioning to Render
require("dotenv").config({ path: path.resolve(__dirname, paths.pathToEnv) });
const readerConnection=process.env.MONGOREADER;

/* Creates displayCards mappings */
async function initCharacterDisplay()
{
	displayCards=new Map();
	for (let info of collectionsInfo)
	{
		//take each data object and convert it into the corresponding collection, then make display
		let collection = mongoose.connection.db.collection(info.name);
		const characters=await collection.find({}).toArray();
		for (let char of characters)
		{
			let tags="";
			for (let tag of char.characterTags)
			{
				tags+=`<span class="tag">${tag}</span>`;
			}
			let card=
			`
			<span class="card ${char.characterColor}">
				<div class="image">
					<img src="images/${char.characterReleased}/${char.characterIndex}.jpg" alt="Image not found">
				</div>
				<div class="name" style="color: white; background-color: var(--${char.characterColor});">			
					<a href="/cards/${char.characterIndex}" style="color: inherit" class="characterLink">
						${char.characterIndex}: ${char.characterName} (${char.characterVariant})
					</a>						 
				</div>
				<div class="tagSection" style="color: white; background-color: var(--${char.characterColor});">
					${tags}
				</div>
			</span>
			`;
			displayCards.set(char.characterIndex, card);
		}
	}
}

/* Creates fullCards mappings */
async function initFullCharacterDisplay()
{
	fullDisplayCards=new Map();
	for (let info of collectionsInfo)
	{
		//take each data object and convert it into the corresponding collection, then make cards
		let collection = mongoose.connection.db.collection(info.name);
		const characters=await collection.find({}).toArray();
		for (let char of characters)
		{
			let abilities=[]; //get descriptions of their abilities
			for (let ab of char.characterAbilities)
			{
				let info=[];
				info[0]=ab.abilityName;
				info[1]=ab.abilityDesc;
				if (ab.abilityCooldown!==0)
				{
					info[1]+=ab.abilityCooldown+" turn cooldown.";	
				}
				if (ab.abilityDamage===0)
				{
					info[2]=ab.abilityType;
				}
				else
				{
					info[2]=ab.abilityDamage;
				}				
				abilities.push(info);
			} 
			
			let grid="";
			for (let ab of abilities)
			{
				grid+=
				`
					<span class="abilityName">${ab[0]}</span>
					<span class="abilityDesc">${ab[1]}</span>
					<span class="abilityType">${ab[2]}</span>				
				`;
			}
			
			let card=
			`
			<span id="cardLeft">
				<div id="cardHeader">
					${char.characterIndex}: ${char.characterName} (${char.characterVariant})
					<br>
					Health: ${char.characterHealth}/${char.characterHealth}
				</div>
				<div id="cardImage">
					<img src="/images/${char.characterReleased}/${char.characterIndex}.jpg" alt="Image not found">
				</div>
			</span>
			
			<span id="cardRight">
				<div id="abilityHeader">
					Abilities
				</div>
				<div id="cardAbilities">
					${grid}
				</div>
			</span>
			`;
			fullDisplayCards.set(char.characterIndex, card);
		}
	}
}

/* Creates the glossary */
function initGlossary()
{ 
	console.log(process.cwd()); 
	console.log(path.resolve(paths.pathToGlossary + "effectGlossary.json"));
	console.log(fs.existsSync);
	glossary="";
	
	let content=`<div class="header">Glossary</div><hr>`;
	
	let g1=fs.readFileSync(paths.pathToGlossary+"effectGlossary.json", "utf8");
	let g2=fs.readFileSync(paths.pathToGlossary+"roleGlossary.json", "utf8");
	let g3=fs.readFileSync(paths.pathToGlossary+"termGlossary.json", "utf8");
	let array=JSON.parse(g1).concat(JSON.parse(g2)).concat(JSON.parse(g3)); //massive array of definition objects
	array=array.sort((e1, e2)=> { return e1.name.localeCompare(e2.name); }); //alphabetize glossary, as always
	
	let colorCode=new Map();
	//tags are left open; note the lack of a closing "
	colorCode.set("Debuff", `style="color: var(--Debuff);`);
	colorCode.set("Buff", `style="color: var(--Buff);`);
	colorCode.set("Heal", `style="color: var(--Heal);`);
	colorCode.set("Defense", `style="color: var(--Defense);`);
	colorCode.set("Utility", `style="color: var(--Utility);`);
	colorCode.set("Role", `style="color: var(--Role);`);
	colorCode.set("Term", `style="color: var(--Term);`);
	
	for (let obj of array)
	{
		let def="";
		for (let line of obj.def)
		{
			def=def+line+" ";
		}
		
		let style=colorCode.get(obj.type);
		if (obj.stackable!==undefined && obj.stackable===false)
		{
			style+=`text-decoration: underline;`;
		}
		style+=`"`; //close tag now that all attributes been added
		
		let string=
		`
		<div class="entry" ${style}>
			${obj.name.charAt(0).toUpperCase()+obj.name.slice(1)}: ${def}
			<hr>
		</div>
		`;
		content+=string;
	}
	
	glossary=content;
}

async function main()
{	
	handler.set("view engine", "ejs");
	handler.set("views", path.resolve(__dirname, paths.pathToWebPages)); //required to load .ejs
	handler.use("/webPages", express.static(path.resolve(__dirname, paths.pathToWebPages))); //required to load .css
	handler.use("/images", express.static(path.resolve(__dirname, paths.pathToImages))); //required to load images
	handler.use("/favicon_io", express.static(path.resolve(__dirname, paths.pathToFavicon))); //required to load favicon
	
	await mongoose.connect(readerConnection, { serverSelectionTimeoutMS: 5000 });
	collectionsInfo= await mongoose.connection.db.listCollections().toArray();
	if (displayCards===undefined)
	{			
		await initCharacterDisplay(); 
	}		
	if (fullDisplayCards===undefined)
	{
		await initFullCharacterDisplay(); 
	} 
	
	router.get("/", (request, response)=> //TODO: implement once everything done
	{
		response.render("home.ejs", 
		{
			"topBar": topBars.homeTopBar, 
			"content": topBars.contentPlaceholder,
			"favicon": favicon.icon
		});
	});
	
	router.get("/play", (request, response)=> //TODO: implement once code rewrite of game finished
	{
		response.render("play.ejs", 
		{
			"topBar": topBars.playTopBar, 
			"content": topBars.contentPlaceholder,
			"favicon": favicon.icon
		});
	});

	router.get("/cards", async (request, response)=> //character filtering and display page
	{
		let toDisplay="";
		if (request.query.name===undefined&&request.query.tag===undefined) //no filter, show everything
		{
			//must use join to remove default , between each array element
			toDisplay=(Array.from(displayCards.values()).join(""));
			//console.log("No filter");
		}	
		else if (request.query.name!==undefined) //implement filter by name
		{
			//console.log(request.query.name);			
			let valid=[];
			//manually check entire database for matches since filter doesn't support substring matching
			for (let info of collectionsInfo) 
			{
				let collection = mongoose.connection.db.collection(info.name);
				let characters=await collection.find({}).toArray();
				for (let character of characters)
				{
					let name=character.characterName+character.characterVariant;
					name=name.toLowerCase();
					if (name.includes(request.query.name))
					{
						valid.push(character.characterIndex);
					}
				}
			}
			for (let index of valid)
			{
				toDisplay+=displayCards.get(index);
			}
		}
		else //implement filter by tags
		{
			//console.log("Filtering");
			let filter=[];
			let or="or".localeCompare(request.query.mode)===0 ? true: false;
			
			//either a string array or a single string
			if (typeof request.query.tag==="string")
			{
				filter.push(request.query.tag);
			}
			else //must be array
			{
				filter.push(...request.query.tag);
			}
			
			let results=[];
			for (let info of collectionsInfo) //filter entire database for matches
			{
				let collection = mongoose.connection.db.collection(info.name);
				let valid;
				if (or===true) //OR
				{
					//$or must be an array of objects, each with one property
					let newFilter=[];
					for (let tag of filter)
					{
						newFilter.push({characterTags: tag});
					}
					valid=await collection.find({$or: newFilter}).toArray();
				}
				else //AND; must use $all so it doesn't fail if a character has any extra tags
				{
					valid=await collection.find({characterTags: {$all: filter}}).toArray();
				}
				//console.log(valid);
				results.push(...valid);
			}
			
			let valid=new Set(results); //remove duplicates
			let indexes=[];
			for (let character of valid)
			{
				indexes.push(character.characterIndex);
			}			
			for (let index of indexes)
			{
				toDisplay+=displayCards.get(index);
			}
		}		
		if (toDisplay.length>0)
		{ 
			response.render("cards.ejs", 
			{
				"topBar": topBars.cardsTopBar, 
				"content": toDisplay,
				"favicon": favicon.icon				
			});
		}
		else
		{ 
			//since contentPane is a grid, the span must cover all 6 columns so its text can appear centred
			response.render("cards.ejs", 
			{
				"topBar": topBars.cardsTopBar,
				"content": `<span style="grid-column-end: span 6;">No cards found.</span>`,
				"favicon": favicon.icon
			});
		}		
	});
		
	router.get("/cards/:character", async (request, response)=> //individual character view page
	{
		let index=Number.parseInt(request.params.character); //request.params are always strings
		let name;
		let cardColor; 
		let fontColor;
		
		//this seems inefficient, but 1. the database is small so this is kind of fast 2. idk any better way 
		for (let info of collectionsInfo) 
		{
			let collection = mongoose.connection.db.collection(info.name);
			const characters=await collection.find({}).toArray();
			for (let char of characters)
			{
				if (char.characterIndex===index)
				{
					name=char.characterName+" ("+char.characterVariant+")";
					cardColor="var(--"+char.characterColor+")";
					if (cardColor.includes("white"))
					{
						fontColor="black";
					}
					else
					{
						fontColor="white";
					}
				}
			}
		} 
		response.render("character.ejs", 
		{
			"title": name,
			"topBar": topBars.cardsTopBar,
			"cardColor": cardColor,
			"fontColor": fontColor,
			"content": fullDisplayCards.get(index),
			"favicon": favicon.icon
		});
	});
	
	router.get("/glossary", (request, response)=> //TODO: implement ASAP
	{
		if (glossary===undefined)
		{
			initGlossary();
		}
		response.render("glossary.ejs", 
		{			
			"topBar": topBars.glossaryTopBar, 
			"content": glossary,
			"favicon": favicon.icon	
		});
	});
	
	router.get("/changelog", (request, response)=> //TODO: implement once game is playable again
	{
		response.render("changelog.ejs", 
		{
			"topBar": topBars.changelogTopBar, 
			"content": topBars.contentPlaceholder,
			"favicon": favicon.icon
		});
	});
	
	handler.use("/", router);
	
	handler.listen(portNumber); //remember localhost is http, not https
	console.log("Website running."); 
}	

main();
