'use client'
import {useEffect,useState,useRef} from 'react'
import {Gift,Volume2,VolumeX,X,Send,LockKeyhole,Copy,Check,Snowflake,Music,Drama,BookOpen,Camera,Gamepad2,Palette,ChefHat,Bike,Film,Guitar,CircleHelp} from 'lucide-react'
import Ride from './Ride'
import {genders,times,quiz} from './shared'
const hobbies=['Singing','Dancing','Reading','Photography','Gaming','Art','Cooking','Sports','Movies','Music']
const icons=[Music,Drama,BookOpen,Camera,Gamepad2,Palette,ChefHat,Bike,Film,Guitar]
type State={stage:string,partner?:{gender:string,interests:string[]},messages?:{mine:number,id:number,body:string}[],score?:number,same?:number,online?:boolean}
const keyName='helloSantaKey'
export default function Home(){
 const [page,setPage]=useState('home'),[state,set]=useState<State>({stage:''}),[modal,show]=useState(''),[gender,G]=useState(''),[interests,I]=useState<string[]>([]),[slots,S]=useState<string[]>([]),[course,C]=useState(''),[extra,E]=useState(''),[answers,A]=useState<number[]>([]),[msg,M]=useState(''),[error,err]=useState(''),[opening,wrap]=useState(false),[busy,B]=useState(false),[sound,soundOn]=useState(false),[copied,copy]=useState(false)
 const audio=useRef<AudioContext|null>(null),serial=useRef(0),log=useRef<HTMLDivElement>(null),dialog=useRef<HTMLDialogElement>(null)
 const p=state.partner
 function go(next:string){err('');wrap(true);setTimeout(()=>{setPage(next);window.scrollTo(0,0)},650);setTimeout(()=>wrap(false),1250)}
 async function call(action:string,details={}){
 const n=++serial.current
 if(action!=='poll')B(true)
 try{
 let key=localStorage.getItem(keyName)
 if(action==='join'&&!key){key=crypto.randomUUID();localStorage.setItem(keyName,key)}
 if(!key)return
 const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,action,...details})})
 const data=await res.json() as State & {error?:string}
 if(n!==serial.current)return
 if(data.error){err(data.error);return}
 err('');set(data)
 if(action==='send')M('')
 if(data.stage==='end'){localStorage.removeItem(keyName);A([]);M('');setPage(action==='leave'?'home':'end');return}
 if(data.stage===page||page==='quiz'&&data.stage==='match')return
 if(action==='join'){setPage('search');if(data.stage==='match')setTimeout(()=>{if(n===serial.current)go('match')},2300)}
 else if(page==='home')setPage(data.stage)
 else go(data.stage)
 }catch{err('Could not connect to Santa. Please try again.')}finally{if(n===serial.current)B(false)}
 }
 useEffect(()=>{if(localStorage.getItem(keyName))void call('resume')},[])
 useEffect(()=>{
 if(busy||opening||!['search','waiting','chat','match','quiz','result'].includes(page))return
 const timer=setInterval(()=>{if(!document.hidden||page==='search')void call('poll')},page==='chat'?2300:4000)
 return ()=>clearInterval(timer)
 },[busy,opening,page])
 useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[page,state.messages?.at(-1)?.id])
 useEffect(()=>{if(modal)dialog.current?.showModal();else dialog.current?.close()},[modal])
 function music(){
 if(audio.current){void audio.current.close();audio.current=null;soundOn(false);return}
 const ctx=new AudioContext();audio.current=ctx;soundOn(true)
 function play(){if(audio.current!==ctx)return
 ;[659,659,659,0,659,659,659,0,659,784,523,587,659,0,0,0,698,698,698,698,698,659,659,659,659,587,587,659,587,0,784,0].forEach((f,i)=>{if(!f)return
 const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+i*.34;o.frequency.value=f;o.connect(v);v.connect(ctx.destination);v.gain.setValueAtTime(.042,t);v.gain.exponentialRampToValueAtTime(.0001,t+1);o.start(t);o.stop(t+1)})
 setTimeout(play,13000)}
 play()
 }
 function choices(items:string[],chosen:string[],update:(v:string[])=>void){return <div className="choices">{items.map((item,i)=>{const Icon=items===hobbies?icons[i]:null;return <button key={item} aria-pressed={chosen.includes(item)} onClick={()=>update(chosen.includes(item)?chosen.filter(x=>x!==item):[...chosen,item])}>{Icon&&<Icon size={17}/>}{item}</button>})}</div>}
 function gift(label:string,fn:()=>void,disabled=false){return <button className="cta" disabled={disabled||busy||opening} onClick={fn}><Gift size={23}/>{label}</button>}
 const partner=p&&<div className="partner"><strong>{p.gender}</strong><div>{p.interests.join(' · ')}</div></div>
 const leave=<button className="link" onClick={()=>show('leave')}>{page==='search'?'Cancel search':'Leave match'}</button>
 const home=page==='home'
 const custom=extra.split(',').map(x=>x.trim()).filter(Boolean)
 const all=[...new Set([...interests,...custom])]
 return <main className={home?'home':''}>
 <div className="sky" aria-hidden="true">{Array.from({length:85},(_,i)=><i key={i} style={{left:(i*71.7%100)+'%',animationDuration:9+i%13+'s',animationDelay:-(i*7.17%21)+'s',opacity:.35+i%6*.1,width:2+i%4}}>{i%9===0&&<Snowflake size={12+i%17}/>}</i>)}</div>
 <header><div className="brand"><Gift size={30}/>Hello Santa</div><nav><button onClick={()=>show('help')}><CircleHelp size={19}/>How it works</button><button className="circle" onClick={music} aria-label={sound?'Mute music':'Play music'}>{sound?<Volume2/>:<VolumeX/>}</button></nav></header>
 {home?<section className="hero">
 <div className="art"><Ride/><span>✦</span><span>✦</span></div>
 <h1>Secret Santa</h1>
 <p>Meet a mystery partner, play a little game,<br/>and see what you have in common.</p>
 {gift('Unwrap my match',()=>go('interests'))}
 <small><LockKeyhole size={15}/>Your identity stays secret</small>
 {error&&<p role="alert">{error}</p>}
 </section>:<section className={'panel '+page}>
 {['interests','details'].includes(page)&&<button className="close" aria-label="Close" onClick={()=>setPage('home')}><X/></button>}
 {page==='interests'&&<><b>Gift 1 of 5</b><h2>What do you love?</h2><p>Pick your interests to help Santa find a partner.</p>{choices(hobbies,interests,I)}
 <label>Other hobbies<input placeholder="Baking, hiking, chess…" value={extra} maxLength={100} onChange={e=>E(e.target.value)}/></label>
 {(all.length>15||custom.some(x=>x.length>26))&&<p>Use up to 15 hobbies, each under 27 characters.</p>}
 {gift('Open next gift',()=>go('details'),!all.length||all.length>15||custom.some(x=>x.length>26))}</>}
 {page==='details'&&<><b>Gift 2 of 5</b><h2>A little about you</h2><p>Only your gender and interests are shared.</p><h3>Gender</h3>{choices(genders,gender?[gender]:[],v=>G(v.at(-1)||''))}
 <label>Course or field of study (optional)<input value={course} maxLength={80} onChange={e=>C(e.target.value)} placeholder="e.g. Computer science"/></label>
 <h3>When are you free? (IST)</h3>{choices(times,slots,S)}
 {gift('Find my Secret Santa',()=>call('join',{gender,slots,course,interests:all}),!gender||!slots.length)}<button className="link" onClick={()=>setPage('interests')}>Back to interests</button></>}
 {page==='search'&&<><Ride flying/><h2>Santa’s on his way</h2><p>Looking for a partner in the live draw. Keep this page open while you wait.</p><button className="copy" onClick={async()=>{try{await navigator.clipboard.writeText(location.origin);copy(true);setTimeout(()=>copy(false),2200)}catch{err(location.origin)}}}>{copied?<Check/>:<Copy/>}{copied?'Link copied':'Copy invite link'}</button>{leave}</>}
 {page==='match'&&<><b>Gift 3 of 5</b><h2>Meet your mystery match</h2>{partner}<p>Santa has five quick questions for you both. Pick your favorites to see how well you click.</p>{gift('Play Santa’s game',()=>go('quiz'))}{leave}</>}
 {page==='quiz'&&<><b>Question {answers.length+1} of 5</b><h2>{quiz[answers.length][0]}</h2>{quiz[answers.length].slice(1).map((v,i)=><button className="option" key={v} disabled={busy} onClick={()=>answers.length===4?call('answer',{answers:[...answers,i]}):A([...answers,i])}>{v}</button>)}{leave}</>}
 {page==='waiting'&&<><Gift size={50}/><h2>Your answers are wrapped</h2><p>Santa will open your result when your partner finishes the game.</p>{leave}</>}
 {page==='result'&&<><b>Gift 4 of 5</b><h2>{state.score!>=60?'A merry match!':state.score!>=35?'Worth a chat!':'A surprise pairing'}</h2><p>You chose the same answer {state.same} out of 5 times. {state.score!>=60?'Santa thinks you’ll get along beautifully.':state.score!>=35?'Santa suggests starting with a favorite hobby.':'Santa suggests comparing your different tastes before deciding.'}</p>{partner}{gift('Unwrap private chat',()=>call('chat'))}{leave}</>}
 {page==='chat'&&<><b>Gift 5 of 5</b><h2>Secret chat</h2>{partner}<div className="log" ref={log} aria-live="polite">{!state.messages?.length&&<p>{state.online?'Your partner has opened chat.':'Your partner can read messages once they open chat.'} Try asking about their ideal gift.</p>}{state.messages?.map(m=><div key={m.id} className={m.mine?'mine':''}>{m.body}</div>)}</div>
 <form onSubmit={e=>{e.preventDefault();if(msg.trim()&&!busy)void call('send',{text:msg})}}><input aria-label="Message" maxLength={500} value={msg} onChange={e=>M(e.target.value)} placeholder="Write a message…"/><button disabled={!msg.trim()||busy} aria-label="Send message"><Send/></button></form><small>Keep names and contact details private.</small>{leave}</>}
 {page==='end'&&<><h2>This match has ended</h2><p>You can join a new draw whenever you’re ready.</p>{gift('Start again',()=>go('interests'))}</>}
 {error&&<p role="alert">{error}</p>}
 </section>}
 {opening&&<div className="unwrap" aria-hidden="true"><div className="parcel">{["base","lid"].map(part=><div key={part} className={part}>{[0,1,2,3,4,5].map(n=><i key={n}/>)}{part==="lid"&&<em/>}</div>)}<span>✦</span>{Array.from({length:14},(_,i)=><strong key={i} style={{transform:"rotate("+i*25.71+"deg)"}}>✦</strong>)}</div></div>}
 <dialog ref={dialog} onCancel={()=>show('')}><button className="close" aria-label="Close" onClick={()=>show('')}><X/></button>{modal==='help'?<><h2>How it works</h2><h3>Share your interests</h3><p>Choose hobbies, a course and free times. Only your gender and interests appear to your partner.</p><h3>Meet a mystery partner</h3><p>Everyone joins one draw. Santa adds a little luck to shared interests, studies and free time. You’ll need another participant online.</p><h3>Play and chat</h3><p>Answer five questions separately. Santa weighs your answers and preferences, then unlocks private chat. Use the same browser to return.</p></>:<><h2>Leave the draw?</h2><p>This ends the pairing for both people and deletes your chat and preferences from the draw.</p><button className="cta" onClick={()=>{show('');void call('leave')}}>Leave draw</button></>}</dialog>
 </main>
}


