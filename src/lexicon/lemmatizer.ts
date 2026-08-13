/**
 * 词形还原引擎 - 将单词的各种形态还原为词根形式
 */

// 使用数组避免 TypeScript 对象字面量重复 key 限制
// 所有不规则形态 [variation, lemma]
const IRREGULAR_PAIRS: [string, string][] = [
  // 过去式
  ['was', 'be'], ['were', 'be'],
  ['bore', 'bear'], ['beat', 'beat'], ['became', 'become'],
  ['began', 'begin'], ['bent', 'bend'], ['bet', 'bet'], ['bound', 'bind'],
  ['bit', 'bite'], ['bled', 'bleed'], ['blew', 'blow'], ['broke', 'break'],
  ['brought', 'bring'], ['built', 'build'], ['burnt', 'burn'], ['bought', 'buy'],
  ['cast', 'cast'], ['caught', 'catch'], ['chose', 'choose'], ['clung', 'cling'],
  ['came', 'come'], ['cost', 'cost'], ['crept', 'creep'], ['cut', 'cut'],
  ['dealt', 'deal'], ['dug', 'dig'], ['did', 'do'], ['drew', 'draw'],
  ['dreamt', 'dream'], ['drank', 'drink'], ['drove', 'drive'], ['dwelt', 'dwell'],
  ['ate', 'eat'], ['fell', 'fall'], ['fed', 'feed'], ['felt', 'feel'],
  ['fought', 'fight'], ['found', 'find'], ['fled', 'flee'], ['flew', 'fly'],
  ['forbade', 'forbid'], ['forgot', 'forget'], ['forgave', 'forgive'],
  ['froze', 'freeze'], ['got', 'get'], ['gave', 'give'], ['went', 'go'],
  ['ground', 'grind'], ['grew', 'grow'], ['hung', 'hang'], ['had', 'have'],
  ['heard', 'hear'], ['hid', 'hide'], ['hit', 'hit'], ['held', 'hold'],
  ['hurt', 'hurt'], ['kept', 'keep'], ['knelt', 'kneel'], ['knew', 'know'],
  ['laid', 'lay'], ['led', 'lead'], ['leant', 'lean'], ['leapt', 'leap'],
  ['learnt', 'learn'], ['left', 'leave'], ['lent', 'lend'], ['let', 'let'],
  ['lay', 'lie'], ['lit', 'light'], ['lost', 'lose'], ['made', 'make'],
  ['meant', 'mean'], ['met', 'meet'], ['overcame', 'overcome'],
  ['paid', 'pay'], ['pled', 'plead'], ['put', 'put'], ['quit', 'quit'],
  ['read', 'read'], ['rid', 'rid'], ['rode', 'ride'], ['rang', 'ring'],
  ['rose', 'rise'], ['ran', 'run'],
  ['said', 'say'], ['saw', 'see'], ['sought', 'seek'], ['sold', 'sell'],
  ['sent', 'send'], ['set', 'set'], ['sewed', 'sew'], ['shook', 'shake'],
  ['sheared', 'shear'], ['shone', 'shine'], ['shot', 'shoot'], ['showed', 'show'],
  ['shrank', 'shrink'], ['shut', 'shut'], ['sang', 'sing'], ['sank', 'sink'],
  ['sat', 'sit'], ['slew', 'slay'], ['slept', 'sleep'], ['slid', 'slide'],
  ['slit', 'slit'], ['smelt', 'smell'], ['spoke', 'speak'], ['sped', 'speed'],
  ['spelt', 'spell'], ['spent', 'spend'], ['spilt', 'spill'], ['spun', 'spin'],
  ['spat', 'spit'], ['split', 'split'], ['spread', 'spread'],
  ['sprang', 'spring'], ['stood', 'stand'], ['stole', 'steal'],
  ['stuck', 'stick'], ['stung', 'sting'], ['stank', 'stink'],
  ['struck', 'strike'], ['strove', 'strive'], ['swore', 'swear'],
  ['swept', 'sweep'], ['swelled', 'swell'], ['swam', 'swim'], ['swung', 'swing'],
  ['took', 'take'], ['taught', 'teach'], ['tore', 'tear'], ['told', 'tell'],
  ['thought', 'think'], ['threw', 'throw'], ['thrust', 'thrust'], ['trod', 'tread'],
  ['understood', 'understand'], ['upset', 'upset'],
  ['woke', 'wake'], ['wore', 'wear'], ['wove', 'weave'], ['wept', 'weep'],
  ['wet', 'wet'], ['won', 'win'], ['wound', 'wind'], ['withdrew', 'withdraw'],
  ['withstood', 'withstand'], ['wrung', 'wring'], ['wrote', 'write'],

  // 过去分词 (只有与过去式不同的)
  ['been', 'be'], ['born', 'bear'], ['beaten', 'beat'],
  ['begun', 'begin'], ['bitten', 'bite'],
  ['blown', 'blow'], ['broken', 'break'],
  ['chosen', 'choose'], ['done', 'do'], ['drawn', 'draw'], ['drunk', 'drink'],
  ['driven', 'drive'],
  ['eaten', 'eat'],
  ['fallen', 'fall'], ['flown', 'fly'], ['forbidden', 'forbid'],
  ['forgotten', 'forget'], ['forgiven', 'forgive'], ['frozen', 'freeze'],
  ['gotten', 'get'], ['given', 'give'], ['gone', 'go'], ['grown', 'grow'],
  ['hidden', 'hide'],
  ['known', 'know'],
  ['lain', 'lie'],
  ['overcome', 'overcome'], ['overridden', 'override'],
  ['ridden', 'ride'], ['rung', 'ring'], ['risen', 'rise'],
  ['sewn', 'sew'], ['shaken', 'shake'], ['shorn', 'shear'], ['shown', 'show'],
  ['shrunk', 'shrink'], ['sung', 'sing'], ['sunk', 'sink'], ['slain', 'slay'],
  ['spoken', 'speak'], ['sprung', 'spring'], ['stolen', 'steal'],
  ['stricken', 'strike'], ['striven', 'strive'], ['sworn', 'swear'],
  ['swollen', 'swell'], ['swum', 'swim'],
  ['taken', 'take'], ['torn', 'tear'], ['thrown', 'throw'], ['trodden', 'tread'],
  ['woken', 'wake'], ['worn', 'wear'], ['woven', 'weave'],
  ['withdrawn', 'withdraw'],
  ['written', 'write'],

  // 第三人称单数
  ['is', 'be'], ['does', 'do'], ['has', 'have'], ['goes', 'go'],
  ['says', 'say'], ['buys', 'buy'], ['catches', 'catch'],
  ['flies', 'fly'], ['lies', 'lie'], ['teaches', 'teach'],
  ['arises', 'arise'], ['becomes', 'become'], ['begins', 'begin'],
  ['brings', 'bring'], ['builds', 'build'], ['comes', 'come'],
  ['cuts', 'cut'], ['deals', 'deal'], ['digs', 'dig'], ['draws', 'draw'],
  ['drinks', 'drink'], ['drives', 'drive'], ['eats', 'eat'], ['falls', 'fall'],
  ['feeds', 'feed'], ['feels', 'feel'], ['fights', 'fight'], ['finds', 'find'],
  ['forgets', 'forget'], ['gives', 'give'], ['grows', 'grow'], ['hangs', 'hang'],
  ['hears', 'hear'], ['hides', 'hide'], ['hits', 'hit'], ['holds', 'hold'],
  ['hurts', 'hurt'], ['keeps', 'keep'], ['knows', 'know'], ['lays', 'lay'],
  ['leads', 'lead'], ['leaves', 'leave'], ['lends', 'lend'], ['lets', 'let'],
  ['loses', 'lose'], ['makes', 'make'], ['means', 'mean'], ['meets', 'meet'],
  ['pays', 'pay'], ['puts', 'put'], ['reads', 'read'], ['rides', 'ride'],
  ['rings', 'ring'], ['rises', 'rise'], ['runs', 'run'], ['sees', 'see'],
  ['seeks', 'seek'], ['sells', 'sell'], ['sends', 'send'], ['sets', 'set'],
  ['shakes', 'shake'], ['shines', 'shine'], ['shoots', 'shoot'],
  ['shows', 'show'], ['shrinks', 'shrink'], ['shuts', 'shut'],
  ['sings', 'sing'], ['sinks', 'sink'], ['sits', 'sit'], ['sleeps', 'sleep'],
  ['slides', 'slide'], ['speaks', 'speak'], ['spends', 'spend'],
  ['spins', 'spin'], ['spreads', 'spread'], ['stands', 'stand'],
  ['steals', 'steal'], ['sticks', 'stick'], ['strikes', 'strike'],
  ['swims', 'swim'], ['swings', 'swing'], ['takes', 'take'], ['tears', 'tear'],
  ['tells', 'tell'], ['thinks', 'think'], ['throws', 'throw'],
  ['understands', 'understand'], ['wakes', 'wake'], ['wears', 'wear'],
  ['wins', 'win'], ['winds', 'wind'], ['writes', 'write'],

  // -ing 形式（五字母及以下的短词：going/being/doing 等）
  ['going', 'go'], ['being', 'be'], ['doing', 'do'],
  ['dying', 'die'], ['lying', 'lie'],
  ['seeing', 'see'], ['saying', 'say'],
  ['tying', 'tie'], ['vying', 'vie'],

  // -ied / -ied 特殊形式（ie→y 变形的动词）
  ['died', 'die'], ['lied', 'lie'], ['tied', 'tie'],
  ['tries', 'try'], ['tried', 'try'],
  ['carries', 'carry'], ['carried', 'carry'],
  ['studies', 'study'], ['studied', 'study'],
  ['worries', 'worry'], ['worried', 'worry'],
  ['hurries', 'hurry'], ['hurried', 'hurry'],
];

// 构建运行时 Map (避免 TypeScript 编译时重复 key 检测)
const formMap = new Map<string, string>();
const lemmaSet = new Set<string>();
for (const [form, lemma] of IRREGULAR_PAIRS) {
  formMap.set(form, lemma);
  lemmaSet.add(lemma);
}

// 不规则名词复数
const NOUN_PAIRS: [string, string][] = [
  ['mice', 'mouse'], ['lice', 'louse'], ['children', 'child'],
  ['teeth', 'tooth'], ['feet', 'foot'], ['men', 'man'], ['women', 'woman'],
  ['geese', 'goose'], ['oxen', 'ox'], ['dice', 'die'],
  ['sheep', 'sheep'], ['deer', 'deer'], ['fish', 'fish'],
  ['species', 'species'], ['series', 'series'], ['offspring', 'offspring'],
  ['aircraft', 'aircraft'], ['moose', 'moose'], ['bison', 'bison'],
  ['swine', 'swine'], ['trout', 'trout'], ['salmon', 'salmon'],
  ['wolves', 'wolf'], ['knives', 'knife'], ['lives', 'life'],
  ['wives', 'wife'], ['shelves', 'shelf'], ['elves', 'elf'],
  ['leaves', 'leaf'], ['calves', 'calf'], ['halves', 'half'],
  ['thieves', 'thief'], ['loaves', 'loaf'],
  ['potatoes', 'potato'], ['tomatoes', 'tomato'], ['heroes', 'hero'],
  ['echoes', 'echo'], ['volcanoes', 'volcano'],
  ['analyses', 'analysis'], ['theses', 'thesis'], ['crises', 'crisis'],
  ['phenomena', 'phenomenon'], ['criteria', 'criterion'], ['data', 'datum'],
  ['media', 'medium'], ['bacteria', 'bacterium'],
  ['curricula', 'curriculum'], ['indices', 'index'],
  ['vertices', 'vertex'], ['matrices', 'matrix'],
  ['appendices', 'appendix'],

  // -ies 复数误伤保护（单数以 e 结尾，不是 y 结尾）
  ['movies', 'movie'], ['ties', 'tie'], ['pies', 'pie'],
  ['dies', 'die'], ['lies', 'lie'], ['fries', 'fry'],
  ['replies', 'reply'], ['supplies', 'supply'],

  // 以 s 结尾的不可数/单数名词保护（避免被 -s 规则误伤）
  ['this', 'this'], ['news', 'news'], ['means', 'means'],
  ['series', 'series'], ['species', 'species'],
  ['maths', 'maths'], ['physics', 'physics'], ['economics', 'economics'],
  ['statistics', 'statistics'], ['gymnastics', 'gymnastics'],
  ['politics', 'politics'], ['athletics', 'athletics'],
];

const nounMap = new Map<string, string>(NOUN_PAIRS);

// 不规则形容词
const ADJ_PAIRS: [string, string][] = [
  ['better', 'good'], ['best', 'good'],
  ['worse', 'bad'], ['worst', 'bad'],
  ['more', 'much'], ['most', 'much'],
  ['less', 'little'], ['least', 'little'],
  ['farther', 'far'], ['farthest', 'far'],
  ['further', 'far'], ['furthest', 'far'],
  ['elder', 'old'], ['eldest', 'old'],
];

const adjMap = new Map<string, string>(ADJ_PAIRS);

/**
 * 将单词还原为原形
 */
export function lemmatize(word: string): string {
  if (!word || word.length === 0) return word;
  const lower = word.toLowerCase();

  // 1. 查不规则动词
  const verbForm = formMap.get(lower);
  if (verbForm) return verbForm;

  // 2. 查不规则名词
  const nounForm = nounMap.get(lower);
  if (nounForm) return nounForm;

  // 3. 查不规则形容词
  const adjForm = adjMap.get(lower);
  if (adjForm) return adjForm;

  // 4. 规则变化
  if (lower.endsWith('ies') && lower.length > 4) {
    return lower.slice(0, -3) + 'y';
  }
  if (lower.endsWith('ves') && lower.length > 4) {
    return lower.slice(0, -3) + 'f';
  }
  if (lower.endsWith('ied') && lower.length > 4) {
    return lower.slice(0, -3) + 'y';
  }
  if (/s{2}es$|shes$|ches$|xes$|zzes$|oes$/.test(lower) && lower.length > 4) {
    return lower.slice(0, -2);
  }
  if (lower.endsWith('ed') && lower.length > 4 && !lower.endsWith('eed')) {
    const stem = lower.slice(0, -2);
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      return stem.slice(0, -1);
    }
    return stem;
  }
  if (lower.endsWith('ing') && lower.length > 5) {
    const stem = lower.slice(0, -3);
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      // 双写辅音：running → run, sitting → sit
      return stem.slice(0, -1);
    }
    if (/[aeiouy]$/.test(stem)) {
      // 词干以元音/y 结尾：playing→play, flying→fly, studying→study
      // （seeing→see 也在不规则表中优先命中）
      return stem;
    }
    // e 结尾动词去 e 加 ing：making → make, having → have
    return stem + 'e';
  }
  if (lower.endsWith('s') && !lower.endsWith('ss') && lower.length > 3) {
    return lower.slice(0, -1);
  }
  if (lower.endsWith('ly') && lower.length > 4) {
    const stem = lower.slice(0, -2);
    if (stem.endsWith('i')) return stem.slice(0, -1) + 'y';
    return stem;
  }
  if (lower.endsWith('er') && lower.length > 4) {
    const stem = lower.slice(0, -2);
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      return stem.slice(0, -1); // bigger → big, runner → run
    }
    if (stem.endsWith('i')) {
      return stem.slice(0, -1) + 'y'; // happier → happy, easier → easy
    }
    return stem;
  }
  if (lower.endsWith('est') && lower.length > 5) {
    const stem = lower.slice(0, -3);
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      return stem.slice(0, -1); // biggest → big
    }
    if (stem.endsWith('i')) {
      return stem.slice(0, -1) + 'y'; // happiest → happy, easiest → easy
    }
    return stem;
  }

  return lower;
}

/**
 * 检查是否为不规则词
 */
export function isIrregular(word: string): boolean {
  const lower = word.toLowerCase();
  return formMap.has(lower) || nounMap.has(lower) || adjMap.has(lower);
}
