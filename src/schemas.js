import {z} from 'zod';
import {questions} from './questions.js';
const fields=Object.fromEntries(questions.map(([,options],i)=>[String(i+1),options?z.string({error:'لطفاً یک گزینه انتخاب کن.'}).refine(value=>options.includes(value),{message:'لطفاً یک گزینه انتخاب کن.'}):z.string().max(1000,'پاسخ باید حداکثر ۱۰۰۰ نویسه باشد.').optional()]));
export const surveySchema=z.object(fields);
export const loginSchema=z.object({email:z.string().trim().email('یک ایمیل معتبر وارد کنید.'),password:z.string().min(1,'گذرواژه را وارد کنید.')});
