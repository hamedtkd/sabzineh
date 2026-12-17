import test from 'node:test';import assert from 'node:assert/strict';import {surveySchema,loginSchema} from '../src/schemas.js';import {questions} from '../src/questions.js';
const valid=Object.fromEntries(questions.map(([,o],i)=>[String(i+1),o?o[0]:'']));
test('accepts a complete survey with optional text empty',()=>assert.equal(surveySchema.safeParse(valid).success,true));
test('rejects absent or invalid choices',()=>{assert.equal(surveySchema.safeParse({...valid,3:''}).success,false);assert.equal(surveySchema.safeParse({...valid,3:'bad'}).success,false)});
test('rejects overly long open answers',()=>assert.equal(surveySchema.safeParse({...valid,14:'الف'.repeat(1001)}).success,false));
test('checks trimmed login email and required password',()=>{assert.equal(loginSchema.safeParse({email:'bad',password:'x'}).success,false);assert.equal(loginSchema.safeParse({email:'a@example.com',password:''}).success,false);assert.equal(loginSchema.parse({email:' a@example.com ',password:'test'}).email,'a@example.com')});
