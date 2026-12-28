import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {calendarApi} from '../calendar-api.ts'

test('only the owner can publish or remove valid future openings',async t=>{
 const secret=randomBytes(32).toString('hex')
 const server=createServer(calendarApi(':memory:',secret))
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const url='http://127.0.0.1:'+server.address().port+'/api/availability'
 const call=(method,slot='',key=secret)=>fetch(url+'?slot='+slot,{
  method,headers:key?{Authorization:'Bearer '+key}:{}
 })
 const list=async()=> (await (await call('GET','','')).json()).slots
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
