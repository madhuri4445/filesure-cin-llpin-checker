/* Search is local. Index repeated names once, then join matches by CIN. */
const Directory = (() => {
  const normalize = value => value.normalize('NFKD').toLowerCase()
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
    .replace(/\bp v t\b/g, 'pvt').replace(/\bl t d\b/g, 'ltd')
    .replace(/\b(?:pvt|private)(?:limited|ltd)\b/g,'private limited')
    .replace(/\b(?:pvt|p)\b(?= (?:ltd|limited)\b)/g, 'private')
    .replace(/\bpvt\b/g, 'private').replace(/\bltd\b/g, 'limited');
  const compact = s => s.replaceAll(' ', '');
  const suffix = /^(?:private|limited|india)$/;
  const parts = str => {
    const full = normalize(str);
    const words = full.split(' ').filter(Boolean);
    const key = words.filter(w => !suffix.test(w));
    return {full, words, key, flat:compact(full), short: key.join('')};
  };

  // Bounded optimal string alignment distance. Adjacent swaps count as one edit.
  function distance(a,b,limit) {
    if (a === b) return 0;
    const n = a.length, m = b.length, miss = limit+1;
    if (Math.abs(n-m) > limit) return miss;
    let prev2, prev = Array.from({length:m+1}, (_,i) => i);
    for (let i=1; i<=n; i++) {
      const next = [i];
      let lowest = i;
      for (let j=1; j<=m; j++) {
        let cost = Math.min(prev[j]+1, next[j-1]+1, prev[j-1]+(a[i-1]!==b[j-1]));
        if (i>1 && j>1 && a[i-1]===b[j-2] && a[i-2]===b[j-1]) {
          cost = Math.min(cost, prev2[j-2]+1);
        }
        next[j] = cost;
        lowest = Math.min(lowest,cost);
      }
      if (lowest > limit) return miss;
      prev2=prev;
      prev=next;
    }
    return prev[m];
  }
  const allowed = length => length<=2 ? 0 : length<=7 ? 1 : 2;

  // Whole terms outrank fragments. A query can use each indexed word once.
  function termScore(query, word) {
    if (word===query) return 100;
    if (word.startsWith(query)) return 90;
    if (query.length>=3 && word.includes(query)) return 80;
    const limit = allowed(query.length);
    if (!limit) return 0;
    const diff = distance(query,word,limit);
    if (diff<=limit && (query.length>3 || word.length<=4)) return 74-10*diff;
    if (query.length>=4 && word.length>query.length) {
      const prefixDiff=distance(query,word.slice(0,query.length),1);
      if (prefixDiff===1) return 52;
    }
    return 0;
  }

  function nameScore(q, name, scoreTerm) {
    if (q.flat===name.flat) return 1200;
    if (q.short && q.short===name.short) {
      return 1110 + q.words.filter(w=>suffix.test(w) && name.words.includes(w)).length*12;
    }
    if (name.flat.startsWith(q.flat)) return 1080;
    if (q.flat.length>=3 && name.flat.includes(q.flat)) return 1010;
    const terms=q.key.length ? q.key : q.words;
    if (!terms.length) return 0;
    let score=0, worst=100;
    const used=new Set();
    for (const term of terms) {
      let best=0, idx=-1;
      for (let i=0; i<name.words.length; i++) {
        if (used.has(i)) continue;
        const s=scoreTerm(term,name.words[i]);
        if (s>best) {best=s; idx=i;}
      }
      if (!best) {score=0; break;}
      score+=best;
      worst=Math.min(worst,best);
      used.add(idx);
    }
    const legalBonus=q.words.filter(w=>suffix.test(w) && name.words.includes(w)).length*6;
    if (score) return 5*worst+5*score/terms.length+legalBonus;
    // Recover missing spaces and spelling errors even in a legal suffix.
    if (q.short.length>=5 && distance(q.short,name.short,allowed(q.short.length))<=allowed(q.short.length)) return 595+legalBonus;
    if (q.flat.length>=5 && distance(q.flat,name.flat,allowed(q.flat.length))<=allowed(q.flat.length)) return 570;
    return 0;
  }

  function numberScore(input,cin) {
    if (input===cin) return 1500;
    if (cin.includes(input)) return (cin.endsWith(input)||cin.startsWith(input)) ? 1300 : 1200;
    if (input.length<5 || input.length>23) return 0;
    if (input.length>=19) {
      const d=distance(input,cin,2);
      return d<=2 ? 1000-d*100 : 0;
    }
    if (/^\d{5,7}$/.test(input)) {
      if (distance(input,cin.slice(-6),1)<=1) return 850;
      if (distance(input,cin.slice(1,6),1)<=1) return 800;
    }
    const n=input.length;
    if (distance(input,cin.slice(0,n),1)<=1 || distance(input,cin.slice(-n),1)<=1) return 750;
    return 0;
  }

  function createIndex(rows) {
    const labels = new Map();
    const indexName = label => {
      if (!label) return null;
      if (!labels.has(label)) labels.set(label,parts(label));
      return labels.get(label);
    };
    const records = rows.map(company=>({
      company, name:indexName(company.name), former:indexName(company.old_name),
      cin:company.company_number.toLowerCase()
    }));
    function search(raw) {
      if (!raw.trim()) return records.map(({company})=>({company,score:0}));
      if (raw.trim().length>120) return [];
      const q=parts(raw);
      if (!q.flat) return [];
      const code=/\d/.test(q.flat);
      const input=q.flat.replace(/^(?:cin(?:number|no)?|companynumber)/,'');
      if (code && !input) return [];
      const memo=new Map(), labelScores=new Map();
      function scoreTerm(a,b) {
        const key=a+' '+b;
        if (!memo.has(key)) memo.set(key,termScore(a,b));
        return memo.get(key);
      }
      function scoreName(label) {
        if (!label) return 0;
        if (!labelScores.has(label)) labelScores.set(label,nameScore(q,label,scoreTerm));
        return labelScores.get(label);
      }
      const hits=[];
      for (const {company,name,former,cin} of records) {
        const cinHit=code ? numberScore(input,cin) : 0;
        const current=cinHit ? 0 : scoreName(name);
        const old=cinHit ? 0 : scoreName(former);
        const byFormer=old>current;
        const score=cinHit||Math.max(current,old-8);
        if (score>0) hits.push({company, score, byFormer, approximate:cinHit ? cinHit<1200 : Math.max(old,current)<800});
      }
      return hits;
    }
    return search;
  }
  const sorts = {
    newest: (a,b)=>b.incorporated.localeCompare(a.incorporated),
    oldest: (a,b)=>a.incorporated.localeCompare(b.incorporated),
    az: (a,b)=>a.name.localeCompare(b.name,'en-IN'),
    za: (a,b)=>b.name.localeCompare(a.name,'en-IN'),
    capital: (a,b)=>b.paid_up_capital_inr-a.paid_up_capital_inr,
  };
  function select(hits,{state,status,saved,sort}) {
    return hits.filter(({company:c})=>(!state||c.state===state) && (!status||c.status===status)
      && (!saved||saved.has(c.company_number))).sort((a,b)=>
        (sorts[sort] ? sorts[sort](a.company,b.company) : b.score-a.score) ||
        sorts.newest(a.company,b.company) || a.company.company_number.localeCompare(b.company.company_number));
  }
  return {createIndex,select};
})();
