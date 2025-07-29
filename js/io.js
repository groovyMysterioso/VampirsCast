var outputElement = document.getElementById("output");
console.log("Loading io.js"); 

function output(data) {
  outputElement.innerHTML += data;

  setTimeout(function () {
    audioControl.scrollIntoView();
  }, 100);
}

// export function outputLine(data) {
function outputLine(data) {
  output(data + "<br>");
}

function outputFlashingLine(data) {
  output("<span class='flashing'>" + data + "</span><br>");
}

function parsePlaceholders(text) {
  //return the current time in hours and minutes
  var time = currentTime.getHours() - 12 + ":" + currentTime.getMinutes();
  return text.replace("{time}", time);
}

function log(data) {
  
  if(typeof data === "object") {
    data = JSON.stringify(data);
  }
  console.log(data);

}

