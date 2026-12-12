const Sound={ctx:null,vol:.6,music:.25,
init(){if(this.ctx)return this.ctx.resume();const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.ctx=new C();
 const make=(type,f)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.value=0;o.connect(g).connect(c.destination);o.start();return{o,g}};
 this.eng=make('sawtooth',50);this.pads=[220,277,330].map(f=>make('sine',f));
 const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;f.frequency.value=900;g.gain.value=0;s.connect(f).connect(g).connect(c.destination);s.start();this.wind=g},
update(on,thr,speed,rain,menu){if(!this.ctx)return;this.eng.o.frequency.value=45+thr*110;this.eng.g.gain.value=on?this.vol*(.03+thr*.06):0;this.wind.gain.value=this.vol*(Math.min(speed/250,1)*.12+(rain?.12:0));this.pads.forEach(p=>p.g.gain.value=menu?this.music*.05:0)},
beep(f=600,t=.1){if(!this.ctx)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.value=this.vol*.15;o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+t)},
say(t){if(window.speechSynthesis&&this.vol){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.volume=this.vol;speechSynthesis.speak(u)}}};
