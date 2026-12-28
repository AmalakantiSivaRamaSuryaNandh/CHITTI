import test from 'node:test'
import assert from 'node:assert/strict'
import {predict} from '../lib/predictor'

function exam(weight:number,marks?:number){
  return {weight,maxMarks:50,entry:marks===undefined?null:{marksObtained:marks}}
}
test('ungraded and unassigned weights both count as remaining',()=>{
  const result=predict([exam(40,35),exam(25)],80)
  assert.equal(result.remaining,60)
  assert.equal(result.needed,86.7)
  assert.equal(result.range,null)
})
test('zero is graded and impossible targets remain visible',()=>{
  assert.equal(predict([exam(50,0)],80).needed,160)
})
test('finished courses report a final grade',()=>{
  const result=predict([exam(40,40),exam(60,45)],90)
  assert.equal(result.needed,null)
  assert.equal(result.earned,86)
})
test('estimated range remains inside feasible grades',()=>{
  const result=predict([exam(20,0),exam(30,50)],70)
  assert.deepEqual(result.range,[30,80])
})
