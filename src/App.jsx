import React, { useEffect, useMemo, useState } from 'react';

const COLORS = ['blue','red','green','yellow'];
const NAMES = ['BLUE','RED','GREEN','YELLOW'];
const DIE_PIPS = {1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const START = [0,13,26,39];
const SAFE = new Set([0,8,13,21,26,34,39,47]);
const PATH = [
 [6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],
 [1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],
 [8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],
 [14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],
 [8,0],[7,0],[6,0]
];
const LANES = [
 [[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],
 [[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],
 [[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]],
 [[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]]
];
const HOMES = [
 [[2.3,2.3],[3.7,2.3],[2.3,3.7],[3.7,3.7]],
 [[11.3,2.3],[12.7,2.3],[11.3,3.7],[12.7,3.7]],
 [[11.3,11.3],[12.7,11.3],[11.3,12.7],[12.7,12.7]],
 [[2.3,11.3],[3.7,11.3],[2.3,12.7],[3.7,12.7]]
];
const fresh = () => COLORS.map(()=>Array.from({length:4},()=>({step:-1})));
const cell = (x,y) => ({x,y});
function App(){
 const [pieces,setPieces]=useState(fresh);
 const [turn,setTurn]=useState(0);
 const [dice,setDice]=useState(null);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('Roll the dice to start your race.');
 const [mode,setMode]=useState('friends');
 const [winner,setWinner]=useState(null);
 const [rollNo,setRollNo]=useState(0);
 const [sixStreak,setSixStreak]=useState(0);\n const [sound,setSound]=useState(true);\n const [showRules,setShowRules]=useState(false);\n const [gamesPlayed,setGamesPlayed]=useState(0);\n const [wins,setWins]=useState(0);
 const movable=pieces[turn].map((t,i)=>({t,i})).filter(({t})=>t.step<57&&(t.step>=0||dice===6)&&(t.step<0?0:t.step+dice)<=57);
 const roll=()=>{if(dice!==null||busy||winner!==null)return;const d=1+Math.floor(Math.random()*6);setRollNo(n=>n+1);if(d===6&&sixStreak>=2){setDice(null);setSixStreak(0);setTurn(t=>(t+1)%4);setMessage('Three sixes in a row! Your turn is over.');return;}setSixStreak(d===6?s=>s+1:0);setDice(d);setMessage(d===6?'Lucky six! Bring a piece out or move.':`You rolled ${d}. Choose a glowing piece.`);};
 const move=(idx)=>{
  if(dice===null||busy||winner!==null)return;
  const old=pieces[turn][idx]; if(old.step<0&&dice!==6)return;
  const next=old.step<0?0:old.step+dice;if(next>57)return;
  const updated=pieces.map(p=>p.map(t=>({...t})));
  updated[turn][idx].step=next;
  let captured=0;
  if(next<51){const global=(START[turn]+next)%52;if(!SAFE.has(global)){updated.forEach((group,p)=>{if(p!==turn)group.forEach(t=>{if(t.step>=0&&t.step<51&&(START[p]+t.step)%52===global){t.step=-1;captured++;}})});}}
  setPieces(updated);
  if(updated[turn].every(t=>t.step===57)){setWinner(turn);setGamesPlayed(n=>n+1);if(turn===0)setWins(n=>n+1);setMessage(`${NAMES[turn]} wins the arena!`);}
  else setMessage(next===57?'Piece reached the finish!':captured?`Captured ${captured} opponent piece!`:'Move complete.');
  const extra=dice===6||captured>0;setDice(null);if(dice!==6)setSixStreak(0);if(!extra)setTurn(t=>(t+1)%4);
 };
 useEffect(()=>{
  if(mode!=='solo'||turn===0||dice!==null||winner!==null||busy)return;
  setBusy(true);
  const timer=setTimeout(()=>{
   const d=1+Math.floor(Math.random()*6);
   if(d===6&&sixStreak>=2){setSixStreak(0);setTurn(t=>(t+1)%4);setMessage(`${NAMES[turn]} rolled a third six. Turn skipped.`);setBusy(false);return;}
   setSixStreak(d===6?s=>s+1:0);
   const options=pieces[turn].map((t,i)=>({t,i,next:t.step<0?0:t.step+d})).filter(({t,next})=>t.step<57&&(t.step>=0||d===6)&&next<=57);
   if(!options.length){setMessage(`${NAMES[turn]} rolled ${d} but has no legal move.`);setTurn(t=>(t+1)%4);setBusy(false);return;}
   const score=({t,i,next})=>{
    let value=next===57?1000:next;
    if(t.step<0)value+=35;
    if(next<51){const square=(START[turn]+next)%52;if(!SAFE.has(square)){for(let p=0;p<4;p++)if(p!==turn&&pieces[p].some(enemy=>enemy.step>=0&&enemy.step<51&&(START[p]+enemy.step)%52===square))value+=180;}}
    return value;
   };
   options.sort((a,b)=>score(b)-score(a));
   const choice=options[0],copy=pieces.map(group=>group.map(t=>({...t})));
   copy[turn][choice.i].step=choice.next;
   let captured=0;
   if(choice.next<51){const square=(START[turn]+choice.next)%52;if(!SAFE.has(square)){copy.forEach((group,p)=>{if(p!==turn)group.forEach(piece=>{if(piece.step>=0&&piece.step<51&&(START[p]+piece.step)%52===square){piece.step=-1;captured++;}})});}}
   setPieces(copy);
   if(copy[turn].every(t=>t.step===57)){setWinner(turn);setGamesPlayed(n=>n+1);setMessage(`${NAMES[turn]} wins the arena!`);}
   else{setMessage(captured?`${NAMES[turn]} captured one of your pieces!`:`${NAMES[turn]} moved a piece.`);if(d!==6&&captured===0)setTurn(t=>(t+1)%4);}
   setBusy(false);
  },850);
  return()=>clearTimeout(timer);
 },[mode,turn,dice,winner,busy,pieces,sixStreak]);
 const reset=()=>{setPieces(fresh());setTurn(0);setDice(null);setWinner(null);setBusy(false);setMessage('Roll the dice to start your race.');setRollNo(0);setSixStreak(0);};
 const pos=(p,i,t)=>{
  if(t.step>=0&&t.step<51){const [x,y]=PATH[(START[p]+t.step)%52];return {left:`${(y+.5)/15*100}%`,top:`${(x+.5)/15*100}%`};}
  if(t.step>=51&&t.step<57){const [r,c]=LANES[p][t.step-51];return {left:`${(c+.5)/15*100}%`,top:`${(r+.5)/15*100}%`};}
  const [x,y]=HOMES[p][i];return {left:`${x/15*100}%`,top:`${y/15*100}%`};
 };
 const cellFill=(r,c)=>{
  if(r<6&&c<6)return '#2866bd';if(r<6&&c>8)return '#c52d42';if(r>8&&c>8)return '#188866';if(r>8&&c<6)return '#d5a41d';
  const idx=PATH.findIndex(([x,y])=>x===r&&y===c);if(idx>=0){if([0,13,26,39].includes(idx))return ['#5795f2','#f35a70','#34c99a','#f6c34e'][[0,13,26,39].indexOf(idx)];return '#f5f0e5';}
  for(let p=0;p<4;p++)if(LANES[p].some(([x,y])=>x===r&&y===c))return ['#f35a70','#34c99a','#f6c34e','#5795f2'][p];
  if(r>=6&&r<=8&&c>=6&&c<=8)return '#efe7d7';return '#e7e2d8';
 };
 return <main className="app-shell">
  <header className="topbar"><a className="brand" href="#"><span className="brand-mark">L</span><span><b>LUDO<span>ARENA</span></b><small>THE ULTIMATE BOARD BATTLE</small></span></a><div className="top-actions"><span className="online-pill"><i/> GAME ROOM</span><button className="icon-btn" onClick={()=>setSound(v=>!v)} aria-label="Toggle sound">{sound?'♫':'♩'}</button><button className="icon-btn" onClick={()=>setShowRules(true)} aria-label="Game rules">?</button><button className="icon-btn" onClick={reset} aria-label="New game">↻</button></div></header>
  <section className="intro"><div><div className="kicker"><span/> CLASSIC GAME. BIG ENERGY.</div><h1>Own the <em>board.</em></h1><p>Roll smart. Make your move. Race all four pieces home.</p></div><div className="intro-badge"><span>♛</span><div><b>THE ARENA</b><small>SEASON 01 · OPEN PLAY</small></div></div></section>
  <div className="game-layout">
   <section className="board-card"><div className="board-heading"><div><span className="section-label">MATCH TABLE</span><h2>Royal Ludo</h2></div><span className="match-tag"><i/> LIVE MATCH</span></div>
    <div className="board-frame"><div className="board">
     <svg className="board-art" viewBox="0 0 15 15" role="img" aria-label="Ludo board">
      <defs><linearGradient id="gold" x2="1" y2="1"><stop stopColor="#fff0b8"/><stop offset=".48" stopColor="#e4b85e"/><stop offset="1" stopColor="#946022"/></linearGradient><linearGradient id="tile" x2="0" y2="1"><stop stopColor="#fffdf7"/><stop offset="1" stopColor="#d8d0c1"/></linearGradient><filter id="shadow"><feDropShadow dx="0" dy=".12" stdDeviation=".12" floodOpacity=".35"/></filter><filter id="baseShadow"><feDropShadow dx="0" dy=".16" stdDeviation=".16" floodOpacity=".3"/></filter></defs>
      {Array.from({length:15},(_,r)=>Array.from({length:15},(_,c)=><g key={r+'-'+c}><rect key={r+'-'+c} x={c+.035} y={r+.035} width=".93" height=".93" rx=".08" fill={cellFill(r,c)} stroke="#8e877b" strokeWidth=".045"/><rect key={r+"-"+c+"-shine"} x={c+.10} y={r+.10} width=".80" height=".18" rx=".06" fill="#ffffff" opacity=".20"/></g>))}
      {[[0,0,'#427fdb'],[9,0,'#e53f5c'],[9,9,'#21b98a'],[0,9,'#e9ad35']].map(([x,y,color],i)=><g key={i} filter="url(#baseShadow)"><rect x={x+.16} y={y+.16} width="5.68" height="5.68" rx=".52" fill="#161c25" opacity=".20"/><rect x={x+.25} y={y+.25} width="5.5" height="5.5" rx=".48" fill={color} stroke="#fff" strokeOpacity=".9" strokeWidth=".12"/><rect x={x+.48} y={y+.48} width="5.04" height="5.04" rx=".36" fill="none" stroke="#ffffff" strokeOpacity=".35" strokeWidth=".07"/><rect x={x+.88} y={y+.88} width="4.24" height="4.24" rx=".38" fill="url(#tile)" stroke="#fff" strokeWidth=".1"/>{[0,1,2,3].map(n=><g key={n}><circle cx={x+1.95+(n%2)*2.1} cy={y+1.95+Math.floor(n/2)*2.1+.08} r=".64" fill="#000" opacity=".13"/><circle cx={x+1.95+(n%2)*2.1} cy={y+1.95+Math.floor(n/2)*2.1} r=".59" fill={color} stroke="#fff" strokeWidth=".09"/><circle cx={x+1.78+(n%2)*2.1} cy={y+1.78+Math.floor(n/2)*2.1} r=".12" fill="#fff" opacity=".5"/></g>)}</g>)}
      <path d="M7.5 5.85 L9.15 7.5 L7.5 9.15 L5.85 7.5 Z" fill="#fff" opacity=".55"/><path d="M7.5 6 L9 7.5 L7.5 9 L6 7.5 Z" fill="url(#gold)" stroke="#fff" strokeWidth=".10" filter="url(#shadow)"/>
      <path d="M7.5 6 L7.5 9 L6 7.5 Z" fill="#e74d68"/><path d="M7.5 6 L9 7.5 L7.5 7.5 Z" fill="#25b98b"/><path d="M9 7.5 L7.5 9 L7.5 7.5 Z" fill="#e8ae37"/><path d="M7.5 9 L6 7.5 L7.5 7.5 Z" fill="#477fd8"/>
      {[0,13,26,39,8,21,34,47].map((n,i)=>{const [r,c]=PATH[n];return <circle key={n} cx={c+.5} cy={r+.5} r=".17" fill="#d2a24d" stroke="#fff" strokeWidth=".05"/>})}
     </svg>
     {pieces.map((group,p)=>group.map((t,i)=><button key={p+'-'+i} aria-label={NAMES[p]+' piece '+(i+1)} onClick={()=>move(i)} disabled={p!==turn||dice===null||busy||winner!==null||!(t.step>=0||dice===6)||t.step>=57} className={`token ${COLORS[p]} ${p===turn&&dice!==null&&(t.step>=0||dice===6)?'movable':''} ${t.step===57?'finished':''}`} style={pos(p,i,t)}><span>{i+1}</span></button>))}
    </div></div>
    <div className="board-legend"><span><i className="legend-safe"/> SAFE SQUARES</span><span><i className="legend-home"/> HOME STRETCH</span><span><i className="legend-piece"/> YOUR PIECES</span></div>
   </section>
   <aside className="control-card"><div className="control-head"><span className="section-label">GAME CONTROL</span><span className="turn-count">TURN {rollNo+1}</span></div><div className="mini-stats"><div><b>{rollNo}</b><small>ROLLS</small></div><div><b>{pieces.flat().filter(t=>t.step===57).length}</b><small>FINISHED</small></div><div><b>{wins}</b><small>YOUR WINS</small></div></div>
    <div className="turn-player"><div className={`avatar ${COLORS[turn]}`}>{NAMES[turn][0]}</div><div><small>{winner!==null?'MATCH WINNER':'CURRENT TURN'}</small><h2>{winner!==null?NAMES[winner]:NAMES[turn]}</h2></div><span className="turn-arrow">↗</span></div>
    <p className="game-message">{winner!==null?'Champion of the arena!':message}</p>
    <button className={`dice-button ${dice!==null?'rolled':''}`} onClick={roll} disabled={dice!==null||busy||winner!==null}><span className={`dice-stage ${dice!==null?'is-rolling':''}`} aria-label={dice===null?'Dice ready':`Dice shows ${dice}`}><span className="dice-cube">{[{name:"front",value:dice??5},{name:"back",value:7-(dice??5)},{name:"right",value:2},{name:"left",value:5},{name:"top",value:3},{name:"bottom",value:4}].map(face=><span className={`cube-face ${face.name}`} key={face.name}><span className="die-pips">{Array.from({length:9},(_,i)=><i key={i} className={(DIE_PIPS[face.value]||DIE_PIPS[5]).includes(i)?'pip visible':'pip'}/>)}</span></span>)}</span></span><span className="dice-copy"><b>{dice===null?'ROLL THE DICE':'CHOOSE YOUR PIECE'}</b><small>{dice===null?'Tap to make your move':'A move is waiting for you'}</small></span><span className="dice-arrow">→</span></button>
    {dice!==null&&movable.length===0&&<button className="skip-btn" onClick={()=>{const keepTurn=dice===6;setDice(null);if(!keepTurn){setTurn(t=>(t+1)%4);setSixStreak(0);}setMessage(keepTurn?'No piece can move. Roll again for your extra turn.':'No valid move. Next player!');}}>No move available · Continue</button>}
    <div className="player-list"><div className="list-title">PLAYERS <span>PIECES HOME</span></div>{COLORS.map((c,p)=><div key={c} className={`player-row ${turn===p?'is-turn':''}`}><span className={`player-dot ${c}`}/><b>{NAMES[p]}</b><span className="piece-count">{pieces[p].filter(t=>t.step===57).length}<i>/4</i></span><div className="progress"><span className={c} style={{width:(pieces[p].filter(t=>t.step===57).length*25)+'%'}}/></div></div>)}</div>
    <div className="mode-switch"><span className="section-label">PLAY MODE</span><div><button className={mode==='friends'?'active':''} onClick={()=>{setMode('friends');reset();}}>LOCAL FRIENDS</button><button className={mode==='solo'?'active':''} onClick={()=>{setMode('solo');reset();}}>VS BOT</button></div></div>
    <button className="new-match" onClick={reset}>＋ NEW MATCH</button>
   </aside>
  </div>
  <footer><span>© 2026 LUDO ARENA</span><span>BUILT FOR THE COMPETITIVE SPIRIT <b>✦</b></span></footer>{showRules&&<div className="modal-backdrop" onClick={()=>setShowRules(false)}><section className="rules-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowRules(false)}>×</button><span className="section-label">ARENA GUIDE</span><h2>How to play</h2><ul><li>Roll a <b>6</b> to bring a piece out of base.</li><li>Move clockwise around the board.</li><li>Land on an opponent to send their piece home.</li><li>Gold stars are safe squares; pieces cannot be captured there.</li><li>Reach the center with an exact roll of <b>57</b>.</li><li>Rolling a 6 or capturing grants another turn. Three consecutive sixes end your turn.</li></ul><button className="new-match" onClick={()=>setShowRules(false)}>GOT IT</button></section></div>}
 </main>
}
export default App;
