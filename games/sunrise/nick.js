/* 닉네임 거르기. 게임(index.html)과 중계(relay/worker.js)가 똑같은 규칙을 씁니다.
   cleanNick('이름') → 써도 되면 다듬은 이름, 안 되면 '' */
globalThis.cleanNick = raw => {
  const s = [...String(raw ?? '').normalize('NFC').replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9 _.\-~!?♡♥★☆]/g, '').replace(/\s+/g, ' ').trim()].slice(0, 8).join('').trim();
  if (!s) return '';
  const low = String(raw).normalize('NFC').toLowerCase(), all = low.replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-z0-9]/g, ''), words = all.replace(/[0-9]/g, '');
  /* 링크, 메일, 전화번호처럼 밖으로 이끄는 것 */
  if (/https?|www|:\/\/|@|\/|\.(com|net|org|kr|co|io|gg|me|ly|xyz|shop|link|app|dev|tv|be)/.test(low) || /\d{7,}/.test(all) || /오픈채팅|오픈톡|텔레그램|카톡/.test(all)) return '';
  /* 욕설. 사이에 숫자나 기호를 끼워 넣어도 걸리게 떼고 봅니다 */
  if (/시발|씨발|씨팔|시팔|씹|쉬발|슈발|ㅅㅂ|ㅆㅂ|ㅅ발|시ㅂ|병신|븅신|빙신|ㅂㅅ|ㅄ|지랄|ㅈㄹ|좆|좇|졷|존나|ㅈㄴ|개새|새끼|새기|색기|ㄱㅅㄲ|ㅅㄲ|미친놈|미친년|썅|쌍년|쌍놈|창녀|창놈|걸레|느금|니미|니애미|니엄마|엠창|애미|애비|보지|자지|섹스|섹파|야동|강간|한남충|김치녀|된장녀|장애인새|찐따|호로|빡대가리|닥쳐|꺼져|죽어/.test(words)) return '';
  if (/fuck|fuk|shit|bitch|cunt|dick|penis|pussy|porn|sex|nigg|fag|asshole|bastard|whore|slut|rape|ssibal|sibal|tlqkf|qudtls|whssk/.test(words)) return '';
  return s;
};
