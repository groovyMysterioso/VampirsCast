var audioControl = document.getElementById("audioControl");

function setupTime() {
    //ToDO: set the off of the settings data in the data.json
  
    // let currentTime be 8:30 PM
    let currentTime = new Date();
    currentTime.setHours(20);
    currentTime.setMinutes(30);
  }
  
  function setupSound(musicTrack) {
    var gameMusic = document.getElementById("music");
    var musicSource = document.getElementById("musicSource");
    musicSource.src = musicTrack;
  
    audioControl.onclick = function () {
      // Update the Button
      var pause = ctrl.innerHTML === "Mute";
      audioControl.innerHTML = pause ? "Play" : "Mute";
  
      // Update the Audio
      var method = pause ? "pause" : "play";
      gameMusic[method]();
  
      // Prevent Default Action
      return false;
    };
  }
  
  function setupGame(setupData) {
    var xhr = new XMLHttpRequest();
    xhr.open("GET", setupData.dataFile, true);
  
    xhr.onreadystatechange = function () {
      if (xhr.readyState === 4 && xhr.status === 200) {
        gameData = JSON.parse(xhr.responseText);
        startingLocation = gameData.setupData.startingLocation;
  
        outputLine(gameData.setupData.introMessage);
        outputLine(gameData.setupData.introHelp);
  
        locations = gameData.rooms;
        items = gameData.objects;
  
        // set page title to gameData.settings.title
        document.title = gameData.setupData.title;
  
        setupSound(gameData.setupData.musicTrack);
  
        // Current location is the room object that has the same name as the starting location
        changeLocation(startingLocation);
        processLocation(currentLocation);
        setupTime();
      }
    };
    xhr.send();
  }
  
  function loadGameData() {
    console.log("Loading game data");
    // Load data.json file
    var xhr = new XMLHttpRequest();
    xhr.open("GET", "settings.json", true);
  
    xhr.onreadystatechange = function () {
      if (xhr.readyState === 4 && xhr.status === 200) {
        setupData = JSON.parse(xhr.responseText);
  
        console.log("Setup data: " + xhr.responseText);
        console.log("Data file: " + setupData.dataFile);
        console.log("Starting location: " + setupData.startingLocation);
        
        setupGame(setupData);
      }
    };
    xhr.send();
  }

  export { setupTime, setupSound, setupGame, loadGameData };