import {randomBytes} from 'node:crypto'
import {writeFileSync,readFileSync} from 'node:fs'
const path='.env.calendar.local'
try {writeFileSync(path,randomBytes(32).toString('hex'),{flag:'wx',mode:0o600})}
catch(error){if(error.code!=='EEXIST')throw error}
console.log('Private owner key (keep this secret):',readFileSync(path,'utf8').trim())

