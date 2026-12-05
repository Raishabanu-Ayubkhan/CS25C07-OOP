const quizData = window.quizData || null;
let data;
async function loadQuizData(){
  const res=await fetch('quiz-data.json');
  data=await res.json();
  initQuiz();
}
let currentQuiz='unit1', current=0, answers=[], checked=false;
const titles={
  unit1:['Unit I','Principles of OOP'],
  unit2:['Unit II','Classes and Objects'],
  unit3:['Unit III','Inheritance, Polymorphism & Operator Overloading'],
  unit4:['Unit IV','Pointers and Runtime Polymorphism'],
  unit5:['Unit V','Templates and Exception Handling'],
  unit6:['Unit VI','C++ Streams and File Handling']
};
function initQuiz(){
  document.querySelectorAll('[data-quiz]').forEach(el=>el.addEventListener('click',e=>{
    const q=e.currentTarget.dataset.quiz;
    if(q){ currentQuiz=q; current=0; answers=[]; checked=false; renderQuiz(); document.querySelector('#quizzes').scrollIntoView({behavior:'smooth'}); }
  }));
  document.querySelectorAll('.quiz-tab').forEach(el=>el.addEventListener('click',()=>{
    currentQuiz=el.dataset.quiz; current=0; answers=[]; checked=false; document.querySelectorAll('.quiz-tab').forEach(x=>x.classList.remove('active')); el.classList.add('active'); renderQuiz();
  }));
  document.getElementById('prevBtn').onclick=()=>{if(current>0){current--;checked=false;renderQuiz()}};
  document.getElementById('nextBtn').onclick=()=>{
    const qs=data[currentQuiz];
    if(!checked){ if(data[currentQuiz][current].type==='fill' && !answers[current]) return; checked=true;renderQuiz();return;}
    if(current<qs.length-1){current++;checked=false;renderQuiz()}else showResult();
  };
  renderQuiz();
}
function isCorrect(q, ans){
  if(q.type==='fill') return typeof ans==='string' && ans.trim().toLowerCase()===q.answerText.trim().toLowerCase();
  return ans===q.answer;
}
function renderQuiz(){
  const qs=data[currentQuiz], q=qs[current], selected=answers[current];
  document.getElementById('quizUnit').textContent=titles[currentQuiz][0];
  document.getElementById('quizTitle').textContent=titles[currentQuiz][1];
  const score=answers.filter((a,i)=>isCorrect(qs[i],a)).length;
  document.getElementById('scorePill').textContent=`${score} / ${qs.length}`;
  document.getElementById('progressBar').style.width=`${((current+1)/qs.length)*100}%`;
  let content='';
  if(q.type==='fill'){
    content=`<div class="fill-wrap"><input id="fillAnswer" class="fill-input" value="${selected?escapeHtml(selected):''}" placeholder="Type your answer"><small>Tip: enter the keyword or answer shown in your notes.</small></div>`;
    if(checked) content+=`<div class="quiz-result">${isCorrect(q,selected)?'✅ Correct!':'❌ Not quite. Correct answer: '+escapeHtml(q.answerText)}</div>`;
  }else{
    content=`<div class="options">${q.options.map((o,i)=>`<button class="option ${selected===i?'selected':''} ${checked&&i===q.answer?'correct':''} ${checked&&selected===i&&selected!==q.answer?'wrong':''}" data-i="${i}">${String.fromCharCode(65+i)}) ${escapeHtml(o)}</button>`).join('')}</div>`;
    if(checked) content+=`<div class="quiz-result">${selected===q.answer?'✅ Correct!':'❌ Not quite. The correct answer is '+String.fromCharCode(65+q.answer)+'.'}</div>`;
  }
  document.getElementById('questionArea').innerHTML=`<div class="question-number">QUESTION ${current+1} OF ${qs.length}</div><div class="question">${escapeHtml(q.q)}</div>${content}`;
  document.querySelectorAll('.option').forEach(btn=>btn.onclick=()=>{if(!checked){answers[current]=Number(btn.dataset.i);renderQuiz()}});
  const fill=document.getElementById('fillAnswer');
  if(fill) fill.oninput=()=>{answers[current]=fill.value};
  document.getElementById('prevBtn').disabled=current===0;
  document.getElementById('nextBtn').style.display='inline-flex'; document.getElementById('nextBtn').textContent=checked?(current===qs.length-1?'Finish Quiz':'Next Question'):'Check Answer';
}
function showResult(){
  const qs=data[currentQuiz]; const score=answers.filter((a,i)=>isCorrect(qs[i],a)).length; const pct=Math.round(score/qs.length*100);
  document.getElementById('questionArea').innerHTML=`<div class="quiz-result" style="text-align:center;padding:35px"><div style="font-size:42px">${pct>=80?'🎉':pct>=50?'👍':'💪'}</div><h3 style="font-size:28px;margin:5px 0">${score} / ${qs.length}</h3><p>${pct}% — ${pct>=80?'Excellent work!':pct>=50?'Good job. Review the notes and try again.':'Keep practicing. You’ll get there!'}</p><button class="btn primary" onclick="current=0;answers=[];checked=false;renderQuiz()">Retry Quiz</button></div>`;
  document.getElementById('scorePill').textContent=`${score} / ${qs.length}`;
  document.getElementById('nextBtn').style.display='none';
}
function escapeHtml(s){return String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}

const themeBtn=document.getElementById('themeBtn');
const saved=localStorage.getItem('cs25c07-theme');
if(saved)document.documentElement.dataset.theme=saved;
function updateThemeIcon(){themeBtn.textContent=document.documentElement.dataset.theme==='dark'?'☀':'☾'}
updateThemeIcon();
themeBtn.onclick=()=>{const dark=document.documentElement.dataset.theme!=='dark';document.documentElement.dataset.theme=dark?'dark':'light';localStorage.setItem('cs25c07-theme',dark?'dark':'light');updateThemeIcon()};

document.getElementById('menuBtn').onclick=()=>{const nav=document.getElementById('mainNav');nav.style.display=nav.style.display==='flex'?'none':'flex'};
document.querySelectorAll('#mainNav a').forEach(a=>a.onclick=()=>{if(innerWidth<=700)document.getElementById('mainNav').style.display='none'});
loadQuizData();
