import test from 'node:test'
import assert from 'node:assert/strict'
import {readingProgress} from './journey-progress.js'

test('A barra geral só exibe 100% ao marcar o último capítulo',()=>{
 const label=n=>readingProgress(n,1189).label
 assert.equal(label(0),'0%')
 assert.equal(label(1),'0,08%')
 assert.equal(label(1188),'99,92%')
 assert.equal(label(1189),'100%')
 assert.equal(readingProgress(1,1189).count,'1 de 1.189 capítulos')
})
