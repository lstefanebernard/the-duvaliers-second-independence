/* Supplied timestamps offset by 17:38. Corrected testimony captions end at 00:36, including the song crossfade. */
(() => {
  const cues = [[0,7,"7th of February, Haiti was released. Second Independence"],[7,12,"That means they held the country in capture"],[12,18,"and then the people came to see these issues"],[18,22,"and then they left and left the presidency."],[22,25,"They exiled them. They made a song about it"],[25,27,"February 7th!"],[27,30,"Haiti is liberated!"],[30,32,"Haiti was liberated!"],[32,36,"2nd independence"]];
  const audio = document.getElementById('february-audio');
  const panel = document.getElementById('february-caption');
  if (window.VTTCue && audio.addTextTrack) {
    const track = audio.addTextTrack('captions', 'English', 'en');
    track.mode = 'hidden';
    cues.forEach(([start, end, text]) => track.addCue(new VTTCue(start, end, text)));
    track.addEventListener('cuechange', update);
  }
  function update() {
    panel.textContent = cues.filter(([start, end]) => audio.currentTime >= start && audio.currentTime < end).map(cue => cue[2]).join('\n');
  }
  ['timeupdate', 'seeked', 'loadedmetadata', 'ended'].forEach(event => audio.addEventListener(event, update));
  update();
})();
