import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {calendarApi} from '../calendar-api.ts'

async function calendar(t){
 const secret=randomBytes(32).toString('hex')
 const server=createServer(calendarApi(':memory:',secret))
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const url='http://127.0.0.1:'+server.address().port+'/api/availability'
 const call=(method,slots=[],key=secret)=>fetch(url+'?'+new URLSearchParams([slots].flat().map(slot=>['slot',slot])),{
  method,headers:key?{Authorization:'Bearer '+key}:{}
 })
 const list=async()=> (await (await call('GET',[],'')).json()).slots
 return {call,list}
}

test('only the owner can publish or remove valid future openings',async t=>{
 const {call,list}=await calendar(t)
 assert.deepEqual(await list(),[])
 const slot='2090-08-06T11:30'
 assert.equal((await call('POST','','bad')).status,401)
 assert.equal((await call('POST')).status,200)
 assert.equal((await call('PUT',slot,'')).status,401)
 for(const value of ['2001-01-01T12:00','2090-02-30T10:30','invalid','2090-04-04T24:00'])
  assert.equal((await call('PUT',value)).status,400)
 assert.equal((await call('PUT',slot)).status,200)
 assert.equal((await call('PUT',slot)).status,409)
 assert.equal((await call('DELETE',slot,'bad')).status,401)
 assert.deepEqual(await list(),[slot])
 assert.equal((await call('DELETE',slot)).status,200)
 assert.deepEqual(await list(),[])
})

test('an owner can publish several dates and times together and remove just one',async t=>{
 const {call,list}=await calendar(t)
 const early='2090-05-03T09:30'
 const late='2090-05-03T15:00'
 const other='2090-06-01T08:15'
 assert.equal((await call('PUT',[early,late],'')).status,401)
 assert.equal((await call('PUT',[early,'2090-05-33T09:40'])).status,400)
 assert.equal((await call('PUT',[early,'2001-02-01T09:00'])).status,400)
 assert.equal((await call('PUT',Array(101).fill(early))).status,400)
 assert.deepEqual(await list(),[])
 assert.equal((await call('PUT',[late,early,early])).status,200)
 assert.equal((await call('PUT',[late,other])).status,200)
 assert.equal((await call('PUT',[early,other])).status,409)
 assert.equal((await call('DELETE',[early,late])).status,400)
 assert.deepEqual(await list(),[early,late,other])
 assert.equal((await call('DELETE',late)).status,200)
 assert.deepEqual(await list(),[early,other])
})
