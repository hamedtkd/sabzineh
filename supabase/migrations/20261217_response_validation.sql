-- Optional hardening for new submissions; existing rows are not rewritten.
-- Review and test against a non-production copy before applying.
-- NOT VALID preserves historical rows while enforcing the constraint on new inserts.
alter table public.responses add constraint responses_valid_survey_v1 check ((
 jsonb_typeof(answers) = 'object'
 and answers->>'1' in ('دختر','پسر')
 and answers->>'2' in ('هفتم','هشتم','نهم','دهم','یازدهم','دوازدهم')
 and answers->>'3' in ('خیلی مهم','مهم','متوسط','کم','اصلاً مهم نیست')
 and answers->>'4' in ('کاملاً موافقم','موافقم','نظری ندارم','مخالفم','کاملاً مخالفم')
 and answers->>'5' in ('خیلی مفید','مفید','متوسط','کم','اصلاً مفید نیست')
 and answers->>'6' in ('خیلی مهم','مهم','متوسط','کم','اصلاً مهم نیست')
 and answers->>'7' in ('کتاب درسی','معلم','خانواده','اینترنت و رسانه','کتاب غیردرسی','تجربه شخصی')
 and answers->>'8' in ('توضیح معلم در کلاس','مشاهده عملی و کار با گیاه (کاشت، برداشت، لمس کردن)','بازی و مسابقه گروهی','تماشای فیلم و انیمیشن','بازدید از طبیعت یا مزرعه گیاهان دارویی','پروژه تحقیقاتی کوچک')
 and answers->>'9' in ('خواندن متن و کتاب','جستجو در اینترنت','پرسیدن از خانواده یا افراد محلی','مشاهده مستقیم گیاه در طبیعت','کار گروهی با دوستان')
 and answers->>'10' in ('فعالیت عملی (کاشت، آزمایش، ساخت)','بحث گروهی و گفتگو','بازی و مسابقه','ارائه و سخنرانی','تماشای فیلم')
 and answers->>'11' in ('آزمون کتبی','ارائه شفاهی','پروژه عملی (مثلاً تهیه دفترچه گیاه‌شناسی)','کار گروهی','بازی و مسابقه')
 and answers->>'12' in ('بله','خیر') and answers->>'13' in ('بله','خیر')
 and (not answers ? '14' or (jsonb_typeof(answers->'14') = 'string' and char_length(answers->>'14') <= 1000))
 and (not answers ? '15' or (jsonb_typeof(answers->'15') = 'string' and char_length(answers->>'15') <= 1000))
) is true) not valid;
