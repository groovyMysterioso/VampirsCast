// import { outputLine } from "./io.js";
// Global Variables
let gameData = []; let locations = []; let items = []; let locationItems = []; let inventory = [];
let currentLocation = {}; let currentTime = {}; 
let cachedAction = {}; let cachedVerb = {}; let cachedFailAction ={}; 
let cachedRequiredItem = "";
let setupData = {};
let startingLocation =""; let cachedQuestion =    ""; let     cachedAnswer =     ""; let    gameTimeoutMessage =                "";

var commandInput = document.getElementById("command");
var commandPrompt = document.getElementById("command-prompt");
var outputElement = document.getElementById("output");

function hideBottomImage() {
        var bottomImage = document.getElementById("bottom-image");
        bottomImage.style.display = "none";
}

function showLocationImage() {
        if(!gameData.setupData.showImages) {
                return;
        }
        var locationImage = document.getElementById("location-image");
        locationImage.style.display = "block";
}
var audioControl = document.getElementById("audioControl");

function setupTime() {
        // let currentTime be 8:30 PM
        currentTime = new Date();
        currentTime.setHours(20);
        currentTime.setMinutes(30);
}

function setupSound(musicTrack) {
        var gameMusic = document.getElementById("music");
        var musicSource = document.getElementById("musicSource");
        musicSource.src = musicTrack;

        audioControl.onclick = function () {
                var pause = audioControl.innerHTML === "Mute";
                audioControl.innerHTML = pause ? "Play" : "Mute";

                var method = pause ? "pause" : "play";
                gameMusic[method]();

                return false;
        };
}

function setupGame(setupData) {
        var xhr = new XMLHttpRequest();
        xhr.open("GET", `/data/${setupData.dataFile}`, true);

        xhr.onreadystatechange = function () {
                if (xhr.readyState === 4 && xhr.status === 200) {
                        gameData = JSON.parse(xhr.responseText);
                        startingLocation = gameData.setupData.startingLocation;

                        console.log("Starting location: " + startingLocation);

                        cachedAnswer = "yes";
                        cachedVerb = 
                                {
                                    message: gameData.setupData.introHelp,
                                    actions: [
                                        {
                                            "action":"startGame"
                                        }
                                    ]
                        };

                        poseOption(gameData.setupData.introMessage);

                        locations = gameData.rooms;
                        items = gameData.objects;
                        inventory = gameData.setupData.inventory;

                        document.title = gameData.setupData.title;
                        setupSound(gameData.setupData.musicTrack);

                        setupTime();
                }
        };
        xhr.send();
}

function loadGameData() {
        console.log("Loading game data");
        var xhr = new XMLHttpRequest();
        xhr.open("GET", "/data/settings.json", true);

        xhr.onreadystatechange = function () {
                if (xhr.readyState === 4 && xhr.status === 200) {
                        setupData = JSON.parse(xhr.responseText);

                        console.log("Setup data: " + xhr.responseText);
                        console.log("Data file: " + setupData.dataFile);

                        setupGame(setupData);
                }
        };
        xhr.send();
}

function processTime() {
        currentTime = addMinutes(currentTime, 1);
        var isMidnight =
                currentTime.getHours() === 0 && currentTime.getMinutes() === 0;
        if (isMidnight) {
                outputLine(gameTimeoutMessage);
                setTimeout(function () {
                        location.reload();
                }, 3000);
                return;
        }
}

function addMinutes(date, minutes) {
        return new Date(date.getTime() + minutes * 60000);
}

function processLocation(location) {
        console.log("Processing " + location.name);

        var exits = [];
        if (location.exits !== undefined) {
                for (var i = 0; i < location.exits.length; i++) {
                        exits.push(location.exits[i].direction);
                }
        }

        if (gameData.setupData.showImages) {
                var locationImageElement = document.getElementById("location-image");
                var locationImage = location.imageName;
                if (locationImage === undefined) {
                    location.imageName = location.name;
                    locationImage = location.name;
                }
                locationImageElement.src = "img/" + locationImage + ".png";
        }

        var response =
                `You are in ${location.name}.<br>` +
                `You see: ${
                        location.items && location.items.length > 0
                                ? location.items.join(", ")
                                : "nothing."
                }<br>` +
                `Obvious exits are: ${exits.join(", ")}`;

        outputLine(response);
}

function processAction(validVerb) {
        if (!validVerb.action) {
                return;
        }
        console.log("Processing action: " + validVerb.action);

        var verbAction = validVerb.action;
        console.log("Verb action: " + verbAction);

        switch (verbAction) {
                case "startGame":
                        changeLocation(startingLocation);
                        processLocation(currentLocation);
                        hideBottomImage();
                        showLocationImage();
                        return;
                case "addExit":
                        var exit = validVerb.exit;
                        currentLocation.exits.push(exit);
                        break;
                case "addItem":
                        var item = validVerb.item;
                        locationItems.push(item);
                        break;
                case "dropItem":
                        var item = validVerb.item;
                        inventory = inventory.filter(function (_) {
                                return _.toLowerCase() !== item.toLowerCase();
                        });
                        locationItems.push(item);
                        break;
                case "removeItem":
                        var item = validVerb.item;
                        inventory = inventory.filter(function (_) {
                                return _.toLowerCase() !== item.toLowerCase();
                        });
                        break;
                case "bestowItem":
                        var item = validVerb.item;
                        locationItems = locationItems.filter(function (_) {
                                return _.toLowerCase() !== item.toLowerCase();
                        });
                        inventory.push(item);
                        currentLocation.items = locationItems;

                        break;
                case "replaceItem":
                        var oldItem = validVerb.replace;
                        var newItem = validVerb.with;
                        locationItems = locationItems.filter(function (_) {
                                return (
                                        _.toLowerCase() !==
                                        oldItem.toLowerCase()
                                );
                        });
                        locationItems.push(newItem);
                        currentLocation.items = locationItems;
                        break;
                case "makeTakeable":
                        var item = validVerb.item;
                        var itemReference = items.find(function (_) {
                                return (
                                        _.name.toLowerCase() ===
                                        item.toLowerCase()
                                );
                        });
                        itemReference.takeable = true;
                        break;
                case "changeLocation":
                        outputLine(verbAction.message);
                        changeLocation(validVerb.location);
                        processLocation(currentLocation);
                        break;
                case "winGame":
                        outputFlashingLine(validVerb.message);
                        // hide the command prompt
                        commandPrompt.classList.add("hidden");
                        // remove all event listeners from command input
                        commandInput.removeEventListener("keyup", acceptCommand);

                        // delete the command input
                        commandInput.remove();

                        setTimeout(function () {
                                location.reload();
                        }, 10000);

                        return;
                case "loseGame":
                        outputLine(validVerb.message);
                        setTimeout(function () {
                                location.reload();
                        }, 10000);
                        return;
        }
        if(validVerb.message) {
                outputLine(validVerb.message);
        }
}

function changeLocation(locationName) {
        console.log("Going to " + locationName);

        currentLocation = locations.find(function (location) {
                return location.name === locationName;
        });

        if (currentLocation.items !== undefined) {
                locationItems = currentLocation.items;
        }

        if (currentLocation.exits === undefined) {
                currentLocation.exits = [];
        }
}

function parseShortcut(text) {
        if (text.length !== 1) {
                return text;
        }
        switch (text) {
                case "n":
                        return "go north";
                case "s":
                        return "go south";
                case "e":
                        return "go east";
                case "w":
                        return "go west";
                case "u":
                        return "go up";
                case "d":
                        return "go down";
                case "l":
                        return "look";
                case "i":
                        return "inventory";
        }
}

function processCommand(command) {
        var actionVerb = null;
        command = parseShortcut(command);

        outputLine(`<span class="bright-green">${commandInput.value}</span>`);

        console.log("Processing command: " + command);

        if (command === "") {
                outputLine("Please enter a command.");
                return;
        }

        var verbTarget = command.split(" ");
        var numberOfWords = verbTarget.length;
        var verb = verbTarget[0].toLowerCase();
        var target = verbTarget[numberOfWords - 1].toLowerCase();
        
        var itemInLocation = locationItems.find(function (_) {
                return _.toLowerCase().includes(target);
        });
        var itemInInventory = inventory.find(function (_) {
                return _.toLowerCase().includes(target);
        });
        var itemInQuestion = itemInLocation || itemInInventory;
        var itemReference = items.find(function (_) {
                return _.name === itemInQuestion;
        });

        if(itemReference && itemReference[verb]) {
                actionVerb = itemReference[verb];
        }

        if (verb == "help") {
                outputLine(
                        "Potential commands: help, look, go, get, throw, drop, hit."
                );
                return;
        }

        if (verb == "inventory") {
                outputLine(`You are carrying: ${inventory.join(", ")}`);
                return;
        }

        if (verb == "look") {
                if (numberOfWords === 1) {
                        outputLine(currentLocation.description);
                        processLocation(currentLocation);
                } else {
                        console.log("Looking for " + target);
                        var item = items.find(function (item) {
                                return item.name.toLowerCase() === target;
                        });

                        console.log("Item is " + item);

                        if (item) {
                                outputLine(`${item.description}.`);
                        } else {
                                outputLine(`You don't see a ${target} here.`);
                        }
                }

                return;
        }

        if (verb == "go") {
                console.log("Target location is " + target);

                if (currentLocation.exits === undefined) {
                        outputLine("You can't go that way.");
                        return;
                }

                var exit = currentLocation.exits.find(function (exit) {
                        return (
                                exit.direction.toLowerCase() ===
                                target.toLowerCase()
                        );
                });

                if (exit) {
                        changeLocation(exit.room);
                        processLocation(currentLocation);
                } else {
                        outputLine("You can't go that way.");
                }

                return;
        }

        if (actionVerb) {
                
                console.log("Valid verb: " + actionVerb.action);
                var requiredItem =  actionVerb.requiredItem || actionVerb.answer;
                var hasRequiredItem = requiredItem === undefined
                || inventory.includes(cachedAnswer)
                || inventory.includes(requiredItem);

                if (actionVerb.prompt) {
                        console.log(actionVerb.prompt);
                        commandInput.removeEventListener(
                                "keyup",
                                acceptCommand
                        );
                        cachedQuestion = actionVerb.prompt;
                        cachedAnswer = actionVerb.answer;
                        cachedVerb = actionVerb;
                        
                        cachedFailAction = actionVerb.failAction;
                        cachedRequiredItem = actionVerb.requiredItem;
                        posePrompt(actionVerb.prompt);
                        return;
                }  else if (hasRequiredItem) {
                    outputLine(actionVerb.message);
                    actionVerb.actions.forEach(function (action) {
                        processAction(action);
                    });
                    return;
                }
                
                outputLine(`You can't do that with the ${target}.`);
                return;
        }

        if (verb == "get") {
                if (inventory.length == 7) {
                        outputLine("You can't carry any more items.");
                        return;
                }

                console.log("Attempting to get " + target);

                var item = locationItems.find(function (item) {
                        return item.toLowerCase().includes(target);
                });

                if (!item) {
                        outputLine(`You don't see a ${target} here.`);
                        return;
                }

                var itemReference = items.find(function (_) {
                        return _.name.toLowerCase() === item.toLowerCase();
                });

                if (itemReference.takeable === false) {
                        outputLine(`You can't take the ${target}.`);
                        return;
                }

                console.log("Picking up " + target);

                locationItems = locationItems.filter(function (_) {
                        return _.toLowerCase() !== item.toLowerCase();
                });

                inventory.push(itemReference.name);
                currentLocation.items = locationItems;

                outputLine(`You pick up the ${item}.`);
                return;
        }

        if (verb == "drop") {
                var item = inventory.find(function (item) {
                        return item.toLowerCase() === target;
                });

                var itemReference = items.find(function (item) {
                        return item.name.toLowerCase() === target;
                });

                if (item) {
                        inventory = inventory.filter(function (_) {
                                return _.toLowerCase() !== target.toLowerCase();
                        });

                        locationItems.push(itemReference.name);
                        outputLine(`You drop the ${target}.`);
                } else {
                        outputLine(`You don't have a ${target}.`);
                }
                return;
        }

        outputLine("I don't understand that command.");
}

function acceptCommand(event) {
        if (event.keyCode === 13) {
            processCommand(commandInput.value);
            commandInput.value = "";
            processTime();
        }
}

function posePrompt(question) {
        outputLine(question);
        commandPrompt.classList.add("hidden");
        commandInput.addEventListener("keyup", acceptAnswer);
}

function poseOption(question) {
        outputLine(question);
        commandPrompt.classList.add("hidden");
        commandInput.addEventListener("keyup", acceptOption);
}


function processAnswer(answer, resultProccess) {
        if (answer.toLowerCase() === correctAnswer.toLowerCase()) {
                resultProccess;
        } else {
                outputLine("That doesn't work.<br>");
                commandInput.addEventListener("keyup", acceptCommand);
        }
        commandPrompt.classList.remove("hidden");
}
function acceptKeypress() {
        processCommand(commandInput.value);
        commandInput.value = "";
}
function acceptOption(event) {
        if (event && event.keyCode === 13) {
                var affirmativeAnswer = commandInput.value === cachedAnswer;
                outputLine(commandInput.value);

                if (affirmativeAnswer) {
                    outputLine(cachedVerb.message);
                }

                cachedVerb.actions.forEach(function (_) {
                        processAction(_);
                });

                commandPrompt.classList.remove("hidden");
                commandInput.value = "";
                commandInput.removeEventListener("keyup", acceptOption);
                commandInput.addEventListener("keyup", acceptCommand);
        }
}

function acceptAnswer(event) {
        if (event && event.keyCode === 13) {
                var correctAnswer = commandInput.value === cachedAnswer;
                var answerInInventory = inventory.find(function (_) {
                        return _.toLowerCase() === cachedAnswer.toLowerCase();
                });
                var hasRequiredItem = (cachedRequiredItem === "" )
                || answerInInventory
                || inventory.includes(cachedRequiredItem);

                outputLine(commandInput.value);
                commandPrompt.classList.remove("hidden");

                if (correctAnswer && hasRequiredItem) {
                        outputLine(cachedVerb.message);
                        cachedVerb.actions.forEach(function (_) {
                                processAction(_);
                        });
                }
                else if (cachedRequiredItem !== ""){
                        processAction(cachedFailAction);
                }

                commandInput.value = "";
                commandInput.removeEventListener("keyup", acceptAnswer);
                commandInput.addEventListener("keyup", acceptCommand);
        }

        return;
}

loadGameData();
