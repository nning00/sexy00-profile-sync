import test from 'node:test';
import assert from 'node:assert/strict';
import {getCityFaqs} from '../data/city-seo-content.ts';
import {hasCityQuestion, withCityPlanningFaq} from '../data/city-planning-faq.ts';

const cities = ['taipei', 'new-taipei', 'keelung', 'taoyuan', 'hsinchu', 'miaoli', 'taichung', 'changhua', 'nantou', 'yunlin', 'chiayi', 'tainan', 'kaohsiung', 'pingtung', 'yilan', 'hualien', 'taitung', 'penghu'];

test('all 18 first pages have distinct local questions and answers without changing saved FAQs', () => {
  const saved = Object.freeze([{question: '自訂問題', answer: '自訂解答'}]);
  const extras = cities.map(slug => {
    const result = withCityPlanningFaq(slug, 1, saved);
    assert.equal(result.length, 2, slug);
    assert.deepEqual(result.slice(1), saved, slug);
    assert.equal(withCityPlanningFaq(slug, 2, saved), saved);
    assert.deepEqual(withCityPlanningFaq(slug, 1, result), result);
    return result[0];
  });
  assert.equal(new Set(extras.map(item => item.question)).size, 18);
  assert.equal(new Set(extras.map(item => item.answer)).size, 18);
});

test('ignore punctuation and 台／臺 variations; retain the editor’s answer', () => {
  const [extra] = withCityPlanningFaq('taichung', 1, []);
  const saved = [{question: extra.question.replace('，', ' ').replace('？', '?'), answer: '以後台為準'}];
  assert.equal(withCityPlanningFaq('taichung', 1, saved), saved);
  assert.equal(hasCityQuestion([{question: '臺北 車站？', answer: '自訂'}], '台北車站?'), true);
  assert.equal(hasCityQuestion(saved, '不同題目？'), false);
});

test('unknown cities keep existing fallbacks; admin FAQs do not include the supplement', () => {
  const defaults = getCityFaqs('台北', []);
  assert.equal(withCityPlanningFaq('new-city', 1, defaults), defaults);
  const visible = withCityPlanningFaq('taipei', 1, defaults);
  assert.equal(visible.length, defaults.length + 1);
  assert.deepEqual(visible.slice(1), getCityFaqs('台北', null));
});
