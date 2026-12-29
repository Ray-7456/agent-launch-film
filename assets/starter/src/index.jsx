import {Lab} from "./lab";
import React from "react";
import {AbsoluteFill,Audio,Composition,Img,OffthreadVideo,Sequence,registerRoot,
  staticFile,useCurrentFrame,useVideoConfig} from "remotion";
import plan from "./story.json";

const {width=1920,height=1080,fps=30,scenes}=plan;
const edge=i=>i<0?0:Math.round(scenes[i].end*fps);
const ease=x=>1-(1-Math.min(1,Math.max(0,x)))**3;
const ink="#101c26",cream="#fff4d9",sea="#006956";
function Waves({t}) {
  return <svg viewBox="0 0 1000 600" preserveAspectRatio="none" width="100%" height="100%">
    {Array.from({length:80},(_,i)=>{
      const y=340+i*4-90*ease(t/2), phase=t*1.65-i*.04;
      const d=Array.from({length:101},(_,j)=>{
        const a=Math.sin(j*.082+phase)*63+Math.sin(j*.123-t+phase*.24)*28;
        return (j?"L":"M")+j*10+" "+(y+a);
      }).join(" ");
      return <path key={i} d={d} stroke={i%7===0?cream:"#a7fccb"}
        strokeWidth={i%7===0?1.6:.7} opacity={.85-i*.007} fill="none"/>;
    })}
  </svg>;
}
function Shot({s,offset}) {
  const f=useCurrentFrame(), {durationInFrames:n}=useVideoConfig();
  if(s.design) return <Lab s={s}/>;
  const t=f/fps, enter=ease(f/Math.max(1,Math.min(fps*.55,n*.35)));
  const photo=["photo","footage","ui"].includes(s.visual), chart=s.visual==="chart";
  const size=Math.min(width,height), graphic=s.visual==="graphic";
  const dark=graphic||photo;
  const style={width:"100%",height:"100%",objectFit:s.visual==="ui"?"contain":"cover"};
  const textSize=Math.min(size*(chart ? .068 : .095),width*.84/
    Math.max(1,...(s.copy||"").split("\n").map(row=>Array.from(row).length)));
  return <AbsoluteFill style={{background:graphic?sea:photo?ink:cream,color:dark?cream:ink,
      fontFamily:"Arial, Microsoft YaHei, sans-serif",overflow:"hidden"}}>
    {s.motif==="waves"&&<Waves t={t+offset/fps}/>}
    {s.motif==="orbit"&&<svg width="100%" height="100%" viewBox="0 0 1000 600">
      <g transform={"translate(705 410) rotate("+t*13+")"}>
        {Array.from({length:36},(_,i)=><ellipse key={i} rx={135+2*i} ry={42+25*Math.sin(t+i*.09)}
          transform={"rotate("+i*5+")"} stroke={cream} strokeWidth="1.2" fill="none"/>)}
      </g>
    </svg>}
    {(s.visual==="photo"||s.visual==="ui")&&<Img src={staticFile(s.media)} style={style}/>}
    {s.visual==="footage"&&<OffthreadVideo src={staticFile(s.media)} muted style={style}/>}
    {photo&&s.copy&&<AbsoluteFill style={{background:"linear-gradient(transparent 45%,#000b)"}}/>}
    {s.copy&&<div style={{position:"absolute",left:"8%",top:photo?undefined:chart||graphic?"11%":"45%",
        bottom:photo?"10%":undefined,whiteSpace:"pre-line",fontSize:textSize,fontWeight:700,
        lineHeight:1.12,opacity:enter,transform:"translateY("+(1-enter)*size*.04+"px)"}}>{s.copy}</div>}
    {chart&&<div style={{position:"absolute",left:"8%",right:"8%",top:"29%",bottom:"10%",
          display:"flex",flexDirection:"column",justifyContent:"space-evenly"}}>
      {s.chart.map(({value,label},i)=><div key={i} style={{fontSize:size*.039}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:size*.011}}>
          <span>{label}</span><b>{value} {s.unit}</b></div>
        <div style={{height:size*.024,width:100*value/Math.max(.00001,...s.chart.map(d=>d.value))*
          ease((f-i*n*.035)/Math.max(1,n*.43))+"%",background:sea}}/>
      </div>)}
    </div>}
  </AbsoluteFill>;
}
function Film(){
  return <AbsoluteFill>
    {plan.audio&&<Audio src={staticFile(plan.audio)}/>}
    {scenes.map((s,i)=><Sequence key={i} from={edge(i-1)} durationInFrames={edge(i)-edge(i-1)}>
      <Shot s={s} offset={edge(i-1)}/>
    </Sequence>)}
  </AbsoluteFill>;
}
registerRoot(()=> <Composition id="Film" component={Film} width={width} height={height}
 fps={fps} durationInFrames={edge(scenes.length-1)}/>);
