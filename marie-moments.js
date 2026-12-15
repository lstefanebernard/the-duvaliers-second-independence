/* Selected translations supplied/reviewed by the interviewer.
   Embedded cues keep double-click/file:// playback working without a server. */
(() => {
  'use strict';
  const cues = [[23.37, 25.77, "My name is Marie Florence Joacinthe."], [25.77, 28.31, "And I'm here to answer a few questions"], [33.37, 36.81, "I'm ready to answer a few questions."], [40.65, 41.99, "I'm from Haiti."], [44.29, 47.11, "Port-au-Prince is where I was born and where I grew up."], [57.23, 58.77, "Yes, I recognize this picture."], [59.11, 66.03, "This is a picture of the wedding\nof President Jean-Claude Duvalier."], [66.21, 69.49, "This is his wife,\nsitting next to his mother."], [70.45, 71.73, "This is a picture of the wedding."], [72.99, 76.47, "This is his wife, and this is his mother."], [76.89, 79.65, "The mother of Jean-Claude Duvalier."], [80.01, 81.69, "So, President Duvalier."], [88.31, 91.27, "It was a very solemn moment."], [91.95, 93.28999999999999, "There was a lot of activity."], [93.72999999999999, 96.27000000000001, "It was held in a big church, in"], [96.27000000000001, 97.77000000000001, "the Cathedral of Port-au-Prince."], [98.31, 102.15, "It was a really big church."], [102.85, 105.55, "And on that day, it was an extraordinary"], [105.55, 105.65, "day."], [105.65, 105.91, "It was an extraordinary day."], [106.09, 108.47, "They did all sorts of beautiful things."], [108.67, 111.71000000000001, "Beautiful decorations, beautiful entrances."], [112.25, 114.95, "It was really extraordinary."], [115.35, 119.49000000000001, "All the cabinet members,\nthe whole presidential cabinet, and so on."], [119.87, 123.27, "And all the bourgeoisie of Port-au-Prince."], [123.67, 124.51, "All of them were there."], [124.57, 126.41, "It was an extraordinary day."], [126.71, 127.669, "It was an unforgettable moment."], [145.05, 149.99, "Everyone watched it on TV."], [150.23, 151.95, "They were able to follow the event."], [207.91, 213.63, "I also remember that this was\nMichèle Bennett’s second marriage."], [213.93, 215.29, "Because she was already married."], [216.79, 218.23, "Yes, she was already married."], [218.69, 221.45, "Her marriage to the president\nwas her second marriage."], [221.67000000000002, 224.57, "People were criticizing her."], [224.65, 226.32999999999998, "People were talking bad about her."], [226.37, 228.15, "People were saying, “Leave her alone.”"], [228.85, 229.97, "Leave her alone."], [230.51, 233.75, "But her marriage to the president\nwas her second marriage."], [233.77, 235.97, "Her marriage to the president\nwas her second marriage."], [434.99, 437.01, "The people came after Jean-Claude."], [437.35, 439.03, "And they asked him to leave the country."], [439.29, 440.69, "That's why they left the country."], [469.61, 472.65, "The people came after Jean-Claude."], [482.01, 483.91, "The way people are."], [484.41, 487.29, "But if we talk about dictators."], [489.61, 490.01, "For example."], [490.13, 491.07, "We understand."], [492.87, 494.07, "Vladimir Putin."], [494.91, 495.41, "We understand."], [496.81, 498.09, "President of China."], [498.35, 499.01, "People of the country."], [499.21, 499.89, "We understand."], [502.61, 503.13, "As an example."], [503.55, 504.13, "He is a dictator."], [504.61, 505.71, "He is the only president."], [505.71, 507.33, "He has been in power for years."], [508.21, 509.75, "There are even people who propose elections."], [510.01, 510.63, "But they don't do it for real."], [511.27, 513.35, "Because the way they do the elections."], [513.97, 514.71, "It's a..."], [514.71, 518.53, "They don't think about such things."], [518.669, 519.45, "They don't say anything."], [519.65, 521.549, "They don't have a free choice."], [521.97, 523.85, "Here or there."], [524.21, 525.07, "Vote in my name."], [525.07, 526.03, "Vote for my name."], [526.77, 528.31, "It's a democratic country."], [529.83, 530.87, "But it's a country."], [531.23, 533.79, "It's a dictatorial country."], [533.79, 534.43, "For example."], [534.71, 536.15, "In 1986."], [536.23, 537.81, "The dictators were overthrown."], [538.95, 540.17, "They made big demonstrations."], [540.35, 541.15, "They went to France."], [541.99, 543.95, "And they killed all the Macoutes."]];
  const marie = document.getElementById('marie-florence-long-audio');
  const panel = document.getElementById('marie-long-caption');
  const transcript = document.getElementById('marie-selected-transcript');
  const buttons = [...document.querySelectorAll('.moment-button')];
  let selection = null, generation = 0;
  const format = t => `${String(Math.floor(t / 60)).padStart(2,'0')}:${String(Math.floor(t % 60)).padStart(2,'0')}`;
  for (const [start, end, text] of cues) {
    const p = document.createElement('p');
    const stamp = document.createElement('strong');
    stamp.textContent = `${format(start)}–${format(end)} · `;
    p.append(stamp, document.createTextNode(text));
    transcript.appendChild(p);
  }
  function updateCaption() {
    panel.textContent = cues.filter(([start,end]) => marie.currentTime >= start && marie.currentTime < end).map(c=>c[2]).join('\n');
  }
  ['timeupdate','seeked','loadedmetadata'].forEach(event => marie.addEventListener(event, updateCaption));
  function clearSelection() {
    generation++;
    selection = null;
    buttons.forEach(button => button.setAttribute('aria-pressed','false'));
  }
  document.addEventListener('manual-audio-control',clearSelection);
  document.querySelectorAll('audio').forEach(audio => {
    audio.addEventListener('timeupdate', () => {
      if (selection?.audio === audio && audio.currentTime >= selection.end) {
        audio.pause();
        clearSelection();
      }
    });
    audio.addEventListener('seeking', () => {
      if (selection?.audio === audio && (audio.currentTime < selection.start - .1 || audio.currentTime > selection.end + .1)) clearSelection();
    });
    audio.addEventListener('play', () => {
      if (selection && selection.audio !== audio) clearSelection();
    });
  });
  document.querySelectorAll('.radio-progress').forEach(input => input.addEventListener('input', clearSelection));
  buttons.forEach(button => {
    button.setAttribute('aria-pressed','false');
    button.addEventListener('click', async () => {
      const audio = document.getElementById(button.dataset.recording);
      const start = Number(button.dataset.start), end = Number(button.dataset.end);
      if (selection?.button === button && !audio.paused) {
        audio.pause(); clearSelection(); return;
      }
      document.dispatchEvent(new CustomEvent('manual-audio-control'));
      document.querySelectorAll('audio').forEach(other => { if (other !== audio) other.pause(); });
      const request = ++generation;
      selection = {audio, start, end, button};
      button.setAttribute('aria-pressed','true');
      const status = audio.closest('.interview-container').querySelector('.audio-status');
      try {
        audio.currentTime = start;
        await audio.play();
        if (request !== generation) {
          if (!selection || selection.audio !== audio) audio.pause();
          return;
        }
        status.textContent = `Selected passage · ${format(start)}–${format(end)}`;
        if (button.dataset.target) {
          const target = document.getElementById(button.dataset.target);
          target?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'});
        }
      } catch (error) {
        if (request === generation) {
          clearSelection();
          status.textContent = 'Playback could not start. Use the radio play button or open the original recording.';
        }
      }
    });
  });
  updateCaption();
})();
