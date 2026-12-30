// Local sound bank for source-only distributions. No network, models or MIDI.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const folder = process.argv[2];
const kit = path.join(folder,'kit');
const R = 32000, tau = Math.PI * 2;
let seed = 421;
function noise() {
  seed = (Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/2147483648-1;
}
function write(file,seconds,source) {
  const n = Math.round(R*seconds);
  const values = new Float32Array(n);
  let peak = .001;
  for(let i=0;i<n;i++){
    values[i] = source(i/R)*Math.min(1,i/50,(n-i)/Math.min(n*.24,R*.14));
    peak = Math.max(peak,Math.abs(values[i]));
  }
  const b = Buffer.alloc(44+2*n);
  b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);
  b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(R,24);b.writeUInt32LE(R*2,28);
  b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
  for(let i=0;i<n;i++)b.writeInt16LE(Math.round(29200*values[i]/peak),44+i*2);
  fs.writeFileSync(file,b,{flag:'wx'});
}
// A short filtered excitation with two decaying resonances.
function friction(center,width) {
  let a=0,b=0;
  const high=1-Math.exp(-tau*(center+width)/R),low=1-Math.exp(-tau*center/R);
  return ()=>{const x=noise();a+=(x-a)*high;b+=(x-b)*low;return a-b};
}
function voice(key,pitch) {
  const file=path.join(kit,key+'.wav');
  const rub=friction(680,3400);
  if(pitch==null){
    if(key==='kick')return write(file,.78,t=>Math.exp(-8*t)*Math.sin(tau*(54*t+2.1*(1-Math.exp(-46*t))))+.23*rub()*Math.exp(-90*t));
    if(key==='bell')return write(file,1.85,t=>Math.exp(-2.4*t)*(Math.sin(tau*1344*t)+.44*Math.sin(tau*3080*t)+.24*Math.sin(tau*4258*t)));
    if(key==='rise'||key==='shake'){
      const rise=key==='rise',length=rise?2.1:.51;
      const hiss=friction(3700,5400);
      return write(file,length,t=>(.28*rub()+hiss())*(rise?(t/length)**2:Math.exp(-13*t)*(.74+.25*Math.cos(91*t))));
    }
    const rim=key==='rim';
    return write(file,.39,t=>rub()*Math.exp(-24*t)*(rim?.46:2.2)+Math.exp(-32*t)*
      (Math.sin(tau*t*(rim?702:187))+.44*Math.sin(tau*t*(rim?1090:348))));
  }
  const f=440*2**((pitch-69)/12);
  if(key.startsWith('bow')){
    const detune=[-.0042,.0006,.0038];
    return write(file,3.95,t=>{
      let y=0;
      for(let i=0;i<detune.length;i++){
        const a=tau*f*t*(1+detune[i])+.00065*f*Math.sin(tau*(4.75+i*.25)*t+i)+i;
        for(let j=1;j<=9;j++)y+=Math.sin(j*a+.15*j*j)/(j**1.53);
      }
      return (y*.24+.028*rub())*(1-Math.exp(-13*t))*(.84+.11*Math.sin(4.1*t))*Math.exp(-.17*t);
    });
  }
  const bar=key.startsWith('wood'),bass=key.startsWith('cello');
  const modes=bar?[1,3.998,9.7]:[1,2.0006,3.002,4.007,5.011,6.018];
  return write(file,bar?1.44:2.8,t=>{
    let y=0;
    for(const [i,p] of modes.entries()){
      const a=tau*f*t*p;
      y+=(Math.sin(a)+.36*Math.sin(a*1.0024))*Math.exp(-t*((bar?4.2:bass?3:1.9)+i*2.1))/
         ((i+1)**(bar?2.6:1.46));
    }
    return y+.32*rub()*Math.exp(-135*t);
  });
}
const entries=JSON.parse(fs.readFileSync(path.join(kit,'instruments.json'),'utf8'));
for(const [key,row] of Object.entries(entries)){
  if(!/^[a-zA-Z0-9]+$/.test(key))throw Error('Unexpected instrument name');
  voice(key,row.pitch);
}
for(const [key,len,center,attack,tail] of [
  ['air',1.25,245,.34,.22],['turn',.69,1020,.067,.083],
  ['brush',.47,1460,.036,.069],['land',.93,84,.007,.12]
]){
  const air=friction(center,center*2.5),wind=friction(95,364);
  write(path.join(folder,key+'.wav'),len,t=>{
    const e=t<attack?(t/attack)**1.72:Math.exp(-(t-attack)/tail);
    const body=key==='land'?Math.sin(tau*(66*t+.6*(1-Math.exp(-37*t)))):wind();
    return (air()*(key==='land'?.37:1)+body*.64)*e;
  });
}
