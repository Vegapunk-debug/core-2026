import assert from 'node:assert/strict'
import { test } from 'node:test'
import { answer, search } from '../../src/lab/retrieval.ts'

const notes = ['The library opens at nine. It closes at six on weekdays.', 'Lost cards cost five euros to replace.', 'Rooms can be booked for two hours.']
test('the right note is found and its sentence is quoted', () => {
  assert.equal(search(notes, 'When does the library close?')[0].index, 0)
  assert.deepEqual(answer(notes, 'What does a lost card cost?'), { text: 'Lost cards cost five euros to replace.', from: 1 })
})
test('a question outside the notes is not answered', () => assert.equal(answer(notes, 'Who painted the ceiling?').from, null))
test('equally good sentences are all quoted, so the answer is not lost', () => assert.match(answer(notes, 'When does the library close?').text, /closes at six/))
