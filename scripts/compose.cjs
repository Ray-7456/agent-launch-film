// Sound Design Lab. CPU-only sampler, with no network or npm dependencies.
// Read a validated scoring job on stdin and write two independent PCM stems.
'use strict';
const fs = require('node:fs'), path = require('node:path');
const {plan, duration, frames} = JSON.parse(fs.readFileSync(0,'utf8'));
const opt = plan.soundtrack, R = 32000;
if (!(duration > 0 && duration <= 180)) throw Error('Score one cut of up to 180 seconds at a time');
const size = Math.round(R*duration);
const bank = path.join(__dirname,'../assets/sound/kit');
const instruments = JSON.parse(fs.readFileSync(path.join(bank,'instruments.json'),'utf8'));
const catalog = Object.keys(instruments);
const samples = new Map();
function pcm(key) {
  if (!samples.has(key)) {
    const wav = path.join(bank,key+'.wav');
    let raw;
    if(fs.existsSync(wav)){
      const b = fs.readFileSync(wav);
      if(b.toString('ascii',36,40)!=='data'||b.readUInt32LE(24)!==R||b.readUInt16LE(34)!==16)
        throw Error('Unexpected kit format: '+key);
      raw = b.subarray(44);
    }else{
      // SkillHub distributes the same samples in lossless ALAC containers.
      raw = require('node:child_process').execFileSync('ffmpeg',[
        '-v','error','-nostdin','-i',path.join(bank,key+'.m4a'),
        '-ar',String(R),'-ac','1','-f','s16le','-'
      ],{windowsHide:true});
    }
    samples.set(key,Float32Array.from(new Int16Array(raw.buffer,raw.byteOffset,raw.length/2),n=>n/32768));
  }
  return samples.get(key);
}
const clamp=n=>Math.min(1,Math.max(0,n));
const sampleIndex=(t)=>Math.round(t*R);
let state=2166136261;
for(const c of JSON.stringify([plan.subject,plan.kind,opt.seed??0])){
  state=Math.imul(state^c.codePointAt(0),16777619)>>>0;
}
const seed=state;
const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
const select=a=>a[Math.floor(random()*a.length)];
const style=opt.style||'pulse', soft=style==='intimate', drive=style==='drive';
const target=soft?78:drive?128:116;
const cuts=plan.scenes.map((s,i)=>i?plan.scenes[i-1].end:0);
function penalty(bpm){
  const loss=cuts.slice(1).reduce((v,t)=>{
    const beats=bpm*t/60;
    return v+Math.abs(beats-Math.round(beats))+.21*Math.abs(beats-2*Math.round(beats/2));
  },0);
  return loss/Math.max(1,cuts.length-1)+.035*((target-bpm)/6)**2;
}
const bpm=opt.bpm||Array.from({length:19},(_,i)=>target-9+i).sort((a,b)=>penalty(a)-penalty(b))[0];
if(!Number.isInteger(bpm)||bpm<60||bpm>160)throw Error("Invalid BPM");
const beat=60/bpm, bar=beat*4;
const music=new Float32Array(size*2), effects=new Float32Array(size*2);
const cues=[], gestures=[];
const panL=p=>Math.sqrt(1-p),panR=p=>Math.sqrt(1+p);
function hit(bus,key,at,speed,len,vol,pan=0,attack=.001,release=.16,reverse=false){
  const buf=pcm(key),start=sampleIndex(at),count=Math.min(sampleIndex(len),Math.floor((buf.length-2)/speed));
  const l=panL(pan)*vol, r=panR(pan)*vol;
  const fade=Math.min(R*release,count*.6);
  for(let i=Math.max(0,-start);i<count&&start+i<size;i++){
    const j=reverse?(count-i-1)*speed:i*speed, n=Math.floor(j);
    const v=(buf[n]+(buf[n+1]-buf[n])*(j-n))*Math.min(1,i/(R*attack),(count-i)/fade);
    const k=(start+i)*2;bus[k]+=l*v;bus[k+1]+=r*v;
  }
}
function note(group,at,key,len,vol,pan=0) {
  const keys=catalog.filter(k=>k.startsWith(group));
  const pitch=k=>instruments[k].pitch;
  const closest=keys.sort((a,b)=>Math.abs(pitch(a)-key)-Math.abs(pitch(b)-key))[0];
  const speed=2**((key-pitch(closest)+.024*(random()-.5))/12);
  const bowed=group==='bow';
  hit(music,closest,at+.009*(random()-.5),speed,len,vol*(.89+.18*random()),pan,
      bowed?.24:.001,bowed?.54:.17);
}
// A warm bass layer under the plucked strings. Phase and envelope restart at each hit.
function bass(t,midi,len,gain) {
  const hz=440*2**((midi-69)/12), start=sampleIndex(t);
  for(let i=0;i<sampleIndex(len)&&start+i<size;i++){
    const u=i/R, a=u*hz*2*Math.PI, env=clamp(u/.012)*clamp((len-u)/.115)*Math.exp(-u*.75);
    const v=gain*env*(Math.sin(a)+.23*Math.sin(a*2)+.11*Math.sin(a*3));
    music[2*(start+i)]+=v;music[2*(start+i)+1]+=v;
  }
}
const key=select([36,38,41,43]);
const chords=[[0,[4,7,11,14]],[7,[0,2,7,11]],[9,[0,4,7,12]],[5,[0,4,9,12]],[2,[0,5,9,16]]];
const progression=select(soft?[[0,3,4,1],[3,0,1,2]]:[[3,1,2,0],[2,3,0,1],[0,1,2,3]]);
const pattern=select([[0,2,1,3,2,1,0,2],[1,3,2,0,1,2,3,2],[2,1,3,1,0,2,1,3]]);
const startOf=t=>Math.max(0,cuts.findLastIndex(v=>v<=t));
const ending=plan.scenes.at(-1).design==='wordmark'&&cuts.at(-1)>0?
  cuts.at(-1):Math.max(duration*.66,duration-1.75);
function energy(i){
  const s=plan.scenes[i];
  const e=s.design==='roster'?.37:s.visual==='chart'||s.design==='sculpt'?.94:i===0?.48:.72;
  return Math.min(1,e+.13*(frames[i]?.motion||0)+.08*((frames[i]?.light??.5)-.5));
}
for(let n=0;n*bar<ending-.18;n++){
  const t=n*bar, [root,chord]=chords[progression[n%4]];
  const e=energy(startOf(t+.08)), bright=(frames[startOf(t)]?.light??.5)>.53;
  cues.push({at:+t.toFixed(4),root:key+root,energy:+e.toFixed(3)});
  const left=ending-t;
  const low=key+root-(key+root>46?12:0);
  if(drive){
    // Dry, syncopated cello underneath a widening swell. Leave a breath before the title.
    const stride = n%2 ? [0,2,3,6,7,10,12,14] : [0,3,6,8,11,14];
    for(const [j,k] of stride.entries()){
      const at=t+k*beat/4;
      if(at>ending-.21) break;
      const accent=k%8===0||k===6;
      const pitch=j%3===0?low:key+chord[(n+j)%3]+12;
      note('cello',at,pitch,beat*(accent?1.2:.64),accent?.51:.30,Math.sin(j*4)*.32);
      if(accent){
        bass(at,low,Math.min(.58,ending-at),.29);
        hit(music,'kick',at,.97,.46,.59);
      }else if(e>.55){
        hit(music,'rim',at,bright?1.3:.78,.15,.13,.42);
      }
    }
    hit(music,'bowD2',t,2**((key+19-50)/12),Math.min(bar,left),.29,-.19,.2,.15,true);
    if(n%2)hit(music,'rise',t,.94,Math.min(bar,left),.17,.15,.21,.12);
    continue;
  }
  chord.slice(0,3).forEach((p,j)=>{
    note('bow',t+j*.034,key+12+p,Math.min(bar+.58,left+.28),soft?.153:.103,(j-1)*.45);
    note('harp',t+.03*j,key+12+p,Math.min(bar*1.28,left+.23),.175,(1-j)*.31);
  });
  note('cello',t,low,Math.min(bar*.74,left+.1),.38);
  bass(t,low,Math.min(beat*(soft?3.4:1.38),left+.04),soft?.089:.208);
  if(!soft&&left>beat*2.8)bass(t+beat*2.5,low,Math.min(beat*1.37,left-beat*2.5),.15);
  for(let k=0;k<8;k++){
    const a=t+beat*(k*.5+(k%2?.017:0));
    if(a>=ending-.24)break;
    const level=energy(startOf(a+.05));
    const p=chord[pattern[(k+(n%2)*2)%8]];
    const phrase=soft?[0,5]:level<.53?[0,6]:n%4===3?[0,1,3]:n%2?[0,3,5,6]:[0,3,6];
    if(phrase.includes(k)){
      const pitch=key+24+p-((p>=11&&key>=41)?12:0);
      note(soft||bright?'harp':'wood',a,pitch,soft?1.8:1.12,(k===0?.19:.135)*(bright||soft?1:.85),Math.sin(k+n)*.32);
      if(level>.62&&n%2)note('harp',a+beat*.75,pitch,1.2,.065,-.4);
    }
    if(!soft && (k===0||level>.54&&k%2===0)){
      hit(music,'kick',a-.018,1.17,.37,k===0?.54:.37,0,.001,.15);
    }
    if(!soft&&level>.59&&k%4===2) {
      hit(music,'tap',a+.006,.92,.26,.134,.15);
      hit(music,'rim',a+.013,1.07,.25,.077,-.16);
    }
    if(level>.54&&k%2)hit(music,'shake',a-.064,.98+random()*.22,.235,soft?.026:.05,.26,.017,.082);
    if(level>.84&&k%2===1)note('cello',a,low+12,.29,.13,-.25);
  }
}
// Frame-aligned foley follows the visual edit, not an unrelated click loop.
cuts.forEach((t,i)=>{
  const s=plan.scenes[i], gap=s.end-t, luminance=frames[i]?.light??.5;
  const gain=.19+Math.min(.27,frames[i]?.motion||0);
  const event=(key,when,rate,length,v,rev=false)=>{
    if(when<0 || when>=s.end || when>=duration)return;
    hit(effects,key,when,rate,length,v,(random()-.5)*.55,.003,.11,rev);
    gestures.push({at:+when.toFixed(3),sample:key,rate:+rate.toFixed(3),reverse:rev});
  };
  if(i&&t-cuts[i-1]>.95&&(s.design==='wordmark'||s.design==='sculpt'||s.wipe)){
    event('shake',t-.45,.51,.46,gain*.48,true);
  }
  if(s.visual==='chart'){
    event('rim',t+.16,1.05,.24,.21);
    if(gap>2.3)event('woodC4',t+1.72,2**((key+31-72)/12),.56,.21);
  } else if(s.design==='roster'){
    (s.rows||[]).forEach((_,j)=>event('rim',t+.16+j*.21,1+.06*j,.13,.12));
  } else if(s.design==='sculpt'||s.design==='wordmark'){
    event('kick',Math.max(0,t-.02),.86,.72,.65);
  } else if(i&&gap>1&&(s.wipe||frames[i]?.motion>.12||i%3===1))event('tap',t+.028,1.08+luminance*.27,.32,gain*.55);
});
const tail=duration-ending;
if(drive){
  hit(music,'bell',ending,.63,tail,.10,.12);
  note('cello',ending+.032,key+12,tail,.45,.12);
  [0,7,14].forEach((p,j)=>note('bow',ending+j*.04,key+12+p,tail,.21,(j-1)*.42));
} else [0,7,14,16].forEach((n,j)=>note('harp',ending+j*Math.min(.114,tail*.09),key+24+n,tail,.30,(j-1.5)*.25));
note('cello',ending,key,tail,.39);
bass(ending,key,Math.min(tail,1.55),.16);
if(!drive)[4,7,11].forEach((n,i)=>note('bow',ending+i*.044,key+12+n,tail*.91,.135,i*.32-.32));

function save(bus,name){
  const delay1=sampleIndex(.227)*2,delay2=sampleIndex(.337)*2;
  let peak=.0001;
  for(let i=0;i<size*2;i++){
    if(i>delay1)bus[i]+=bus[(i-delay1)^1]*.117;
    if(i>delay2)bus[i]+=bus[i-delay2]*.091;
    bus[i]*=Math.min(1,i/(.009*2*R),(size*2-i)/(2*R*Math.min(.7,duration*.18)));
    peak=Math.max(peak,Math.abs(bus[i]));
  }
  const b=Buffer.alloc(44+size*4);
  b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);
  b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);b.writeUInt32LE(R,24);b.writeUInt32LE(R*4,28);
  b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(b.length-44,40);
  for(let i=0;i<bus.length;i++)b.writeInt16LE(Math.round(29000*Math.tanh(1.24*bus[i]/peak)),44+2*i);
  fs.writeFileSync(name,b,{flag:'wx'});
}
save(music,'composition.wav');
if(gestures.length)save(effects,'gestures.wav');
console.log(JSON.stringify({style,seed,bpm,key,ending,frames,cues,gestures}));
