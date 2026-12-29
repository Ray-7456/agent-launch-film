import React from 'react';
import {AbsoluteFill,Img,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';

// The frame is the only clock. This baseline needs neither WebGL nor a network.
const ease=p=>1-(1-Math.min(1,Math.max(0,p)))**4;
const range=n=>Array.from({length:n},(_,i)=>i);
const at=(left,top,width,height)=>({position:'absolute',left,top,width,height});
function Field({mode,t,accent,fg}) {
 const orbit=mode==="sculpt";
 return <svg width="100%" height="100%" viewBox="0 0 800 800" style={{overflow:'visible'}}>
 {range(62).map(i=>{
   const a=i/61,b=t*.68+a*3.8;
   if(!orbit){
     const y=100+a*600,dx=105*Math.cos(b),dy=160*Math.sin(b*.78);
     return <path key={i} fill="none" stroke={i%9?accent:fg} opacity={.27+.65*a}
       strokeWidth={i%9?1.6:3} d={`M-380 ${y+dy} C100 ${y+dy} ${104+dx} ${780-y} 362 400 S740 ${y-180} 1130 ${y+dx}`}/>
   }
   const u=50+100*a+23*Math.sin(t*.75),v=78+58*Math.sin(a*4+t*.63);
   return <ellipse key={i} cx={388+65*Math.sin(b)} cy={214+370*a} rx={235+55*Math.cos(b)} ry={v}
      fill="none" stroke={i%6?accent:fg} strokeWidth={i%6?2:3} transform={`rotate(${u} ${388+65*Math.sin(b)} ${214+370*a})`}/>;
 })}
 </svg>
}
function Data({s,t,accent,fg,base}) {
 const max=Math.max(1e-8,...s.chart.map(r=>r.value)),n=s.chart.length;
 const p=ease((t-.18)/1.85),total=s.chart.reduce((a,b)=>a+b.value,0);
 if(s.design==="ring"){
   let sum=0;
   return <svg viewBox="0 0 720 650" width="100%" height="100%">
    {s.chart.map(({value,label},i)=>{
      const k=value/total,start=sum;sum+=k;
      const color=[accent,fg,s.highlight||'#50a6ff'][i];
      return <g key={i}>
       <circle cx="353" cy="235" r="169" stroke={color} strokeWidth="76" fill="none"
        pathLength="1000" strokeDasharray={Math.max(0,Math.min(k,p-start)*1000-6)+' 1000'}
        transform={'rotate('+(-90+360*start)+' 353 235)'}/>
       <g transform={'translate('+(360-n*113+i*226)+' 523)'} opacity={ease((t-.38-i*.18)/.65)}>
        <rect y="-31" width="15" height="31" fill={color}/>
        <text x="29" fill={fg} fontSize="30">{label}</text>
        <text x="26" y="67" fill={fg} fontSize="52" fontWeight="bold">{value}{s.unit}</text>
       </g>
      </g>})}
    </svg>
 }
 const pts=s.chart.map(({value},i)=>[65+590*i/(n-1),495-362*value/max]);
 const path=pts.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ');
 return <svg viewBox="0 0 720 650" width="100%" height="100%">
   {range(5).map(i=><line key={i} x1={52} x2={666} y1={135+i*90} y2={135+i*90} stroke={fg} opacity=".18"/>)}
   <path d={path} fill="none" stroke={accent} strokeWidth="9" strokeLinejoin="round" pathLength="1" strokeDasharray={p+' 1.1'}/>
   {pts.map(([x,y],i)=><g key={i} opacity={ease((t-.18-i/(n-1)*1.25)/.52)}>
     <circle cx={x} cy={y} r={i===0||i===n-1?13:6} fill={accent} stroke={base} strokeWidth="3"/>
     {(n<=4||i===0||i===n-1)&&<g textAnchor={i===0?'start':i===n-1?'end':'middle'} fill={fg}>
       <text x={x} y={y-32} fontSize="43" fontWeight="bold">{s.chart[i].value}</text>
       <text x={x} y="561" fontSize="33">{s.chart[i].label}</text>
     </g>}
   </g>)}
   <text x="65" y="65" fontSize="27" fill={fg} opacity=".78">{s.unit}</text>
 </svg>;
}
export function Lab({s}){
 const f=useCurrentFrame(),{fps,width,height,durationInFrames}=useVideoConfig(),t=f/fps;
 const wide=width/height>=1.28,w=wide?1600:900,h=w*height/width;
 const [base,fg,accent]=s.palette||['#091c28','#f9f8ef','#a8ffdc'];
 const lines=s.copy.split('\n'),mark=s.design==='wordmark';
 const intro=(a=0)=>ease((t-a)/Math.min(.84,durationInFrames/fps*.46));
 const left=wide?97:64,box=wide?705:770;
 const len=row=>Array.from(row).reduce((n,c)=>n+(/[ -~]/.test(c)?.62:1),0);
 const size=Math.min(mark?113:100,(mark?w*.8:box)/Math.max(...lines.map(len)),h*.29/lines.length);
 const middle=mark?h*.48:wide?h*.49:h*.25;
 const shape=wide?Math.min(h*.86,748):Math.min(h*.49,800);
 const pane=at(wide?w-425-shape/2:(w-shape)/2,(wide?h*.5:h*.675)-shape/2,shape,shape);
 const delta=1-intro(.08);
 return <AbsoluteFill style={{background:base,overflow:'hidden'}}>
  <div style={{...at(0,0,w,h),transformOrigin:'0 0',transform:'scale('+width/w+')',fontFamily:'Arial, Microsoft YaHei, sans-serif',color:fg}}>
  <div style={{...pane,opacity:intro(),maskImage:s.design==="weave"?"linear-gradient(90deg,transparent -2%,black 25%)":undefined,transform:'translateX('+42*delta+'px) scale('+(1-.08*delta)+')'}}>
    {['sculpt','weave'].includes(s.design)&&<Field mode={s.design} t={t} accent={accent} fg={fg}/>}
    {['line','ring'].includes(s.design)&&<Data {...{s,t,accent,fg,base}}/>}
    {s.design==='spotlight'&&<Img src={staticFile(s.media)} style={{width:'100%',height:'100%',objectFit:'contain',transform:'scale('+(1+.06*f/durationInFrames)+')',filter:'drop-shadow(0 23px 30px #0002)'}}/>}
    {s.design==='roster'&&s.rows.map(([name,role],i)=><div key={i} style={{...at(20,shape*.15+shape*.71*i/s.rows.length,shape-40),opacity:intro(.15+i*.21),borderTop:'2px solid '+fg+'55',paddingTop:22,display:'flex',alignItems:'center',gap:30,transform:'translateY('+28*(1-intro(.15+i*.21))+'px)'}}>
     <strong style={{fontSize:44,color:accent,minWidth:165}}>{name}</strong><span style={{fontSize:32}}>{role}</span></div>)}
  </div>
  {mark&&s.media&&<Img src={staticFile(s.media)} style={{...at(w/2-99,h*.14,198,h*.16),objectFit:'contain',opacity:intro()}}/>}
  {s.eyebrow&&<div style={{...at(left,h*.079),fontSize:26,fontWeight:700,letterSpacing:2,opacity:intro()}}>{s.eyebrow}</div>}
  <div style={{...at(mark?0:left,middle-lines.length*size*.61,mark?w:box),textAlign:mark?'center':'left'}}>
   {lines.map((line,i)=><div key={i} style={{overflow:'hidden',height:size*1.23}}><div style={{fontSize:size,lineHeight:1.21,whiteSpace:'nowrap',fontWeight:700,letterSpacing:-size*.034,color:i===1?accent:fg,transform:'translateY('+105*(1-intro(.04+i*.145))+'%)'}}>{line}</div></div>)}
   {s.caption&&<div style={{fontSize:32,lineHeight:1.5,whiteSpace:'pre-line',marginTop:29,opacity:intro(.51)*.87}}>{s.caption}</div>}
  </div>
  {s.wipe && <div style={{...at(0,0,w*1.23,h),background:s.wipe,
     transform:'translateX('+(100-110*Math.max(0,1-(durationInFrames-1-f)/Math.min(13,durationInFrames*.19))**2)+'%)',
     clipPath:'polygon(9% 0, 100% 0, 100% 100%, 0 100%)'}}/>}
  <div style={{...at(left,h*.928,w-2*left,2),background:fg+'21'}}><div style={{height:3,width:100*f/durationInFrames+'%',background:accent}}/></div>
 </div></AbsoluteFill>
}
