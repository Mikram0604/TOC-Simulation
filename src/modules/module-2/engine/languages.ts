export const questions = [['Alternating a’s and b’s', 'No two neighbouring letters are the same.', '', '(ε+b)(ab)*(ε+a)', 'aba', 'abba', 'Start with either letter.', 'Every next letter must be different.', 'Use ab pairs, with an optional b before and an optional a after.'], ['Even length', 'The number of letters in w is even.', '', '((a+b)(a+b))*', 'abba', 'aba', 'One (a+b) lets you pick one letter.', 'Two choices side by side make a pair.', 'Repeat complete pairs. Zero pairs give ε, whose length is even.'], ['Odd length', 'The number of letters in w is odd.', '', '((a+b)(a+b))*(a+b)', 'aba', 'abba', 'Leave one letter for the end.', 'Group all the earlier letters into pairs.', 'Even length plus one letter is always odd.'], ['At most two letters', 'The length of w is 0, 1 or 2.', '', '(ε+a+b)(ε+a+b)', 'ab', 'aba', 'Draw two empty spaces.', 'Each space can hold a, b or nothing.', 'Leave both blank for ε. There is no third space.'], ['At most one pair of zeros', 'The substring 00 occurs at most once, counting overlaps.', '', '(1+01)*(ε+0)+(1+01)*00(1+10)*', '1001', '000', 'First allow no 00. Write isolated zeros as 01, with an optional last 0.', 'For exactly one pair, put 00 in the middle. A nonempty left part must end in 1 and a nonempty right part must start with 1.', 'Join those two cases with +. In 000, the first two zeros and the last two zeros make two pairs.'], ['At least one a and one b', 'Both a and b occur somewhere in w.', '', '(a+b)*ab(a+b)*+(a+b)*ba(a+b)*', 'aab', 'aaa', 'If both letters appear, the word must change letters somewhere.', 'That change is either ab or ba.', 'Anything can come before and after the change.'], ['Ends in b without aa', 'The last symbol is b and no two a’s are consecutive.', '', '(b+ab)(b+ab)*', 'abb', 'aab', 'Every a must be followed by b.', 'Read the word in pieces. Each piece is b or ab.', 'Use at least one piece because the word must end in b.'], ['Second letter from the right is a', 'The next-to-last symbol of w is a.', '', '(a+b)*a(a+b)', 'bab', 'abb', 'Start with the final letter. It can be a or b.', 'Immediately before it, put a.', 'The part before those two letters can be anything, even empty.'], ['Starts with a and ends with b', 'The first symbol is a and the last symbol is b.', '', 'a(a+b)*b', 'aab', 'baa', 'Write a on the left.', 'Write b on the right.', 'Fill the gap with any letters. Leaving it empty makes ab.'], ['Matching first and last letters', 'The first and last symbols are the same. A single letter counts.', '', 'a+b+a(a+b)*a+b(a+b)*b', 'aba', 'abb', 'A one-letter word starts and ends with that same letter.', 'For longer words choose a at both ends, or b at both ends.', 'The middle is unrestricted. The first two terms cover the single-letter case.'], ['Even a’s followed by odd b’s', 'w = aᵐbⁿ, where m is even and n is odd.', '', '(aa)*(bb)*b', 'aab', 'aabb', 'Write a’s in pairs.', 'Write b’s in pairs too.', 'Add one more b. All a’s must come before the b’s.'], ['Even total length in two blocks', 'w = aᵐbⁿ, where m + n is even.', '', '(aa)*(bb)*+(aa)*a(bb)*b', 'abbb', 'abb', 'All a’s come first. Then come all the b’s.', 'Two even counts give an even total.', 'Two odd counts also work. Add one a and one b to the paired blocks.'], ['Product of counts at least three', 'w = aⁿbᵐ, where n ≥ 1, m ≥ 1 and nm ≥ 3.', '', 'abbbb*+aaaa*b+aaa*bbb*', 'abbb', 'abb', 'With one a you need at least three b’s.', 'With one b you need at least three a’s.', 'Otherwise both counts are at least two. Their product is at least four.'], ['Same ends, at least two letters', 'The length is at least two and the first and last symbols match.', 'PYQ · Q3(a)(ii)', 'a(a+b)*a+b(a+b)*b', 'aba', 'a', 'Reserve two different positions for the ends.', 'Put a in both positions, or b in both.', 'Fill the middle with any sequence, including ε.'], ['Two consecutive a’s', 'Find the part of (a+b)*aa(a+b)* that every matching word needs.', 'PYQ · Q3(b) adapted', '(a+b)*aa(a+b)*', 'baab', 'aba', 'The middle aa has no star. Both a’s must be there.', 'The starred parts let any letters appear on either side.', 'Choose both sides empty to get the shortest word, aa.']];

import { budget, StepLimit } from './limits';

function assertIndex(i: number) {
  if (!Number.isInteger(i) || i < 0 || i >= questions.length) throw new RangeError('Question index out of range: ' + i);
}

function badAlphabetIndices(i: number, w: string) {
  const alpha = alphabet(i),
    bad: number[] = [];
  for (let k = 0; k < w.length; k++) if (!alpha.includes(w[k])) bad.push(k);
  return { alpha, bad };
}

export function accepts(i: number, w: string) {
  assertIndex(i);
  if (badAlphabetIndices(i, w).bad.length) return false;
  if (i >= 15) return extras[i - 15].test(w);
  const a = (w.match(/a/g) || []).length,
    b = w.length - a,
    ordered = /^a*b*$/.test(w);
  return [!/(aa|bb)/.test(w), w.length % 2 === 0, w.length % 2 === 1, w.length <= 2, (w.match(/(?=00)/g) || []).length <= 1, !!(a && b), w.endsWith('b') && !w.includes('aa'), w.at(-2) === 'a', w.startsWith('a') && w.endsWith('b'), !!w && w[0] === w.at(-1), ordered && a % 2 === 0 && b % 2 === 1, ordered && w.length % 2 === 0, ordered && a * b >= 3, w.length >= 2 && w[0] === w.at(-1), w.includes('aa')][i];
}

export function alphabet(i: number) {
  assertIndex(i);
  return i >= 15 ? extras[i - 15].letters : i === 4 ? '01' : 'ab';
}

// Each row gives a title, explanation and aligned expression / annotation pairs.
export const stories: string[][][] = [[['Take turns', 'Start with either letter. If you write a next letter, it must be different. Look at the two neighbours in the middle of abba.', 'a|b|a', 'start here|switch to b|switch back'], ['Find the pair', 'Read ababab two letters at a time. You see the same pair three times. A star after (ab) lets you write the whole pair any number of times.', 'ab|ab|ab', 'first pair|second pair|third pair', '(ab)*'], ['Allow a b at the front', 'Repeating ab never starts a word with b. To make bab, put one b before ab. Choose ε to leave the front empty.', '(ε+b)|(ab)*', 'b or nothing|repeat ab', '(ε+b)(ab)*'], ['Allow an a at the end', 'We have bab. To get baba, add one last a. Or stop after bab. With no pairs at all, the two ends can even give us ba.', '(ε+b)|(ab)*|(ε+a)', 'optional b|whole pairs|optional a']], [['Count the letters', 'Even means you can put all the letters into pairs. In abba, the first two go together and the last two go together.', 'ab|ba', 'pair 1|pair 2'], ['Fill one position', 'The question only asks about length. Either letter works. Write a+b for that choice.', 'a|+|b', 'one option|or|the other option', '(a+b)'], ['Make one pair', 'Choose a letter twice. You could get aa, ab, ba or bb. The two choices do not have to match.', '(a+b)|(a+b)', 'first letter|second letter', '(a+b)(a+b)'], ['Repeat whole pairs', 'Put the star outside both positions. Each repeat adds two letters. Zero repeats give ε, which has length zero.', '((a+b)(a+b))|*', 'one whole pair|repeat the pair']], [['Leave one letter out', 'Look at aba. Pair up the first two letters. One a is left over. That is what makes the length odd.', 'ab|a', 'one pair|one extra'], ['Build a pair', 'Each position can be a or b. Put two choices next to each other to get exactly two letters.', '(a+b)|(a+b)', 'one letter|one letter', '(a+b)(a+b)'], ['Make the even part', 'Put a star around the pair. Now you can get 0, 2, 4 or more even numbers of letters.', '((a+b)(a+b))|*', 'two letters|repeat together', '((a+b)(a+b))*'], ['Add exactly one', 'Finish with one a or b. Even plus one is odd. With zero pairs, the single letter still has to be there.', '((a+b)(a+b))*|(a+b)', 'any even length|one extra letter']], [['Make room for two', 'At most two means zero, one or two letters. A third letter would be too many.', '＿|＿', 'space 1|space 2'], ['Make a space optional', 'A space can hold a, b or nothing. We write ε for nothing and + for or.', 'ε|a|b', 'leave empty|choose a|choose b', '(ε+a+b)'], ['Choose twice', 'Use the same three choices in the second space. For the word b, leave one space empty and put b in the other.', 'ε|b', 'nothing|one b', 'b'], ['Stop after two spaces', 'There is no star here. A star would let us keep adding letters. Choosing ε twice gives the empty word.', '(ε+a+b)|(ε+a+b)', 'first choice|second choice']], [['Count neighbouring zeros', 'The word 1001 has one 00. In 000, the middle zero belongs to two pairs. That breaks the rule.', '0|0|0', 'first pair starts|shared zero|second pair ends'], ['Case 1 · No 00', 'Read 1 by itself. Whenever you see a 0, take the next 1 with it as 01. A single 0 may be left at the end.', '(1+01)*|(ε+0)', 'repeat 1 or 01|optional last 0', '(1+01)*(ε+0)'], ['Case 2 · Exactly one 00', 'Keep the pair together. Before it, repeat 1 or 01 so you never finish with 0. After it, repeat 1 or 10 so you never start with 0.', '(1+01)*|00|(1+10)*', 'empty or ends in 1|the only pair|empty or starts in 1', '(1+01)*00(1+10)*'], ['Allow either case', 'At most one means no pair or exactly one pair. Join those two expressions with +.', '(1+01)*(ε+0)|+|(1+01)*00(1+10)*', 'no pair|or|one pair']], [['Look for both letters', 'In aab, the first two letters are the same. The last two are different. That change tells us both letters occur.', 'a|a|b', 'first a|still a|now b'], ['Find the first change', 'There are just two ways to change letters. You can go from a to b, or from b to a.', 'ab|+|ba', 'a then b|or|b then a', '(ab+ba)'], ['Leave both sides open', 'Once we see ab or ba, the other letters do not matter. Put (a+b)* on each side to allow any number of them.', '(a+b)*|(ab+ba)|(a+b)*', 'anything|one change|anything', '(a+b)*(ab+ba)(a+b)*'], ['Write out both choices', 'Use the same two sides for each choice. The first case contains ab. The second contains ba. Either one works.', '(a+b)*ab(a+b)*|+|(a+b)*ba(a+b)*', 'contains ab|or|contains ba']], [['Look at the last letter', 'The word must finish with b. The shortest word that works is just b.', '…|b', 'earlier letters|must end here'], ['What follows an a?', 'An a cannot be last. It cannot have another a beside it either. So every a must have a b immediately after it.', 'a|b', 'if you write a|follow it with b', 'ab'], ['Read in pieces', 'Read abb as ab followed by b. Every piece is either a single b or the pair ab. Both pieces end in b.', 'b|+|ab', 'one b|or|a followed by b', '(b+ab)'], ['Require one piece', 'A star alone would allow ε. The empty word does not end in b, so write one piece first. Any extra pieces are optional.', '(b+ab)|(b+ab)*', 'one required piece|zero or more extra pieces']], [['Count from the right', 'Point to the last letter of bab. Move one place left. That is the letter we need to check.', 'b|a|b', 'earlier part|second from right|last'], ['Save the last space', 'The last letter can be a or b. We need exactly one letter here, so there is no star on this choice.', '＿|(a+b)', 'one place left|last letter', '(a+b)'], ['Put a just before it', 'The final two letters must be aa or ab. Both start with a.', 'a|(a+b)', 'fixed a|choose a or b', 'a(a+b)'], ['Fill the beginning', 'Everything before the last two letters is free. It can even be empty. Put (a+b)* only at the front.', '(a+b)*|a|(a+b)', 'any beginning|second from right|one last letter']], [['Fix the two ends', 'Read the question one part at a time. “Starts with a” puts a on the left. “Ends with b” puts b on the right.', 'a|b', 'starts with a|ends with b'], ['What fits in the gap?', 'Try one letter between them. Put a there and you get aab. Put b there and you get abb. Both still start with a and end with b.', 'a|＿|b', 'keep a|try a or b|keep b'], ['Write the choice as a + b', 'The plus sign means or. Brackets keep the choice together. This version puts exactly one letter in the middle. It misses ab.', 'a|(a+b)|b', 'first letter|one a or one b|last letter', 'a(a+b)b'], ['Let the gap grow or disappear', 'Put a star on the middle choice. Now you can pick no letters, one letter or many. Each time you can choose a or b again.', 'a|(a+b)*|b', 'always a|zero or more letters|always b']], [['Check the shortest words', 'The question gives no minimum length. A single a starts and ends with a. A single b works too.', 'a|+|b', 'one a|or|one b', 'a+b'], ['Use a at both ends', 'For longer words, try putting a at the start and a at the end. The gap can be empty or contain any letters.', 'a|(a+b)*|a', 'starts with a|any middle|ends with a', 'a(a+b)*a'], ['Use b at both ends', 'Do the same with b. Keep the same middle because only the ends must match.', 'b|(a+b)*|b', 'starts with b|any middle|ends with b', 'b(a+b)*b'], ['Keep all three possibilities', 'Join the short words and both longer cases with +. The empty word has no first or last letter.', 'a+b|a(a+b)*a|b(a+b)*b', 'one letter|two a ends|two b ends']], [['Keep the letters in order', 'In aᵐbⁿ, m counts a’s and n counts b’s. All a’s must come before all b’s.', 'aa|bbb', '2 a’s|3 b’s'], ['Make an even number of a’s', 'Write aa in pairs. Zero pairs are allowed because zero is even.', 'aa|*', 'one pair|repeat it', '(aa)*'], ['Make an odd number of b’s', 'Build pairs of b’s and add one extra b. Even with zero pairs you still get one b.', '(bb)*|b', 'whole pairs|one extra', '(bb)*b'], ['Join the two groups', 'Put the even a group first, then the odd b group. No a can appear after the first b.', '(aa)*|(bb)*|b', 'even a’s|even b’s|extra b']], [['Count both groups', 'The word has all its a’s first and all its b’s second. We want the two counts to add up to an even number.', 'aa|bb', '2 a’s|2 b’s'], ['Even plus even', 'Use pairs of a’s and pairs of b’s. For example, 2 + 2 = 4. Zero pairs are allowed in either group.', '(aa)*|(bb)*', 'even a’s|even b’s', '(aa)*(bb)*'], ['Odd plus odd', 'One a and three b’s also give four letters. Add one extra letter to each paired group.', '(aa)*a|(bb)*b', 'odd a’s|odd b’s', '(aa)*a(bb)*b'], ['Join the two cases', 'Even plus odd gives an odd number, so we leave that out. We only want both even or both odd.', '(aa)*(bb)*|+|(aa)*a(bb)*b', 'both even|or|both odd']], [['Multiply the counts', 'In aⁿbᵐ, n counts a’s and m counts b’s. Each group needs at least one letter. Multiply the counts. The answer must be 3 or more.', 'a|bbb', '1 a|3 b’s', '1 × 3 = 3'], ['If there is only one a', 'One times two is too small. We need at least three b’s. Write three fixed b’s and allow more b’s after them.', 'a|bbb|b*', 'one a|three b’s|extra b’s', 'abbbb*'], ['If there is only one b', 'Now we need at least three a’s. Keep the one b at the end.', 'aaa|a*|b', 'three a’s|extra a’s|one b', 'aaaa*b'], ['If both counts are at least two', 'The smallest product now is 2 × 2 = 4. Write aa, extra a’s, then bb and extra b’s. Join this case to the previous two with +.', 'aa a*|bb b*', 'at least two a’s|at least two b’s', 'aaa*bbb*']], [['Reserve two different places', 'The word needs at least two letters. A single a cannot fill both places in this question.', '＿|＿', 'first place|last place'], ['Choose a at both ends', 'The shortest choice is aa. Put any letters between them by using (a+b)* in the middle.', 'a|(a+b)*|a', 'first a|any middle|last a', 'a(a+b)*a'], ['Or choose b at both ends', 'Now both ends are b. The shortest choice here is bb.', 'b|(a+b)*|b', 'first b|any middle|last b', 'b(a+b)*b'], ['Join the two answers', 'The ends must match. They are both a or both b. The + between these cases means or.', 'a(a+b)*a|+|b(a+b)*b', 'a at both ends|or|b at both ends']], [['Find the required pair', 'In baab the two a’s touch. In aba they are separated. Only the first word contains aa.', 'b|aa|b', 'before|required pair|after'], ['Keep the a’s together', 'Write aa without a gap. If we allowed letters between them, the two a’s might not touch.', 'a|a', 'first a|very next letter', 'aa'], ['Allow any beginning', 'There can be any number of a’s or b’s before the pair. There can also be none.', '(a+b)*|aa', 'any beginning|keep aa', '(a+b)*aa'], ['Allow any ending', 'Use the same free choice after aa. The two outside parts may disappear, but the pair always stays.', '(a+b)*|aa|(a+b)*', 'anything|required aa|anything']]];
export const branches = [['ab', 'aba', 'baba'], ['', 'ab', 'abba'], ['a', 'aba', 'ababa'], ['', 'a', 'ab'], ['10', '00', '1001'], ['ab', 'ba', 'aab'], ['b', 'ab', 'abb'], ['aa', 'ab', 'bab'], ['ab', 'aab', 'abb'], ['a', 'aba', 'bb'], ['b', 'aab', 'aabbb'], ['', 'aabb', 'abbb'], ['abbb', 'aaab', 'aabb'], ['aa', 'bb', 'aba'], ['aa', 'baa', 'baab']];
export const rules = [['Use a or b first.', 'Never put aa or bb together.', 'ε and single letters count.'], ['Use any mix of a and b.', 'Count the letters. The total must be 0, 2, 4, …'], ['Use any mix of a and b.', 'Count the letters. The total must be 1, 3, 5, …'], ['Use a and b only.', 'Stop after 0, 1 or 2 letters.'], ['Use just 0 and 1.', 'Count neighbouring 00 pairs. Allow zero or one.', 'In 000 the two pairs overlap. Count both.'], ['Find at least one a.', 'Find at least one b. Either can come first.'], ['The last letter must be b.', 'Two a’s cannot touch.'], ['There must be at least two letters.', 'Move one step left from the last letter. You must see a.'], ['The first letter must be a.', 'The last letter must be b.', 'The middle can be empty or contain any a’s and b’s.'], ['The word must have at least one letter.', 'The first and last letters must match.'], ['Write all a’s before all b’s.', 'Use an even number of a’s and an odd number of b’s.'], ['Write all a’s before all b’s.', 'The total number of letters must be even.'], ['Write all a’s before all b’s. Use at least one of each.', 'Multiply their counts. The result must be at least 3.'], ['Use two or more letters.', 'The first and last letters must match.'], ['Find two a’s next to each other.', 'Any letters can come before and after that pair.']];
export const formulas = ['(ε+b)|(ab)*|(ε+a)', '((a+b)(a+b))*', '((a+b)(a+b))*|(a+b)', '(ε+a+b)|(ε+a+b)', '(1+01)*(ε+0)|+|(1+01)*00(1+10)*', '(a+b)*ab(a+b)*|+|(a+b)*ba(a+b)*', '(b+ab)|(b+ab)*', '(a+b)*|a|(a+b)', 'a|(a+b)*|b', 'a+b|+|a(a+b)*a|+|b(a+b)*b', '(aa)*|(bb)*|b', '(aa)*(bb)*|+|(aa)*a(bb)*b', 'abbbb*|+|aaaa*b|+|aaa*bbb*', 'a(a+b)*a|+|b(a+b)*b', '(a+b)*|aa|(a+b)*'];

export function inspectWord(i: number, w: string) {
  assertIndex(i);
  const { alpha, bad: outOfAlpha } = badAlphabetIndices(i, w);
  if (outOfAlpha.length) {
    const ch = w[outOfAlpha[0]];
    const setLabel = alpha.length > 6 ? 'a–z' : [...alpha].join(', ');
    return {
      match: false,
      bad: outOfAlpha,
      why: 'Symbol “' + ch + '” is not in the alphabet {' + setLabel + '}.'
    };
  }
  const count = w.length,
    first = w[0],
    last = w.at(-1),
    a = w.split('a').length - 1,
    b = count - a;
  const match = accepts(i, w),
    bad: number[] = [];
  let why = '';
  const wrong = (j: number) => {
    if (j >= 0 && j < count) bad.push(j);
  };
  if (i >= 15) return {
    match,
    bad,
    why: extras[i - 15].report(w)
  };
  if (i === 0) {
    const k = w.search(/aa|bb/);
    if (k >= 0) {
      wrong(k);
      wrong(k + 1);
      why = 'Letters ' + (k + 1) + ' and ' + (k + 2) + ' are both ' + w[k] + '. After ' + w[k] + ', the next letter must be ' + (w[k] === 'a' ? 'b' : 'a') + '.';
    } else why = count < 2 ? 'There is no pair of neighbours to break the rule.' : 'Every letter is different from its neighbour.';
  } else if (i === 1 || i === 2) {
    why = count + ' letters make ' + Math.floor(count / 2) + ' complete pair' + (Math.floor(count / 2) === 1 ? '' : 's') + (count % 2 ? ' with one letter left over.' : ' with nothing left over.') + ' That is ' + (count % 2 ? 'odd.' : 'even.');
    if (!match && i === 1) wrong(count - 1);
  } else if (i === 3) {
    why = 'Length ' + count + '. ' + (match ? 'It fits in two spaces.' : 'There are only two spaces. Everything after the second letter is extra.');
    for (let k = 2; k < count; k++) wrong(k);
  } else if (i === 4) {
    const hits = [...w.matchAll(/(?=00)/g)].map(m => m.index);
    why = 'Found ' + hits.length + ' adjacent 00 pair' + (hits.length === 1 ? '' : 's') + '. ' + (match ? 'At most one is allowed.' : 'The second pair begins at position ' + (hits[1] + 1) + '. Overlapping pairs count too.');
    if (!match) {
      wrong(hits[1]);
      wrong(hits[1] + 1);
    }
  } else if (i === 5) why = 'You have ' + a + ' a’s and ' + b + ' b’s. ' + (match ? 'Both are present.' : !count ? 'Both are missing.' : 'You still need at least one ' + (a ? 'b' : 'a') + '.');else if (i === 6) {
    let j = w.indexOf('aa');
    if (j >= 0) {
      wrong(j);
      wrong(j + 1);
      why = 'The a’s at positions ' + (j + 1) + ' and ' + (j + 2) + ' touch. ';
    }
    if (last !== 'b') {
      wrong(count - 1);
      why += count ? 'The last letter must be b.' : 'An empty word cannot end in b.';
    }
    if (match) why = 'The word ends in b and no two a’s touch.';
  } else if (i === 7) {
    why = count < 2 ? 'You need two letters to count back from the right.' : 'The second letter from the right is ' + w.at(-2) + '. It must be a.';
    if (!match) wrong(count - 2);
  } else if (i === 8) {
    if (first !== 'a') {
      wrong(0);
      why += 'The first letter must be a. ';
    }
    if (last !== 'b') {
      wrong(count - 1);
      why += 'The last letter must be b.';
    }
    if (match) why = 'It starts with a and ends with b. ' + (count === 2 ? 'The middle is empty, which the star allows.' : 'The middle “' + w.slice(1, -1) + '” can be any mix of a and b.');
  } else if (i === 9 || i === 13) {
    if (!count) why = 'The empty word has no ends.';else if (count === 1) why = i === 9 ? 'One letter is both first and last.' : 'This question requires two separate positions.';else {
      why = 'The ends are ' + first + ' and ' + last + '. ' + (match ? 'They match.' : 'They must be the same.');
      if (!match) {
        wrong(0);
        wrong(count - 1);
      }
    }
  } else if (i >= 10 && i <= 12) {
    const j = w.indexOf('ba');
    if (j >= 0) {
      wrong(j);
      wrong(j + 1);
      why = 'An a comes after a b. All a’s must come first.';
    } else why = i === 10 ? a + ' a’s and ' + b + ' b’s. We need an even number of a’s and an odd number of b’s.' : i === 11 ? a + ' + ' + b + ' = ' + count + '. That is ' + (count % 2 ? 'odd.' : 'even.') : a + ' × ' + b + ' = ' + a * b + '. The product must be at least 3.';
  } else why = match ? 'An aa pair starts at position ' + (w.indexOf('aa') + 1) + '.' : 'There are no two a’s side by side.';
  return {
    match,
    bad,
    why
  };
}

export function reading(i: number, w: string, n: number) {
  assertIndex(i);
  const pos = Math.max(0, Math.min(w.length, Number.isFinite(n) ? Math.trunc(n) : 0));
  const p = w.slice(0, pos),
    c = p.at(-1),
    a = p.split('a').length - 1,
    b = pos - a;
  const { alpha, bad } = badAlphabetIndices(i, p);
  if (bad.length) {
    const setLabel = alpha.length > 6 ? 'a–z' : [...alpha].join(', ');
    return 'Symbol “' + p[bad[0]] + '” is not in the alphabet {' + setLabel + '}.';
  }
  if (i >= 15) return pos ? extras[i - 15].report(p) : "Ready to read.";
  if (!pos) return 'Ready to read the first letter.';
  if (i === 0) return /(aa|bb)/.test(p) ? 'Two matching neighbours already break the rule.' : 'After ' + c + ', the next letter must be ' + (c === 'a' ? 'b' : 'a') + '.';
  if (i === 1 || i === 2) return pos + ' read so far. ' + (pos % 2 ? 'One letter is waiting for a partner.' : 'Every letter has a partner.');
  if (i === 3) return pos <= 2 ? 2 - pos + ' spaces left.' : 'The third letter is already too many.';
  if (i === 4) return [...p.matchAll(/(?=00)/g)].length + ' pairs of 00 so far.';
  if (i === 5) return a + ' a’s and ' + b + ' b’s so far.';
  if (i === 6) return p.includes('aa') ? 'We already found aa.' : c === 'a' ? 'The next letter must be b.' : 'We can stop at this b or keep reading.';
  if (i === 7) return pos < 2 ? 'Read one more letter to form a pair.' : 'If we stop here, the second-to-last letter is ' + p.at(-2) + '.';
  if (i === 8) return p[0] !== 'a' ? 'The first letter is wrong. We needed a.' : pos === 1 ? 'Good start. Save the last position for b.' : pos === w.length ? c === 'b' ? 'It ends in b, matching the rule.' : 'The last letter must be b.' : 'This ' + c + ' is in the middle. Either letter works.';
  if (i === 9 || i === 13) return 'Remember the first letter, ' + p[0] + '. We need the same letter at the end.';
  if (i === 14) return p.includes('aa') ? 'We have found aa. The rest is free.' : c === 'a' ? 'Look for another a right after this one.' : 'We are still looking for aa.';
  return p.includes('ba') ? 'An a came after a b. That breaks the order.' : a + ' a’s and ' + b + ' b’s so far.';
}
export const papers: Record<string, string> = {
  1: 'BCS503 · Jun/Jul 2026',
  5: '21CS51 · Jun/Jul 2026',
  7: 'BCS503 · Dec 2025/Jan 2026',
  12: 'BCS503 · Jun/Jul 2025 make-up',
  17: 'BCS503 · Jun/Jul 2025',
  18: 'BCS503 · Jun/Jul 2025',
  20: '21CS51 · Jun/Jul 2025',
  23: 'BCS503 · Dec 2024/Jan 2025',
  24: 'BCS503 · Dec 2024/Jan 2025',
  27: '21CS51 · Dec 2024/Jan 2025',
  30: '21CS51 · Jun/Jul 2024',
  33: '18CS54 · Jun/Jul 2024',
  35: '21CS51 · Dec 2023/Jan 2024',
  36: '21CS51 · Dec 2023/Jan 2024',
  38: '18CS54 · Dec 2023/Jan 2024',
  40: '18CS54 · Jun/Jul 2023',
  43: '18CS54 · Jan/Feb 2023'
};
export const refs = ['', '', '17:3a.i', '', '', '', '', '', '23:3a.i', '', '5:3a.ii 27:3a.i', '1:3a.i 12:3a.i 23:3a.iii 27:3a.ii 33:3a.i 35:3a.i 43:4a.iii', '12:3a.ii', '7:3a.ii', '7:3b-adapted'];
const extras: {
  letters: string;
  test: (word: string) => boolean;
  report: (word: string) => string;
}[] = [];
const abc = 'abcdefghijklmnopqrstuvwxyz';

function add(title: string, statement: string, ref: string, letters: string, formula: string, words: string, no: string, test: (w: string) => boolean, steps: string[][], report: (w: string) => string) {
  const samples = words.split(' ').map(x => x === 'ε' ? '' : x);
  refs.push(ref);
  questions.push([title, statement, ref, formula.replaceAll('|', ''), samples[1], no]);
  extras.push({
    letters,
    test,
    report
  });
  branches.push(samples);
  formulas.push(formula);
  rules.push(steps.slice(0, 2).map(x => x[1]));
  const parts = partsLabel(formula);
  stories.push([...steps, [parts[0], parts[1], parts[2], parts[3]]]);
}

function partsLabel(f: string) {
  const terms = f.split('|+|');
  return terms.length > 1 ? ['Choose a complete case', 'Each line is one way to satisfy the rule. A plus between complete cases lets you choose one. Try the words below.', terms.length + ' cases|+', 'valid choices|take one'] : ['Read the pieces in order', 'Pick a word below. Follow each arrow from a piece of the expression to the letters it supplies. An ε means that piece adds nothing.', f.split('|').length + ' parts|→', 'read left to right|join the letters'];
}
const ab = 'ab',
  bin = '01',
  order = (w: string) => !w.includes('ba'),
  count = (w: string, c: string) => w.split(c).length - 1;
const tally = (w: string) => count(w, 'a') + ' a’s and ' + count(w, 'b') + ' b’s. ' + (order(w) ? 'The blocks are in order.' : 'An a comes after a b.');
add('Length divisible by three', 'The number of letters is 0, 3, 6, …', '1:3a.ii 23:3a.iv 38:4b.iii 43:4a.ii', ab, '((a+b)(a+b)(a+b))*', 'ε aba abbaba', 'abba', w => w.length % 3 === 0, [['Clap every third beat', 'You can stop only after a complete group of three.', 'a|b|a', 'one|two|stop here'], ['Can the letters change?', 'Each place may hold a or b independently.', '(a+b)|(a+b)|(a+b)', 'first|second|third'], ['Repeat the whole group', 'Six letters make two groups. Put the star outside all three choices. Zero groups give ε.', 'abb|aba', 'group 1|group 2']], w => w.length + ' letters leave ' + w.length % 3 + ' after grouping by three.');

function third(c: string, L: string, ref: string, samples: string, no: string) {
  add('Third from the right is ' + c, 'Count three places back from the end to find ' + c + '.', ref, L, '(' + L.split('').join('+') + ')*|' + c + '|(' + L.split('').join('+') + ')|(' + L.split('').join('+') + ')', samples, no, w => w.at(-3) === c, [['Start at the right edge', 'There must be at least three symbols.', c + '|?|?', 'third|second|last'], ['Reserve two places', 'Exactly two symbols follow the required ' + c + '.', c + '|' + L[0] + '|' + L[1], 'fixed|free|free'], ['Hide the beginning', 'Cover everything before those three symbols. Changing that part cannot change the third symbol from the right.', '…|' + c + '|??', 'any prefix|required|two choices']], w => w.length < 3 ? 'Too short to count back three places.' : 'The third symbol from the right is ' + w.at(-3) + '. We need ' + c + '.');
}
third('a', ab, '5:3a.i', 'aaa babb aba', 'bbb');
add('At least four a’s, at most three b’s', 'aⁿbᵐ with n ≥ 4 and m ≤ 3.', '7:3a.i 12:3a.iii 20:3a.ii 27:3a.iii 33:3a.ii 40:3a.i', ab, 'aaaa|a*|(ε+b+bb+bbb)', 'aaaa aaaabb aaaaabbb', 'aaaabbbb', w => order(w) && count(w, 'a') >= 4 && count(w, 'b') <= 3, [['Can we stop at aaa?', 'Start with four a’s. More a’s are allowed.', 'aaa|a', 'one short|now four'], ['List every allowed ending', 'After the a’s, use zero to three b’s.', 'ε|b|bb or bbb', 'none|one|two or three'], ['Why not b*?', 'A star would let in bbbb. List only the four allowed endings, and save the star for extra a’s.', 'aaaa|a*|bbb', 'required|extra|maximum']], tally);

function contains(sub: string, L: string, ref: string, samples: string, no: string) {
  const any = '(' + L.split('').join('+') + ')*';
  add('Contains ' + sub, 'The symbols ' + sub + ' must appear together.', ref, L, any + '|' + sub + '|' + any, samples, no, w => w.includes(sub), [['Circle one occurrence', 'Find ' + sub + ' as one unbroken block.', sub.split('').join('|'), sub.split('').map((_, j) => 'position ' + (j + 1)).join('|')], ['Cut around the block', 'The left and right pieces can have any length.', L[0] + '|' + sub + '|' + L[1], 'before|keep together|after'], ['Erase both sides', 'Only ' + sub + ' has to stay. Each outside part needs its own star because the two lengths can differ.', any + '|' + sub + '|' + any, 'optional prefix|mandatory|optional suffix']], w => w.includes(sub) ? 'The block begins at position ' + (w.indexOf(sub) + 1) + '.' : 'No uninterrupted ' + sub + ' appears.');
}
contains('10', bin, '17:3a.ii', '10 110 0101', '0011');
add('At most three a’s', 'Any number of b’s, but no fourth a.', '20:3a.i', ab, 'b*|(ε+ab*)|(ε+ab*)|(ε+ab*)', 'ε bababa bbbb', 'aaaa', w => count(w, 'a') <= 3, [['Spend three tickets', 'Each a uses one ticket. You may leave tickets unused.', 'a|a|a', 'first|second|last'], ['Where do b’s go?', 'Put as many b’s as you like before, between or after the a’s.', 'bb|abb|ab', 'start|ticket 1|ticket 2'], ['Make each ticket optional', 'Start with b*. Each ticket either stays unused (ε) or adds a followed by any b’s.', 'ε|+|ab*', 'skip|or|spend']], w => count(w, 'a') + ' of 3 allowed a’s used.');
add('Copy the first two letters at the end', 'w = vuv, with |v| = 2 and any middle u.', '20:3a.iii', ab, 'aa(a+b)*aa|+|ab(a+b)*ab|+|ba(a+b)*ba|+|bb(a+b)*bb', 'aaaa abbaab babba', 'abba', w => w.length >= 4 && w.slice(0, 2) === w.slice(-2), [['Choose v once', 'The two copies of v must be identical and cannot overlap.', 'ab|＿|ab', 'v|u|same v'], ['Try an empty middle', 'The middle can be any word, even ε.', 'ba|ε|ba', 'first copy|nothing|second copy'], ['Why four cases?', 'There are only four two-letter blocks. For each one, write the same block on both sides of (a+b)*.', 'aa or ab|ba or bb', 'starts with a|starts with b']], w => w.length < 4 ? 'Two separate copies need four letters.' : 'Compare ' + w.slice(0, 2) + ' with ' + w.slice(-2) + '.');
add('Alternating zeros and ones', 'No two neighbouring bits are equal.', '23:3a.ii', bin, '(ε+1)|(01)*|(ε+0)', '01 1010 010', '011', w => !/(00|11)/.test(w), [['Flip the bit', 'After 0 write 1. After 1 write 0.', '0|1|0', 'start|flip|flip'], ['Look for 01 pairs', 'A single bit or the empty word has no repeated neighbours.', '01|01', 'pair|pair'], ['Catch the loose ends', 'A leading 1 and a trailing 0 may be left over. Make each optional.', '1|01|0', 'optional|repeat|optional']], w => /(00|11)/.test(w) ? 'Equal neighbours begin at position ' + (1 + w.search(/00|11/)) + '.' : 'Every adjacent pair is different.');
add('An odd number of zeros', 'Count zeros only. Ones can appear anywhere.', '30:3a.i', bin, '1*|0|1*|(01*01*)*', '0 10100 11011', '010', w => count(w, '0') % 2 === 1, [['Ignore all the ones', 'There must be 1, 3, 5 or more odd-count zeros.', '10100|000', 'original|just zeros'], ['Keep one zero aside', 'Any number of ones can go around each zero.', '1*|0|1*', 'before|one zero|after'], ['Add two at a time', 'Every extra pair keeps the count odd. Let ones follow both zeros, then repeat the pair.', '01*|01*', 'extra zero|its partner']], w => count(w, '0') + ' zeros. Ones do not affect the count.');
add('Odd length starting with 11', 'Start with 11 and use an odd total number of bits.', '30:3a.ii', bin, '11|(0+1)|((0+1)(0+1))*', '110 11100 111', '1100', w => w.startsWith('11') && w.length % 2 === 1, [['Why does 11 fail?', 'The first two bits must both be 1.', '1|1', 'fixed|fixed'], ['Reach the shortest word', 'The length must be odd. Add one free bit to reach three.', '11|0 or 1', 'even|now odd'], ['Grow without changing parity', 'Add two free bits at a time. Group both choices under one star.', '110|01', 'length 3|length 5']], w => (w.startsWith('11') ? 'Starts with 11. ' : 'Missing the 11 prefix. ') + 'Length is ' + w.length + '.');
add('Five vowels in order', 'Lowercase words containing a, e, i, o, u in that order.', '30:4a.i', abc, 'Σ*|a|Σ*|e|Σ*|i|Σ*|o|Σ*|u|Σ*', 'aeiou facetious abecidofu', 'audio', w => /a.*e.*i.*o.*u/.test(w), [['Read facetious', 'Keep a, e, i, o, u in order. They need not touch.', 'fa|ceti|ous', 'find a|then e and i|then o and u'], ['What can fill the gaps?', 'Σ means all lowercase English letters. Additional vowels are allowed here.', 'a|Σ*|e', 'keep|any letters|keep'], ['Do not forget the edges', 'Allow any lowercase letters before a and after u too. If the vowels must be the only vowels, replace Σ in every gap by the set of consonants.', 'Σ*|aeiou|Σ*', 'before|ordered anchors|after']], w => {
  let k = 0;
  for (const c of w) if (c === 'aeiou'[k]) k++;
  return k === 5 ? 'All five vowels found in order.' : 'Next vowel needed is ' + 'aeiou'[k] + '.';
});
contains('abb', ab, '30:4a.ii', 'abb aabb abba', 'aba');
contains('00', bin, '33:3a.iii', '00 1001 000', '010');
third('0', bin, '35:3a.ii', '000 1011 010', '111');
add('Even a’s followed by even b’s', 'w = a²ⁿb²ᵐ with n, m ≥ 0.', '35:3a.iii 38:4b.i 40:3a.iv', ab, '(aa)*|(bb)*', 'ε aabb aaaa', 'ab', w => order(w) && count(w, 'a') % 2 === 0 && count(w, 'b') % 2 === 0, [['Try ab', 'Count the a’s and b’s separately. Both counts must be even.', 'a|b', 'odd|odd'], ['Keep the colours apart', 'All a’s come before the b’s. Either group may be empty.', 'aa|aa|bb', 'pair|pair|pair'], ['Two independent stars', 'A star around aabb would force equal counts and mix the order on repetition. Repeat aa and bb separately.', '(aa)*|(bb)*', 'all a pairs|all b pairs']], tally);
add('Two nonempty blocks, length at least three', 'w = aⁿbᵐ, n and m ≥ 1, n + m ≥ 3.', '38:4b.ii', ab, 'a|a*|(a+b)|b*|b', 'aab abb aabb', 'ab', w => order(w) && w.startsWith('a') && w.endsWith('b') && w.length >= 3, [['Reserve both ends', 'Use at least one a followed by at least one b.', 'a|b', 'required|required'], ['Why is ab too short?', 'There must be at least one more letter.', 'a|a or b|b', 'first|extra|last'], ['Grow the correct side', 'Add any extra a’s before the middle choice and any extra b’s after it. That keeps all a’s together.', 'aa*|(a+b)|b*b', 'a block|one more|b block']], w => tally(w) + ' Length ' + w.length + '.');
add('Number of a’s divisible by three', 'Count a’s in groups of three. Ignore b’s.', '40:3a.ii', ab, 'b*|(ab*ab*ab*)*', 'bbb ababa aaab', 'aab', w => count(w, 'a') % 3 === 0, [['Does bbb qualify?', 'Zero a’s counts as a multiple of three.', 'bbb|0', 'input|a count'], ['Build one group', 'Each group has three a’s, with any number of b’s after each.', 'ab*|ab*|ab*', 'first a|second a|third a'], ['Allow a head start', 'The group starts with a. Put b* before it so words can begin with b too.', 'b*|(ab*ab*ab*)*', 'before|repeat triples']], w => count(w, 'a') + ' a’s leave remainder ' + count(w, 'a') % 3 + ' when divided by three.');
add('Ends in ab or ba', 'The last two letters must be different.', '40:3a.iii', ab, '(a+b)*|(ab+ba)', 'ab bba ba', 'abb', w => /ab$|ba$/.test(w), [['Read only the last pair', 'A one-letter word is too short.', 'b|ba', 'ignore|check'], ['Cross out aa and bb', 'Only ab and ba finish with a change of letter.', 'ab|ba', 'allowed|allowed'], ['Where should the star go?', 'Put it before the pair. A star after the pair could add another letter and spoil the ending.', '(a+b)*|(ab+ba)', 'free prefix|stop here']], w => w.length < 2 ? 'Need two letters.' : 'Final pair is ' + w.slice(-2) + '.');
add('Three blocks with different limits', 'aⁿbᵐcᵖ with n ≤ 4, m ≥ 2 and p ≤ 2.', '43:4a.i', 'abc', '(ε+a+aa+aaa+aaaa)|bb|b*|(ε+c+cc)', 'bb aabbcc aaaabbb', 'abccc', w => /^a{0,4}b{2,}c{0,2}$/.test(w), [['Begin with the minimum', 'Two b’s are compulsory. Only the b block may grow without limit.', 'bb|b*', 'two required|extra b’s'], ['Add the two limits', 'Use zero to four a’s before the b’s and zero to two c’s after them.', '0…4|2…∞|0…2', 'a count|b count|c count'], ['List bounded choices', 'List each allowed length, including ε for zero. Put the three blocks in alphabetical order.', 'aaaa|bbb|cc', 'maximum a|one extra b|maximum c']], w => /^a*b*c*$/.test(w) ? [...'abc'].map(c => count(w, c) + ' ' + c).join(' · ') : 'The letters must stay in a, b, c order.');

export function citations(s: string) {
  return s ? s.split(' ').map(x => {
    const [p, q] = x.split(':');
    const source = Object.hasOwn(papers, p) ? papers[p] : 'Past paper';
    return source + ' · p. ' + p + ' · ' + q;
  }) : [];
}

export function sourcesFor(i: number) {
  assertIndex(i);
  return citations(refs[i]);
}

type NfaEdge = { to: number; c: string };

function compileMatcher(source: string): (word: string) => boolean {
  const tokens = [...source];
  let idx = 0;
  const edges: NfaEdge[][] = [];
  const addState = () => edges.push([]) - 1;
  const link = (from: number, to: number, c = '') => edges[from].push({ to, c });

  function atom(): [number, number] {
    const t = tokens[idx++];
    if (t === '(') {
      const pair = union();
      if (tokens[idx++] !== ')') throw Error('Unmatched parenthesis in pattern: ' + source);
      return pair;
    }
    const s = addState(),
      e = addState();
    if (t === 'ε') link(s, e, '');
    else if (t !== '∅') link(s, e, t);
    return [s, e];
  }
  function repeat(): [number, number] {
    let [s, e] = atom();
    while (tokens[idx] === '*') {
      idx++;
      const ns = addState(),
        ne = addState();
      link(ns, s);
      link(ns, ne);
      link(e, s);
      link(e, ne);
      s = ns;
      e = ne;
    }
    return [s, e];
  }
  function seq(): [number, number] {
    let [s, e] = repeat();
    while (idx < tokens.length && tokens[idx] !== '+' && tokens[idx] !== '|' && tokens[idx] !== ')') {
      const [ns, ne] = repeat();
      link(e, ns);
      e = ne;
    }
    return [s, e];
  }
  function union(): [number, number] {
    let [s, e] = seq();
    while (idx < tokens.length && (tokens[idx] === '+' || tokens[idx] === '|')) {
      idx++;
      const [ns, ne] = seq();
      const hs = addState(),
        he = addState();
      link(hs, s);
      link(hs, ns);
      link(e, he);
      link(ne, he);
      s = hs;
      e = he;
    }
    return [s, e];
  }
  const [start, end] = source ? union() : (() => {
    const s = addState();
    return [s, s];
  })();
  if (idx !== tokens.length) throw Error('Unexpected token in pattern: ' + source);
  const close = (states: number[]) => {
    const seen = new Set(states);
    for (const q of seen) for (const edge of edges[q]) if (edge.c === '') seen.add(edge.to);
    return seen;
  };
  return (word: string) => {
    let live = close([start]);
    for (const ch of word) {
      const next: number[] = [];
      for (const q of live) for (const edge of edges[q]) {
        if (edge.c === ch || (edge.c === 'Σ' && ch >= 'a' && ch <= 'z')) next.push(edge.to);
      }
      if (!next.length) return false;
      live = close(next);
    }
    return live.has(end);
  };
}

const choices = formulas.map(f => f.split('|+|').map(term => ({
  'a+b': 'a+b',
  '(1+01)*(ε+0)': '(1+01)*|(ε+0)',
  '(1+01)*00(1+10)*': '(1+01)*|00|(1+10)*',
  '(a+b)*ab(a+b)*': '(a+b)*|ab|(a+b)*',
  '(a+b)*ba(a+b)*': '(a+b)*|ba|(a+b)*',
  'a(a+b)*a': 'a|(a+b)*|a',
  'b(a+b)*b': 'b|(a+b)*|b',
  '(aa)*(bb)*': '(aa)*|(bb)*',
  '(aa)*a(bb)*b': '(aa)*|a|(bb)*|b',
  'abbbb*': 'a|bbb|b*',
  'aaaa*b': 'aaa|a*|b',
  'aaa*bbb*': 'aa|a*|bb|b*',
  'aa(a+b)*aa': 'aa|(a+b)*|aa',
  'ab(a+b)*ab': 'ab|(a+b)*|ab',
  'ba(a+b)*ba': 'ba|(a+b)*|ba',
  'bb(a+b)*bb': 'bb|(a+b)*|bb'
}[term] || term).split('|').map((token): [string, (word: string) => boolean] => [token, compileMatcher(token)])));

export function partsFor(i: number, w: string) {
  assertIndex(i);
  if (w.length > 256) throw new StepLimit();
  if (badAlphabetIndices(i, w).bad.length) return null;
  const tick = budget();
  for (const group of choices[i]) {
    const dead = new Set();
    function split(k: number, n: number): [string, string][] | null {
      tick();
      if (k === group.length) return n === w.length ? [] : null;
      const key = k + ',' + n;
      if (dead.has(key)) return null;
      const [token, match] = group[k];
      for (let j = w.length; j >= n; j--) {
        const part = w.slice(n, j);
        if (!match(part)) continue;
        const rest = split(k + 1, j);
        if (rest) return [[token, part], ...rest];
      }
      dead.add(key);
      return null;
    }
    const result = split(0, 0);
    if (result) return result;
  }
  return null;
}
Object.assign(papers, {
  2: papers[1],
  8: papers[7],
  41: papers[40],
  42: papers[43]
});
Object.assign(papers, {
  21: papers[20],
  34: papers[33]
});
