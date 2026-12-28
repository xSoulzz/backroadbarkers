import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {calendarApi} from '../calendar-api.ts'

test('owner publication lifecycle, stale edits and photo privacy',async t=>{
 const key=randomBytes(32).toString('hex')
 const server=createServer(calendarApi(':memory:',key))
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const base='http://127.0.0.1:'+server.address().port+'/api/content'
 const call=(method='GET',query='',data,authorized=true)=>fetch(base+query,{
  method,headers:authorized&&method!=='GET'?{Authorization:'Bearer '+key}:{},
  body:data?JSON.stringify(data):undefined
 })
 for(const method of ['POST','PUT','DELETE'])assert.equal((await call(method,'',undefined,false)).status,401)
 const draft={kind:'post',title:'Winter coats',body:'Hello',category:'Happy Clients',image:'',comparison:false,published:false}
 const {id}=await (await call('PUT','',draft)).json()
 assert.deepEqual(await (await call()).json(),[])
 assert.equal((await (await call('POST')).json()).length,1)
 const query='?id='+id+'&revision=1'
 assert.equal((await call('PUT',query,{...draft,published:true})).status,200)
 assert.equal((await call('DELETE',query)).status,409)
 assert.equal((await (await call()).json())[0].title,draft.title)
 assert.equal((await call('DELETE','?id='+id+'&revision=2')).status,200)
 assert.deepEqual(await (await call()).json(),[])
 const photo={...draft,kind:'photo',image:'data:image/jpeg;base64,/9j/2Q=='}
 assert.equal((await call('PUT','',{...photo,image:'not an image'})).status,400)
 const imageId=(await (await call('PUT','',photo)).json()).id
 const image='?image=1&id='+imageId
 assert.equal((await call('GET',image)).status,404)
 await call('PUT','?id='+imageId+'&revision=1',{...photo,published:true})
 assert.equal((await call('GET',image)).headers.get('content-type'),'image/jpeg')
 assert.equal((await (await call('GET','?kind=photo')).json()).length,1)
 await call('PUT','?id='+imageId+'&revision=2',photo)
 assert.equal((await call('GET',image)).status,404)
})
