/* User-supplied translation. Source 09:44 maps to clip 00:00.
   Native cues are created locally so captions also work when opening index.html directly. */
(() => {
  const cues = [
  [
    0,
    5,
    "We heard them say it was a beautiful wedding."
  ],
  [
    5,
    7,
    "It was something"
  ],
  [
    7,
    8,
    "We didn't know"
  ],
  [
    8,
    9,
    "In the country,"
  ],
  [
    9,
    11,
    "where I come from\nThe politicians would say"
  ],
  [
    11,
    15,
    "they would do something for the country"
  ],
  [
    15,
    16,
    "they never"
  ],
  [
    16,
    18,
    "got to us."
  ],
  [
    18,
    19,
    "We came from"
  ],
  [
    19,
    23,
    "the outer city. Things never got to us. Lots happened in Port-au-Prince."
  ],
  [
    23,
    27,
    "But we didn't have phones at time so we didn't know."
  ],
  [
    27,
    30,
    "But now you see people with phones"
  ],
  [
    30,
    32,
    "You can take a photo.\nYou can go far."
  ],
  [
    32,
    36,
    "You can take your phone and see everything."
  ],
  [
    36,
    38,
    "But we didn't have that at the time."
  ],
  [
    38,
    39,
    "And it is what I am good at."
  ],
  [
    39,
    40,
    "I am happy to be here."
  ],
  [
    40,
    41.256,
    "I'm not going to say anything else."
  ]
];
  const audio = document.getElementById('wedding-audio');
  const panel = document.getElementById('wedding-caption');
  const button = document.querySelector('[aria-controls="wedding-caption"]');
  const note = document.getElementById('wedding-caption-note');
  const Cue = window.VTTCue;
  let track;
  if (Cue && audio.addTextTrack) {
    track = audio.addTextTrack('captions', 'English', 'en');
    track.mode = 'hidden';
    cues.forEach(([start, end, text]) => track.addCue(new Cue(start, end, text)));
    track.addEventListener('cuechange', update);
  }
  function update() {
    const time = audio.currentTime;
    const active = cues.filter(([start, end]) => time >= start && time < end);
    panel.textContent = active.map(cue => cue[2]).join('\n') || (audio.ended ? 'End of translated excerpt.' : '');
  }
  button.dataset.timed = 'true';
  button.textContent = 'Hide English captions';
  note.textContent = 'English captions · translated from Haitian Creole';
  ['timeupdate', 'seeked', 'loadedmetadata', 'ended'].forEach(event => audio.addEventListener(event, update));
  update();
})();
