import React, { useMemo, useState } from "react";
import AnimatedNumber from "../AnimatedNumber";

export type TickDonutDatum = { label: string; value: number; color: string };
type Props = { data: TickDonutDatum[]; size?: number; centerLabel?: string; valueFormatter?: (value:number)=>string; showLegend?: boolean; className?: string };

export default function TickTrailDonut({ data, size=220, centerLabel="TOTAL", valueFormatter=(v)=>Math.round(v).toLocaleString("en-IN"), showLegend=true, className="" }: Props) {
  const [hoveredTick,setHoveredTick] = useState<number|null>(null);
  const [hoveredSlice,setHoveredSlice] = useState<number|null>(null);
  const total = useMemo(()=>data.reduce((sum,item)=>sum+Math.max(0,Number(item.value)||0),0),[data]);
  const ticks = 120;
  const palette = ["#F2C96D", "#D58A42", "#A95F32", "#FFE2A0", "#C49A52", "#E6A86B", "#8F6B3C"];
  const safeData = data.map((item, index) => ({ ...item, color: item.color || palette[index % palette.length] }));
  const cx=size/2, cy=size/2, inner=size*.30, outer=size*.415;
  const segments = useMemo(()=>{
    let cursor=0;
    return safeData.map((item,index)=>{
      const count=total>0?Math.max(0,Number(item.value)||0)/total*ticks:0;
      const segment={start:cursor,end:cursor+count,index};
      cursor+=count;
      return segment;
    });
  },[data,total]);
  const tickSlice = (i:number) => segments.findIndex(s=>i>=s.start&&i<s.end);
  const handleMove=(event:React.PointerEvent<SVGSVGElement>)=>{
    const rect=event.currentTarget.getBoundingClientRect();
    const x=(event.clientX-rect.left)*(size/rect.width)-cx;
    const y=(event.clientY-rect.top)*(size/rect.height)-cy;
    let angle=Math.atan2(y,x)+Math.PI/2;
    if(angle<0) angle+=Math.PI*2;
    const index=Math.round(angle/(Math.PI*2)*ticks)%ticks;
    setHoveredTick(index);
    const slice=tickSlice(index);
    setHoveredSlice(slice>=0?slice:null);
  };
  const displayValue=hoveredSlice>=0&&hoveredSlice!==null?safeData[hoveredSlice]?.value??0:total;
  const displayLabel=hoveredSlice>=0&&hoveredSlice!==null?safeData[hoveredSlice]?.label:centerLabel;
  const displayColor=hoveredSlice>=0&&hoveredSlice!==null?safeData[hoveredSlice]?.color:"#75452F";
  return <div className={`tick-trail-donut ${className}`} style={{width:"100%",display:"flex",flexDirection:"column",alignItems:"center",minWidth:0}}>
    <div style={{position:"relative",width:size,maxWidth:"100%",lineHeight:0}}><svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Donut chart, total ${valueFormatter(total)}`} onPointerMove={handleMove} onPointerLeave={()=>{setHoveredTick(null);setHoveredSlice(null);}} style={{width:size,maxWidth:"100%",height:"auto",overflow:"visible",touchAction:"pan-y"}}>
      <circle cx={cx} cy={cy} r={(inner+outer)/2} fill="none" stroke="var(--donut-track, #EADFD2)" strokeWidth={outer-inner}/>
      {Array.from({length:ticks},(_,i)=>{
        const slice=tickSlice(i);
        if(slice<0)return null;
        const angle=(i/ticks)*Math.PI*2-Math.PI/2;
        const isHot=hoveredTick===i;
        const isNear=hoveredTick!==null&&Math.min((i-hoveredTick+ticks)%ticks,(hoveredTick-i+ticks)%ticks)<=5;
        const fade=hoveredSlice!==null&&slice!==hoveredSlice ? .42 : 1;
        const start=inner-(isHot?3:isNear?1:0);
        const end=outer+(isHot?12:isNear?5:0);
        return <line key={i} x1={cx+Math.cos(angle)*start} y1={cy+Math.sin(angle)*start} x2={cx+Math.cos(angle)*end} y2={cy+Math.sin(angle)*end} stroke={safeData[slice].color} strokeWidth={isHot?4.2:3.15} strokeLinecap="round" opacity={fade} style={{transition:"x1 260ms cubic-bezier(.2,.8,.2,1),y1 260ms cubic-bezier(.2,.8,.2,1),x2 260ms cubic-bezier(.2,.8,.2,1),y2 260ms cubic-bezier(.2,.8,.2,1),opacity 240ms ease,stroke-width 240ms ease",animation:"tickTrailEnter 520ms cubic-bezier(.2,.8,.2,1) both",animationDelay:`${i*1.8}ms`}}/>;
      })}

    </svg><div aria-live="polite" style={{position:"absolute",left:"50%",top:"50%",transform:"translate(-50%,-50%)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",width:"58%",lineHeight:1.15,pointerEvents:"none"}}><strong style={{fontFamily:"Playfair Display,serif",fontSize:size*.112,fontWeight:700,color:displayColor,fontVariantNumeric:"tabular-nums",whiteSpace:"nowrap",transition:"color 180ms ease"}}><AnimatedNumber value={displayValue} format={valueFormatter}/></strong><span style={{marginTop:6,fontFamily:"DM Sans,sans-serif",fontSize:size*.039,fontWeight:700,letterSpacing:"1.1px",color:"var(--donut-label, #806B59)",textAlign:"center"}}>{displayLabel.toUpperCase()}</span></div></div>
    {showLegend&&data.length>0&&<div className="tick-trail-legend">{safeData.map((item,index)=><span key={item.label} className={hoveredSlice!==null&&hoveredSlice!==index?"is-muted":""} onPointerEnter={()=>setHoveredSlice(index)} onPointerLeave={()=>setHoveredSlice(null)}><i style={{background:item.color}}/>{item.label}</span>)}</div>}
    <style>{`@keyframes tickTrailEnter{from{opacity:0;stroke-dasharray:0 30}to{opacity:1;stroke-dasharray:30 0}}.tick-trail-legend{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:9px 16px;margin-top:8px;color:#88796B;font:500 10px 'DM Sans',sans-serif}.tick-trail-legend span{display:inline-flex;align-items:center;gap:5px;white-space:nowrap;cursor:default;transition:opacity .2s ease}.tick-trail-legend span.is-muted{opacity:.38}.tick-trail-legend i{width:8px;height:8px;border-radius:50%;display:inline-block;box-shadow:0 0 0 2px rgba(117,69,47,.07)}@media(prefers-reduced-motion:reduce){.tick-trail-donut line{animation:none!important;transition:none!important}}`}</style>
  </div>;
}
