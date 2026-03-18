import React, { useState, useEffect, useRef } from 'react';
import { Home, FileText, Settings, Target, Flame, Trophy, Swords, BarChart3, Bell, Search, Menu, ChevronRight, PlayCircle, Clock, Zap, X, Star, Shield, CheckCircle, BookOpen, Plus, Filter, ChevronDown, ArrowLeft, RotateCcw, Check, AlertCircle, TrendingUp, Users, Lock, CreditCard, Info } from 'lucide-react';

// ─── Icons ───────────────────────────────────────────────────────────
const Database = ({ size = 20, style, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
  </svg>
);
const BrainIcon = ({ size = 20, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.14"/>
    <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.14"/>
  </svg>
);

// ─── Helpers ─────────────────────────────────────────────────────────
const Counter = ({ value, duration = 1400 }) => {
  const [display, setDisplay] = useState('0');
  useEffect(() => {
    const num = parseFloat(value.replace(/[^0-9.]/g, ''));
    const suffix = value.replace(/[0-9.,]/g, '');
    if (isNaN(num)) { setDisplay(value); return; }
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 4);
      setDisplay(Math.floor(ease * num).toLocaleString() + suffix);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value]);
  return <span>{display}</span>;
};

const RingProgress = ({ pct, size = 48, sw = 4, color, glow }) => {
  const r = (size - sw) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={sw}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={sw}
        strokeDasharray={`${dash} ${circ - dash}`} strokeLinecap="round"
        style={{ filter:`drop-shadow(0 0 4px ${glow})`, transition:'stroke-dasharray 1.6s cubic-bezier(0.34,1.56,0.64,1)' }}/>
    </svg>
  );
};

// ─── Toast ────────────────────────────────────────────────────────────
const Toast = ({ toasts, remove }) => (
  <div style={{ position:'fixed', bottom:24, right:24, zIndex:9999, display:'flex', flexDirection:'column', gap:10 }}>
    {toasts.map(t => (
      <div key={t.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 18px', borderRadius:14, background: t.type==='success'?'#052e16':t.type==='error'?'#1c0a0a':'#0c0c24', border:`1px solid ${t.type==='success'?'#16a34a':t.type==='error'?'#dc2626':'#4f46e5'}44`, color:'#f9fafb', fontSize:13, fontWeight:600, boxShadow:'0 8px 32px rgba(0,0,0,0.5)', minWidth:240, fontFamily:"'Outfit',sans-serif", animation:'toastIn .3s ease' }}>
        {t.type==='success'?<CheckCircle size={16} style={{color:'#22c55e'}}/>:t.type==='error'?<AlertCircle size={16} style={{color:'#ef4444'}}/>:<Info size={16} style={{color:'#818cf8'}}/>}
        {t.msg}
        <button onClick={()=>remove(t.id)} style={{marginLeft:'auto',background:'none',border:'none',color:'#6b7280',cursor:'pointer'}}><X size={13}/></button>
      </div>
    ))}
  </div>
);

// ─── Modal ────────────────────────────────────────────────────────────
const Modal = ({ title, onClose, children, width = 520 }) => (
  <div style={{ position:'fixed', inset:0, zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(0,0,0,0.75)', backdropFilter:'blur(8px)', padding:20 }} onClick={onClose}>
    <div style={{ width:'100%', maxWidth:width, background:'#0a0d1a', borderRadius:22, border:'1px solid rgba(244,63,94,0.2)', boxShadow:'0 24px 80px rgba(0,0,0,0.7)', overflow:'hidden', animation:'modalIn .25s ease' }} onClick={e=>e.stopPropagation()}>
      <div style={{ padding:'18px 22px', display:'flex', alignItems:'center', justifyContent:'space-between', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
        <span style={{ fontWeight:700, fontSize:15, color:'#f9fafb', fontFamily:"'Outfit',sans-serif" }}>{title}</span>
        <button onClick={onClose} style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:8, width:30, height:30, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'#9ca3af' }}><X size={14}/></button>
      </div>
      <div style={{ padding:'20px 22px' }}>{children}</div>
    </div>
  </div>
);

// ─── QUIZ MODAL ───────────────────────────────────────────────────────
const QuizModal = ({ onClose, toast }) => {
  const questions = [
    { q:'Which organelle is known as the powerhouse of the cell?', opts:['Nucleus','Mitochondria','Ribosome','Golgi Apparatus'], ans:1 },
    { q:'What is the atomic number of Carbon?', opts:['6','8','12','14'], ans:0 },
    { q:'Newton\'s second law: F = ?', opts:['ma','mv','m/a','ma²'], ans:0 },
    { q:'Which gas is most abundant in Earth\'s atmosphere?', opts:['Oxygen','Carbon Dioxide','Nitrogen','Argon'], ans:2 },
  ];
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    if (done || answered) return;
    const t = setInterval(() => setTimeLeft(p => { if (p<=1){ setAnswered(true); return 0; } return p-1; }), 1000);
    return () => clearInterval(t);
  }, [current, answered, done]);

  const pick = (i) => { if (answered) return; setSelected(i); setAnswered(true); if (i===questions[current].ans) setScore(s=>s+1); };
  const next = () => {
    if (current < questions.length-1) { setCurrent(c=>c+1); setSelected(null); setAnswered(false); setTimeLeft(30); }
    else { setDone(true); toast(`Quiz done! Score: ${score+( selected===questions[current].ans?1:0 )}/${questions.length}`, 'success'); }
  };

  const q = questions[current];
  const timePct = (timeLeft/30)*100;

  if (done) return (
    <Modal title="Quiz Complete 🎉" onClose={onClose}>
      <div style={{textAlign:'center',padding:'20px 0'}}>
        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:64,fontWeight:700,color:'#f43f5e',marginBottom:8}}>{score}/{questions.length}</div>
        <div style={{fontSize:14,color:'#9ca3af',marginBottom:24}}>You scored {Math.round(score/questions.length*100)}% accuracy</div>
        <div style={{display:'flex',gap:12,justifyContent:'center'}}>
          <button onClick={()=>{setCurrent(0);setSelected(null);setAnswered(false);setScore(0);setDone(false);setTimeLeft(30);}} style={{padding:'10px 22px',borderRadius:12,background:'rgba(244,63,94,0.1)',border:'1px solid rgba(244,63,94,0.25)',color:'#f43f5e',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:"'Outfit',sans-serif",display:'flex',alignItems:'center',gap:8}}><RotateCcw size={14}/>Retry</button>
          <button onClick={onClose} style={{padding:'10px 22px',borderRadius:12,background:'linear-gradient(135deg,#f43f5e,#8b5cf6)',border:'none',color:'#fff',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:"'Outfit',sans-serif"}}>Done</button>
        </div>
      </div>
    </Modal>
  );

  return (
    <Modal title={`Question ${current+1} of ${questions.length}`} onClose={onClose}>
      {/* Timer bar */}
      <div style={{height:4,background:'rgba(255,255,255,0.06)',borderRadius:2,marginBottom:20,overflow:'hidden'}}>
        <div style={{height:'100%',width:`${timePct}%`,background:timeLeft>10?'#06d6a0':timeLeft>5?'#ffd166':'#f43f5e',borderRadius:2,transition:'width 1s linear'}}/>
      </div>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:16,fontSize:12,color:'#6b7280'}}>
        <span>Score: <strong style={{color:'#06d6a0'}}>{score}</strong></span>
        <span style={{color:timeLeft<=5?'#f43f5e':timeLeft<=10?'#ffd166':'#9ca3af',fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>{timeLeft}s</span>
      </div>
      <div style={{fontSize:15,fontWeight:600,color:'#f9fafb',marginBottom:20,lineHeight:1.6}}>{q.q}</div>
      <div style={{display:'flex',flexDirection:'column',gap:10,marginBottom:20}}>
        {q.opts.map((o,i)=>{
          let bg='rgba(255,255,255,0.03)', border='1px solid rgba(255,255,255,0.08)', color='#d1d5db';
          if (answered) {
            if (i===q.ans) { bg='rgba(6,214,160,0.12)'; border='1px solid rgba(6,214,160,0.4)'; color='#06d6a0'; }
            else if (i===selected) { bg='rgba(244,63,94,0.12)'; border='1px solid rgba(244,63,94,0.4)'; color='#f43f5e'; }
          } else if (selected===i) { bg='rgba(244,63,94,0.1)'; border='1px solid rgba(244,63,94,0.3)'; color='#f9fafb'; }
          return (
            <button key={i} onClick={()=>pick(i)} style={{padding:'12px 16px',borderRadius:12,background:bg,border,color,fontSize:13,fontWeight:500,cursor:answered?'default':'pointer',textAlign:'left',display:'flex',alignItems:'center',gap:10,fontFamily:"'Outfit',sans-serif",transition:'all .15s ease'}}>
              <span style={{width:24,height:24,borderRadius:'50%',background:'rgba(255,255,255,0.06)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,flexShrink:0}}>
                {answered&&i===q.ans?<Check size={12}/>:String.fromCharCode(65+i)}
              </span>{o}
            </button>
          );
        })}
      </div>
      {answered && <button onClick={next} style={{width:'100%',padding:'12px',borderRadius:12,background:'linear-gradient(90deg,#f43f5e,#8b5cf6)',border:'none',color:'#fff',fontSize:14,fontWeight:700,cursor:'pointer',fontFamily:"'Outfit',sans-serif"}}>{current<questions.length-1?'Next Question →':'See Results'}</button>}
    </Modal>
  );
};

// ─── BATTLE MODAL ─────────────────────────────────────────────────────
const BattleModal = ({ onClose, toast }) => {
  const [phase, setPhase] = useState('search'); // search | found | battle | result
  const [countdown, setCountdown] = useState(3);
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [playerScore, setPlayerScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const opponents = ['Ayesha K.','Hassan M.','Zara T.','Bilal A.'];
  const [opp] = useState(opponents[Math.floor(Math.random()*opponents.length)]);

  const questions = [
    { q:'Photosynthesis occurs in which organelle?', opts:['Mitochondria','Chloroplast','Nucleus','Vacuole'], ans:1 },
    { q:'Speed of light in vacuum?', opts:['3×10⁸ m/s','3×10⁶ m/s','3×10¹⁰ m/s','3×10⁴ m/s'], ans:0 },
    { q:'pH of pure water at 25°C?', opts:['6','7','8','9'], ans:1 },
  ];

  useEffect(() => {
    if (phase==='search') { const t=setTimeout(()=>setPhase('found'),2500); return ()=>clearTimeout(t); }
    if (phase==='found') { const t=setTimeout(()=>setPhase('battle'),1500); return ()=>clearTimeout(t); }
  }, [phase]);

  useEffect(() => {
    if (phase!=='battle'||answered) return;
    if (timeLeft<=0) { setAnswered(true); setOppScore(s=>s+1); return; }
    const t=setInterval(()=>setTimeLeft(p=>p-1),1000);
    return ()=>clearInterval(t);
  }, [phase,timeLeft,answered]);

  const pick = (i) => {
    if (answered) return;
    setSelected(i);
    setAnswered(true);
    if (i===questions[qIdx].ans) setPlayerScore(s=>s+1);
    // Simulate opponent (random delay then correct 60% of time)
    setTimeout(()=>{ if (Math.random()<0.6) setOppScore(s=>s+1); },Math.random()*3000+500);
  };

  const nextQ = () => {
    if (qIdx<questions.length-1) { setQIdx(q=>q+1); setSelected(null); setAnswered(false); setTimeLeft(15); }
    else {
      setPhase('result');
      const ps = playerScore+(selected===questions[qIdx].ans?1:0);
      toast(ps>oppScore?'🏆 You won the battle!':ps===oppScore?'🤝 It\'s a draw!':'You lost. Practice more!', ps>oppScore?'success':'info');
    }
  };

  const q = questions[qIdx];

  return (
    <Modal title="⚔ Medix Takra — 1v1 Battle" onClose={onClose} width={560}>
      {phase==='search' && (
        <div style={{textAlign:'center',padding:'30px 0'}}>
          <div style={{fontSize:48,marginBottom:16}}>🔍</div>
          <div style={{fontWeight:700,fontSize:16,color:'#f9fafb',marginBottom:8}}>Finding Opponent...</div>
          <div style={{fontSize:13,color:'#6b7280',marginBottom:24}}>Searching among 247 online players</div>
          <div style={{height:3,background:'rgba(255,255,255,0.06)',borderRadius:2,overflow:'hidden'}}>
            <div style={{height:'100%',background:'linear-gradient(90deg,#f43f5e,#8b5cf6)',borderRadius:2,animation:'searchBar 2.5s linear forwards'}}/>
          </div>
          <style>{`@keyframes searchBar{from{width:0}to{width:100%}}`}</style>
        </div>
      )}
      {phase==='found' && (
        <div style={{textAlign:'center',padding:'20px 0'}}>
          <div style={{fontSize:40,marginBottom:12}}>⚡</div>
          <div style={{fontWeight:700,fontSize:16,color:'#06d6a0',marginBottom:6}}>Opponent Found!</div>
          <div style={{fontSize:14,color:'#f9fafb'}}>You vs <strong style={{color:'#ffd166'}}>{opp}</strong></div>
          <div style={{fontSize:13,color:'#6b7280',marginTop:6}}>Get ready...</div>
        </div>
      )}
      {phase==='battle' && (
        <div>
          {/* Score bar */}
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16,padding:'10px 14px',background:'rgba(255,255,255,0.03)',borderRadius:12,border:'1px solid rgba(255,255,255,0.06)'}}>
            <div style={{textAlign:'left'}}>
              <div style={{fontSize:11,color:'#6b7280'}}>You</div>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:22,fontWeight:700,color:'#06d6a0'}}>{playerScore}</div>
            </div>
            <div style={{fontSize:13,color:'#4b5563',fontWeight:700}}>Q{qIdx+1}/{questions.length}</div>
            <div style={{textAlign:'right'}}>
              <div style={{fontSize:11,color:'#6b7280'}}>{opp}</div>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:22,fontWeight:700,color:'#f43f5e'}}>{oppScore}</div>
            </div>
          </div>
          {/* Timer */}
          <div style={{height:4,background:'rgba(255,255,255,0.05)',borderRadius:2,marginBottom:16,overflow:'hidden'}}>
            <div style={{height:'100%',width:`${(timeLeft/15)*100}%`,background:timeLeft>8?'#06d6a0':timeLeft>4?'#ffd166':'#f43f5e',transition:'width 1s linear',borderRadius:2}}/>
          </div>
          <div style={{fontSize:14,fontWeight:600,color:'#f9fafb',marginBottom:16,lineHeight:1.6}}>{q.q}</div>
          <div style={{display:'flex',flexDirection:'column',gap:9,marginBottom:16}}>
            {q.opts.map((o,i)=>{
              let bg='rgba(255,255,255,0.03)',border='1px solid rgba(255,255,255,0.07)',color='#d1d5db';
              if(answered){ if(i===q.ans){bg='rgba(6,214,160,0.12)';border='1px solid rgba(6,214,160,0.35)';color='#06d6a0';} else if(i===selected){bg='rgba(244,63,94,0.1)';border='1px solid rgba(244,63,94,0.3)';color='#f43f5e';} }
              return <button key={i} onClick={()=>pick(i)} style={{padding:'11px 14px',borderRadius:11,background:bg,border,color,fontSize:13,fontWeight:500,cursor:answered?'default':'pointer',textAlign:'left',fontFamily:"'Outfit',sans-serif"}}>{String.fromCharCode(65+i)}. {o}</button>;
            })}
          </div>
          {answered && <button onClick={nextQ} style={{width:'100%',padding:'11px',borderRadius:12,background:'linear-gradient(90deg,#f43f5e,#8b5cf6)',border:'none',color:'#fff',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:"'Outfit',sans-serif"}}>{qIdx<questions.length-1?'Next →':'Finish Battle'}</button>}
        </div>
      )}
      {phase==='result' && (
        <div style={{textAlign:'center',padding:'20px 0'}}>
          <div style={{fontSize:56,marginBottom:12}}>{playerScore>oppScore?'🏆':playerScore===oppScore?'🤝':'😤'}</div>
          <div style={{fontWeight:800,fontSize:18,color: playerScore>oppScore?'#06d6a0':playerScore===oppScore?'#ffd166':'#f43f5e',marginBottom:10}}>
            {playerScore>oppScore?'Victory!':playerScore===oppScore?'Draw!':'Defeated'}
          </div>
          <div style={{display:'flex',justifyContent:'center',gap:32,marginBottom:24}}>
            <div><div style={{fontSize:11,color:'#6b7280'}}>You</div><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:28,fontWeight:700,color:'#06d6a0'}}>{playerScore}</div></div>
            <div style={{fontSize:24,color:'#374151',alignSelf:'center'}}>:</div>
            <div><div style={{fontSize:11,color:'#6b7280'}}>{opp}</div><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:28,fontWeight:700,color:'#f43f5e'}}>{oppScore}</div></div>
          </div>
          <button onClick={onClose} style={{padding:'11px 28px',borderRadius:12,background:'linear-gradient(135deg,#f43f5e,#8b5cf6)',border:'none',color:'#fff',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:"'Outfit',sans-serif"}}>Done</button>
        </div>
      )}
    </Modal>
  );
};

// ─── UPGRADE MODAL ────────────────────────────────────────────────────
const UpgradeModal = ({ onClose, toast }) => {
  const plans = [
    { name:'Basic', price:'PKR 500', period:'/month', features:['500 MCQs/day','Basic Reports','5 Battles/day'], color:'#118ab2' },
    { name:'Pro', price:'PKR 1,200', period:'/month', features:['Unlimited MCQs','Full AI Reports','Unlimited Battles','Priority Support'], color:'#f43f5e', popular:true },
    { name:'Elite', price:'PKR 2,500', period:'/month', features:['Everything in Pro','1-on-1 Mentoring','Mock Tests','Offline Access'], color:'#a78bfa' },
  ];
  return (
    <Modal title="✦ Upgrade Your Plan" onClose={onClose} width={620}>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12}}>
        {plans.map(p=>(
          <div key={p.name} style={{padding:'18px 14px',borderRadius:16,background:`${p.color}0a`,border:`1px solid ${p.color}${p.popular?'55':'28'}`,position:'relative',textAlign:'center'}}>
            {p.popular && <div style={{position:'absolute',top:-10,left:'50%',transform:'translateX(-50%)',background:'linear-gradient(90deg,#f43f5e,#8b5cf6)',color:'#fff',fontSize:9,fontWeight:800,padding:'3px 12px',borderRadius:20,letterSpacing:'0.06em',whiteSpace:'nowrap'}}>MOST POPULAR</div>}
            <div style={{fontWeight:800,fontSize:15,color:'#f9fafb',marginBottom:4,marginTop:p.popular?6:0}}>{p.name}</div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:18,fontWeight:700,color:p.color,marginBottom:2}}>{p.price}</div>
            <div style={{fontSize:11,color:'#6b7280',marginBottom:14}}>{p.period}</div>
            <div style={{display:'flex',flexDirection:'column',gap:7,marginBottom:16,textAlign:'left'}}>
              {p.features.map(f=>(
                <div key={f} style={{display:'flex',alignItems:'center',gap:7,fontSize:11,color:'#9ca3af'}}>
                  <CheckCircle size={12} style={{color:p.color,flexShrink:0}}/>{f}
                </div>
              ))}
            </div>
            <button onClick={()=>{toast(`${p.name} plan selected! Redirecting to payment...`,'success');onClose();}} style={{width:'100%',padding:'9px',borderRadius:10,background:p.popular?`linear-gradient(135deg,#f43f5e,#8b5cf6)`:`${p.color}22`,border:p.popular?'none':`1px solid ${p.color}44`,color:p.popular?'#fff':p.color,fontSize:12,fontWeight:700,cursor:'pointer',fontFamily:"'Outfit',sans-serif"}}>
              {p.popular?'Get Pro →':'Select'}
            </button>
          </div>
        ))}
      </div>
    </Modal>
  );
};

// ─── NOTIFICATIONS PANEL ──────────────────────────────────────────────
const NotifPanel = ({ onClose }) => {
  const notifs = [
    { icon:'🔥', title:'Streak Alert!', msg:'Keep going — 1 more day for a 2-week streak!', time:'Just now', color:'#f43f5e', unread:true },
    { icon:'🏆', title:'Leaderboard Update', msg:'Ayesha K. overtook you by 450 points.', time:'2h ago', color:'#ffd166', unread:true },
    { icon:'🧠', title:'AI Insight Ready', msg:'New weak topic report generated for Chemistry.', time:'5h ago', color:'#a78bfa', unread:true },
    { icon:'⚔', title:'Battle Challenge', msg:'Hassan M. challenged you to a 1v1 battle.', time:'Yesterday', color:'#06d6a0', unread:false },
    { icon:'📊', title:'Weekly Report', msg:'Your weekly progress report is ready to view.', time:'2 days ago', color:'#118ab2', unread:false },
  ];
  const [items, setItems] = useState(notifs);
  const markRead = (i) => setItems(prev=>prev.map((n,idx)=>idx===i?{...n,unread:false}:n));

  return (
    <div style={{position:'fixed',top:60,right:20,zIndex:500,width:340,background:'#0a0d1a',border:'1px solid rgba(244,63,94,0.18)',borderRadius:18,boxShadow:'0 16px 60px rgba(0,0,0,0.6)',animation:'modalIn .2s ease',fontFamily:"'Outfit',sans-serif",overflow:'hidden'}}>
      <div style={{padding:'14px 18px',display:'flex',alignItems:'center',justifyContent:'space-between',borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
        <div style={{fontWeight:700,fontSize:14,color:'#f9fafb'}}>Notifications</div>
        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          <span style={{fontSize:11,color:'#f43f5e',background:'rgba(244,63,94,0.1)',padding:'2px 8px',borderRadius:20}}>{items.filter(n=>n.unread).length} new</span>
          <button onClick={onClose} style={{background:'none',border:'none',cursor:'pointer',color:'#6b7280'}}><X size={14}/></button>
        </div>
      </div>
      <div style={{maxHeight:380,overflowY:'auto'}}>
        {items.map((n,i)=>(
          <div key={i} onClick={()=>markRead(i)} style={{padding:'13px 18px',display:'flex',gap:12,alignItems:'flex-start',borderBottom:'1px solid rgba(255,255,255,0.04)',background:n.unread?'rgba(244,63,94,0.03)':'transparent',cursor:'pointer',transition:'background .15s'}}>
            <div style={{width:36,height:36,borderRadius:10,background:`${n.color}15`,border:`1px solid ${n.color}28`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,flexShrink:0}}>{n.icon}</div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,fontWeight:n.unread?700:500,color:n.unread?'#f9fafb':'#9ca3af',marginBottom:3}}>{n.title}</div>
              <div style={{fontSize:11,color:'#4b5563',lineHeight:1.5}}>{n.msg}</div>
              <div style={{fontSize:10,color:'#374151',marginTop:4}}>{n.time}</div>
            </div>
            {n.unread && <div style={{width:7,height:7,borderRadius:'50%',background:n.color,marginTop:4,flexShrink:0}}/>}
          </div>
        ))}
      </div>
      <div style={{padding:'12px 18px',borderTop:'1px solid rgba(255,255,255,0.05)'}}>
        <button onClick={()=>{setItems(prev=>prev.map(n=>({...n,unread:false})));}} style={{width:'100%',padding:'8px',borderRadius:10,background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.07)',color:'#9ca3af',fontSize:12,cursor:'pointer',fontFamily:"'Outfit',sans-serif"}}>Mark all as read</button>
      </div>
    </div>
  );
};

// ─── PAGE VIEWS ───────────────────────────────────────────────────────
const QBankPage = ({ toast, goBack }) => {
  const subjects = ['All','Biology','Chemistry','Physics','English'];
  const [active, setActive] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [search, setSearch] = useState('');
  const mcqs = [
    { id:1, q:'Which organelle is known as the powerhouse of the cell?', subject:'Biology', difficulty:'Easy', solved:true },
    { id:2, q:'What is the chemical formula of water?', subject:'Chemistry', difficulty:'Easy', solved:true },
    { id:3, q:'State Newton\'s First Law of Motion.', subject:'Physics', difficulty:'Medium', solved:false },
    { id:4, q:'What is the process by which plants make food using sunlight?', subject:'Biology', difficulty:'Easy', solved:false },
    { id:5, q:'Explain the concept of pH and its significance.', subject:'Chemistry', difficulty:'Hard', solved:false },
    { id:6, q:'What is the speed of light in vacuum?', subject:'Physics', difficulty:'Medium', solved:true },
    { id:7, q:'Define osmosis and give one example.', subject:'Biology', difficulty:'Medium', solved:false },
    { id:8, q:'What is an ionic bond?', subject:'Chemistry', difficulty:'Medium', solved:true },
  ];
  const filtered = mcqs.filter(m=>(active==='All'||m.subject===active)&&(difficulty==='All'||m.difficulty===difficulty)&&(!search||m.q.toLowerCase().includes(search.toLowerCase())));
  const diffColor = {Easy:'#06d6a0',Medium:'#ffd166',Hard:'#f43f5e'};
  const subColor = {Biology:'#06d6a0',Chemistry:'#ffd166',Physics:'#118ab2'};
  return (
    <div>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:22}}>
        <button onClick={goBack} style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:10,padding:'8px',cursor:'pointer',color:'#9ca3af',display:'flex'}}><ArrowLeft size={16}/></button>
        <div>
          <h2 style={{fontWeight:800,fontSize:20,color:'#f9fafb',fontFamily:"'Outfit',sans-serif"}}>Medix Q-Bank</h2>
          <div style={{fontSize:12,color:'#6b7280'}}>Browse and practice MCQs</div>
        </div>
      </div>
      <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:16}}>
        <div style={{flex:'1 1 200px',display:'flex',alignItems:'center',gap:8,padding:'9px 14px',borderRadius:11,background:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.07)'}}>
          <Search size={14} style={{color:'#374151'}}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search MCQs..." style={{background:'none',border:'none',outline:'none',fontSize:13,color:'#9ca3af',width:'100%',fontFamily:"'Outfit',sans-serif"}}/>
        </div>
        <select value={difficulty} onChange={e=>setDifficulty(e.target.value)} style={{padding:'9px 14px',borderRadius:11,background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',color:'#9ca3af',fontSize:13,cursor:'pointer',fontFamily:"'Outfit',sans-serif",outline:'none'}}>
          {['All','Easy','Medium','Hard'].map(d=><option key={d} value={d} style={{background:'#0a0d1a'}}>{d}</option>)}
        </select>
      </div>
      <div style={{display:'flex',gap:8,marginBottom:18,flexWrap:'wrap'}}>
        {subjects.map(s=>(
          <button key={s} onClick={()=>setActive(s)} style={{padding:'6px 16px',borderRadius:20,fontSize:12,fontWeight:600,cursor:'pointer',fontFamily:"'Outfit',sans-serif",background:active===s?'linear-gradient(90deg,#f43f5e,#8b5cf6)':'rgba(255,255,255,0.04)',border:active===s?'none':'1px solid rgba(255,255,255,0.08)',color:active===s?'#fff':'#6b7280'}}>{s}</button>
        ))}
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:10}}>
        {filtered.map(m=>(
          <div key={m.id} style={{padding:'16px 18px',borderRadius:14,background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.06)',display:'flex',alignItems:'center',gap:14}}>
            <div style={{width:36,height:36,borderRadius:10,background:`${subColor[m.subject]}14`,border:`1px solid ${subColor[m.subject]}28`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:10,fontWeight:800,color:subColor[m.subject],fontFamily:"'JetBrains Mono',monospace",flexShrink:0}}>
              {m.subject.slice(0,3).toUpperCase()}
            </div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,color:m.solved?'#6b7280':'#e5e7eb',marginBottom:6,fontWeight:500,lineHeight:1.5}}>{m.q}</div>
              <div style={{display:'flex',gap:8}}>
                <span style={{fontSize:10,color:diffColor[m.difficulty],background:`${diffColor[m.difficulty]}15`,padding:'2px 8px',borderRadius:20}}>{m.difficulty}</span>
                <span style={{fontSize:10,color:'#4b5563'}}>{m.subject}</span>
                {m.solved&&<span style={{fontSize:10,color:'#06d6a0',display:'flex',alignItems:'center',gap:4}}><Check size={10}/>Solved</span>}
              </div>
            </div>
            <button onClick={()=>toast(`Opening: "${m.q.slice(0,30)}..."`, 'info')} style={{padding:'8px 16px',borderRadius:10,background:m.solved?'rgba(6,214,160,0.08)':'rgba(244,63,94,0.1)',border:m.solved?'1px solid rgba(6,214,160,0.2)':'1px solid rgba(244,63,94,0.2)',color:m.solved?'#06d6a0':'#f43f5e',fontSize:12,fontWeight:600,cursor:'pointer',fontFamily:"'Outfit',sans-serif",whiteSpace:'nowrap'}}>
              {m.solved?'Review':'Solve'}
            </button>
          </div>
        ))}
        {filtered.length===0&&<div style={{textAlign:'center',padding:'40px',color:'#374151',fontSize:14}}>No MCQs found matching your filters.</div>}
      </div>
    </div>
  );
};

const TestSessionsPage = ({ toast, goBack }) => {
  const tests = [
    { name:'Full MDCAT Mock Test 1', subject:'All Subjects', mcqs:200, time:'3h', difficulty:'Hard', status:'Pending' },
    { name:'Biology: Genetics & Evolution', subject:'Biology', mcqs:50, time:'45m', difficulty:'Medium', status:'Completed', score:'42/50' },
    { name:'Chemistry: Organic Compounds', subject:'Chemistry', mcqs:40, time:'35m', difficulty:'Hard', status:'Pending' },
    { name:'Physics: Mechanics Complete', subject:'Physics', mcqs:60, time:'55m', difficulty:'Medium', status:'Completed', score:'51/60' },
    { name:'English: Grammar & Comprehension', subject:'English', mcqs:30, time:'25m', difficulty:'Easy', status:'Pending' },
  ];
  const diffColor = {Easy:'#06d6a0',Medium:'#ffd166',Hard:'#f43f5e'};
  return (
    <div>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:22}}>
        <button onClick={goBack} style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:10,padding:'8px',cursor:'pointer',color:'#9ca3af',display:'flex'}}><ArrowLeft size={16}/></button>
        <div>
          <h2 style={{fontWeight:800,fontSize:20,color:'#f9fafb',fontFamily:"'Outfit',sans-serif"}}>Test Sessions</h2>
          <div style={{fontSize:12,color:'#6b7280'}}>Full-length & topic-wise tests</div>
        </div>
        <button onClick={()=>toast('Custom test creation opened!','info')} style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:8,padding:'9px 16px',borderRadius:11,background:'linear-gradient(90deg,#f43f5e,#8b5cf6)',border:'none',color:'#fff',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:"'Outfit',sans-serif"}}>
          <Plus size={14}/>New Test
        </button>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:12}}>
        {tests.map((t,i)=>(
          <div key={i} style={{padding:'18px 20px',borderRadius:16,background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.06)',display:'flex',alignItems:'center',gap:16,flexWrap:'wrap'}}>
            <div style={{flex:1,minWidth:200}}>
              <div style={{fontWeight:700,fontSize:14,color:'#f9fafb',marginBottom:5}}>{t.name}</div>
              <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
                <span style={{fontSize:11,color:'#6b7280'}}>{t.subject}</span>
                <span style={{fontSize:11,color:'#4b5563'}}>·</span>
                <span style={{fontSize:11,color:'#6b7280'}}>{t.mcqs} MCQs</span>
                <span style={{fontSize:11,color:'#4b5563'}}>·</span>
                <span style={{fontSize:11,color:'#6b7280'}}>{t.time}</span>
                <span style={{fontSize:11,color:diffColor[t.difficulty],background:`${diffColor[t.difficulty]}15`,padding:'1px 8px',borderRadius:20}}>{t.difficulty}</span>
              </div>
            </div>
            {t.status==='Completed'&&<div style={{textAlign:'center'}}>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:15,fontWeight:700,color:'#06d6a0'}}>{t.score}</div>
              <div style={{fontSize:10,color:'#4b5563'}}>Score</div>
            </div>}
            <button onClick={()=>toast(`${t.status==='Completed'?'Reviewing':'Starting'}: "${t.name}"`, t.status==='Completed'?'info':'success')} style={{padding:'9px 18px',borderRadius:11,background:t.status==='Completed'?'rgba(6,214,160,0.08)':'linear-gradient(90deg,#f43f5e,#8b5cf6)',border:t.status==='Completed'?'1px solid rgba(6,214,160,0.2)':'none',color:t.status==='Completed'?'#06d6a0':'#fff',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:"'Outfit',sans-serif",whiteSpace:'nowrap'}}>
              {t.status==='Completed'?'Review':'Start Test'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const QuizBuilderPage = ({ toast, goBack }) => {
  const [form, setForm] = useState({ subjects:[], difficulty:'Mixed', count:20, timer:true, shuffle:true });
  const subjects = ['Biology','Chemistry','Physics','English','Logical Reasoning'];
  const toggle = (s) => setForm(f=>({...f,subjects:f.subjects.includes(s)?f.subjects.filter(x=>x!==s):[...f.subjects,s]}));
  return (
    <div>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:22}}>
        <button onClick={goBack} style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:10,padding:'8px',cursor:'pointer',color:'#9ca3af',display:'flex'}}><ArrowLeft size={16}/></button>
        <div>
          <h2 style={{fontWeight:800,fontSize:20,color:'#f9fafb',fontFamily:"'Outfit',sans-serif"}}>Quiz Builder</h2>
          <div style={{fontSize:12,color:'#6b7280'}}>Build your custom quiz session</div>
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
        {/* Left */}
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
          <div style={{padding:'18px',borderRadius:16,background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.07)'}}>
            <div style={{fontWeight:700,fontSize:13,color:'#f9fafb',marginBottom:12}}>Select Subjects</div>
            <div style={{display:'flex',flexDirection:'column',gap:9}}>
              {subjects.map(s=>(
                <label key={s} style={{display:'flex',alignItems:'center',gap:10,cursor:'pointer'}}>
                  <div onClick={()=>toggle(s)} style={{width:18,height:18,borderRadius:5,border:`2px solid ${form.subjects.includes(s)?'#f43f5e':'rgba(255,255,255,0.15)'}`,background:form.subjects.includes(s)?'#f43f5e':'transparent',display:'flex',alignItems:'center',justifyContent:'center',transition:'all .15s',cursor:'pointer',flexShrink:0}}>
                    {form.subjects.includes(s)&&<Check size={11} style={{color:'#fff'}}/>}
                  </div>
                  <span style={{fontSize:13,color:form.subjects.includes(s)?'#f9fafb':'#6b7280'}}>{s}</span>
                </label>
              ))}
            </div>
          </div>
          <div style={{padding:'18px',borderRadius:16,background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.07)'}}>
            <div style={{fontWeight:700,fontSize:13,color:'#f9fafb',marginBottom:12}}>Options</div>
            {[['Enable Timer','timer'],['Shuffle Questions','shuffle']].map(([label,key])=>(
              <label key={key} onClick={()=>setForm(f=>({...f,[key]:!f[key]}))} style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:10,cursor:'pointer'}}>
                <span style={{fontSize:13,color:'#9ca3af'}}>{label}</span>
                <div style={{width:38,height:22,borderRadius:11,background:form[key]?'#f43f5e':'rgba(255,255,255,0.1)',position:'relative',transition:'background .2s',border:'1px solid rgba(255,255,255,0.08)'}}>
                  <div style={{position:'absolute',top:2,left:form[key]?'calc(100% - 20px)':'2px',width:16,height:16,borderRadius:'50%',background:'#fff',transition:'left .2s',boxShadow:'0 1px 4px rgba(0,0,0,0.4)'}}/>
                </div>
              </label>
            ))}
          </div>
        </div>
        {/* Right */}
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
          <div style={{padding:'18px',borderRadius:16,background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.07)'}}>
            <div style={{fontWeight:700,fontSize:13,color:'#f9fafb',marginBottom:12}}>Difficulty</div>
            {['Easy','Medium','Hard','Mixed'].map(d=>(
              <button key={d} onClick={()=>setForm(f=>({...f,difficulty:d}))} style={{display:'block',width:'100%',textAlign:'left',padding:'9px 14px',borderRadius:10,marginBottom:7,background:form.difficulty===d?'rgba(244,63,94,0.1)':'transparent',border:form.difficulty===d?'1px solid rgba(244,63,94,0.25)':'1px solid transparent',color:form.difficulty===d?'#f43f5e':'#6b7280',fontSize:13,cursor:'pointer',fontFamily:"'Outfit',sans-serif",fontWeight:form.difficulty===d?700:400}}>
                {d==='Mixed'?'Mixed (Recommended)':d}
              </button>
            ))}
          </div>
          <div style={{padding:'18px',borderRadius:16,background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.07)'}}>
            <div style={{fontWeight:700,fontSize:13,color:'#f9fafb',marginBottom:4}}>Number of MCQs: <span style={{color:'#f43f5e',fontFamily:"'JetBrains Mono',monospace"}}>{form.count}</span></div>
            <input type="range" min="10" max="100" step="10" value={form.count} onChange={e=>setForm(f=>({...f,count:+e.target.value}))} style={{width:'100%',accentColor:'#f43f5e',cursor:'pointer',marginTop:8}}/>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:10,color:'#374151',marginTop:4}}><span>10</span><span>100</span></div>
          </div>
          <button onClick={()=>{
            if(form.subjects.length===0){toast('Please select at least one subject!','error');return;}
            toast(`Quiz created: ${form.count} MCQs from ${form.subjects.join(', ')}!`,'success');
          }} style={{padding:'13px',borderRadius:12,background:'linear-gradient(90deg,#f43f5e,#8b5cf6)',border:'none',color:'#fff',fontSize:14,fontWeight:800,cursor:'pointer',fontFamily:"'Outfit',sans-serif",boxShadow:'0 4px 20px rgba(244,63,94,0.35)'}}>
            🚀 Start Quiz
          </button>
        </div>
      </div>
    </div>
  );
};

const LeaderboardPage = ({ goBack }) => {
  const [filter, setFilter] = useState('Weekly');
  const full = [
    { rank:1, name:'Ayesha K.', score:'12,450', streak:28, accuracy:'91%', badge:'👑', change:'+2' },
    { rank:2, name:'Muhammad S.', score:'11,200', streak:21, accuracy:'88%', badge:'🔥', change:'+1' },
    { rank:3, name:'Abdul Rehman', score:'8,450', streak:12, accuracy:'84%', badge:'⚡', change:'—', isUser:true },
    { rank:4, name:'Zara T.', score:'7,890', streak:9, accuracy:'82%', badge:'⭐', change:'-1' },
    { rank:5, name:'Hassan M.', score:'6,200', streak:5, accuracy:'78%', badge:'💫', change:'+3' },
    { rank:6, name:'Fatima A.', score:'5,800', streak:7, accuracy:'76%', badge:'🌟', change:'-2' },
    { rank:7, name:'Bilal R.', score:'4,950', streak:3, accuracy:'74%', badge:'✨', change:'+1' },
    { rank:8, name:'Sara K.', score:'4,100', streak:2, accuracy:'71%', badge:'💡', change:'—' },
  ];
  return (
    <div>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:22}}>
        <button onClick={goBack} style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:10,padding:'8px',cursor:'pointer',color:'#9ca3af',display:'flex'}}><ArrowLeft size={16}/></button>
        <div>
          <h2 style={{fontWeight:800,fontSize:20,color:'#f9fafb',fontFamily:"'Outfit',sans-serif"}}>Leaderboard</h2>
          <div style={{fontSize:12,color:'#6b7280'}}>Top performers this {filter.toLowerCase()}</div>
        </div>
        <div style={{marginLeft:'auto',display:'flex',gap:6}}>
          {['Daily','Weekly','All Time'].map(f=>(
            <button key={f} onClick={()=>setFilter(f)} style={{padding:'6px 14px',borderRadius:20,fontSize:12,fontWeight:600,cursor:'pointer',fontFamily:"'Outfit',sans-serif",background:filter===f?'linear-gradient(90deg,#ffd166,#f97316)':'rgba(255,255,255,0.04)',border:'none',color:filter===f?'#fff':'#6b7280'}}>{f}</button>
          ))}
        </div>
      </div>
      {/* Podium top 3 */}
      <div style={{display:'flex',justifyContent:'center',alignItems:'flex-end',gap:12,marginBottom:24,padding:'20px 0'}}>
        {[full[1],full[0],full[2]].map((u,i)=>{
          const heights=[80,110,70]; const colors=['#c0c0c0','#ffd166','#cd7f32'];
          return (
            <div key={u.rank} style={{textAlign:'center',width:100}}>
              <div style={{fontSize:i===1?32:24,marginBottom:6}}>{u.badge}</div>
              <div style={{fontWeight:700,fontSize:12,color:'#f9fafb',marginBottom:4}}>{u.name.split(' ')[0]}</div>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:13,fontWeight:700,color:colors[i],marginBottom:8}}>{u.score}</div>
              <div style={{height:heights[i],background:`${colors[i]}18`,border:`2px solid ${colors[i]}55`,borderRadius:'10px 10px 0 0',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,fontWeight:800,color:colors[i]}}>{u.rank}</div>
            </div>
          );
        })}
      </div>
      {/* Full table */}
      <div style={{display:'flex',flexDirection:'column',gap:8}}>
        {full.map((u,i)=>(
          <div key={i} style={{display:'flex',alignItems:'center',gap:14,padding:'12px 16px',borderRadius:13,background:u.isUser?'rgba(244,63,94,0.07)':'rgba(255,255,255,0.02)',border:u.isUser?'1px solid rgba(244,63,94,0.2)':'1px solid rgba(255,255,255,0.05)'}}>
            <span style={{fontFamily:"'JetBrains Mono',monospace",fontWeight:700,fontSize:14,color:u.rank<=3?'#ffd166':'#374151',width:24,textAlign:'center'}}>{u.rank}</span>
            <span style={{fontSize:20}}>{u.badge}</span>
            <div style={{flex:1}}>
              <div style={{fontWeight:u.isUser?700:500,fontSize:13,color:u.isUser?'#fca5a5':'#d1d5db'}}>{u.name}{u.isUser&&' (You)'}</div>
              <div style={{fontSize:11,color:'#374151'}}>🔥 {u.streak} day streak · {u.accuracy} accuracy</div>
            </div>
            <span style={{fontSize:11,color:u.change.startsWith('+')?'#06d6a0':u.change==='-'?'#374151':'#f43f5e'}}>{u.change}</span>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:14,fontWeight:700,color:u.isUser?'#f43f5e':'#ffd166'}}>{u.score}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AIReportsPage = ({ goBack }) => {
  const weakTopics = [{name:'Electrostatics',score:42,color:'#f43f5e'},{name:'Chemical Equilibrium',score:55,color:'#ffd166'},{name:'Optics',score:48,color:'#f43f5e'},{name:'Organic Reactions',score:61,color:'#ffd166'}];
  const strongTopics = [{name:'Cell Biology',score:91,color:'#06d6a0'},{name:'Mechanics',score:88,color:'#06d6a0'},{name:'Alkanes',score:85,color:'#06d6a0'},{name:'Genetics',score:82,color:'#06d6a0'}];
  const weeklyData = [65,72,68,80,77,84,84];
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  return (
    <div>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:22}}>
        <button onClick={goBack} style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:10,padding:'8px',cursor:'pointer',color:'#9ca3af',display:'flex'}}><ArrowLeft size={16}/></button>
        <div>
          <h2 style={{fontWeight:800,fontSize:20,color:'#f9fafb',fontFamily:"'Outfit',sans-serif"}}>Progress & AI Reports</h2>
          <div style={{fontSize:12,color:'#6b7280'}}>AI-powered analysis of your performance</div>
        </div>
      </div>
      {/* Weekly chart */}
      <div style={{padding:'20px',borderRadius:18,background:'rgba(255,255,255,0.02)',border:'1px solid rgba(255,255,255,0.07)',marginBottom:20}}>
        <div style={{fontWeight:700,fontSize:14,color:'#f9fafb',marginBottom:16,display:'flex',alignItems:'center',gap:8}}><TrendingUp size={15} style={{color:'#06d6a0'}}/>Weekly Accuracy Trend</div>
        <div style={{display:'flex',alignItems:'flex-end',gap:8,height:120}}>
          {weeklyData.map((v,i)=>(
            <div key={i} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:6}}>
              <div style={{fontSize:10,color:'#06d6a0',fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>{v}%</div>
              <div style={{width:'100%',borderRadius:'6px 6px 0 0',background:`linear-gradient(180deg,${i===6?'#06d6a0':'#06d6a055'},${i===6?'#06d6a088':'#06d6a022'})`,height:`${v}%`,transition:'height 1s ease',border:`1px solid ${i===6?'#06d6a0':'#06d6a033'}`}}/>
              <div style={{fontSize:10,color:'#374151'}}>{days[i]}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div style={{padding:'18px',borderRadius:16,background:'rgba(244,63,94,0.05)',border:'1px solid rgba(244,63,94,0.15)'}}>
          <div style={{fontWeight:700,fontSize:13,color:'#f9fafb',marginBottom:14,display:'flex',alignItems:'center',gap:8}}><Target size={14} style={{color:'#f43f5e'}}/>Weak Areas</div>
          {weakTopics.map(t=>(
            <div key={t.name} style={{marginBottom:12}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:5,fontSize:12}}><span style={{color:'#9ca3af'}}>{t.name}</span><span style={{color:t.color,fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>{t.score}%</span></div>
              <div style={{height:4,background:'rgba(255,255,255,0.05)',borderRadius:2,overflow:'hidden'}}><div style={{height:'100%',width:`${t.score}%`,background:t.color,borderRadius:2}}/></div>
            </div>
          ))}
        </div>
        <div style={{padding:'18px',borderRadius:16,background:'rgba(6,214,160,0.05)',border:'1px solid rgba(6,214,160,0.15)'}}>
          <div style={{fontWeight:700,fontSize:13,color:'#f9fafb',marginBottom:14,display:'flex',alignItems:'center',gap:8}}><CheckCircle size={14} style={{color:'#06d6a0'}}/>Strong Areas</div>
          {strongTopics.map(t=>(
            <div key={t.name} style={{marginBottom:12}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:5,fontSize:12}}><span style={{color:'#9ca3af'}}>{t.name}</span><span style={{color:t.color,fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>{t.score}%</span></div>
              <div style={{height:4,background:'rgba(255,255,255,0.05)',borderRadius:2,overflow:'hidden'}}><div style={{height:'100%',width:`${t.score}%`,background:t.color,borderRadius:2}}/></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── DASHBOARD VIEW ───────────────────────────────────────────────────
const DashboardView = ({ setActiveNav, openQuizModal, openBattleModal, openUpgradeModal, toast }) => {
  const stats = [
    { label:'MCQs Solved', value:'4,284', icon:Database, pct:72, color:'#f43f5e', glow:'#f43f5e' },
    { label:'Avg Accuracy', value:'84%', icon:Target, pct:84, color:'#06d6a0', glow:'#06d6a0' },
    { label:'Test Attempts', value:'84', icon:FileText, pct:60, color:'#ffd166', glow:'#ffd166' },
    { label:'Study Hours', value:'112h', icon:Clock, pct:56, color:'#118ab2', glow:'#118ab2' },
  ];
  const recentTests = [
    { name:'Biology: Cell Structure', subject:'BIO', date:'Today, 10:30 AM', score:'38/40', acc:95, grade:'A+', color:'#06d6a0' },
    { name:'Chemistry: Organic FLP', subject:'CHEM', date:'Yesterday', score:'85/100', acc:85, grade:'A', color:'#ffd166' },
    { name:'Physics: Restart 3.0', subject:'PHY', date:'2 days ago', score:'42/50', acc:84, grade:'A', color:'#118ab2' },
  ];
  const leaderboard = [
    { rank:1, name:'Ayesha K.', score:'12,450', badge:'👑', sub:'+2 today' },
    { rank:2, name:'Muhammad S.', score:'11,200', badge:'🔥', sub:'+1 today' },
    { rank:3, name:'Abdul Rehman', score:'8,450', badge:'⚡', sub:'You', isUser:true },
  ];

  return (
    <>
      {/* HERO */}
      <div style={{marginBottom:26,borderRadius:24,padding:'34px 38px',position:'relative',overflow:'hidden',background:'linear-gradient(135deg, #0d0415 0%, #100820 45%, #070e1e 100%)',border:'1px solid rgba(244,63,94,0.22)'}}>
        <div style={{position:'absolute',left:0,right:0,height:80,background:'linear-gradient(180deg,transparent,rgba(244,63,94,0.025),transparent)',animation:'scan 5s linear infinite',pointerEvents:'none'}}/>
        <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at 80% 0%, rgba(244,63,94,0.1) 0%, transparent 55%)'}}/>
        <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at 20% 100%, rgba(139,92,246,0.07) 0%, transparent 50%)'}}/>
        <div style={{position:'absolute',top:20,right:30,opacity:0.06}} className="spin-slow">
          <svg width="140" height="140" viewBox="0 0 140 140"><polygon points="70,8 130,40 130,100 70,132 10,100 10,40" fill="none" stroke="#f43f5e" strokeWidth="1.5"/><polygon points="70,25 115,50 115,90 70,115 25,90 25,50" fill="none" stroke="#f43f5e" strokeWidth="1"/></svg>
        </div>
        <div style={{position:'relative'}}>
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:14}}>
            <span style={{display:'inline-flex',alignItems:'center',gap:6,fontSize:11,fontWeight:700,letterSpacing:'0.07em',color:'#f43f5e',background:'rgba(244,63,94,0.1)',border:'1px solid rgba(244,63,94,0.25)',padding:'4px 12px',borderRadius:20}}>
              <span style={{width:6,height:6,borderRadius:'50%',background:'#06d6a0',display:'inline-block'}}/>SESSION READY
            </span>
            <span style={{fontSize:11,color:'#374151'}}>Day 223 of prep</span>
          </div>
          <h1 style={{fontWeight:900,fontSize:30,color:'#fff',lineHeight:1.18,marginBottom:10,letterSpacing:'-0.03em'}}>
            Welcome back, <span style={{background:'linear-gradient(90deg,#f43f5e,#ec4899,#a78bfa)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>Abdul Rehman</span> 👋
          </h1>
          <p style={{fontSize:14,color:'#6b7280',maxWidth:480,lineHeight:1.7,marginBottom:24}}>
            "The future belongs to those who believe in the beauty of their dreams."<br/>
            <span style={{color:'#4b5563'}}>MDCAT 2026 · </span><strong style={{color:'#9ca3af'}}>142 days</strong> remaining.
          </p>
          <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
            <button onClick={openQuizModal} style={{display:'flex',alignItems:'center',gap:9,padding:'12px 24px',borderRadius:13,fontSize:14,fontWeight:700,color:'#fff',background:'linear-gradient(90deg,#f43f5e,#ec4899,#8b5cf6,#f43f5e)',backgroundSize:'250% 250%',animation:'gradMove 3s ease infinite',border:'none',cursor:'pointer',fontFamily:"'Outfit',sans-serif",boxShadow:'0 5px 28px rgba(244,63,94,0.45)'}}>
              <PlayCircle size={16}/> Resume Last Quiz
            </button>
            <button onClick={()=>setActiveNav('Test Sessions')} style={{display:'flex',alignItems:'center',gap:8,padding:'12px 20px',borderRadius:13,fontSize:14,fontWeight:600,background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',color:'#9ca3af',cursor:'pointer',fontFamily:"'Outfit',sans-serif"}}>
              View Schedule
            </button>
          </div>
        </div>
      </div>

      {/* STATS */}
      <div className="stat-row" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:26}}>
        {stats.map((s,i)=>(
          <div key={i} onClick={()=>toast(`Viewing ${s.label} details`,'info')} style={{padding:'20px',borderRadius:18,position:'relative',overflow:'hidden',background:'linear-gradient(145deg,rgba(4,6,15,0.98),rgba(10,14,28,0.95))',border:`1px solid ${s.color}28`,boxShadow:`inset 0 1px 0 ${s.color}18`,cursor:'pointer',transition:'transform .2s,box-shadow .2s'}} className="card-lift">
            <div style={{position:'absolute',bottom:-18,right:-18,opacity:0.06}}><s.icon size={80} style={{color:s.color}}/></div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:16}}>
              <div style={{width:36,height:36,borderRadius:10,background:`${s.color}16`,border:`1px solid ${s.color}28`,display:'flex',alignItems:'center',justifyContent:'center'}}><s.icon size={15} style={{color:s.color}}/></div>
              <RingProgress pct={s.pct} size={44} sw={3.5} color={s.color} glow={s.glow}/>
            </div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:28,fontWeight:700,color:'#fff',lineHeight:1,marginBottom:5}}><Counter value={s.value}/></div>
            <div style={{fontSize:12,color:'#6b7280',fontWeight:500}}>{s.label}</div>
            <div style={{marginTop:10,height:2,borderRadius:1,background:'rgba(255,255,255,0.05)'}}><div style={{height:'100%',width:`${s.pct}%`,background:s.color,borderRadius:1,boxShadow:`0 0 10px ${s.glow}60`,transition:'width 1.6s cubic-bezier(0.34,1.56,0.64,1)'}}/></div>
          </div>
        ))}
      </div>

      {/* TWO COL */}
      <div className="two-col" style={{display:'grid',gridTemplateColumns:'1fr 320px',gap:20,alignItems:'start'}}>
        <div style={{display:'flex',flexDirection:'column',gap:20}}>
          {/* AI Insights */}
          <div style={{borderRadius:20,background:'#060a17',border:'1px solid rgba(139,92,246,0.18)',overflow:'hidden'}}>
            <div style={{padding:'17px 22px',display:'flex',alignItems:'center',justifyContent:'space-between',borderBottom:'1px solid rgba(139,92,246,0.1)',background:'rgba(139,92,246,0.04)'}}>
              <div style={{display:'flex',alignItems:'center',gap:10}}>
                <div style={{width:36,height:36,borderRadius:10,background:'rgba(139,92,246,0.14)',border:'1px solid rgba(139,92,246,0.28)',display:'flex',alignItems:'center',justifyContent:'center'}}><BrainIcon size={18} style={{color:'#a78bfa'}}/></div>
                <div><div style={{fontWeight:700,fontSize:14,color:'#f9fafb'}}>Medix AI Insights</div><div style={{fontSize:11,color:'#6b7280'}}>Personalized · Updated 2h ago</div></div>
              </div>
              <button onClick={()=>setActiveNav('AI Reports')} style={{fontSize:10,fontWeight:800,letterSpacing:'0.07em',color:'#a78bfa',background:'rgba(139,92,246,0.1)',border:'1px solid rgba(139,92,246,0.22)',padding:'4px 12px',borderRadius:20,cursor:'pointer',fontFamily:"'Outfit',sans-serif"}}>✦ View Full Report</button>
            </div>
            <div style={{padding:'18px 22px',display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
              {[
                {title:'Weak Topics',sub:'Areas dragging your score',topics:['Electrostatics','Chem Equilibrium','Optics'],mcqs:45,color:'#f43f5e',icon:Target},
                {title:'Mastered Topics',sub:'Lock in your strong zones',topics:['Cell Biology','Mechanics','Alkanes'],mcqs:60,color:'#06d6a0',icon:CheckCircle},
              ].map((c,i)=>(
                <div key={i} className="card-lift" style={{padding:18,borderRadius:14,background:`${c.color}09`,border:`1px solid ${c.color}22`}}>
                  <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}><c.icon size={15} style={{color:c.color}}/><span style={{fontWeight:700,fontSize:13,color:'#f9fafb'}}>{c.title}</span></div>
                  <p style={{fontSize:11,color:'#6b7280',marginBottom:10,lineHeight:1.55}}>{c.sub}</p>
                  <div style={{marginBottom:14,display:'flex',flexWrap:'wrap',gap:4}}>{c.topics.map(t=><span key={t} style={{fontSize:10,color:c.color,background:`${c.color}15`,padding:'2px 8px',borderRadius:20}}>{t}</span>)}</div>
                  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                    <span style={{fontSize:12,color:'#4b5563'}}>{c.mcqs} MCQs</span>
                    <button onClick={openQuizModal} style={{fontSize:12,fontWeight:700,padding:'7px 16px',borderRadius:9,color:'#fff',background:c.color,border:'none',boxShadow:`0 3px 14px ${c.color}50`,cursor:'pointer',fontFamily:"'Outfit',sans-serif"}}>Start →</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* Recent Tests */}
          <div style={{borderRadius:20,background:'#060a17',border:'1px solid rgba(255,255,255,0.07)',overflow:'hidden'}}>
            <div style={{padding:'17px 22px',display:'flex',alignItems:'center',justifyContent:'space-between',borderBottom:'1px solid rgba(255,255,255,0.05)'}}>
              <div style={{display:'flex',alignItems:'center',gap:9,fontWeight:700,fontSize:15,color:'#f9fafb'}}><FileText size={15} style={{color:'#f43f5e'}}/> Recent Tests</div>
              <button onClick={()=>setActiveNav('Test Sessions')} style={{fontSize:12,color:'#f43f5e',display:'flex',alignItems:'center',gap:4,background:'none',border:'none',cursor:'pointer',fontFamily:"'Outfit',sans-serif"}}>View All <ChevronRight size={13}/></button>
            </div>
            <div style={{padding:'10px 22px 16px'}}>
              {recentTests.map((t,i)=>(
                <div key={i} onClick={()=>toast(`Reviewing: ${t.name}`,'info')} style={{display:'flex',alignItems:'center',gap:14,padding:'14px 0',borderBottom:i<recentTests.length-1?'1px solid rgba(255,255,255,0.04)':'none',cursor:'pointer'}} className="card-lift">
                  <div style={{width:46,height:46,borderRadius:13,flexShrink:0,background:`${t.color}12`,border:`1px solid ${t.color}28`,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:"'JetBrains Mono',monospace",fontSize:11,fontWeight:700,color:t.color}}>{t.subject}</div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontWeight:600,fontSize:13,color:'#e5e7eb',marginBottom:3}}>{t.name}</div>
                    <div style={{fontSize:11,color:'#374151',marginBottom:7}}>{t.date}</div>
                    <div style={{height:3,background:'rgba(255,255,255,0.05)',borderRadius:10,overflow:'hidden'}}><div style={{height:'100%',width:`${t.acc}%`,background:`linear-gradient(90deg,${t.color},${t.color}66)`,borderRadius:10,transition:'width 1.5s ease'}}/></div>
                  </div>
                  <div style={{textAlign:'right',flexShrink:0}}>
                    <div style={{fontFamily:"'JetBrains Mono',monospace",fontWeight:700,fontSize:18,color:'#fff',marginBottom:2}}>{t.grade}</div>
                    <div style={{fontSize:11,color:'#6b7280'}}>{t.score}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
          {/* Battle */}
          <div style={{borderRadius:20,overflow:'hidden',position:'relative',background:'linear-gradient(150deg,#100515,#18072a,#0a0d1a)',border:'1px solid rgba(244,63,94,0.3)',animation:'rglow 2.5s ease-in-out infinite'}} className="card-lift">
            <div style={{position:'absolute',inset:0,opacity:0.06,backgroundImage:`url("data:image/svg+xml,%3Csvg width='44' height='44' viewBox='0 0 44 44' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M22 4L40 14v16L22 40 4 30V14z' fill='none' stroke='%23f43f5e' stroke-width='0.8'/%3E%3C/svg%3E")`,backgroundSize:'44px 44px'}}/>
            <div style={{position:'absolute',top:-50,right:-30,width:180,height:180,borderRadius:'50%',background:'radial-gradient(circle,rgba(244,63,94,0.22)0%,transparent 65%)'}}/>
            <div style={{position:'relative',padding:'22px 20px'}}>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
                <div style={{width:36,height:36,borderRadius:10,background:'rgba(244,63,94,0.15)',display:'flex',alignItems:'center',justifyContent:'center'}}><Swords size={17} style={{color:'#f43f5e'}}/></div>
                <div><div style={{fontWeight:800,fontSize:16,color:'#fff'}}>Medix Takra</div><div style={{fontSize:11,color:'#7f1d1d'}}>1v1 Live Quiz Battles</div></div>
                <div style={{marginLeft:'auto',fontSize:11,color:'#06d6a0',background:'rgba(6,214,160,0.1)',border:'1px solid rgba(6,214,160,0.2)',padding:'3px 8px',borderRadius:20,display:'flex',alignItems:'center',gap:5}}>
                  <span style={{width:5,height:5,borderRadius:'50%',background:'#06d6a0',display:'inline-block'}}/>247
                </div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,margin:'16px 0'}}>
                {[['14','🏆','Victories','#f43f5e'],['3','🔥','Win Streak','#ffd166']].map(([v,ic,l,c])=>(
                  <div key={l} style={{padding:'13px 10px',borderRadius:12,background:`${c}0e`,border:`1px solid ${c}28`,textAlign:'center'}}>
                    <div style={{fontSize:22,marginBottom:4}}>{ic}</div>
                    <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:24,fontWeight:700,color:c}}>{v}</div>
                    <div style={{fontSize:10,color:'#4b5563',marginTop:2}}>{l}</div>
                  </div>
                ))}
              </div>
              <button onClick={openBattleModal} style={{width:'100%',padding:'13px',borderRadius:12,fontSize:14,fontWeight:800,color:'#fff',background:'linear-gradient(90deg,#f43f5e,#ec4899,#8b5cf6,#f43f5e)',backgroundSize:'250% 250%',animation:'gradMove 3s ease infinite',border:'none',cursor:'pointer',fontFamily:"'Outfit',sans-serif",boxShadow:'0 4px 24px rgba(244,63,94,0.45)',letterSpacing:'0.04em'}}>⚔ Find Opponent</button>
            </div>
          </div>

          {/* Leaderboard */}
          <div style={{borderRadius:20,background:'#060a17',border:'1px solid rgba(255,209,102,0.14)',overflow:'hidden'}}>
            <div style={{padding:'15px 18px',borderBottom:'1px solid rgba(255,209,102,0.08)',display:'flex',alignItems:'center',gap:8,background:'rgba(255,209,102,0.03)'}}>
              <Trophy size={15} style={{color:'#ffd166'}}/><span style={{fontWeight:700,fontSize:14,color:'#fef3c7'}}>Leaderboard</span>
              <span style={{marginLeft:'auto',fontSize:10,color:'#78350f',background:'rgba(255,209,102,0.1)',padding:'2px 8px',borderRadius:20}}>LIVE</span>
            </div>
            <div style={{padding:'10px 14px'}}>
              {leaderboard.map((u,i)=>(
                <div key={i} style={{display:'flex',alignItems:'center',gap:10,padding:'10px 12px',borderRadius:12,marginBottom:7,background:u.isUser?'rgba(244,63,94,0.08)':'rgba(255,255,255,0.02)',border:u.isUser?'1px solid rgba(244,63,94,0.22)':'1px solid rgba(255,255,255,0.04)'}}>
                  <span style={{fontSize:18}}>{u.badge}</span>
                  <div style={{flex:1}}><div style={{fontWeight:u.isUser?700:500,fontSize:13,color:u.isUser?'#fca5a5':'#d1d5db'}}>{u.name}</div><div style={{fontSize:10,color:'#374151'}}>{u.sub}</div></div>
                  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:14,fontWeight:700,color:u.isUser?'#f43f5e':'#ffd166'}}>{u.score}</div>
                </div>
              ))}
              <button onClick={()=>setActiveNav('Leaderboard')} style={{width:'100%',marginTop:4,padding:'9px',borderRadius:10,background:'rgba(255,209,102,0.05)',border:'1px solid rgba(255,209,102,0.12)',color:'#ffd166',fontSize:12,fontWeight:600,cursor:'pointer',fontFamily:"'Outfit',sans-serif"}}>View Full Rankings →</button>
            </div>
          </div>

          {/* Upgrade */}
          <div style={{borderRadius:20,overflow:'hidden',position:'relative',background:'linear-gradient(145deg,#080512,#0d0920)',border:'1px solid rgba(139,92,246,0.22)'}} className="card-lift">
            <div style={{position:'absolute',top:0,right:0,width:130,height:130,background:'radial-gradient(circle,rgba(139,92,246,0.15),transparent 68%)'}}/>
            <div style={{position:'relative',padding:'20px'}}>
              <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:14}}>
                <div><div style={{fontSize:10,color:'#7c3aed',letterSpacing:'0.12em',fontWeight:800,marginBottom:5}}>CURRENT PLAN</div><div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:24,fontWeight:700,color:'#a78bfa'}}>FREE<span style={{fontSize:11,color:'#6b7280',fontWeight:400,fontFamily:"'Outfit',sans-serif",marginLeft:6}}>/ tier</span></div></div>
                <Shield size={30} style={{color:'#7c3aed',opacity:0.35}}/>
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:7,marginBottom:16}}>
                {['Unlimited MCQ Access','Full AI Reports Suite','Priority Battle Matching'].map(f=>(
                  <div key={f} style={{display:'flex',alignItems:'center',gap:8,fontSize:12,color:'#6b7280'}}><Zap size={11} style={{color:'#7c3aed',flexShrink:0}}/>{f}</div>
                ))}
              </div>
              <button onClick={openUpgradeModal} style={{width:'100%',padding:'11px',borderRadius:12,fontSize:13,fontWeight:800,color:'#fff',background:'linear-gradient(90deg,#7c3aed,#4f46e5,#7c3aed)',backgroundSize:'200% 200%',animation:'gradMove 3s ease infinite',border:'none',cursor:'pointer',fontFamily:"'Outfit',sans-serif",boxShadow:'0 4px 20px rgba(124,58,237,0.38)'}}>✦ Upgrade to Pro</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────────────
export default function App() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [showQuiz, setShowQuiz] = useState(false);
  const [showBattle, setShowBattle] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [searchVal, setSearchVal] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);

  const addToast = (msg, type='info') => {
    const id = Date.now();
    setToasts(p=>[...p,{id,msg,type}]);
    setTimeout(()=>setToasts(p=>p.filter(t=>t.id!==id)), 4000);
  };
  const removeToast = (id) => setToasts(p=>p.filter(t=>t.id!==id));

  const allSearchable = [
    {label:'Dashboard',nav:'Dashboard'},{label:'Q-Bank - MCQs',nav:'Q-Bank'},{label:'Test Sessions',nav:'Test Sessions'},
    {label:'Quiz Builder',nav:'Quiz Builder'},{label:'1v1 Battle',nav:'Battle 1v1'},{label:'Leaderboard',nav:'Leaderboard'},
    {label:'AI Reports',nav:'AI Reports'},{label:'Upgrade Plan',nav:'Upgrade'},
    {label:'Cell Biology MCQ',nav:'Q-Bank'},{label:'Organic Chemistry',nav:'Q-Bank'},{label:'Physics Mechanics',nav:'Q-Bank'},
  ];

  useEffect(() => {
    if (!searchVal) { setSearchResults([]); return; }
    setSearchResults(allSearchable.filter(s=>s.label.toLowerCase().includes(searchVal.toLowerCase())).slice(0,5));
  }, [searchVal]);

  const navItems = [
    { name:'Dashboard', icon:Home },
    { name:'Q-Bank', icon:Database },
    { name:'Test Sessions', icon:FileText },
    { name:'Quiz Builder', icon:Settings },
    { name:'Battle 1v1', icon:Swords, isNew:true },
    { name:'Leaderboard', icon:Trophy },
    { name:'AI Reports', icon:BarChart3 },
    { name:'Upgrade', icon:Zap, highlight:true },
  ];

  const handleNav = (name) => {
    if (name==='Battle 1v1') { setShowBattle(true); }
    else if (name==='Upgrade') { setShowUpgrade(true); }
    else { setActiveNav(name); }
    setIsMobileOpen(false);
  };

  const renderPage = () => {
    switch(activeNav) {
      case 'Q-Bank': return <QBankPage toast={addToast} goBack={()=>setActiveNav('Dashboard')}/>;
      case 'Test Sessions': return <TestSessionsPage toast={addToast} goBack={()=>setActiveNav('Dashboard')}/>;
      case 'Quiz Builder': return <QuizBuilderPage toast={addToast} goBack={()=>setActiveNav('Dashboard')}/>;
      case 'Leaderboard': return <LeaderboardPage goBack={()=>setActiveNav('Dashboard')}/>;
      case 'AI Reports': return <AIReportsPage goBack={()=>setActiveNav('Dashboard')}/>;
      default: return <DashboardView setActiveNav={setActiveNav} openQuizModal={()=>setShowQuiz(true)} openBattleModal={()=>setShowBattle(true)} openUpgradeModal={()=>setShowUpgrade(true)} toast={addToast}/>;
    }
  };

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet"/>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        html,body{background:#04060f;height:100%;}
        ::-webkit-scrollbar{width:3px;}
        ::-webkit-scrollbar-thumb{background:rgba(244,63,94,0.2);border-radius:10px;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
        @keyframes orb{0%,100%{transform:translateY(0px) scale(1)}50%{transform:translateY(-20px) scale(1.04)}}
        @keyframes scan{from{top:-80px}to{top:110%}}
        @keyframes rglow{0%,100%{box-shadow:0 0 20px rgba(244,63,94,0.3)}50%{box-shadow:0 0 45px rgba(244,63,94,0.65)}}
        @keyframes gradMove{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
        @keyframes spin-slow{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes modalIn{from{opacity:0;transform:scale(0.95)}to{opacity:1;transform:scale(1)}}
        @keyframes toastIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
        @keyframes searchBar{from{width:0}to{width:100%}}
        .f-up{animation:fadeUp 0.55s cubic-bezier(.16,1,.3,1) both;}
        .orb{animation:orb 7s ease-in-out infinite;}
        .spin-slow{animation:spin-slow 10s linear infinite;}
        .card-lift{transition:transform .22s ease,box-shadow .22s ease;}
        .card-lift:hover{transform:translateY(-3px);}
        .nav-item{cursor:pointer;border:none;background:none;width:100%;display:flex;align-items:center;gap:11px;padding:9px 12px;border-radius:13px;margin-bottom:3px;transition:all .18s ease;font-family:'Outfit',sans-serif;}
        .nav-item:hover{background:rgba(244,63,94,0.07);}
        .input-el{font-family:'Outfit',sans-serif;background:none;border:none;outline:none;}
        .btn-el{cursor:pointer;border:none;font-family:'Outfit',sans-serif;}
        @media(min-width:1024px){.sidebar-wrap{position:static!important;transform:none!important;}}
        @media(max-width:1023px){.sidebar-wrap{transform:translateX(-100%)!important;}.sidebar-wrap.open{transform:translateX(0)!important;}.mob-menu{display:flex!important;}.main-pad{margin-left:0!important;}}
        @media(min-width:1024px){.main-pad{margin-left:258px;}.mob-menu{display:none!important;}}
        @media(max-width:880px){.two-col{grid-template-columns:1fr!important;}.stat-row{grid-template-columns:1fr 1fr!important;}}
        @media(max-width:480px){.stat-row{grid-template-columns:1fr!important;}}
      `}</style>

      <div style={{display:'flex',minHeight:'100vh',background:'#04060f',fontFamily:"'Outfit',sans-serif",position:'relative'}}>
        <div className="orb" style={{position:'fixed',top:'8%',left:'18%',width:560,height:560,borderRadius:'50%',background:'radial-gradient(circle,rgba(244,63,94,0.04)0%,transparent 68%)',pointerEvents:'none',zIndex:0}}/>
        <div className="orb" style={{position:'fixed',bottom:'5%',right:'12%',width:680,height:680,borderRadius:'50%',background:'radial-gradient(circle,rgba(79,70,229,0.045)0%,transparent 65%)',pointerEvents:'none',zIndex:0,animationDelay:'-3.5s'}}/>

        {/* SIDEBAR */}
        {isMobileOpen && <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.78)',zIndex:30,backdropFilter:'blur(5px)'}} onClick={()=>setIsMobileOpen(false)}/>}
        <div className={`sidebar-wrap${isMobileOpen?' open':''}`} style={{position:'fixed',top:0,left:0,height:'100%',zIndex:40,width:258,display:'flex',flexDirection:'column',background:'#060a17',borderRight:'1px solid rgba(244,63,94,0.09)'}}>
          <div style={{padding:'22px 18px 18px',display:'flex',alignItems:'center',gap:12,borderBottom:'1px solid rgba(255,255,255,0.04)'}}>
            <div style={{position:'relative',width:44,height:44,flexShrink:0}}>
              <div style={{position:'absolute',inset:0,borderRadius:13,background:'linear-gradient(135deg,#f43f5e,#ec4899,#8b5cf6)',opacity:0.85}}/>
              <div style={{position:'absolute',inset:2,borderRadius:11,background:'#060a17',display:'flex',alignItems:'center',justifyContent:'center'}}><span style={{fontFamily:"'Outfit',sans-serif",fontWeight:900,fontSize:19,color:'#f43f5e'}}>M</span></div>
              <div style={{position:'absolute',top:3,right:3,width:7,height:7,borderRadius:'50%',background:'#06d6a0',boxShadow:'0 0 7px #06d6a0'}}/>
            </div>
            <div><div style={{fontWeight:800,fontSize:17,color:'#f9fafb',letterSpacing:'-0.02em'}}>Medix</div><div style={{fontSize:9,color:'#f43f5e',fontWeight:700,letterSpacing:'0.15em'}}>PREP POINT</div></div>
            <button onClick={()=>setIsMobileOpen(false)} style={{marginLeft:'auto',background:'none',border:'none',cursor:'pointer',color:'#374151'}}><X size={15}/></button>
          </div>
          <div style={{margin:'14px 12px',padding:'14px 16px',borderRadius:16,background:'linear-gradient(135deg,rgba(244,63,94,0.1),rgba(139,92,246,0.06))',border:'1px solid rgba(244,63,94,0.18)',position:'relative',overflow:'hidden'}}>
            <div style={{position:'absolute',top:-20,right:-20,width:100,height:100,borderRadius:'50%',background:'radial-gradient(circle,rgba(244,63,94,0.12),transparent 70%)'}}/>
            <div style={{position:'relative'}}>
              <div style={{fontSize:9,letterSpacing:'0.14em',color:'#f43f5e',fontWeight:800,marginBottom:7}}>🎯 TARGET GOAL</div>
              <div style={{fontWeight:700,fontSize:13,color:'#f9fafb',marginBottom:12}}>King Edward Medical Uni</div>
              <div style={{display:'flex',gap:6}}>
                {[['142','D'],['08','H'],['45','M']].map(([v,l])=>(
                  <div key={l} style={{flex:1,background:'rgba(0,0,0,0.35)',borderRadius:9,padding:'8px 4px',textAlign:'center',border:'1px solid rgba(244,63,94,0.14)'}}>
                    <div style={{fontFamily:"'JetBrains Mono',monospace",fontWeight:700,fontSize:17,color:'#f43f5e'}}>{v}</div>
                    <div style={{fontSize:9,color:'#4b5563',letterSpacing:'0.08em',marginTop:1}}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <nav style={{flex:1,overflowY:'auto',padding:'2px 10px'}}>
            {navItems.map(item=>{
              const isActive = activeNav===item.name && item.name!=='Battle 1v1' && item.name!=='Upgrade';
              return (
                <button key={item.name} className="nav-item" onClick={()=>handleNav(item.name)} style={{background:isActive?'linear-gradient(90deg,rgba(244,63,94,0.14),rgba(139,92,246,0.06))':item.highlight?'rgba(255,209,102,0.06)':'transparent',border:isActive?'1px solid rgba(244,63,94,0.22)':item.highlight?'1px solid rgba(255,209,102,0.1)':'1px solid transparent'}}>
                  <div style={{width:30,height:30,borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',background:isActive?'rgba(244,63,94,0.14)':item.highlight?'rgba(255,209,102,0.1)':'rgba(255,255,255,0.04)',flexShrink:0}}>
                    <item.icon size={14} style={{color:isActive?'#f43f5e':item.highlight?'#ffd166':'#4b5563'}}/>
                  </div>
                  <span style={{fontSize:13,fontWeight:isActive?700:400,color:isActive?'#f9fafb':'#6b7280',flex:1,textAlign:'left'}}>{item.name}</span>
                  {item.isNew&&<span style={{fontSize:9,fontWeight:800,background:'linear-gradient(90deg,#f43f5e,#8b5cf6)',color:'#fff',padding:'2px 7px',borderRadius:20}}>NEW</span>}
                  {item.highlight&&<span style={{fontSize:9,fontWeight:800,color:'#ffd166',background:'rgba(255,209,102,0.12)',padding:'2px 7px',borderRadius:20}}>PRO</span>}
                </button>
              );
            })}
          </nav>
          <div style={{padding:'14px',borderTop:'1px solid rgba(255,255,255,0.04)',display:'flex',alignItems:'center',gap:10}}>
            <div style={{width:36,height:36,borderRadius:'50%',background:'linear-gradient(135deg,#f43f5e,#8b5cf6)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:800,fontSize:13,color:'#fff',border:'2px solid rgba(244,63,94,0.35)',flexShrink:0}}>AR</div>
            <div style={{flex:1,minWidth:0}}><div style={{fontWeight:700,fontSize:13,color:'#f9fafb'}}>Abdul Rehman</div><div style={{fontSize:11,color:'#f43f5e'}}>MDCAT 2026</div></div>
            <ChevronRight size={13} style={{color:'#374151'}}/>
          </div>
        </div>

        {/* MAIN */}
        <div className="main-pad" style={{flex:1,display:'flex',flexDirection:'column',minWidth:0}}>
          {/* TOPBAR */}
          <header style={{position:'sticky',top:0,zIndex:20,padding:'12px 24px',display:'flex',alignItems:'center',gap:12,background:'rgba(4,6,15,0.88)',backdropFilter:'blur(18px)',borderBottom:'1px solid rgba(244,63,94,0.07)'}}>
            <button className="mob-menu btn-el" style={{color:'#6b7280',display:'none'}} onClick={()=>setIsMobileOpen(true)}><Menu size={20}/></button>
            {/* Search */}
            <div style={{flex:1,maxWidth:320,position:'relative'}}>
              <div style={{display:'flex',alignItems:'center',gap:10,padding:'8px 14px',borderRadius:12,background:'rgba(255,255,255,0.03)',border:'1px solid rgba(255,255,255,0.07)'}}>
                <Search size={14} style={{color:'#374151'}}/>
                <input className="input-el" value={searchVal} onChange={e=>{setSearchVal(e.target.value);setShowSearch(true);}} onFocus={()=>setShowSearch(true)} onBlur={()=>setTimeout(()=>setShowSearch(false),200)} placeholder="Search topics, tests, MCQs..." style={{fontSize:13,color:'#9ca3af',width:'100%'}}/>
                {searchVal&&<button onClick={()=>{setSearchVal('');setShowSearch(false);}} style={{background:'none',border:'none',cursor:'pointer',color:'#374151'}}><X size={13}/></button>}
              </div>
              {showSearch && searchResults.length>0 && (
                <div style={{position:'absolute',top:'calc(100% + 6px)',left:0,right:0,background:'#0a0d1a',border:'1px solid rgba(244,63,94,0.18)',borderRadius:12,overflow:'hidden',boxShadow:'0 12px 40px rgba(0,0,0,0.5)',zIndex:100}}>
                  {searchResults.map((r,i)=>(
                    <div key={i} onMouseDown={()=>{handleNav(r.nav);setSearchVal('');setShowSearch(false);addToast(`Navigating to ${r.label}`,'info');}} style={{padding:'10px 16px',fontSize:13,color:'#9ca3af',cursor:'pointer',borderBottom:i<searchResults.length-1?'1px solid rgba(255,255,255,0.04)':'none',display:'flex',alignItems:'center',gap:10}} onMouseEnter={e=>e.currentTarget.style.background='rgba(244,63,94,0.06)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                      <Search size={12} style={{color:'#374151'}}/>{r.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:10}}>
              <div style={{display:'flex',alignItems:'center',gap:7,padding:'7px 13px',borderRadius:10,background:'rgba(244,63,94,0.08)',border:'1px solid rgba(244,63,94,0.2)'}}>
                <Flame size={14} style={{color:'#f43f5e'}}/>
                <span style={{fontWeight:800,fontSize:14,color:'#f43f5e',fontFamily:"'JetBrains Mono',monospace"}}>12</span>
                <span style={{fontSize:11,color:'#7f1d1d'}}>streak</span>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:7,padding:'7px 13px',borderRadius:10,background:'rgba(139,92,246,0.08)',border:'1px solid rgba(139,92,246,0.2)'}}>
                <Star size={14} style={{color:'#a78bfa'}}/>
                <span style={{fontWeight:800,fontSize:14,color:'#a78bfa',fontFamily:"'JetBrains Mono',monospace"}}>8,450</span>
                <span style={{fontSize:11,color:'#4c1d95'}}>pts</span>
              </div>
              <div style={{position:'relative'}}>
                <button onClick={()=>setShowNotif(p=>!p)} style={{width:38,height:38,borderRadius:10,background:showNotif?'rgba(244,63,94,0.1)':'rgba(255,255,255,0.04)',border:showNotif?'1px solid rgba(244,63,94,0.25)':'1px solid rgba(255,255,255,0.08)',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',position:'relative'}}>
                  <Bell size={15} style={{color:showNotif?'#f43f5e':'#6b7280'}}/>
                  <span style={{position:'absolute',top:8,right:8,width:6,height:6,borderRadius:'50%',background:'#f43f5e',border:'1px solid #04060f'}}/>
                </button>
                {showNotif && <NotifPanel onClose={()=>setShowNotif(false)}/>}
              </div>
            </div>
          </header>

          <main style={{flex:1,padding:'26px 26px 50px',overflowY:'auto',position:'relative',zIndex:1}}>
            {renderPage()}
          </main>
        </div>

        {/* MODALS */}
        {showQuiz && <QuizModal onClose={()=>setShowQuiz(false)} toast={addToast}/>}
        {showBattle && <BattleModal onClose={()=>setShowBattle(false)} toast={addToast}/>}
        {showUpgrade && <UpgradeModal onClose={()=>setShowUpgrade(false)} toast={addToast}/>}
        <Toast toasts={toasts} remove={removeToast}/>
      </div>
    </>
  );
}
