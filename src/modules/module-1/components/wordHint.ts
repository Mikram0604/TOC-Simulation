export function wordHint(rule:string|undefined, word:string) {
  const n=word.length;
  const a=word.split('a').length-1;
  const b=word.split('b').length-1;
  const parity=(count:number)=>count%2?'odd':'even';
  if (!rule) return '';
  if (rule==='1') return n ? 'The first letter was '+word[0]+'. Later letters cannot change it.' : 'Watch the first letter. Only a can lead to acceptance.';
  if (rule==='2') return n ? 'The last letter so far is '+word.at(-1)+'. Each new letter replaces it.' : 'Only the last letter matters.';
  if(rule==='abb') return word.endsWith('abb')?'The ending matches abb.':word.endsWith('ab')?'One more b completes abb.':word.endsWith('a')?'We need two b’s next.':'Look for an a to begin abb.';
  if(rule==='prefix') return word.startsWith('01')?'The first two bits match.': '01'.startsWith(word)?'We still need '+ '01'.slice(n)+'.':'The beginning cannot change.';
  if (rule==='3') return word.startsWith('101')?'The first three digits match 101.': '101'.startsWith(word)? 'We still need '+ '101'.slice(n)+' at the start.':'The beginning no longer matches 101.';
  if (rule==='5'||rule==='6') return 'Length '+n+' is '+parity(n)+'. Each letter switches between even and odd.';
  if (+rule>=7 && +rule<=14) return 'So far we have '+a+' a’s ('+parity(a)+') and '+b+' b’s ('+parity(b)+').';
  if (rule==='15i') return 'Look for one 0, an odd number of 1s, then one 2. We have read '+(word.split('1').length-1)+' ones.';
  if(rule==='16ii') return 'We have read '+b+' b’s. '+(b>3?'That exceeds the limit.':'We can read '+(3-b)+' more.');
  if(rule==='16iv') return /aa|bb/.test(word)?'Two neighbouring letters match. This cannot be undone.':'Watch for aa or bb. Neither has appeared yet.';
  if(rule==='17'||rule==='18'){
    const k=rule==='17'?3:5;
    const prev=[...word.slice(0,-1)].reduce((r,c)=>(2*r+Number(c))%k,0);
    return n?'Double the previous remainder and add the new bit. ('+prev+' × 2 + '+word.at(-1)+') mod '+k+' = '+((2*prev+Number(word.at(-1)))%k)+'.':'A remainder of zero means divisible by '+k+'.';
  }
  if (+rule>=19 && +rule<=22) return 'Length '+n+' leaves remainder '+n%3+' when divided by 3 and '+n%2+' when divided by 2.';
  if (rule==='length3') return 'Length '+n+' leaves remainder '+n%3+' when divided by 3.';
  if (rule === 'intro-ends-ab') {
    if (word.endsWith('ab')) return 'The b takes the waiting path from q1 to q2. If we stop here, the string ends in ab.';
    if (word.endsWith('aa')) return 'The path at q1 needed b, so it stops. From q0 this new a starts another attempt at q1.';
    if (word.endsWith('a')) return (word.endsWith('aba') ? 'The match at q2 ends because there is more input. ' : '') +
      'One path stays at q0. Another goes to q1 to wait for b.';
    return 'Only q0 remains. We need an a to start the ending.';
  }
  if (rule==='ends-ab') return word.endsWith('ab')?'The word now ends in ab.':word.endsWith('a')?'A b next will complete ab.':'Look for an a to start the ending.';
  if (rule==='23') return 'We need two or three a’s before any b’s. The ε arrow skips the optional a.';
  if (rule==='24') return 'One path checks for aba. The other checks length '+n+', which is '+parity(n)+'.';
  if (rule==='27') return ['101','010'].map(p=>p+(word.includes(p)?' found.':' still needed.')).join(' ');
  if (rule==='nfa-ends-01') {
    if (word.endsWith('01')) return 'We end in 01. This path accepts if the input stops here.';
    return word.endsWith('0') ? 'A 1 next would complete the ending 01.' : 'We need a 0 to start the ending.';
  }
  if (rule==='nfa-2nd-from-end') {
    if (n<2) return 'We need at least two digits to check the second from the right.';
    return 'The last two digits are '+word.slice(-2)+'. The second from the right is '+word.at(-2)+'.';
  }
  if (rule==='nfa-jan-2025') {
    if (/0[01]0/.test(word)) return 'We reached S. Any remaining digits keep that path in S.';
    if (word.at(-2)==='0') return 'R is active. A 0 next will take this path to S.';
    return word.endsWith('0') ? 'One path reached Q. Either digit can take it to R.' : 'P keeps looking for a 0.';
  }
  if (rule==='nfa-optional-a') {
    if (!n) return 'The free move skips the optional a. Both ways of starting are possible.';
    if (/^a{2,3}b*$/.test(word)) return 'We have enough a’s. The path at q3 accepts any number of b’s.';
    return word==='a' ? 'We still need at least one more a.' : 'This input cannot start a valid string.';
  }
  if (rule==='nfa-even-aba') {
    const match=word==='aba' ? 'The path for aba reached q4.' : 'aba'.startsWith(word)
      ? 'The path for aba still needs '+ 'aba'.slice(n)+'.' : 'The path for exactly aba has stopped.';
    return match+' Length '+n+' is '+parity(n)+', so the counting path is at '+(n%2?'q6.':'q5.');
  }
  if (rule==='nfa-fourth-a') {
    if (n<4) return 'We have read '+n+' of the four letters needed to check the rule.';
    const tail = word.slice(-4);
    return 'The last four letters so far are '+tail+'. The fourth from the right is '+tail[0]+'. '+(tail[0]==='a'?'It matches if we stop here.':'We need an a in that position.');
  }
  if (rule==='finite') return 'Possible target words remaining after this prefix: '+(['0101','101','011'].filter(w=>w.startsWith(word)).join(', ')||'none')+'.';
  const patterns:Record<string,string[]>= {'nfa-abcabb':['abcabb'],'110':['110'],'4':['01'],'15ii':['001'],'15iii':['001'],'16i':['aba'],'25':['abbaa','baba'],'26':['aaba','bbb','ababa']};
  const options=patterns[rule];
  if(!options)return '';
  const found=options.find(p=>word.includes(p));
  if(found)return 'We found '+found+'. '+(rule==='15iii'?'This pattern is forbidden.':'Later letters cannot erase it.');
  const suffix=options.flatMap(p=>[...p].map((_,i)=>p.slice(0,i+1))).filter(x=>word.endsWith(x)).sort((x,y)=>y.length-x.length)[0];
  return suffix?'The ending '+suffix+' matches the start of '+options.filter(p=>p.startsWith(suffix)).join(' or ')+'.':'Look for '+options.join(' or ')+'. No match yet.';
}
