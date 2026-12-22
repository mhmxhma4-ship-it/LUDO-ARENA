import React, { useEffect, useMemo, useState } from 'react';

const COLORS = ['red','green','yellow','blue'];
const NAMES = ['Crimson','Emerald','Sunshine','Ocean'];
const START = [0,13,26,39];
const SAFE = new Set([0,8,13,21,26,34,39,47]);
const TRACK = Array.from({length:52},(_,i)=> {
  const a = i*Math.PI*2/52-Math.PI/2;
  return {x:50+39*Math.cos(a),y:50+39*Math.sin(a)};
});
const fresh = () => COLORS.map((_,p)=>Array.from({length:4},()=>({step:-1})));
function App(){
 const [pieces,setPieces]=useState(fresh);
 const [turn,setTurn]=useState(0);
 const [dice,setDice]=useState(null);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('Roll the dice to begin!');
 const [mode,setMode]=useState('friends');
 const [winner,setWinner]=useState(null);
 const [rollNo,setRollNo]=useState(0);
 const current=pieces[turn];
 const movable=current.map((t,i)=>({t,i})).filter(({t})=>t.step<57&&(t.step>=0||dice===6));
 const finished=p=>pieces[p].every(t=>t.step===57);
 const roll=()=>{if(dice!==null||busy||winner!==null)return;const d=1+Math.floor(Math.random()*6);setDice(d);setRollNo(n=>n+1);setMessage(d===6?'Six! Choose a piece to bring out or move.':`You rolled a ${d}. Choose a highlighted piece.`);};
 const move=(idx)=>{
  if(dice===null||busy||winner!==null)return;
  const old=pieces[turn][idx]; if(old.step<0&&dice!==6)return;
  const next=old.step<0?0:old.step+dice;if(next>57)return;
  const updated=pieces.map(p=>p.map(t=>({...t})));
  updated[turn][idx].step=next;
  let captured=0;
  if(next<51){
   const global=(START[turn]+next)%52;
   if(!SAFE.has(global)){
    updated.forEach((group,p)=>{if(p!==turn)group.forEach(t=>{if(t.step>=0&&t.step<51&&(START[p]+t.step)%52===global){t.step=-1;captured++;}})});
   }
  }
  setPieces(updated);
  if(updated[turn].every(t=>t.step===57)){setWinner(turn);setMessage(`${NAMES[turn]} wins the game!`);}
  else setMessage(next===57?'Piece reached home!':captured?`Captured ${captured} opponent piece(s)!`:'Move complete.');
  const extra=dice===6||captured>0;
  setDice(null);
  if(!extra)setTurn(t=>(t+1)%4);
 };
 useEffect(()=>{
  if(mode==='solo'&&turn!==0&&dice===null&&!winner){
   setBusy(true);const timer=setTimeout(()=>{const d=1+Math.floor(Math.random()*6);setDice(d);setMessage(`${NAMES[turn]} rolled ${d}.`);setTimeout(()=>{
    setPieces(prev=>{const options=prev[turn].map((t,i)=>({t,i})).filter(({t})=>t.step<57&&(t.step>=0||d===6));if(!options.length){setDice(null);setTurn(x=>(x+1)%4);setBusy(false);return prev;}const choice=options.sort((a,b)=>b.t.step-a.t.step)[0];const next=choice.t.step<0?0:choice.t.step+d;if(next>57){setDice(null);setTurn(x=>(x+1)%4);setBusy(false);return prev;}const copy=prev.map(g=>g.map(t=>({...t})));copy[turn][choice.i].step=next;if(copy[turn].every(t=>t.step===57))setWinner(turn);setDice(null);if(d!==6)setTurn(x=>(x+1)%4);setBusy(false);return copy;});
   },650)},700);return()=>clearTimeout(timer);
  }
 },[mode,turn,dice,winner]);
 const reset=()=>{setPieces(fresh());setTurn(0);setDice(null);setWinner(null);setBusy(false);setMessage('Roll the dice to begin!');setRollNo(0);};
 const tokenPosition=(p,i,t)=>{
  if(t.step>=0&&t.step<51){const point=TRACK[(START[p]+t.step)%52];return {left:point.x+'%',top:point.y+'%'};}
  if(t.step>=51&&t.step<57){const angle=START[p]*Math.PI*2/52-Math.PI/2;const r=29-(t.step-51)*5;return {left:(50+r*Math.cos(angle))+'%',top:(50+r*Math.sin(angle))+'%'};}
  const homes=[[16,16],[84,16],[84,84],[16,84]];const offsets=[[-7,-7],[7,-7],[-7,7],[7,7]];return {left:homes[p][0]+offsets[i][0]+'%',top:homes[p][1]+offsets[i][1]+'%'};
 };
 return <main className="shell">
  <header><div className="brand"><div className="logo">♟</div><div><b>LUDO ARENA</b><small>ROLL • RACE • WIN</small></div></div><button className="ghost" onClick={reset}>↻ New game</button></header>
  <section className="hero"><div><span className="eyebrow">THE CLASSIC, REIMAGINED</span><h1>Every roll<br/><em>brings a story.</em></h1><p>Race your pieces home. Outsmart the table. Own the board.</p></div><div className="hero-stat"><strong>4</strong><span>PLAYERS</span><strong>16</strong><span>PIECES</span></div></section>
  <nav className="modes"><button className={mode==='friends'?'selected':''} onClick={()=>{setMode('friends');reset()}}>Pass & Play</button><button className={mode==='solo'?'selected':''} onClick={()=>{setMode('solo');reset()}}>Vs Computer</button><span>ONLINE ROOMS <i>COMING NEXT</i></span></nav>
  <section className="game">
   <div className="board-wrap"><div className="board">
    <div className="home red-home"><b>RED</b><div>{[0,1,2,3].map(i=><span key={i}/>)}</div></div>
    <div className="home green-home"><b>GREEN</b><div>{[0,1,2,3].map(i=><span key={i}/>)}</div></div>
    <div className="home yellow-home"><b>YELLOW</b><div>{[0,1,2,3].map(i=><span key={i}/>)}</div></div>
    <div className="home blue-home"><b>BLUE</b><div>{[0,1,2,3].map(i=><span key={i}/>)}</div></div>
    <div className="center-star">✦<small>ARENA</small></div>
    {TRACK.map((pt,i)=><div key={i} className={`track-cell ${i%13===0?'start-cell':''}`} style={{left:pt.x+'%',top:pt.y+'%'}}/>)}
    {pieces.map((group,p)=>group.map((t,i)=><button key={p+'-'+i} aria-label={NAMES[p]+' piece '+(i+1)} onClick={()=>move(i)} disabled={p!==turn||dice===null||busy||winner!==null||!(t.step>=0||dice===6)||t.step>=57} className={`piece ${COLORS[p]} ${p===turn&&dice!==null&&(t.step>=0||dice===6)?'can-move':''} ${t.step===57?'at-home':''}`} style={tokenPosition(p,i,t)}>{i+1}</button>))}
   </div></div>
   <aside className="panel"><div className="panel-top"><span className="eyebrow">GAME CONTROL</span><span className="live-dot">● READY</span></div><h2>{winner!==null?'Victory!':NAMES[turn]+"'s turn"}</h2><p className="status">{message}</p><button className="dice" onClick={roll} disabled={dice!==null||busy||winner!==null}><span>{dice??'🎲'}</span><small>{dice===null?'ROLL DICE':'SELECT A PIECE'}</small></button>
    <div className="players">{COLORS.map((c,p)=><div key={c} className={turn===p?'active-player':''}><span className={'dot '+c}/><b>{NAMES[p]}</b><small>{pieces[p].filter(t=>t.step===57).length}/4 HOME</small></div>)}</div>
    <div className="rules"><b>QUICK RULES</b><p>Roll a 6 to bring a piece onto the board. Land on an opponent to send them back. First to bring all 4 pieces home wins.</p></div>
   </aside>
  </section>
  <footer><span>© 2026 LUDO ARENA</span><span>MADE FOR THE LOVE OF PLAY</span></footer>
 </main>
}
export default App;