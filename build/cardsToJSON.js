"use strict";

const path=require("path");
const fs=require("fs");
const paths=require("./paths.js");

/*
	All comments and function definitions written by me. 
	All code below this comment written by DeepSeek unless otherwise specified.
*/

function cardsToJSON(versionReleased) //versionReleased is a float, e.g. 2.0 or 3.13
{
	/*
		fs and path have already been imported as global variables with those exact names.
		Files should be encoded as UTF-8.
	
		Use the global variable paths.pathToCards to open the file containing all the cards.
		Create a variable called fileContents. Save the entirety of the file's contents, as a string, to fileContents.
		Create a variable called characterArray. Set its value equal to parseUpdate(fileContents, versionReleased).
		
		Create a variable called jsonFile with the value versionReleased+".json".
		Ensure that versionReleased is displayed as a float even if it's equal to an int.
		E.g. if it's 2.0, the file should be called "2.0.json", not "2.json".
		Get the path to jsonFile. It will be equal to the global variable paths.pathToJSON+jsonFile.
		Open that file and overwrite it to contain the start of a single empty array.
		For each object in characterArray, append it to the JSON array.
		(JSON should be indented properly, and tabs should always be 4 spaces).
		Close the array and close the file.
	*/
	
	function serializeAllman(value, indent) //this function has been confirmed to work as intended; don't touch it
	{
		const indentSize = "    ";
		const childIndent = indent + indentSize;
		if (value === null || value === undefined)
		{
			return "null";
		}
		if (typeof value === "string")
		{
			return JSON.stringify(value);
		}
		if (typeof value === "number")
		{
			return Number.isFinite(value) ? String(value) : "null";
		}
		if (typeof value === "boolean")
		{
			return String(value);
		}
		if (Array.isArray(value))
		{
			if (value.length === 0)
			{
				return "[\n" + indent + "]";
			}
			const parts = value.map((item) => childIndent + serializeAllman(item, childIndent));
			return "[\n" + parts.join(",\n") + "\n" + indent + "]";
		}
		if (typeof value === "object")
		{
			const keys = Object.keys(value).filter((key) => value[key] !== undefined);
			if (keys.length === 0)
			{
				return "{\n" + indent + "}";
			}
			const parts = keys.map((key) =>
			{
				const serialized = serializeAllman(value[key], childIndent);
				if (serialized.startsWith("{") || serialized.startsWith("["))
				{
					return childIndent + JSON.stringify(key) + ":\n" + childIndent + serialized;
				}
				return childIndent + JSON.stringify(key) + ": " + serialized;
			});
			return "{\n" + parts.join(",\n") + "\n" + indent + "}";
		}
		return "null";
	}
	
	const fileContents = fs.readFileSync(paths.pathToCards, "utf8");
	const characterArray = parseUpdate(fileContents, versionReleased);
	const versionString = Number.isInteger(versionReleased) ? versionReleased.toFixed(1) : String(versionReleased);
	const jsonFile = versionString + ".json";
	const jsonPath = paths.pathToJSON + jsonFile;
	const fileDescriptor = fs.openSync(jsonPath, "w");
	fs.writeSync(fileDescriptor, "[");
	for (let i = 0; i < characterArray.length; i++)
	{
		const serialized = "    " + serializeAllman(characterArray[i], "    ");
		const prefix = i === 0 ? "\n" : ",\n";
		fs.writeSync(fileDescriptor, prefix + serialized);
	}
	fs.writeSync(fileDescriptor, "\n]");
	fs.closeSync(fileDescriptor);
}

function parseUpdate(fileContents, versionReleased) //versionReleased is a float
{ 
	/*
		D is shorthand for one or more digits.
		S is shorthand for one or more strings (which may be anything, excluding pure whitespace).
		"" is used to denote the start and end of a string, so \" is used to denote that the string contains a literal ".
		Literal " may be either straight or curly.
		Spacing is exact and may match with newlines too, and all other characters/punctation are used as normal.
		The file will never contain nested parenthesis.
		Write the code in the order it's presented below.
		
		Create an empty array called characterArray.
		Iterate through the file starting at the beginning looking for a string that looks like "D.D: S.", 
		and extract D.D as a float.
		Check if the float is equal to versionReleased.		
		Then keep iterating until finding another string that is equal. 
		Once a second match is found, end the search. There are guaranteed to be no more than two identical D.D in the file.
		If the end of file is reached without finding two matches, 
		throw an error with the message "Version not found in Cards: "+versionReleased.
		
		Once a second match has been found, capture everything after it, 
		stopping before encountering another string that looks like "D.D: S.".
		E.g. if the file looks like "1.2: S. a 1.13: S. b 3.14: S. c", 
		and versionReleased=1.2 and has already been found once earlier in the file, 
		the capture should look like "a". The S here is guaranteed not to contain any "." within it.
		Save the captured string with the variable name "update".
		
		Search update for "<". 
		Capture it and everything after it, stopping after encountering the first ">", capturing it too.
		E.g. if the file looks like "S<S>D", "<S>" should be captured.
		Remove the captured string from update.
		Repeat this until no arrow brackets can be found within update.
		Every < will always be followed by a matching >.
		Then begin a loop.
		
		Inside the loop:
		Look for a string in update that looks like "D: S (S) Health:". The D here may be a negative number.
		Capture everything after it, stopping before encountering
		another string that looks like D: S (S) Health:". This capture should include the first D: S (S) Health:".
		E.g. if the string looks like "12: S (S) Health: a 13: S (S) Health: b 34: S (S) Health: c" 
		and the first string is "12: S (S) Health:", the capture should look like "12: S (S) Health: a", 
		where a,b,c can be anything. 
		If found, save the captured string with the variable name "character",
		remove the captured content from update, and call parseCharacter(character, characterArray, versionReleased).
		If not found, end the loop.
		
		Outside the loop:
		Return characterArray.
	*/
	
	const characterArray = [];
	const versionHeaderPattern = /(\d+\.\d+):\s([^.]+)\./g;
	const headerPositions = [];
	let match;

	//the versionReleased searching part of the code is fine as is even though it doesn't literally match my comment
	while ((match = versionHeaderPattern.exec(fileContents)) !== null)
	{
		headerPositions.push({ index: match.index, end: match.index + match[0].length, version: parseFloat(match[1]) });
	};
	
	const matchingPositions = headerPositions.filter((entry) => entry.version === versionReleased);
	if (matchingPositions.length < 2)
	{
		throw new Error("Version not found in Cards: " + versionReleased);
	};

	const validHeaderEnd = matchingPositions[1].end;
	const nextHeader = headerPositions.find((entry) => entry.index >= validHeaderEnd);
	let update;
	if (nextHeader === undefined)
	{
		update = fileContents.slice(validHeaderEnd).trim();
	}
	else
	{
		update = fileContents.slice(validHeaderEnd, nextHeader.index).trim();
	}; 

	function findCharacterHeader(str, fromIndex)
	{
		const characterHeaderPattern = /(-?\d+):\s([^:]+?)\s\(([^()]*)\)\sHealth:/g;
		characterHeaderPattern.lastIndex = fromIndex;
		const characterMatch = characterHeaderPattern.exec(str);
		if (characterMatch === null)
		{
			return null;
		};
		return { start: characterMatch.index, headerEnd: characterMatch.index + characterMatch[0].length };
	};

	while (update.includes("<"))
	{
		const startIndex = update.indexOf("<");
		const endIndex = update.indexOf(">", startIndex);
		update = update.slice(0, startIndex) + update.slice(endIndex + 1);
	}; 

	while (true)
	{
		const characterHeader = findCharacterHeader(update, 0);
		if (characterHeader === null)
		{
			break;
		};

		const nextCharacterHeader = findCharacterHeader(update, characterHeader.headerEnd);
		const end = nextCharacterHeader === null ? update.length : nextCharacterHeader.start;
		const character = update.slice(characterHeader.start, end).trim();
		update = update.slice(end).trim(); 
		//console.log("\n\n***Character found***: "+character); //debug
		parseCharacter(character, characterArray, versionReleased);
	};

	return characterArray;
}

function parseCharacter(characterString, characterArray, versionReleased)
{
	/*
		D is shorthand for one or more digits.
		S is shorthand for one or more strings (which may be anything, excluding pure whitespace).
		"" is used to denote the start and end of a string, so \" is used to denote that the string contains a literal ".
		Literal " may be either straight or curly.
		Spacing is exact and may match with newlines too, and all other characters/punctation are used as normal.
		The file will never contain nested parenthesis.
		Write the code in the order it's presented below.
		
		Leave the file import statements intact.
		
		Create an object called character with the properties characterIndex, characterName, characterVariant, 
		characterHealth, characterReleased, characterAbilities, characterTags, characterColor. 
		characterAbilities and characterTags should be empty arrays.
		characterReleased should be set to versionReleased. 
		Ensure that versionReleased is displayed as a float even if it's equal to an int.
		E.g. if it's 2.0, characterReleased should be "2.0", not "2". 
		
		Find the first instance of "D: S (S)". Extract all three of those values. 
		Save D as an integer to characterIndex. If it has a negative sign in front of it, the index should stay negative.
		Save the first S to characterName. 
		Remove the parenthesis from (S) before saving it to characterVariant.
		Remove the captured "D: S (S)" from characterString.
		
		Once this is done, if any of the below are missing, throw an error with the message "Invalid character format",
		and print the offending portion of the string using JSON.stringify, truncated to 1000 characters.
		
		Find the first instance of "Health: D/D".
		Extract the second D as an integer and save it to characterHealth.
		Remove the captured "Health: D/D" from characterString.
		
		Find the first instance of "Abilities:" and remove it from characterString.	
		
		Set characterTags equal to the result of parseTags(characterIndex, characterString). This will be an array.	
		Add characterReleased to the front of characterTags.
		
		Data will be an array of objects. Each object will have a property called characterIndex.
		Search the array for an object whose characterIndex matches the local variable characterIndex.
		Set the local characterColor equal to the object's characterColor property.
		Stop searching the array.
		
		Begin a new loop with an object called ability as a local variable. 
		It should have the properties abilityName, abilityPowers, abilityCooldown, abilityDamage, abilityType,
		and abilityDesc.
		
		Inside the loop:
		Capture the first instance of "\"S\"". Remove the quotes from S before assigning it to abilityName.
		Look for "D turn cooldown.". 
		If encountering another instance of "\"S\"", stop the search and continue. 
. 		If found before then, capture the D and save it to abilityCooldown before
		removing "D turn cooldown." from the string.
		Remove the captured "\"S\"" from characterString, and capture everything after it, 
		stopping before hitting a terminator string.
		Terminator strings are any of: "Attack", "Buff", "Debuff", "Defense", "Heal", "Utility", "Passive", "D", 
		and are always preceded by ". *", where " *" is one or more spaces/newlines.		
		E.g. if the string looks like "S. 40" or "S. Passive", S should be captured.
		The D should only match if it has no punctuation directly after it. 
		E.g. "100" matches but not "100%".
		Save S to a variable called powers, and remove S from characterString.
		Call parseAbility(powers) and save the result to abilityPowers.
		Capture the terminator string. If it's a number, save it to abilityDamage and set abilityType to "Attack".
		Otherwise, save it to abilityType and set abilityDamage to 0.
		Append ability to characterAbilities.
		Set abilityDesc equal to the result of parseDesc(abilityPowers), using a deep copy of abilityPowers. 
		Insert "<br>" after each "." in abilityDesc.
		Set abilityDesc equal to the result of addTooltips(abilityDesc).		
		If the next part of the string does not look like "\"S\"", break the loop. Otherwise loop again.
		
		Append character to characterArray. Return.
	*/
	
	let file=fs.readFileSync(path.resolve(__dirname, paths.pathToMappings), "utf8");
	const data=JSON.parse(file);
	
	characterString = characterString.replace(/[\u2010\u2011\u2012\u2013\u2014\u2212\uFE63\uFF0D]/g, "-");
	//console.log(characterString); //debug
	
	const versionString = Number.isInteger(versionReleased) ? versionReleased.toFixed(1) : String(versionReleased);
	const character =
	{
		characterIndex: 0,
		characterName: "",
		characterVariant: "",
		characterHealth: 0,
		characterReleased: versionString,
		characterAbilities: [],
		characterTags: [],
		characterColor: ""
	};
	
	const headerMatch = /(-?\d+): ([^:()]+) \(([^()]*)\)/.exec(characterString);
	if (headerMatch === null)
	{
		throw new Error("Invalid character format\n" + JSON.stringify(characterString).slice(0, 1000));
	}
	
	character.characterIndex = parseInt(headerMatch[1], 10);
	character.characterName = headerMatch[2];
	character.characterVariant = headerMatch[3];
	characterString = characterString.slice(0, headerMatch.index) + characterString.slice(headerMatch.index + headerMatch[0].length);
	
	const healthMatch = /Health: (\d+)\/(\d+)/.exec(characterString);
	if (healthMatch === null)
	{
		throw new Error("Invalid character format\n" + JSON.stringify(characterString).slice(0, 1000));
	}
	
	character.characterHealth = parseInt(healthMatch[2], 10);
	characterString = characterString.slice(0, healthMatch.index) + characterString.slice(healthMatch.index + healthMatch[0].length);
	
	const abilitiesMatch = /Abilities:/.exec(characterString);
	if (abilitiesMatch === null)
	{
		throw new Error("Invalid character format\n" + JSON.stringify(characterString).slice(0, 1000));
	}
	
	characterString = characterString.slice(0, abilitiesMatch.index) + characterString.slice(abilitiesMatch.index + abilitiesMatch[0].length);
	
	character.characterTags = parseTags(character.characterIndex, characterString);
	character.characterTags.unshift(character.characterReleased);
	
	for (const mappingEntry of data)
	{
		if (mappingEntry.characterIndex === character.characterIndex)
		{
			character.characterColor = mappingEntry.characterColor;
			break;
		}
	}
	
	const quotedPattern = /(?:"((?:\\.|[^"\\])*)")|(?:“([^”]*)”)/;
	
	while (true)
	{
		const nameMatch = quotedPattern.exec(characterString);
		if (nameMatch === null)
		{
			break;
		}
		
		const ability =
		{
			abilityName: "",
			abilityPowers: [],
			abilityCooldown: 0,
			abilityDamage: 0,
			abilityType: "",
			abilityDesc: ""
		};
		
		if (nameMatch[1] !== undefined)
		{
			ability.abilityName = nameMatch[1].replace(/\\"/g, "\"");
		}
		else
		{
			ability.abilityName = nameMatch[2];
		}
		
		const afterNameIndex = nameMatch.index + nameMatch[0].length;
		const nextQuoteMatch = quotedPattern.exec(characterString.slice(afterNameIndex));
		const cooldownSearchEnd = nextQuoteMatch === null ? characterString.length : afterNameIndex + nextQuoteMatch.index;
		const cooldownSegment = characterString.slice(afterNameIndex, cooldownSearchEnd);
		const cooldownMatch = /(\d+) turn cooldown\./.exec(cooldownSegment);
		if (cooldownMatch !== null)
		{
			ability.abilityCooldown = parseInt(cooldownMatch[1], 10);
			const cooldownStart = afterNameIndex + cooldownMatch.index;
			const cooldownEnd = cooldownStart + cooldownMatch[0].length;
			characterString = characterString.slice(0, cooldownStart) + characterString.slice(cooldownEnd);
		}
		
		characterString = characterString.slice(nameMatch.index + nameMatch[0].length);
		
		const terminatorMatch = /(?:\.\s+)(Attack|Buff|Debuff|Defense|Heal|Utility|Passive|\d+(?![\d\p{P}]))/u.exec(characterString);
		if (terminatorMatch === null)
		{
			throw new Error("Invalid character format\n" + JSON.stringify(characterString).slice(0, 1000));
		}
		
		const powers = characterString.slice(0, terminatorMatch.index).trim();
		characterString = characterString.slice(terminatorMatch.index);
		ability.abilityPowers = parseAbility(powers);
		
		if (/^\d+$/.test(terminatorMatch[1]))
		{
			ability.abilityDamage = parseInt(terminatorMatch[1], 10);
			ability.abilityType = "Attack";
		}
		else
		{
			ability.abilityType = terminatorMatch[1];
			ability.abilityDamage = 0;
		}
		
		characterString = characterString.slice(terminatorMatch[0].length);
		character.characterAbilities.push(ability);
		ability.abilityDesc = parseDesc(structuredClone(ability.abilityPowers));
		ability.abilityDesc = ability.abilityDesc.replace(/\./g, ".<br>");
		ability.abilityDesc = addTooltips(ability.abilityDesc);
		
		if (/^\s*(?:"|“)/.test(characterString) === false)
		{
			break;
		}
	}
	
	characterArray.push(character);
	return characterArray;
}

function parseTags(characterIndex, characterString)
{
	/*
		Leave the import statements intact.
		Create an empty array called tags.
		
		Data will be an array of objects. Each object will have a property called characterIndex.
		Search the array for an object whose characterIndex matches the local variable characterIndex.
		Add all the elements in the object's roleTags property to tags. (roleTags is an array).
		Stop searching the array.
		
		Then check the characterString.		
		For each of the strings in powers.powerTags, if characterString has 2+ mentions of that string, 
		add that string to tags.
		
		Return tags.
	*/
	
	let file=fs.readFileSync(path.resolve(__dirname, paths.pathToValid), "utf8");
	const powers=JSON.parse(file);
	file=fs.readFileSync(path.resolve(__dirname, paths.pathToMappings), "utf8");
	const data=JSON.parse(file);

	const tags = [];
	
	for (const mappingEntry of data)
	{
		if (mappingEntry.characterIndex === characterIndex)
		{
			for (const roleTag of mappingEntry.roleTags)
			{
				tags.push(roleTag);
			};
			break;
		};
	};

	const lowerString = characterString.toLowerCase();

	for (const powerTag of powers.powerTags)
	{
		const powerMentions = lowerString.split(powerTag.toLowerCase()).length - 1;

		if (powerMentions >= 2)
		{
			tags.push(powerTag);
		};
	};

	return tags;
}

function parseDesc(powerArray) //creates description of an ability's powers, NOT the entire ability
{ 
	/*
		paths.FLAG and paths.EMPTY are global variables. 
		\" means a literal quote, while " means "this should be the exact string".
		
		If the array is empty, return "N/A.".
		Otherwise, create a variable called desc and set it equal to the empty string.
		
		Begin iterating through powerarray. It contains objects.
		For each obj in powerarray, check if obj.type matches any of the below cases (obj.type is never case sensitive).
		If so, execute the corresponding block of code before moving on to the next object in the array.
		If obj.type matched none of the below cases, throw an error that prints "Invalid power: "+obj.
		Return desc.		
		
		//Special
		paths.EMPTY
		Ignore this object and move on to the next one.
		
		//Passives/keywords
		"chain" or "grit" 
		desc+=obj.type+" "+obj.strength+". ".
		
		"counter"
		Create the variable pow.
		If obj.power is not undefined, set pow equal to the result of parseDesc(obj.power).
		Otherwise, set pow equal to obj.strength+". ".
		desc+="Counter: "+pow
		
		"keyword"
		desc+=obj.status+". ".
		
		"might"
		Create a variable called effect.
		If obj.strength is 1, effect="equal to "+obj.status+" strength".
		If obj.strength is 0.5, effect="equal to half "+obj.status+" strength".
		Otherwise, effect=obj.strength.
		desc+=obj.type+" "+effect+". ".
		
		"passive"
		desc+=obj.status.
		Create a variable called cond.		
		If obj.condition isn't undefined, cond=" ("+obj.condition.
		Otherwise, cond="".		
		For each subsequent object o in the array with the same type and status and power as this
		(use JSON.stringify to check equality of obj.power and o.power), 
		extract o.condition and append it to an array called dupes, then set o.type to paths.EMPTY.
		For each object d in dupes, cond+=" or "+d.
		After iteration is complete, and if cond isn't the empty string, cond+=")".
		desc+=cond+", ".
		desc+=parseDesc(obj.power).
		
		"immunity" or "resilience"
		If obj.strength is not flag and is not undefined, desc+=obj.type+" "+obj.strength+": ".
		Otherwise, desc+=obj.type+": "
		desc+=obj.status
		For each subsequent object o in the array with the same type and strength as this, extract o.status 
		before setting o.type to paths.EMPTY.
		Create an array of all the extracted statuses and if array size>0, do desc+=", "+array.join(", ").
		Then do desc+=". ".		
		
		//Active abilities
		"apply"	
		Create a variable called chance. 
		If obj.chance is paths.FLAG, chance="Apply". 
		Otherwise, chance=obj.chance+"% chance to apply".
		Create a variable called effect.
		If obj.strength is paths.FLAG or undefined, effect=obj.status. 
		If obj.strength is 1 and none of "Amplify", "Extend", "Purify", "Nullify",
		effect=obj.status+" with equal strength".
		If obj.strength is 0.5, effect=obj.status+" with half strength".
		Otherwise, effect=obj.status+" "+obj.strength.
		If obj.condition is not undefined, effect+" ("+obj.condition+")".
		Create a variable called dur.
		If obj.duration is paths.FLAG, dur=". ". 
		Otherwise, dur=" for "+obj.duration+" turns. " (if obj.duration is 1, use "turn" instead).
		Create an array called dupes.
		For each subsequent object o in the array with the same type as obj.type, check if
		o.chance, o.target, and o.duration are all equal to those fields in this object.
		If so, set o.type to paths.EMPTY and extract o.status and o.strength. 
		Then if o.strength is not paths.FLAG, append o.status+" "+o.strength to dupes.
		Otherwise, append o.status+"".
		If o.condition is not undefined, use " ("+o.condition+") " instead of " " 
		and " ("+o.condition+")" instead of "" when appending.
		After all objects have been checked, do desc+=chance+" "+effect. 
		For each object d in dupes, desc+=", "+d.
		desc+=" to "+obj.target+dur.		
		
		"applywith"
		desc+=obj.status+" is applied with "+obj.condition+". ".
		
		"boost"
		desc+="Gain ".
		If obj.power is not undefined, desc+=parseDesc(obj.power).
		Else, desc+=obj.strength+"% "+obj.status+". ".
		
		"cooldownreduction"
		Create the variable cond.
		If obj.condition is "all", cond="all of self's abilities".
		Otherwise, cond=obj.condition.
		If obj.strength is paths.FLAG or undefined, desc+="Reset the cooldown of "+cond+". ".		
		Otherwise, desc+="Reduce the cooldown of "+cond+" by "+obj.strength+". ".
		
		"defiance" or "mercy"
		desc+=obj.type+" "+obj.strength+": "+parseDesc(obj.power).
		
		"empower"
		desc+="Empower \""+obj.status+"\": "+parseDesc(obj.power).
		
		"exploit" or "prowess"
		Make a variable called str and set its value equal to "".
		If obj.strength is not paths.FLAG and is not undefined, str=" "+obj.strength.
		desc+=obj.type+str+" ("+obj.status+"): "
		Create the variable pow and set it equal to the result of parseDesc(obj.power).
		desc+=pow.
		
		"healthloss"
		desc+=obj.target+" loses "+obj.strength+" health. ". The first letter of obj.target should be capitalized.

		"ignore" or "summon"		
		desc+=obj.type+" "+obj.status. The first letter of obj.type should be capitalized.
		For each subsequent object o in the array with the same type as this, extract o.status 
		before setting o.type to paths.EMPTY.
		Create an array of all the extracted statuses and if its size>0, do desc+=" and "+array.join(" and ").
		Then do desc+=". ".
	*/
	
	if (powerArray.length === 0)
	{
		return "N/A.";
	}
	
	let desc = "";
	const emptyLower = String(paths.EMPTY).toLowerCase();
	
	for (let i = 0; i < powerArray.length; i++)
	{
		const obj = powerArray[i];
		const typeLower = obj.type.toLowerCase();
		
		if (typeLower === emptyLower)
		{
			continue;
		}
		
		if (typeLower === "chain" || typeLower === "grit")
		{
			desc += obj.type + " " + obj.strength + ". ";
		}
		else if (typeLower === "counter")
		{
			let pow;
			if (obj.power !== undefined)
			{
				pow = parseDesc(obj.power);
			}
			else
			{
				pow = obj.strength + ". ";
			}
			desc += "Counter: " + pow;
		}
		else if (typeLower === "keyword")
		{
			desc += obj.status + ". ";
		}
		else if (typeLower === "might")
		{
			let effect;
			if (obj.strength === 1)
			{
				effect = "equal to " + obj.status + " strength";
			}
			else if (obj.strength === 0.5)
			{
				effect = "equal to half " + obj.status + " strength";
			}
			else
			{
				effect = obj.strength;
			}
			desc += obj.type + " " + effect + ". ";
		}
		else if (typeLower === "passive")
		{
			desc += obj.status;
			let cond = "";
			if (obj.condition !== undefined)
			{
				cond = " (" + obj.condition;
			}
			else
			{
				cond = "";
			}
			const dupes = [];
			for (let j = i + 1; j < powerArray.length; j++)
			{
				const o = powerArray[j];
				if (o.type.toLowerCase() === typeLower && o.status === obj.status && JSON.stringify(o.power) === JSON.stringify(obj.power))
				{
					dupes.push(o.condition);
					o.type = paths.EMPTY;
				}
			}
			for (const d of dupes)
			{
				cond += " or " + d;
			}
			if (cond !== "")
			{
				cond += ")";
			}
			desc += cond + ", ";
			desc += parseDesc(obj.power);
		}
		else if (typeLower === "immunity" || typeLower === "resilience")
		{
			if (obj.strength !== paths.FLAG && obj.strength !== undefined)
			{
				desc += obj.type + " " + obj.strength + ": ";
			}
			else
			{
				desc += obj.type + ": ";
			}
			desc += obj.status;
			const statuses = [];
			for (let j = i + 1; j < powerArray.length; j++)
			{
				const o = powerArray[j];
				if (o.type.toLowerCase() === typeLower && o.strength === obj.strength)
				{
					statuses.push(o.status);
					o.type = paths.EMPTY;
				}
			}
			if (statuses.length > 0)
			{
				desc += ", " + statuses.join(", ");
			}
			desc += ". ";
		}
		else if (typeLower === "apply")
		{
			let chance;
			if (obj.chance === paths.FLAG)
			{
				chance = "Apply";
			}
			else
			{
				chance = obj.chance + "% chance to apply";
			}
			let effect;
			if (obj.strength === paths.FLAG || obj.strength === undefined)
			{
				effect = obj.status;
			}
			else if (obj.strength === 1 && !["Amplify", "Extend", "Purify", "Nullify"].includes(obj.status))
			{
				effect = obj.status + " with equal strength";
			}
			else if (obj.strength === 0.5)
			{
				effect = obj.status + " with half strength";
			}
			else
			{
				effect = obj.status + " " + obj.strength;
			}
			if (obj.condition !== undefined)
			{
				effect += " (" + obj.condition + ")";
			}
			let dur;
			if (obj.duration === paths.FLAG)
			{
				dur = ". ";
			}
			else if (obj.duration === 1)
			{
				dur = " for 1 turn. ";
			}
			else
			{
				dur = " for " + obj.duration + " turns. ";
			}
			const dupes = [];
			for (let j = i + 1; j < powerArray.length; j++)
			{
				const o = powerArray[j];
				if (o.type.toLowerCase() === typeLower && o.chance === obj.chance && o.target === obj.target && o.duration === obj.duration)
				{
					o.type = paths.EMPTY;
					const condSep = o.condition !== undefined ? " (" + o.condition + ") " : " ";
					const condTail = o.condition !== undefined ? " (" + o.condition + ")" : "";
					if (o.strength !== paths.FLAG)
					{
						dupes.push(o.status + condSep + o.strength);
					}
					else
					{
						dupes.push(o.status + condTail);
					}
				}
			}
			desc += chance + " " + effect;
			for (const d of dupes)
			{
				desc += ", " + d;
			}
			desc += " to " + obj.target + dur;
		}
		else if (typeLower === "applywith")
		{
			desc += obj.status + " is applied with " + obj.condition + ". ";
		}
		else if (typeLower === "boost")
		{
			desc += "Gain ";
			if (obj.power !== undefined)
			{
				desc += parseDesc(obj.power);
			}
			else
			{
				desc += obj.strength + "% " + obj.status + ". ";
			}
		}
		else if (typeLower === "cooldownreduction")
		{
			let cond;
			if (obj.condition === "all")
			{
				cond = "all of self's abilities";
			}
			else
			{
				cond = obj.condition;
			}
			if (obj.strength === paths.FLAG || obj.strength === undefined)
			{
				desc += "Reset the cooldown of " + cond + ". ";
			}
			else
			{
				desc += "Reduce the cooldown of " + cond + " by " + obj.strength + ". ";
			}
		}
		else if (typeLower === "defiance" || typeLower === "mercy")
		{
			desc += obj.type + " " + obj.strength + ": " + parseDesc(obj.power);
		}
		else if (typeLower === "empower")
		{
			desc += "Empower \"" + obj.status + "\": " + parseDesc(obj.power);
		}
		else if (typeLower === "exploit" || typeLower === "prowess")
		{
			let str = "";
			if (obj.strength !== paths.FLAG && obj.strength !== undefined)
			{
				str = " " + obj.strength;
			}
			desc += obj.type + str + " (" + obj.status + "): ";
			const pow = parseDesc(obj.power);
			desc += pow;
		}
		else if (typeLower === "healthloss")
		{
			const target = obj.target.charAt(0).toUpperCase() + obj.target.slice(1);
			desc += target + " loses " + obj.strength + " health. ";
		}
		else if (typeLower === "ignore" || typeLower === "summon")
		{
			const typeCapitalized = obj.type.charAt(0).toUpperCase() + obj.type.slice(1);
			desc += typeCapitalized + " " + obj.status;
			const statuses = [];
			for (let j = i + 1; j < powerArray.length; j++)
			{
				const o = powerArray[j];
				if (o.type.toLowerCase() === typeLower)
				{
					statuses.push(o.status);
					o.type = paths.EMPTY;
				}
			}
			if (statuses.length > 0)
			{
				desc += " and " + statuses.join(" and ");
			}
			desc += ". ";
		}
		else
		{
			throw new Error("Invalid power: " + obj);
		}
	}
	return desc;
}

function addTooltips(html)
{
	/*
		Leave the file import statements intact.
		Glossaries will be an array of objects.
		
		For each object.name in glossaries, check if the html string contains an exact match S for it.
		This should ignore text contained within <>, i.e. do not insert one tooltip inside another.
		Do not worry about words being substrings of others.
		If a match is found, replace S with <span title=object.type+": "+object.def[0] class=tooltip>S</span>
		(use "" appropriately so the HTML is valid).
		
		Return html.
		
	*/
	
	const glossary1 = fs.readFileSync(paths.pathToGlossary+"effectGlossary.json", "utf8");
	const glossary2 = fs.readFileSync(paths.pathToGlossary+"termGlossary.json", "utf8");
	const glossaries = JSON.parse(glossary1).concat(JSON.parse(glossary2));
	
	for (const object of glossaries)
	{
		const escapedTitle = (object.type + ": " + object.def[0]).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
		const span = '<span title="' + escapedTitle + '" class="tooltip">' + object.name + "</span>";
		const segments = html.split(/(<[^>]*>)/);
		let spanDepth = 0;
		for (let i = 0; i < segments.length; i++)
		{
			if (segments[i].charAt(0) === "<")
			{
				const lower = segments[i].toLowerCase();
				if (lower.startsWith("<span"))
				{
					spanDepth += 1;
				}
				else if (lower.startsWith("</span"))
				{
					spanDepth -= 1;
				}
				continue;
			}
			if (spanDepth > 0)
			{
				continue;
			}
			segments[i] = segments[i].split(object.name).join(span);
		}
		html = segments.join("");
	}
	
	return html;
}

/*
	Powers look like
	{ 
		type: string, chance: int, status: string, strength: double, target: string, duration: int, 
		condition: string, power: obj
	}
*/
function parseAbility(powerText)
{
	/*
		D is shorthand for one or more digits.
		S is shorthand for one or more strings (which may be anything that isn't pure whitespace).
		"" is used to denote the start and end of a string, so \" is used to denote that the string contains a literal ".
		Literal " may be either straight or curly.
		[] is used to indicate that the specified string's presence is optional, and a match may be found even without it.
		* is used to indicate that the preceding string may be repeated indefinitely.
		/ is used to indicate that at least one of the specified elements will appear.
		Spacing is exact and may match with newlines too, and all other characters/punctation are used as normal.
		The file will never contain nested parenthesis.
		paths.FLAG is a global variable that has already been initialized.
		If you are not instructed to capture something, do not capture it.
		Assume that powerText has no typos.
		
		Note that because some conditions overlap with each other, they must be checked in the exact order
		they are listed below, to avoid misparsing one power as another.
		
		Make an empty array called abilityPowers.
		
		Split the string powerText using "." as a delimiter. 
		Save the results to an array called powerTextElements, excluding empty string/whitespace results.
		
		Begin a loop, iterating through powerTextElements one element at a time.
		Check if the element matches any of the following formats (nothing is case sensitive).
		If at any point there is an error, throw an error message that 
		mentions which power caused the error, and prints the string that raised the error.
		
		"N/A"
		In this case, loop to the next element.
		
		"Counter: D/S"
		In this case, extract the last part of the string.
		If it's D, create an object that looks like
		{type: "counter", strength: D}.
		Append that object to abilityPowers and loop to the next element.
		If it's S, create a variable called pow and set its value to the result of parseAbility(S).
		Create an object that looks like
		{type: "counter", target: "enemy", power: pow}.
		Append that object to abilityPowers and loop to the next element.
		
		"Empower \"S\": S"
		In this case, extract the S from the quotes and save the result to a variable called stat.
		Extract the S after the colon and call parseAbility(S), saving the result to a variable called pow.
		Create an object that looks like
		{type: "empower", status: stat, target: "self", power: pow}.
		Append that object to abilityPowers and loop to the next element.
		
		"Resilience[ D]: S[, S]*" //can be either "S: S[, S]*"" or "S[ D]: S[, S]*", so needs own section to avoid confusion
		In this case, extract the D and save it to a variable called value.
		If there is no D, assign value the value of paths.FLAG.
		Then extract each S after the colon and save them all to an array.
		For each element in the array, create an object that looks like
		{type: name, target: "self", strength: value, status: element}
		and append that object to abilityPowers.
		
		"Immunity/Summon: S[, S]*"
		In this case, extract the first S, removing the colon. Save it to a variable called name.
		Then extract each S after the colon and save them all to an array.
		For each element in the array, create an object that looks like
		{type: name, target: "self", status: element}
		and append that object to abilityPowers.
		After the array has been iterated through, loop to the next element. 
		
		"Exploit/Prowess[ D] (S): S" 
		In this case, extract the first S and save it to a variable called name.
		Extract the D and save it to a variable called value; if there is no D, assign value the value of paths.FLAG.
		Extract the S within the parenthesis save it to a variable called stat.
		Extract the S after the colon and call parseAbility(S), saving the result to a variable called pow.
		Create an object that looks like
		{type: name, target: "self", strength: value, status: stat, power: pow}.
		If the name is Exploit, instead set the value of target to be "enemy".
		Append that object to abilityPowers and loop to the next element.
		
		"Chain/Might/Grit: S/D" 
		In this case, extract the name of the power, plus S or D. 
		If D was extracted, create an object that looks like
		{type: name, target: "self", strength: D}.
		If S, it will look like "equal to [S ]S S strength", where each S is a single word.
		Extract all 3 S values. Create a variable called value.
		If the first S is "half", value=0.5. Otherwise, value=1.
		Create an object that looks like
		{type: name, strength: value, target: second S, status: third S}.
		Append that object to abilityPowers and loop to the next element.
		
		"[D% chance to] apply S[ D][ (S)][, S[ D][ (S)]]* to S[ or S][ for D S/for all S][ with S strength]"
		In this case, extract "D%"". Remove the % and save D as an integer to a variable called D1.
		If D is not present, give D1 a value of paths.FLAG.
		From "S[ D][ (S)][, S[ D][ (S)]]*" extract each S[ D][ (S)] element, removing the parenthesis from the second S. 
		Create an array called statuses; each element in the array will be a key value pair.
		Insert each element into the array with the first S as the key and [D, second S] as the value.
		If D is not present for an S, assign paths.FLAG as its value.
		Extract "S[ or S]" and save the entire string to a variable called S2.
		Extract D from "for D S" and save it to a variable called D3.
		If that section is not present or looks like "for all S", use the value paths.FLAG instead.
		If present, extract S from "with S strength". 
		If S is "half", update the D's in the array with value paths.FLAG to have value 0.5.
		If S is "equal", update the D's in the array with value paths.FLAG to have value 1.0.
		Iterate through statuses. For each [D, second S] in it, create an object that looks like
		{type: "apply", chance: D1, status: key, strength: D, target: S2, duration: D3, condition: second S}.
		If there is no second S, do not include the condition property in the object.
		Append each object to abilityPowers.
		When done, loop to the next element.	

		"On/while/when S[ (S[ or S]*)], S[ and S]*" //passives
		In this case, extract the first S as well as the on/while before it, and save it to the variable activationState.
		For each S in parenthesis, extract and save them to an array called conditions.
		For each S after the comma, extract and save them to an array called powers.
		For each element c in conditions, loop through powers. 
		If there are no elements in conditions, simply loop through powers.
		Within the powers loop, for each element p, create an object that looks like
		{type: "passive", target: "self", status: activationState, condition: c, power: parseAbility(p)}
		and append that object to abilityPowers. 
		If there are no elements in conditions, instead create an object that looks like
		{type: "passive", target: "self", status: activationState, power: parseAbility(p)}
		and append that object to abilityPowers. 
		After both loops have completed, loop to the next element in powerTextElements.
		
		"Retribution/Defiance/Execute/Surrounded/Mercy[ D]: S[, S]*" 
		In this case, extract the first S and save it to a variable called name.
		Extract the D and save it to a variable called value; if there is no D, assign value the value of paths.FLAG.
		Then extract each S after the colon and save them all to an array.
		For each element in the array, create an object that looks like
		{type: name, strength: value, power: parseAbility(element)}.
		Append that object to abilityPowers and loop to the next element.
		
		"[S ]ignore S[, S]*"
		In this case, extract each S after "ignore" and save them all to an array.
		For each element in the array, create an object that looks like
		{type: "ignore", target: "self", status: element}
		and append that object to abilityPowers.
		After the array has been iterated through, loop to the next element.
		
		"reduce/reset cooldown of S S ability[ by D]"
		In "S S", the first S is either a single word, or is multiple words contained within quotes (the second S is normal). 
		Either way, it should be extracted as a single string, minus the quotes if any.
		E.g. "\"Double Attack\" self ability", the first S is "Double Attack" and the second S is "self".
		In this case, extract each of S, S, D.
		Create an object that looks like
		{type: "cooldownReduction", condition: first S, target: second S, strength: D}.
		If there is no D, set strength equal to paths.FLAG.
		Append that object to abilityPowers and loop to the next element.
		
		"applied S has/is S"
		In this case, extract both S's.
		Create an object that looks like
		{type: "applyWith", target: "self", status: first S, condition: second S}.
		Append that object to abilityPowers and loop to the next element.
		
		"gain [-/+D% ]S"
		In this case, extract D and S.
		If there is a D, create an object that looks like
		{type: "boost", strength: D, status: S}.
		If D has a negative sign in front of it, the extracted D should be negative too.
		If there is no D, create a variable called pow whose value is equal to parseAbility(S).
		Then, create an object that looks like
		{type: "boost", power: pow}.
		Append that object to abilityPowers and loop to the next element.
		
		"S loses D health"
		In this case, extract S as a string and D as an integer and create an object that looks like
		{type: "healthLoss", target: S, strength: D}.
		Append that object to abilityPowers and loop to the next element.
		
		"S" //persistent, channeled, etc
		Here, S must be a single word. 
		It may contain whitespace, but if it does, there shouldn't be any other characters after it.
		In this case, extract S and create an object that looks like
		{type: "keyword", target: "self", status: S}.
		Append that object to abilityPowers and loop to the next element.
		
		After all elements in the loop have been processed, return abilityPowers.
	*/
	
	const abilityPowers = [];
	const powerTextElements = powerText.split(".").map((element) => element.trim()).filter((element) => element !== "");
	
	for (let i = 0; i < powerTextElements.length; i++)
	{
		const element = powerTextElements[i];
		if (/^N\/A$/i.test(element))
		{
			continue;
		}
		let match;
		if ((match = element.match(/^Counter: (.+)$/i)) !== null)
		{
			const lastPart = match[1];
			if (/^\d+$/.test(lastPart))
			{
				abilityPowers.push({type: "counter", strength: parseInt(lastPart, 10)});
			}
			else
			{
				const pow = parseAbility(lastPart);
				abilityPowers.push({type: "counter", target: "enemy", power: pow});
			}
			continue;
		}
		if ((match = element.match(/^Empower ["“](.+)["”]: (.+)$/i)) !== null)
		{
			const stat = match[1];
			const pow = parseAbility(match[2]);
			abilityPowers.push({type: "empower", status: stat, target: "self", power: pow});
			continue;
		}
		if ((match = element.match(/^(Resilience)(?: (\d+))?: (.+)$/i)) !== null)
		{
			const name = match[1];
			const value = match[2] !== undefined ? parseInt(match[2], 10) : paths.FLAG;
			const statuses = match[3].split(", ");
			for (const status of statuses)
			{
				abilityPowers.push({type: name, target: "self", strength: value, status: status});
			}
			continue;
		}
		if ((match = element.match(/^(Immunity|Summon): (.+)$/i)) !== null)
		{
			const name = match[1];
			const statuses = match[2].split(", ");
			for (const status of statuses)
			{
				abilityPowers.push({type: name, target: "self", status: status});
			}
			continue;
		}
		if ((match = element.match(/^(Exploit|Prowess)(?: (\d+))? \((.+)\): (.+)$/i)) !== null)
		{
			const name = match[1];
			const value = match[2] !== undefined ? parseInt(match[2], 10) : paths.FLAG;
			const stat = match[3];
			const pow = parseAbility(match[4]);
			const targetValue = name.toLowerCase() === "exploit" ? "enemy" : "self";
			abilityPowers.push({type: name, target: targetValue, strength: value, status: stat, power: pow});
			continue;
		}
		if ((match = element.match(/^(Chain|Might|Grit): (.+)$/i)) !== null)
		{
			const name = match[1];
			const lastPart = match[2];
			if (/^\d+$/.test(lastPart))
			{
				abilityPowers.push({type: name, target: "self", strength: parseInt(lastPart, 10)});
			}
			else
			{
				const chainMatch = lastPart.match(/^equal to (?:(\S+) )?(\S+) (\S+) strength$/i);
				if (chainMatch === null)
				{
					throw new Error("Invalid " + name + " power caused the error: " + JSON.stringify(element).slice(0, 1000));
				}
				const firstS = chainMatch[1];
				const secondS = chainMatch[2];
				const thirdS = chainMatch[3];
				const value = firstS !== undefined && firstS.toLowerCase() === "half" ? 0.5 : 1;
				abilityPowers.push({type: name, strength: value, target: secondS, status: thirdS});
			}
			continue;
		}
		if ((match = element.match(/^(?:(\d+)% chance to )?apply (.+?) to (.+?)(?: for (all|\d+) .*?)?(?: with (half|equal) strength)?$/i)) !== null)
		{
			const d1 = match[1] !== undefined ? parseInt(match[1], 10) : paths.FLAG;
			const statusesPart = match[2];
			const target = match[3];
			const durationText = match[4];
			const duration = durationText === undefined || durationText.toLowerCase() === "all" ? paths.FLAG : parseInt(durationText, 10);
			const withWord = match[5] !== undefined ? match[5].toLowerCase() : undefined;
			const statuses = [];
			const statusElements = statusesPart.split(", ");
			for (const statusElement of statusElements)
			{
				const statusMatch = statusElement.match(/^(.+?)(?: (\d+))?(?: \((.+)\))?$/i);
				if (statusMatch === null)
				{
					throw new Error("Invalid apply power caused the error: " + JSON.stringify(element).slice(0, 1000));
				}
				const key = statusMatch[1];
				const strength = statusMatch[2] !== undefined ? parseInt(statusMatch[2], 10) : paths.FLAG;
				const condition = statusMatch[3] !== undefined ? statusMatch[3] : undefined;
				statuses.push([key, [strength, condition]]);
			}
			if (withWord !== undefined)
			{
				const replacement = withWord === "half" ? 0.5 : 1.0;
				for (let j = 0; j < statuses.length; j++)
				{
					if (statuses[j][1][0] === paths.FLAG)
					{
						statuses[j][1][0] = replacement;
					}
				}
			}
			for (const [key, [strength, condition]] of statuses)
			{
				const applyObject = {type: "apply", chance: d1, status: key, strength: strength, target: target, duration: duration};
				if (condition !== undefined)
				{
					applyObject.condition = condition;
				}
				abilityPowers.push(applyObject);
			}
			continue;
		}
		if ((match = element.match(/^((?:On|while|when) .+?)(?: \((.+?)\))?, (.+)$/i)) !== null)
		{
			const activationState = match[1];
			const conditionsPart = match[2];
			const powersPart = match[3];
			const conditions = conditionsPart !== undefined ? conditionsPart.split(" or ") : [];
			const powers = powersPart.split(" and ");
			if (conditions.length === 0)
			{
				for (const p of powers)
				{
					abilityPowers.push({type: "passive", target: "self", status: activationState, power: parseAbility(p)});
				}
			}
			else
			{
				for (const c of conditions)
				{
					for (const p of powers)
					{
						abilityPowers.push({type: "passive", target: "self", status: activationState, condition: c, power: parseAbility(p)});
					}
				}
			}
			continue;
		}
		if ((match = element.match(/^(Retribution|Defiance|Execute|Surrounded|Mercy)(?: (\d+))?: (.+)$/i)) !== null)
		{
			const name = match[1];
			const value = match[2] !== undefined ? parseInt(match[2], 10) : paths.FLAG;
			const powers = match[3].split(", ");
			for (const power of powers)
			{
				abilityPowers.push({type: name, strength: value, power: parseAbility(power)});
			}
			continue;
		}
		if ((match = element.match(/^(?:.+ )?ignore (.+)$/i)) !== null)
		{
			const statuses = match[1].split(", ");
			for (const status of statuses)
			{
				abilityPowers.push({type: "ignore", target: "self", status: status});
			}
			continue;
		}
		if ((match = element.match(/^(?:reduce|reset) cooldown of (?:["“]([^"”]+)["”]|(\S+)) (.+) ability(?: by (\d+))?$/i)) !== null)
		{
			const firstS = match[1] !== undefined ? match[1] : match[2];
			const secondS = match[3];
			const d = match[4] !== undefined ? parseInt(match[4], 10) : paths.FLAG;
			abilityPowers.push({type: "cooldownReduction", condition: firstS, target: secondS, strength: d});
			continue;
		}
		if ((match = element.match(/^applied (.+?) (?:has|is) (.+)$/i)) !== null)
		{
			abilityPowers.push({type: "applyWith", target: "self", status: match[1], condition: match[2]});
			continue;
		}
		if ((match = element.match(/^gain ([-+]?\d+)% (.+)$/i)) !== null)
		{
			abilityPowers.push({type: "boost", strength: parseInt(match[1], 10), status: match[2]});
			continue;
		}
		if ((match = element.match(/^gain (.+)$/i)) !== null)
		{
			const pow = parseAbility(match[1]);
			abilityPowers.push({type: "boost", power: pow});
			continue;
		}
		if ((match = element.match(/^(.+) loses (\d+) health$/i)) !== null)
		{
			abilityPowers.push({type: "healthLoss", target: match[1], strength: parseInt(match[2], 10)});
			continue;
		}
		if ((match = element.match(/^(\S+)$/i)) !== null)
		{
			abilityPowers.push({type: "keyword", target: "self", status: match[1]});
			continue;
		}
		throw new Error("Invalid power not matching any previous cases caused the error: " + JSON.stringify(element).slice(0, 1000));
	}
	return abilityPowers;
}

/* 
	Function written by me.
*/ 
function main()
{
	const updates=JSON.parse(fs.readFileSync(path.resolve(__dirname, paths.pathToValid), "utf8")).updates;
	if (process.argv.length!=3)
	{
		process.stdout.write("Error. You must run this file like 'node cardsToJSON.js versionReleased'.");
		process.exit(0);
	}
	else if (Number.isNaN(Number.parseFloat(process.argv[2])))
	{
		process.stdout.write("Error. versionReleased must be a float.");
		process.exit(0);
	}
	else if (updates.includes(process.argv[2])===false)
	{
		process.stdout.write("Error. Invalid versionReleased provided.");
		process.exit(0);
	}
	else
	{
		cardsToJSON(Number.parseFloat(process.argv[2]));
	}	
}

main();