(() => {
 'use strict';
 const chapters=['初雪出逃','校园奇遇','雪夜游园','雪地奇想','星夜来信'];
 const limits=[[15,26],[13,23],[20,35],[17,28],[20,35],[21,36],[22,36],[23,37],[25,46],[10,19],[22,38],[16,29],[23,36],[24,43],[19,34]];
 const grade=(i,seconds)=>seconds<=limits[i][0]?3:seconds<=limits[i][1]?2:1;
 const tenths=s=>Math.ceil(s*10-1e-7)/10;
 const seconds=s=>Number(s).toFixed(1)+' 秒';
 function record(previous,round){
   const best=!previous||round.time<previous.time||(round.time===previous.time&&round.found<previous.found);
   return {...(best?round:previous),least:Math.min(previous?.least??previous?.found??Infinity,round.found)};
 }
 function marks(n,animate=false){
   const fan='<svg viewBox="0 0 42 42" aria-hidden="true"><path d="M22 34Q18 18 3 18Q1 11 9 7L12 9 11 5Q16 2 20 3L21 10 23 3Q28 2 31 6L30 9 34 7Q41 12 39 18Q26 19 22 34Z" fill="currentColor" stroke="none"/><path d="M23 38Q20 23 13 15M22 30Q23 22 29 13" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
   return '<span class="marks'+(animate?' award':'')+'" aria-label="'+n+' 片银杏叶，共 3 片">'+[0,1,2].map(i=>'<span class="'+(i<n?'gold':'empty')+'">'+fan+'</span>').join('')+'</span>'
 }
 window.Rating={chapters,limits,grade,seconds,tenths,record,marks};
})();
