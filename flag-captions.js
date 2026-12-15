/* Supplied timestamps, kept on the original recording's clock. */
(() => {
 const cues = [[135, 137, "We will now talk history."], [137, 150, "So look, the black and red flag there, it's this flag who unveiled victory November 18, 1803. It's the flag of unity, it's the flag"], [150, 180, "that we marched with was leading to independence there. And in 1807, after Dessalines's death, during the civil war, it was possible to say that the men from the West, Pétion’s men, committed a sacrilege by removing the black part of the Dessalines flag, a victorious conquest flag of 1804, which had been replaced"], [180, 181, "by blue."]];
 const audio=document.getElementById('flag-audio');
 const panel=document.getElementById('flag-caption');
 const transcript=document.getElementById('flag-transcript');
 for(const [s,e,text] of cues){const p=document.createElement('p');p.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')+' — '+text;transcript.appendChild(p);}
 function update(){panel.textContent=cues.filter(([s,e])=>audio.currentTime>=s&&audio.currentTime<e).map(c=>c[2]).join('\n')||(audio.currentTime>=181?'The draft translation from 03:01 continues below under “Read the supplied flag translation.”':'English captions begin at 02:15.');}
 ['timeupdate','loadedmetadata','seeked'].forEach(event=>audio.addEventListener(event,update));update();
})();
