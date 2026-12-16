const $=id=>document.getElementById(id);
const groups=[
  ['建筑',[10,4,2,3]],
  ['广场与地标',[11,1,9,12]],
  ['园林与运动',[5,6,7,8]]
];
export function showPlaces(shots) {
  document.body.classList.add('listing');
  $('places').hidden=false;
  const tour=document.createElement('a');
  tour.id='tour-entry';
  tour.setAttribute('aria-label','进入全校三维漫游');
  tour.href='?mode=campus';
  tour.innerHTML='<img alt=""><div><small>3D　/　自由探索</small><strong>全校漫游</strong><span>从校园上空出发，沿路探索建筑与景观</span></div><b aria-hidden="true">进入漫游　→</b>';
  tour.querySelector('img').src=shots[11].image;
  $('places').prepend(tour);
  const tabs=['全部',...groups.map(([name])=>name)];
  for (const name of tabs) {
    const b=document.createElement('button');
    b.textContent=name;
    b.setAttribute('aria-pressed',String(name==='全部'));
    b.onclick=()=>{
      for (const tab of $('filters').children) tab.setAttribute('aria-pressed',String(tab===b));
      for (const card of $('cards').children) card.hidden=name!=='全部' && card.dataset.group!==name;
    };
    $('filters').append(b);
  }
  for (const [group,ids] of groups) for (const id of ids) {
    const shot=shots[id-1], link=document.createElement('a');
    link.className='place';
    link.href='?shot='+id;
    link.dataset.group=group;
    link.setAttribute('aria-label','进入'+shot.name+'漫游');
    link.innerHTML='<figure><img alt="" width="640" height="360"></figure><h3></h3><small></small>';
    const image=link.querySelector('img');
    image.loading='lazy';
    image.src=shot.thumbnail;
    const arrow=document.createElement('span');
    arrow.textContent='↗';
    link.querySelector('h3').append(shot.name,arrow);
    link.querySelector('small').textContent=group+'　/　'+Number(shot.lens.toFixed(2))+' mm';
    $('cards').append(link);
  }
}
