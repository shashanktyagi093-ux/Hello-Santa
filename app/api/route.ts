import {env} from 'cloudflare:workers'
import {z} from 'zod'
import {genders,times,quiz} from '../shared'
import {players} from '../../db/schema'
type Player=typeof players.$inferSelect
const profile=z.object({
 gender:z.enum(genders as [string,...string[]]),
 interests:z.array(z.string().trim().min(1).max(26)).min(1).max(15),
 course:z.string().trim().max(80),
 slots:z.array(z.enum(times as [string,...string[]])).min(1).max(4)
})
const list=(s:string):string[]=>JSON.parse(s)
function overlap(a:string,b:string){
 const other=new Set(list(b).map(x=>x.toLowerCase()))
 return new Set(list(a).map(x=>x.toLowerCase()).filter(x=>other.has(x))).size
}
function affinity(a:Player,b:Player){
 return Math.min(3,overlap(a.interests,b.interests))*10+Math.min(2,overlap(a.slots,b.slots))*8+(a.course&&a.course===b.course?4:0)
}
export async function POST(req:Request){
 const result=(data:object,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
 const fail=(error:string)=>result({error},400)
 if(!req.headers.get('content-type')?.startsWith('application/json'))return fail('Use JSON.')
 const data=await req.json().catch(()=>null) as any
 if(!data||!z.string().uuid().safeParse(data.key).success)return fail('Invalid session.')
 const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data.key)))).join('-')
 const db=env.DB!
 const sql=(s:string,...args:(string|number)[])=>db.prepare(s).bind(...args)
 const now=Date.now()
 const self=()=>sql('SELECT * FROM players WHERE id=?',id).first<Player>()
 if(data.action==='join'){
 const valid=profile.safeParse(data)
 if(!valid.success)return fail('Check your interests and free time.')
 const p=valid.data
 await sql("INSERT OR IGNORE INTO players(id,room,gender,interests,course,slots,active) VALUES(?,'all',?,?,?,?,?)",id,p.gender,JSON.stringify(p.interests),p.course.toLowerCase(),JSON.stringify(p.slots),now).run()
 }
 let me=await self()
 if(!me)return result({stage:'end'})
 if(data.action==='leave'){
 await db.batch([sql('DELETE FROM messages WHERE pair=(SELECT pair FROM players WHERE id=?)',id),sql('DELETE FROM players WHERE pair=(SELECT pair FROM players WHERE id=?) OR id=?',id,id)])
 return result({stage:'end'})
 }
 if(!me.pair){
 if(data.action==='join')return result({stage:'search'})
 if(now-me.active>10000)await sql('UPDATE players SET active=? WHERE id=?',now,id).run()
 const {results}=await sql("SELECT * FROM players WHERE room='all' AND pair IS NULL AND id<>? AND active>? ORDER BY random() LIMIT 80",id,now-45000).all<Player>()
 if(results.length){
 const a=me
 const rank=results.map(p=>({p,value:Math.random()*35+affinity(a,p)})).sort((x,y)=>y.value-x.value)
 const other=rank[0].p.id
 await sql('UPDATE players SET pair=? WHERE id IN (?,?) AND (SELECT COUNT(*) FROM players WHERE id IN (?,?) AND pair IS NULL)=2',crypto.randomUUID(),id,other,id,other).run()
 }
 me=await self()
 if(!me)return result({stage:'end'})
 if(!me.pair)return result({stage:'search'})
 }
 const pair=me.pair
 if(data.action==='answer'){
 if(!z.array(z.union([z.literal(0),z.literal(1)])).length(quiz.length).safeParse(data.answers).success)return fail('Answer all five questions.')
 await sql('UPDATE players SET answers=? WHERE id=? AND pair=? AND answers IS NULL',JSON.stringify(data.answers),id,pair).run()
 me=(await self())!
 if(!me)return result({stage:'end'})
 }
 const them=await sql('SELECT * FROM players WHERE pair=? AND id<>?',pair,id).first<Player>()
 if(!them)return result({stage:'end'})
 const partner={gender:them.gender,interests:list(them.interests)}
 if(!me.answers||!them.answers)return result({partner,stage:me.answers?'waiting':'match'})
 const otherAnswers=JSON.parse(them.answers)
 const same=JSON.parse(me.answers).filter((v:number,i:number)=>v===otherAnswers[i]).length
 const score=affinity(me,them)+same*10
 const summary={partner,score,same}
 if(data.action==='chat'){
 await sql('UPDATE players SET ready=1 WHERE id=? AND pair=?',id,pair).run()
 me.ready=1
 }
 if(!me.ready)return result({...summary,stage:'result'})
 if(data.action==='send'){
 const msg=z.string().trim().min(1).max(500).safeParse(data.text)
 if(!msg.success)return fail('Write up to 500 characters.')
 await sql('INSERT INTO messages(pair,sender,body,sent) SELECT pair,id,?,? FROM players WHERE id=? AND pair=? AND NOT EXISTS (SELECT 1 FROM messages WHERE pair=? AND sender=? AND sent>?)',msg.data,now,id,pair,pair,id,now-600).run().then(r=>{if(!r.meta.changes)throw new Error('Slow down')}).catch(()=>{me!.ready=0})
 if(!me.ready)return fail('Wait a moment before sending again.')
 }
 const {results}=await sql('SELECT id,body,sender=? AS mine FROM messages WHERE pair=? ORDER BY id DESC LIMIT 100',id,pair).all()
 return result({...summary,stage:'chat',online:!!them.ready,messages:results.reverse()})
}

