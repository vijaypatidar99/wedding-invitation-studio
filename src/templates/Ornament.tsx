/** Original vector artwork for this project. No third-party imagery or remote assets. */
export function Ornament({ kind, className = '' }: { kind: 'garland' | 'botanical' | 'lotus' | 'seal' | 'stars' | 'palace' | 'garden' | 'ripple' | 'textile' | 'filigree'; className?: string }) {
  if (kind === 'filigree') return <svg className={`ornament filigree ${className}`} viewBox="0 0 1200 240" fill="none" stroke="currentColor" aria-hidden="true">
    <path d="M0 15Q150 205 300 60Q450 220 600 100Q750 220 900 60Q1050 205 1200 15M0 35Q150 225 300 80Q450 240 600 120Q750 240 900 80Q1050 225 1200 35" strokeWidth="1.2"/>
    {[150,450,750,1050].map((x,i)=><g key={x} transform={`translate(${x} ${i===0||i===3?118:153})`}><path d="M0-15Q-28 0 0 25Q28 0 0-15ZM0 25v35M-15 60h30"/><path d="M-15 60q-22-25-25 0q0 20 40 32q40-12 40-32q-3-25-25 0"/><circle cy="10" r="4" fill="currentColor"/></g>)}
  </svg>;
  if (kind === 'palace' || kind === 'garden') return <svg className={`ornament architecture ${kind} ${className}`} viewBox="0 0 800 900" fill="none" stroke="currentColor" aria-hidden="true">
    {[0,1,2].map(i=><path key={i} d={`M${48+i*22} 900V${340+i*12}Q${48+i*22} ${110+i*30} 400 ${30+i*30}Q${752-i*22} ${110+i*30} ${752-i*22} ${340+i*12}V900`} strokeWidth={i===0?'2':'1'}/>)}
    {kind==='palace' ? <><path d="M0 800h800M0 820h800M0 840h800M0 860h800M0 880h800"/>{[28,772].map(x=><g key={x}><path d={`M${x} 900V180m-15 0h30m-30 15h30m-30 570h30m-30 18h30`}/><path d={`M${x-12} 180v-50l12-22 12 22v50Z`}/></g>)}<path d="M350 55q50-75 100 0m-50-32V0"/></> : <>{Array.from({length:12},(_,i)=><g key={i} transform={`translate(${i<6?76:724} ${220+(i%6)*100}) rotate(${i<6?20:-20})`}><path d="M0 50Q-38 10-15-10Q10 5 0 50M0 50Q35 0 12-25Q-8 0 0 50" fill="currentColor" opacity=".5"/></g>)}<path d="M250 150q150-145 300 0" strokeDasharray="2 8"/></>}
  </svg>;
  if (kind === 'ripple') return <svg className={`ornament ripple ${className}`} viewBox="0 0 900 240" fill="none" stroke="currentColor" aria-hidden="true"><path d="M-30 160C260 20 530 250 930 60M-30 171C260 31 530 261 930 71" strokeWidth="1"/></svg>;
  if (kind === 'textile') return <svg className={`ornament textile ${className}`} viewBox="0 0 800 180" fill="none" stroke="currentColor" aria-hidden="true">{Array.from({length:16},(_,i)=><g key={i} transform={`translate(${i*50+25} 90)`}><path d="M0-60Q35-35 0 0Q-35-35 0-60ZM0 60Q35 35 0 0Q-35 35 0 60Z" fill="currentColor" opacity=".8"/><path d="M-25-80h50M-25 80h50M-23-12L0-40l23 28M-23 12L0 40l23-28"/><path d="M-5 0 0-7 5 0 0 7Z" fill="var(--paper)"/></g>)}</svg>;
  if (kind === 'garland') return <svg className={`ornament garland ${className}`} viewBox="0 0 600 180" fill="none" aria-hidden="true">
    {[0].map(row => <g key={row}>
      <path d={`M${20 + row * 18} 0 Q300 ${145 + row * 30} ${580 - row * 18} 0`} stroke="currentColor" strokeWidth="1.4"/>
      {Array.from({ length: 19 }, (_, i) => {
        const t = i / 18, x = 20 + row * 18 + (560 - row * 36) * t, y = (145 + row * 30) * 2 * t * (1 - t);
        return <g key={i} transform={`translate(${x} ${y})`}><circle r={5.8} fill="currentColor"/>{[0,60,120,180,240,300].map(a => <ellipse key={a} rx="3" ry="6" transform={`rotate(${a}) translate(0 -5)`} fill="currentColor"/>)}</g>;
      })}
    </g>)}
    {[45, 555].map(x => <g key={x} stroke="currentColor"><path d={`M${x} 0v145`}/>{[30,50,70,90,110,130].map(y => <ellipse key={y} cx={x} cy={y} rx="9" ry="7" fill="currentColor"/>)}</g>)}
  </svg>;
  if (kind === 'botanical') return <svg className={`ornament botanical ${className}`} viewBox="0 0 180 360" fill="none" aria-hidden="true">
    <path d="M45 350Q155 210 75 20M75 240Q35 200 18 145M98 190Q151 135 151 65" stroke="currentColor" strokeWidth="1.5"/>
    {[35,75,115,155,195,235,275].map((y,i) => <g key={y} transform={`translate(${85 + Math.sin(y / 80) * 20} ${y}) rotate(${i % 2 ? 45 : -50})`}><path d="M0 0Q-43-35-12-48Q8-30 0 0ZM0 0Q42-24 38-46Q13-40 0 0Z" fill="currentColor" opacity=".5"/><path d="M0 0L-12-48M0 0L38-46" stroke="currentColor"/></g>)}
    {[42,118,220].map((y,i) => <g key={y} transform={`translate(${i % 2 ? 144 : 30} ${y})`}>{[0,72,144,216,288].map(a=><ellipse key={a} rx="9" ry="17" transform={`rotate(${a}) translate(0 -12)`} stroke="currentColor" fill="var(--paper)"/>)}<circle r="5" fill="currentColor"/></g>)}
  </svg>;
  if (kind === 'lotus') return <svg className={`ornament lotus ${className}`} viewBox="0 0 200 110" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
    <path className="lotus-petals" d="M100 90Q55 60 100 10Q145 60 100 90ZM100 90Q35 90 33 35Q80 32 100 90ZM100 90Q165 90 167 35Q120 32 100 90ZM100 90Q30 111 10 65Q55 51 100 90ZM100 90Q170 111 190 65Q145 51 100 90Z"/>
    <path d="M38 103h124"/>
  </svg>;
  if (kind === 'stars') return <svg className={`ornament stars ${className}`} viewBox="0 0 600 140" fill="currentColor" aria-hidden="true">
    {[40,95,160,240,300,375,450,520,565].map((x,i)=><g key={x} transform={`translate(${x} ${30 + (i % 3) * 32})`}><path d="M0-7L2-2L7 0L2 2L0 7L-2 2L-7 0L-2-2Z"/>{i % 2 === 0 && <circle cx="20" cy="22" r="1.3"/>}</g>)}
  </svg>;
  return <svg className={`ornament seal ${className}`} viewBox="0 0 120 120" fill="none" stroke="currentColor" aria-hidden="true"><path d="M12 60h28m40 0h28M45 60l15-10 15 10-15 10ZM25 68h15m40 0h15"/></svg>;
}
