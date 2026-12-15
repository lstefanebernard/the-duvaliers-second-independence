/* Use verified WebVTT files only; never derive timestamps from quote lengths. */
(() => {
  document.querySelectorAll('.caption-toggle').forEach(button => {
    button.addEventListener('click', () => {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      panel.hidden = !panel.hidden;
      button.setAttribute('aria-expanded', String(!panel.hidden));
      button.textContent = (panel.hidden ? 'Show' : 'Hide') + ' English ' + (button.dataset.timed ? 'captions' : 'excerpt');
    });
  });
  const recordings = [...document.querySelectorAll('audio')];
  recordings.forEach(recording => {
    recording.addEventListener('play', () => recordings.forEach(other => { if (other !== recording) other.pause(); }));
    const status = recording.closest('.interview-container')?.querySelector('.audio-status');
    recording.addEventListener('error', () => { if (status) status.textContent = 'The recording could not load. Please check the audio file or try again.'; });
    recording.addEventListener('playing', () => { if (status) status.textContent = ''; });
  });
  // Add <track kind="captions" srclang="en" src="captions/FILE.en.vtt"> to either audio
  // once the corresponding translation and timings have been supplied and verified.
  [['archive-audio', 'radio-caption', 'interview-caption-note'], ['wedding-audio', 'wedding-caption', 'wedding-caption-note']].forEach(([audioId, panelId, noteId]) => {
    const recording = document.getElementById(audioId);
    const trackElement = recording.querySelector('track[srclang="en"]');
    if (!trackElement) return;
    const panel = document.getElementById(panelId);
    const note = document.getElementById(noteId);
    const track = trackElement.track;
    const fallback = panel.textContent;
    track.mode = 'hidden';
    trackElement.addEventListener('load', () => {
      note.textContent = 'English captions';
      const button = document.querySelector('[aria-controls="' + panelId + '"]');
      if (button) { button.dataset.timed = 'true'; button.textContent = (panel.hidden ? 'Show' : 'Hide') + ' English captions'; }
      else panel.hidden = false;
      update();
    });
    trackElement.addEventListener('error', () => { panel.textContent = fallback; note.textContent = 'Timed captions unavailable; selected English excerpts remain available.'; });
    function update() { panel.textContent = [...(track.activeCues || [])].map(cue => cue.text).join('\n') || '…'; }
    track.addEventListener('cuechange', update);
  });
})();

/* One controller keeps every archive radio consistent. */
(() => {
  const definitions = [
    ['flag-audio', 'flag-play', 'flag-progress', 'flag-time', 'flag-waves', 'flag-status'],
    ['archive-audio', 'radio-play', 'radio-progress', 'radio-time', 'radio-waves', 'interview-playback-status'],
    ['wedding-audio', 'wedding-play', 'wedding-progress', 'wedding-time', 'wedding-waves', 'wedding-playback-status'],
    ['madame-jan-audio', 'madame-jan-play', 'madame-jan-progress', 'madame-jan-time', 'madame-jan-waves', 'madame-jan-status'],
    ['marie-florence-long-audio', 'marie-florence-long-play', 'marie-florence-long-progress', 'marie-florence-long-time', 'marie-florence-long-waves', 'marie-florence-long-status'],
    ['february-audio', 'february-play', 'february-progress', 'february-time', 'february-waves', 'february-playback-status']
  ];
  const format = seconds => String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  definitions.forEach(ids => {
    const [audio, button, progress, time, waves, status] = ids.map(id => document.getElementById(id));
    const radio = audio.closest('.vintage-radio');
    const startAt = Number(audio.dataset.startAt || 0);
    if (startAt) {
      const beginAtIntroduction = () => { if (audio.currentTime < .1) audio.currentTime = startAt; };
      audio.addEventListener('loadedmetadata', beginAtIntroduction, {once: true});
      audio.addEventListener('play', beginAtIntroduction);
      if (audio.readyState >= 1) beginAtIntroduction();
    }

    for (let i = 0; i < 25; i++) {
      const bar = document.createElement('span');
      bar.style.animationDelay = (i * .07) + 's';
      waves.appendChild(bar);
    }
    waves.setAttribute('aria-hidden', 'true');
    function update() {
      const playing = !audio.paused && !audio.ended;
      radio.classList.toggle('playing', playing);
      button.textContent = playing ? 'Ⅱ PAUSE RECORDING' : '▶ PLAY RECORDING';
      button.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + audio.getAttribute('aria-label'));
      time.textContent = format(audio.currentTime);
      progress.value = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.currentTime / audio.duration * 100 : 0;
      progress.setAttribute('aria-valuetext', format(audio.currentTime));
    }
    button.addEventListener('click', async () => {
      // A manual pause also turns off scroll playback, so scrolling cannot undo it.
      document.dispatchEvent(new CustomEvent('manual-audio-control'));
      if (!audio.paused) audio.pause();
      else {
        try { await audio.play(); status.textContent = ''; }
        catch (error) { status.textContent = 'Playback could not start. Try the original recording link.'; }
      }
    });
    progress.addEventListener('input', () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = Number(progress.value) / 100 * audio.duration;
      update();
    });
    ['play','pause','ended','timeupdate','loadedmetadata'].forEach(event => audio.addEventListener(event, update));
    radio.classList.add('radio-enhanced');
    update();
  });
})();

/* Scroll scenes, an optional radio introduction, and cancellable chapter bridges. */
(() => {
  const chapters = [
    ['voices','archive-audio'], ['marie-florence-long','marie-florence-long-audio'],
    ['wedding','wedding-audio'], ['madame-jan','madame-jan-audio'], ['flag-context','flag-audio'], ['february','february-audio']
  ].map(([section,audio])=>({section:document.getElementById(section),audio:document.getElementById(audio)}));
  const recordings=[...document.querySelectorAll('audio')];
  const radio=document.getElementById('journey-radio-audio');
  const toggle=document.getElementById('scroll-audio-toggle');
  const status=document.getElementById('scroll-audio-status');
  const skip=document.getElementById('radio-interlude-skip');
  const radioStatus=document.getElementById('radio-interlude-status');
  const steps=[...document.querySelectorAll('.city-sequence .scene-step')];
  const layers=[...document.querySelectorAll('.city-backdrop .backdrop-image')];
  let enabled=false, active=null, key='', queued=false, token=0, interlude=null, previous=null, bridgeIndex=0;
  function stopRadio(){interlude=null;radio.pause();radio.volume=1;skip.hidden=true;radioStatus.textContent='';}
  function enable(value){enabled=value;token++;toggle.setAttribute('aria-pressed',String(value));toggle.textContent=value?'Turn off scroll audio':'Enable scroll audio';status.textContent='';if(!value)stopRadio();}
  function pauseAll(){recordings.forEach(a=>a.pause());}
  async function speak(){
    if(!enabled || !active || interlude)return;
    const target=active.audio, request=++token;
    recordings.forEach(a=>{if(a!==target)a.pause();});
    if(!target.paused || target.ended)return;
    try{await target.play();if(request!==token && (!enabled || active?.audio!==target))target.pause();}
    catch(e){if(request===token){enable(false);status.textContent='Use the radio play button to begin listening.';}}
  }
  function finishRadio(){if(!interlude)return;stopRadio();token++;previous=active?.audio||previous;speak();}
  async function playRadio(start,end,intro=false){
    stopRadio();pauseAll();const request=++token;
    interlude={start,end,intro};skip.hidden=false;radioStatus.textContent=intro?'Archival radio opening · 00:00–00:45':'Radio interlude';
    radio.currentTime=start;radio.volume=.01;
    try{await radio.play();if(request!==token && !interlude)radio.pause();}
    catch(e){if(request===token){stopRadio();enable(false);status.textContent='Playback could not start. Use a radio play button.';}}
  }
  radio.addEventListener('timeupdate',()=>{
    if(!interlude)return;
    const {start,end}=interlude,t=radio.currentTime;
    if(t>=end-.04){finishRadio();return;}
    radio.volume=Math.max(.01,Math.min(.65,(t-start)/.4*.65,(end-t)/.7*.65));
  });
  radio.addEventListener('ended',finishRadio);
  radio.addEventListener('error',()=>{if(interlude){stopRadio();status.textContent='Radio opening unavailable; continuing with the interview.';speak();}});
  skip.addEventListener('click',finishRadio);
  function update(){
    queued=false;const line=window.innerHeight*.55;let scene='city';
    steps.forEach(step=>{if(step.getBoundingClientRect().top<=line)scene=step.dataset.scene;});
    layers.forEach(layer=>layer.classList.toggle('is-active',layer.dataset.scene===scene));
    active=chapters.find(chapter=>{const rect=chapter.section.getBoundingClientRect();return rect.top<=line && rect.bottom>line;})||null;
    const nextKey=active?.section.id||'';
    if(nextKey===key)return;
    key=nextKey;
    if(!enabled)return;
    if(interlude?.intro)return; // Finish the opening; keep the latest destination.
    if(!active){token++;stopRadio();chapters.forEach(c=>c.audio.pause());return;}
    if(interlude){previous=active.audio;return;} // Rapid scrolling changes destination, not the bridge.
    const changed=previous && previous!==active.audio;
    previous=active.audio;
    if(changed){const starts=[4,18,32];const start=starts[bridgeIndex++%starts.length];playRadio(start,start+4);}
    else speak();
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(update);}}
  toggle.addEventListener('click',()=>{
    const value=!enabled;enable(value);
    if(value){update();previous=active?.audio||null;speak();}else pauseAll();
  });
  function begin(){
    document.dispatchEvent(new CustomEvent('manual-audio-control'));
    // Establish the destination while disabled so an interview cannot precede the opening.
    update();enable(true);previous=active?.audio||null;playRadio(0,45,true);
  }
  document.getElementById('enter-button').addEventListener('click',begin);
  document.getElementById('radio-intro-replay').addEventListener('click',begin);
  document.addEventListener('manual-audio-control',()=>{enable(false);previous=null;});
  recordings.filter(a=>a!==radio).forEach(audio=>audio.addEventListener('play',()=>{
    if(interlude){enable(false);previous=null;}
  }));
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){enable(false);pauseAll();}});
  document.documentElement.classList.add('scroll-ready');update();
})();
