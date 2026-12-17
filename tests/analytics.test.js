import test from 'node:test';
import assert from 'node:assert/strict';
import {safeCell,toCSV,filterRows,distribution} from '../src/analytics.js';
const rows=[{id:1,created_at:'2026-12-16T12:00:00Z',answers:{'1':'دختر','2':'هفتم','3':'مهم','14':'=1+1'}},{id:2,created_at:'2026-11-01T12:00:00Z',answers:{'1':'پسر','2':'نهم','3':'نامعتبر'}},{id:3,created_at:'2026-12-15T12:00:00Z',answers:{'1':'دختر','2':'نهم','3':'خیلی مهم','14':'متن، "آزمایش"'}}];
test('protects spreadsheet formulas and escapes CSV',()=>{assert.equal(safeCell('  =1+1'),"'  =1+1");assert.equal(safeCell('@sum'),"'@sum");const csv=toCSV(rows);assert.ok(csv.startsWith('\ufeff'));assert.ok(csv.includes('"\'=1+1"'));assert.ok(csv.includes('"متن، ""آزمایش"""'));});
test('filters grade, gender, date and search together',()=>{assert.deepEqual(filterRows(rows,{grade:'نهم',gender:'دختر',period:'7',search:'آزمایش'},Date.parse('2026-12-17T12:00:00Z')).map(r=>r.id),[3]);});
test('uses valid question answers as denominator',()=>{const d=distribution(rows,2);assert.equal(d.total,2);assert.equal(d.values.find(v=>v.label==='مهم').percent,50);});
test('empty dataset produces zero percentages',()=>{assert.equal(distribution([],2).values[0].percent,0);});
