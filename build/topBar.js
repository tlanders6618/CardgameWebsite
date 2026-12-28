const homeTopBar=
`
<span id="title">	
	<span><a href="/" id="homeLink">Card Game</a></span>
</span>	
<span id="spacer">
	<span id="Play"><a href="/play" id="playLink">Play</a></span>
	<span id="Cards"><a href="/cards" id="cardsLink">Cards</a></span>
	<span id="Glossary"><a href="/glossary" id="glossaryLink">Glossary</a></span>
	<span id="Changelog"><a href="/changelog" id="changelogLink">Changelog</a></span>
</span>
<span id="extra">
	<button type="button" id="legalButton">Disclaimer</button>
</span>
`;

const playTopBar=
`
<span id="title">
	<a href="/" id="homeLink">Card Game</a>
</span>	
<span id="spacer">
	<span id="Play" class="selected"><a href="/play" id="playLink">Play</a></span>
	<span id="Cards"><a href="/cards" id="cardsLink">Cards</a></span>
	<span id="Glossary"><a href="/glossary" id="glossaryLink">Glossary</a></span>
	<span id="Changelog"><a href="/changelog" id="changelogLink">Changelog</a></span>
</span>
<span id="extra">
	<button type="button" id="helpButton">How To Play</button>
</span>
`;

const cardsTopBar=
`
<span id="title">
	<a href="/" id="homeLink">Card Game</a>
</span>	
<span id="spacer">
	<span id="Play"><a href="/play" id="playLink">Play</a></span>
	<span id="Cards" class="selected"><a href="/cards" id="cardsLink">Cards</a></span>
	<span id="Glossary"><a href="/glossary" id="glossaryLink">Glossary</a></span>
	<span id="Changelog"><a href="/changelog" id="changelogLink">Changelog</a></span>
</span>
<span id="extra">
	<input type="text" id="searchBar" placeholder="Search by name (press enter)">	
</span>
`;

const glossaryTopBar=
`
<span id="title">
	<a href="/" id="homeLink">Card Game</a>
</span>	
<span id="spacer">
	<span id="Play"><a href="/play" id="playLink">Play</a></span>
	<span id="Cards"><a href="/cards" id="cardsLink">Cards</a></span>
	<span id="Glossary" class="selected"><a href="/glossary" id="glossaryLink">Glossary</a></span>
	<span id="Changelog"><a href="/changelog" id="changelogLink">Changelog</a></span>
</span>
<span id="extra">
	<input type="text" id="searchBar" placeholder="Search by name (press enter)">	
</span>
`;

const changelogTopBar=
`
<span id="title">
	<a href="/" id="homeLink">Card Game</a>
</span>	
<span id="spacer">
	<span id="Play"><a href="/play" id="playLink">Play</a></span>
	<span id="Cards"><a href="/cards" id="cardsLink">Cards</a></span>
	<span id="Glossary"><a href="/glossary" id="glossaryLink">Glossary</a></span>
	<span id="Changelog" class="selected"><a href="/changelog" id="changelogLink">Changelog</a></span>
</span>
<span id="extra">
	
</span>
`;

const contentPlaceholder=
`
<br>
<span style="margin-left: 45%;">Coming 2027.</span>
`;

module.exports=
{ 
	homeTopBar, playTopBar, cardsTopBar, glossaryTopBar, changelogTopBar, contentPlaceholder
};