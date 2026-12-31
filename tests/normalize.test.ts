import { describe, expect, it } from 'vitest';
import {
  containsPhrase,
  extractComparisonSubjects,
  normalizeForMatch,
  parseKeywordList,
  parseLineList,
  slugifyFilename,
  toEnglishDigits,
  toPersianDigits,
} from '../src/core/normalize';

describe('normalize utilities', () => {
  it('converts digits accurately in both directions', () => {
    expect(toEnglishDigits('۱۴۰۴-۰۵-۱۲')).toBe('1404-05-12');
    expect(toEnglishDigits('٤٥٦')).toBe('456');
    expect(toPersianDigits(1800)).toBe('۱۸۰۰');
  });

  it('normalizes Arabic variants and ZWNJ for reliable rule matching', () => {
    expect(normalizeForMatch('نرم‌افزار مديريت پروژه')).toBe('نرم افزار مدیریت پروژه');
    expect(containsPhrase('بهترین نرم‌افزار فروشگاهی', 'نرم افزار')).toBe(true);
    expect(containsPhrase('خريد كتاب آنلاين', 'خرید کتاب')).toBe(true);
    expect(containsPhrase('راهنمای خریداران', 'خرید')).toBe(false);
  });

  it('parses and deduplicates secondary keywords while excluding primary keyword', () => {
    const parsed = parseKeywordList(
      'سئو داخلی، سئو تکنیکال, سئو داخلی\nآموزش سئو؛  سئو محلی',
      'آموزش سئو'
    );
    expect(parsed).toEqual(['سئو داخلی', 'سئو تکنیکال', 'سئو محلی']);
  });

  it('parses line lists and strips bullet prefixes', () => {
    expect(parseLineList('- نکته اول\n• نکته دوم\n* نکته اول\nنکته سوم')).toEqual([
      'نکته اول',
      'نکته دوم',
      'نکته سوم',
    ]);
  });

  it('slugifies Persian and English filenames safely', () => {
    expect(slugifyFilename('راهنمای خرید لپ‌تاپ دانشجویی!')).toBe(
      'راهنمای-خرید-لپ-تاپ-دانشجویی'
    );
    expect(slugifyFilename('Next.js vs Remix')).toBe('nextjs-vs-remix');
    expect(slugifyFilename('   !!!   ')).toBe('content-brief');
  });

  it('extracts comparison subjects cleanly', () => {
    expect(extractComparisonSubjects('مقایسه منیزیم گلیسینات و سیترات')).toEqual([
      'منیزیم گلیسینات',
      'منیزیم سیترات',
    ]);
    expect(extractComparisonSubjects('ری‌اکت در برابر ویو')).toEqual([
      'ری‌اکت',
      'ویو',
    ]);
    expect(extractComparisonSubjects('Next.js vs Remix')).toEqual([
      'Next.js',
      'Remix',
    ]);
    expect(extractComparisonSubjects('آموزش مدیریت پروژه')).toBeUndefined();
  });
});
