// MCS | Shift illustrations. Plain SVG strings share no document state.
(() => {
'use strict';
const list = s => s.split(' ');
const names = {
  patients: list('man-young man-mid man-old woman-young woman-mid woman-old pregnant nurse pharmacist'),
  moods: list('neutral worried pain happy thinking tired'),
  poses: list('wave think point celebrate comfort sleep read search'),
  icons: list('play cases book user search ask measure document chart rx calc skill quick card clock lock check cross warn star flame hint next back close filter gear globe login logout trash refresh trophy survey sun noon moon eye plus chevron info home'),
  props: list('person scale bp heart thermo lungs blood kidney liver urine image pill allergy history symptom life place score plan brain time pregnant baby food other'),
  badges: list('first streak7 row10'),
  scenes: list('shop ward')
};
const ink='#17313A', milk='#FFFDF6', paper='#FFFFFF', green='#0B7A5B', amber='#FFB628',
  blue='#2459B8', mint='#4CD1B1', rose='#FA8266', ice='#E6EEFC', shadow='#BCCFD9', none='none';
const fill = (f,s,w) => ' fill="'+f+'"'+(s?' stroke="'+s+'"':'')+(w?' stroke-width="'+w+'"':'');
const path = (d,f=none,s,w) => '<path d="'+d+'"'+fill(f,s,w)+'/>';
const flat = (d,f) => path(d,f,none);
const line = (d,s=ink,w=2.6) => path(d,none,s,w);
const box = (x,y,w,h,r,f,s,sw) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"'+fill(f,s,sw)+'/>';
const oval = (x,y,rx,ry,f,s,w) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+fill(f,s,w)+'/>';
const dot = (x,y,r,f,s=none,w) => oval(x,y,r,r,f,s,w);
const group = (attrs,art) => '<g '+attrs+'>'+art+'</g>';
const at = (t,art) => group('transform="'+t+'"',art);
const move = (x,y,art) => at('translate('+x+' '+y+')',art);
const paint = (s,w,art) => group('stroke="'+s+'" stroke-width="'+w+'" fill="none"',art);
const part = (name,art) => group('class="mca-'+name+'"',art);
const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
const sheen = (x,y,r,c=milk) => move(x,y,at('scale('+r/10+')',flat('M0-12Q1-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12Z',c)));
function svg(kind,w,h,art,cls,align=''){
  const extra=typeof cls==='string'?cls.trim().split(/\s+/).filter(t=>/^[a-zA-Z_-][\w-]*$/.test(t)):[];
  return '<svg xmlns="http://www.w3.org/2000/svg" class="'+kind+(extra.length?' '+extra.join(' '):'')+
    '" viewBox="0 0 '+w+' '+h+'" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"'+
    (align?' preserveAspectRatio="'+align+' slice"':'')+
    (kind==='ico'?' stroke="currentColor" stroke-width="2" fill="none"':'')+'>'+art+'</svg>';
}

// Each icon is drawn on a 2-unit optical grid. A missing key stays decorative.
const paths={
 play:'M6 4q0-2 2-1l12 8q1.5 1 0 2L8 21q-2 1-2-1Z',
 cases:'M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1ZM3 12h18M10 7h4m-4 9h4',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2c0-8 16-8 16 0v2Z',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 ask:'M5 4h14q3 0 3 3v8q0 3-3 3h-8l-6 4v-4q-3 0-3-3V7q0-3 3-3ZM7 9h10M7 13h6',
 measure:'M2 19a10 10 0 1 1 20 0H2ZM12 16l5-6M5 13h1m2-4 .5.8M12 8v1',
 document:'M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6m-6 5h5',
 chart:'M9 4H6q-2 0-2 2v14q0 2 2 2h12q2 0 2-2V6q0-2-2-2h-3M9 2h6v5H9ZM8 14h2l2-3 2 6 1-3h1',
 rx:'M5 21V3h7a4.5 4.5 0 1 1 0 9H5m5 0 9 9m0-9-9 9',
 calc:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2ZM8 7h8m-8 5h.1M12 12h.1M16 12v5m-8 0h.1M12 17h.1',
 skill:'M3 15h4v6H3ZM10 9h4v12h-4ZM17 3h4v18h-4Z',
 quick:'M14 2 4 14h7l-1 8 10-12h-7Z',
 card:'M7 3h10M5 6h14M4 9h16q2 0 2 2v8q0 2-2 2H4q-2 0-2-2v-8q0-2 2-2ZM7 14h8m-8 3h5',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
 lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
 check:'M3 12l6 6L21 5',cross:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 9l6 6m0-6-6 6',
 warn:'M10.3 4q1.7-3 3.4 0L22 18q1 3-2 3H4q-3 0-2-3ZM12 9v5m0 3v.1',
 star:'m12 2 3.1 6.4 6.9 1-5 4.9 1.2 6.9L12 18l-6.2 3.2L7 14.3 2 9.4l6.9-1Z',
 flame:'M12 22c-6 0-10-5-8-12 1 2 3 3 4 3-1-5 4-7 4-11 5 3 7 7 6 11l3-3c1 6-2 12-9 12ZM12 22q-5-2 0-7 5 5 0 7Z',
 hint:'M9 17c0-3-4-3-4-8a7 7 0 1 1 14 0c0 5-4 5-4 8ZM10 21h4M9 9q0-2 2-3',
 next:'M3 12h18m-7-7 7 7-7 7',back:'M21 12H3m7-7-7 7 7 7',close:'M5 5l14 14M19 5 5 19',
 filter:'M2 7h4m5 0h11M2 17h11m5 0h4M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
 gear:'M10 2h4l.6 2.6 2 .9 2.5-1.1 2 3.4-2 2v4.4l2 2-2 3.4-2.5-1.1-2 .9L14 22h-4l-.6-2.6-2-.9-2.5 1.1-2-3.4 2-2V9.8l-2-2 2-3.4 2.5 1.1 2-.9ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
 login:'M13 3h6q2 0 2 2v14q0 2-2 2h-6M3 12h12m-5-5 5 5-5 5',
 logout:'M11 3H5Q3 3 3 5v14q0 2 2 2h6m-2-9h12m-5-5 5 5-5 5',
 trash:'M3 6h18M5 6l1 15h12l1-15M9 6V3h6v3m-5 5v6m4-6v6',
 refresh:'M21 3v6h-6M3 21v-6h6M4 10a9 9 0 0 1 17-1M3 15a9 9 0 0 0 17-1',
 trophy:'M6 3h12v5q0 7-6 7T6 8ZM6 5H2q0 6 5 6m11-6h4q0 6-5 6m-5 4v6m-5 0h10',
 survey:'M8 4H4v18h16V4h-4M8 2h8v5H8Zm0 12 3 3 5-6',
 sun:'M2 18h20M6 18a6 6 0 0 1 12 0M12 3v6M9 6l3-3 3 3M3 11l1 1m17-1-1 1M6 21h12',
 noon:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 moon:'M20.7 15A9.4 9.4 0 0 1 9 3.3 9.5 9.5 0 1 0 20.7 15Z',
 eye:'M2 12q10-16 20 0-10 16-20 0ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
 plus:'M4 12h16M12 4v16',chevron:'m9 5 7 7-7 7',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6m0-10v.1',
 home:'M2 11 12 2l10 9m-18-2v12h6v-7h4v7h6V9'
};
function icon(name,cls=''){
  const d=names.icons.includes(name)?paths[name]:paths.info;
  return svg('ico',24,24,path(d,none,'currentColor',2),cls);
}

// Hairstyles have separate back and fringe layers, so shoulders sit inside long hair.
const haircuts = {
 sweep:['M57 111Q45 94 49 62L41 66Q45 49 64 40L56 33q17-8 26-4Q109 4 147 17l13-4-5 10Q193 24 192 72l6 1-9 33-10 2q-3-30-22-48Q132 83 90 82l11-10Q88 80 72 81l-6 30Z',
  'M57 61Q82 20 137 26Q93 30 79 50l19-8Q77 58 57 61M169 41q16 8 14 31Z'],
 fringe:['M59 111Q25 47 73 37L66 27l23 3Q101 8 138 19l17-4-4 9Q194 25 190 82l5-4-9 32-10-1-4-31-10 10-14-21q-9 20-35 25l8-17Q92 92 75 86l5-10-12 3-2 31Z',
  'M61 56q7-17 34-18L79 51l18-4Q75 59 61 56M107 38q20-15 45-4l-18 1 4 4Z'],
 crop:['M56 110Q37 46 79 30q44-27 87 0 35 14 17 80h-9l-4-33q-7-8-9-19-32 13-78 5L70 76l-5 35Z',
  'M60 68q-3-33 51-38Q80 35 72 56l-1-7ZM163 42q23 13 17 40Z'],
 curl:['M56 110Q42 98 48 82 31 73 43 56 34 34 60 33 60 15 84 20 100 3 119 18 141 1 155 22 179 15 182 39 207 46 192 68 206 79 185 110l-10 1-2-30q-13-3-13-17-13 14-28 7-20 14-35-1-8 10-23 7l-8 34Z',
  'M51 57q-6-17 19-16-3-20 19-12 6-12 22-5-12 2-14 16-22-8-20 6-16-2-26 11M133 25q12-6 19 6 15-5 19 9-23-9-38-15'],
 part:['M56 110Q37 70 53 51t39-19q19-20 56-11 56 11 37 89l-10-1q-1-32-16-41-37 3-66-16-4 14-23 25l-5 34Z',
  'M58 67q1-24 29-26-18 5-19 18ZM100 39q21-25 64-4-31-6-43 3l22 6q-23 2-43-5'],
 high:['M55 109Q38 63 63 50l-10-5 13-5Q87 12 129 21t43 17l11-1-5 7q25 16 6 66l-9 1-6-36-17-18q-12-7-29 1-25-12-44 5l-9 22-5 25Z',
  'M65 60q12-40 71-30l-27 3 16 6q-32-2-60 21M157 41q21 3 24 25Z'],
 comb:['M56 111Q38 47 79 42l-7-6q48-35 102-4l12-6q8 18-3 27 17 14 1 58h-9l-5-30q-9-8-13-22Q112 70 89 56 79 72 70 76l-4 35Z',
  'M77 47q32-26 79-15l-34 2q15 5 39 5-31 9-84 8'],
 recede:['M55 111Q37 47 84 35 72 46 75 57l-6 18-4 37ZM184 111q16-60-27-76 10 16 8 25l6 17 4 34Z',
  'M54 77q-1-14 10-22l-4 29ZM178 59l6 13-5 14Z'],
 bob:['M58 112Q19 30 98 22q27-13 55 2 49 8 36 83l-11 7-8-35-12-3-6-19-2 21q-25 4-53 0l-4-14-5 14-15 5-7 31Z',
  'M57 68q2-29 32-34L77 45l13-4L72 59l3-9ZM111 36q19-15 46 3l-25-3 4 5Z'],
 side:['M57 112Q25 31 117 19q21-4 34 6 48 6 36 86l-11 1q-4-32-25-58-26 22-80 28l-6 33Z',
  'M56 72q12-39 72-44L97 40l26-4q-49 19-67 36M161 42q18 6 19 29Z'],
 split:['M55 112Q32 25 97 25q15-7 25-1 20-10 44 5 36 16 19 82l-9-1-6-28q-32-9-48-33-16 24-51 34-7 12-7 29Z',
  'M58 78q1-36 51-46L89 45l12-2Q77 54 58 78M140 33q32-4 40 33Z'],
 puff:['M57 112Q43 88 49 63 49 37 91 29q38-22 71 5 45 11 21 78l-8-2q1-23-7-32-17-8-21-25-12 14-43 14l10-8q-14 9-39 13-11 12-10 38Z',
  'M57 68q6-29 39-32L81 48l22-10q-7 11-46 30M156 41q20 6 23 31Z'],
 silver:['M56 112Q34 102 43 77 27 59 47 47q1-22 28-20 8-19 37-10 25-12 42 6 25-4 28 21 22 11 12 30 11 26-9 38l-10-1-5-27q-19-6-24-27-21 20-43 11-11 13-29 13l-10 31Z',
  'M51 68q-8-15 12-22-1-13 20-14 5-11 24-7-18 1-16 12-22-2-20 13-13 0-20 18M137 29q10-1 11 7 19-6 26 12-11-10-23-4Z']
};
const styles = [
 ['sweep','curl','crop','fringe'],['part','high','comb','crop'],['recede','comb','high','part'],
 ['bob','tail','long','waves'],['side','bun','part','split'],['silver','bun','puff','curl'],
 ['waves','bob','tail','long'],['bun','side','puff','bob'],['comb','tail','part','long']
];
const shadeHair=[['#293243','#485466'],['#473136','#774D43'],['#242336','#474359'],['#493C40','#806255'],
 ['#9EAFB6','#DBE4E1'],['#596572','#97A7AD'],['#D6DADD','#FFFCED'],['#7B777B','#BFB9B6']];
function hair(style,c,h){
  let back='',front='',base=style;
  if(style==='tail'||style==='bun'){
    base=style==='bun'?'puff':'side';
    back=style==='tail'?path('M153 59q54-42 64 25c3 25-16 58 6 81q-2 20-28 24l7 7q-33 1-45-36Z',c)+
      flat('M189 59q27 1 18 58 0-36-18-58',h)+path('m168 60 18-13 10 16-16 14Z',amber):
      oval(145,39,39,32,c)+flat('M123 28q18-26 46-4-22-6-46 4',h)+line('M110 31q29-8 54 5',amber,6);
  }
  if(['bob','side','split','long','waves','silver'].includes(style)){
    const cut=style==='waves'?'M78 41Q37 44 42 118c2 39-28 37-16 66q4 9 16 9l-4 11q35 11 61-7l59 4q37 23 52-4c22-23-12-36-9-75q7-85-57-90Z':
      style==='long'?'M68 47Q41 70 44 135t-11 88q46 9 90-22 43 26 86 15-11-34-10-94 2-98-81-95Z':
      style==='silver'?'M75 51q-46 8-31 65-13 17 7 28 4 24 34 14h80q28 0 26-20 14-4 8-24 1-60-33-69Z':
      'M76 42Q48 56 44 104t-12 61q18 20 57 16l62-4q46 6 54-19-11-14-9-61 0-66-78-65Z';
    back=path(cut,c)+(style==='silver'?'':flat('M51 115q-2 35-6 46l12 4q-6-17-6-50M188 119q5 29 1 43l-5 2Z',h));
    if(style==='long'||style==='waves'){
      base=style==='waves'?'side':'split';
      front=path(style==='waves'?'M174 78c-9 40 26 56 5 104-12 28 0 46 28 44-28-22 9-39-6-78-8-22-6-48-10-68':'M173 82c17 65-10 113-6 156q25-23 30-62l2 8q3-60-9-106',c)+
        flat('M183 122q18 29 8 62l-3-9-4 16q8-39-1-69',h);
    }
  }
  const [cut,light]=haircuts[base];
  return [back,path(cut,c)+flat(light,h),front];
}

// Eyes, brows and mouth move independently of the head and spectacles.
const skin=[
 ['#FFC597','#E99268','#F59B77'],['#D98755','#B35D40','#CC6651'],
 ['#F1A96F','#D57851','#E8805B'],['#FFCFAC','#E69878','#F7A08A'],
 ['#B9714A','#985138','#B75A47'],['#E29A6A','#C16D48','#DD775B']
];
const specs=[[0,1,0,2],[2,0,0,1],[0,2,1,0],[0,2,1,0],[1,0,0,2],[2,0,1,0],[0,1,0,2],[0,2,0,0],[2,0,0,1]];
function glasses(type){
  if(!type) return '';
  const rim=type===1?'#243D49':'#663F35';
  const shape=type===1?'M-22-7q0-9 22-8t22 7l-2 12q-1 11-21 11t-20-13Z':'';
  return line('M62 100l5 2m99 0 10-3m-68 6q7-6 15 0',rim,3.7)+
    [86,145].map(x=>move(x,107,(shape?path(shape,none,rim,3.8):oval(0,0,22,19,none,rim,3.7))+
    line('M-15-5l4-4',milk,2.6))).join('');
}
function eye(m,side,fem,old,variant){
  const a=side<0, lash=fem?4.2:3.5;
  const brow=[
    ['M-15-18q11-7 23-3','M-12-20q12-5 25 1'],
    ['M-16-16Q-4-15 9-26','M-11-27Q-1-16 16-17'],
    ['M-15-22Q-6-12 11-13','M-12-13Q1-11 15-23'],
    ['M-14-17q9-9 23-4','M-12-21q13-5 26 4'],
    ['M-15-18Q-4-15 10-17','M-12-23Q4-32 14-23'],
    ['M-15-13Q0-14 10-20','M-12-19Q2-14 14-14']
  ][m][a?0:1];
  let inside='';
  if(m===3) inside=line('M-12 3q11-15 24 0',ink,4.6);
  else if(m===2) inside=line('M11-5Q1 1-11 2q13 0 21 6',ink,4.3);
  else if(m===5) inside=flat('M-13-2Q0 19 13 0Z',milk)+flat('M-7-1q0 15 13 5l1-4Z',ink)+
    line('M-13-2 13 0',ink,3.7)+line('M-8 12q6 4 15 0','#9F5844',2);
  else {
    const dx=side*(m===4?4.1:-.35), dy=m===4?-1.9:0;
    inside=flat('M-14 1Q-5-15 9-7L14 0Q11 10-1 10T-14 1Z',milk)+
      oval(dx,dy,7.8,9.6,ink,none)+oval(dx,dy+4,4.8,3.3,'#835338',none)+
      dot(dx-side*2.3,dy-3.5,2.55,paper)+dot(dx+side*3.9,dy+3.8,1,'#FFD5A6')+
      line('M-14 1Q-7-12 6-8Q12-7 14-2'+(fem?'l3-3':''),ink,lash);
  }
  const decor=old?line('M15 6l5 3M13 10l4 4M-7 12q6 4 13 1','#955842',1.9):'';
  const scale=(old ? .86 : fem ? 1 : .94)+[0,.04,-.05,.045][variant];
  const openness=[.96,1.06,.92,.79][variant]*(old ? .87 : 1);
  const browWeight=(fem?3.6:5.4)+[0,1,-.4,.6][variant];
  return at('rotate('+(side*[0,-4,6,-2][variant])+' 0 -20)',line(brow,ink,browWeight))+
    at('scale('+(scale*side)+' '+(scale*openness)+')',
    (m===3||m===2?inside:part('blink',inside))+decor);
}
function lips(m,shape=0){
  const rest=[
    line(['M-12-1q10 5 23-1','M-14-1q13 5 26 0','M-10 0q8 3 20-2','M-14-1q10 4 25-1'][shape],ink,3.6),
    path('M-11 4Q-1-7 10 1L11 5Q-1 2-11 4Z','#713939',ink,2.5),
    line('M-14 3q4-7 9-4t8 0q5-4 11 4',ink,4),
    path('M-17-4Q-2 1 17-5Q14 12 0 12T-17-4Z','#6E3031',ink,3)+
      flat('M-14-2Q1 2 14-3L11 1Q-2 5-11 2Z',milk)+flat('M-9 8Q0 2 9 8Q0 13-9 8','#FF9082'),
    line('M-4 3q8 0 16-4',ink,3.9),
    line('M-12 1q7-3 22 0',ink,3.6),
    oval(0,0,5,4,ink,none)
  ][m];
  return part('mouth',part('rest',rest)+group('class="mca-say" opacity="0"',
    oval(0,1,10,7.2,'#743938',ink,2.7)+flat('M-7 4Q0-1 7 4Q0 10-7 4','#FF9B88')));
}
const jaws=[
 'M60 102Q65 38 119 36q58 0 61 66l-4 26c-2 24-35 49-58 49-20 0-54-24-55-49Z',
 'M60 105Q54 29 117 31q71 1 63 73l-3 35q-9 25-43 37-15 4-32 0-36-16-39-37Z',
 'M60 101Q57 33 119 35q67 1 61 68l-2 20q4 38-44 50-13 6-30 1-42-11-43-47Z',
 'M60 101Q58 30 117 32q72 2 63 71l-4 23q-6 25-43 48-13 9-28 0-36-20-42-46Z',
 'M59 99Q59 27 120 27T181 99l-5 24q4 24-14 37-22 21-45 20-28-1-48-25-11-12-7-33Z'
];
function face(i,l,m,fem,old,sk,hairColor,fringe,cap){
  const [tone,dim,blush]=sk;
  const jaw=old?[4,2,4,1][l]:([0,1,2,3,2,4,0,3,1][i]+l)%4;
  const topShade=[
    'M66 88Q68 51 99 47l35 7Q116 79 66 88',
    'M68 86q6-29 22-38 10 14 65 13Q113 79 92 66Z',
    'M67 86Q70 57 116 43l43 4Q134 80 67 86'
  ][l%3];
  const recede=i===2&&l===0, closeCut=styles[i][l]==='crop'||styles[i][l]==='high';
  const shade=recede ? line('M100 58q15 3 32 0',dim,2.5) :
    flat(closeCut?'M69 73q33-38 82-29l14 21q-42 8-76 2Z':topShade,dim);
  const dx=[0,-2,2,1][l];
  const moustache=(i===1&&l===2)||(i===2&&(l===1||l===3));
  const ears=path('M68 106C51 86 38 103 49 122q5 10 18 10M173 107c21-23 31 0 17 19q-5 7-17 6',tone)+
    line('M51 110q8-3 10 10m115 0q3-11 11-10',dim,3.5);
  const browAge=old?line('M98 75q14 4 33 0m-26-6q9 2 19 0M95 132q-9 6-11 16m51-15q10 6 12 17',dim,2.8):'';
  const lines=old||i===1||i===4?line('M107 160q9 4 17 0',dim,2.7):'';
  const beard=moustache?flat('M116 134q-15-3-28 14 19-2 28-8 10 7 28 7-14-17-28-13',hairColor):
    i===1&&l===1?flat('M68 127q10 34 35 34l6-5h15l6 5q27-5 41-32-2 29-38 42-18 8-37-2-24-12-28-42','#704338'):'';
  const nose=old?'M115 113q-2 6-7 10-2 5 8 6l6-2':fem?'M116 115l-4 9 4 2':
    ['M115 111q0 8-6 13l7 4 4-1','M114 112l-6 12q3 6 12 3','M115 113q0 6-5 10l6 4 5-1','M115 112l-5 12q2 4 10 3'][l];
  const studs=fem&&i!==7?(l===2?oval(53,134,6,9,none,'#8B4A29',4)+oval(53,134,6,9,none,'#FFD75E',2.5)+oval(184,134,6,9,none,'#8B4A29',4)+oval(184,134,6,9,none,'#FFD75E',2.5):
     dot(55,130,4.3,old?paper:amber,ink,2.1)+dot(185,130,4.3,old?paper:amber,ink,2.1)):'';
  return ears+path(jaws[jaw],tone)+
    flat('M157 54q27 21 18 67c-4 28-33 51-59 53 27-10 41-28 48-49q7-31-7-71',dim)+
    shade+
    group('opacity="'+(old||i===1?'.56':'.8')+'"',oval(78,126,11,5,blush,none)+oval(155,126,12,5,blush,none))+
    (i===1||i===4?line('M69 113l5-1m80 2 7-3m-27 22q5 2 7 7',dim,2.4):'')+browAge+
    move(86+dx,106,eye(m,-1,fem,old,l))+move(145-dx,106,eye(m,1,fem,old,l))+
    flat('M116 112l-8 13 9 7 9-6-7-2Z',dim)+line(nose,ink,2.5)+lines+beard+
    move(116,moustache?150:145,at('scale('+[1,1.07,.92,1][l]+' 1)',lips(m,l)))+studs+fringe+glasses(specs[i][l])+
    (cap?path('M60 30Q120 10 181 30l-16 34q-44-11-91 0Z',paper)+
      flat('M65 36q55-17 110 0l-4 8q-51-16-102 0Z','#254065')+flat('M80 56q53-9 84 1l7-13-7 18q-42-11-85 0Z',shadow):'');
}

// Tops, tailoring and small personal details distinguish characters even in the queue.
const fabric=[
 ['#3687D2','#2564A8'],['#FFB638','#DF7929'],['#1EAA94','#10796C'],['#F6735D','#CE4946'],
 ['#5269A3','#384D7F'],['#FCDB9E','#E7A768'],['#B09ADC','#8467B8'],['#EB859F','#CA5378'],
 ['#FBFFFF','#C2D8E1'],['#7FD9CF','#41AFAE'],['#679D83','#467863'],['#8BC7EC','#5595CD']
];
const outfits=[[0,1,2,4],[2,4,5,0],[11,10,5,4],[3,9,6,1],[6,3,2,11],[7,4,6,10],[7,6,0,9],[8,8,9,8],[8,8,8,8]];
function folded(c,d){
  return path('M88 183l-8 15 13 28 25-14-17-33ZM146 179l-28 33 28 14 17-30-10-13Z',c)+
    flat('M93 219l21-8-21 12-9-21Zm30-8 23 9 12-17-12 20Z',d);
}
function shoulderBag(tone,dim,belt,watch){
  return path('M48 207q2-7 19-9 19 29 31 109H72q-7-54-24-100Z',belt)+
    line('M60 209q15 31 26 86','#DBB785',2.1)+
    path('M24 309q3-32 16-53l4-22q1-7 11-8l12-3 12-10q6-4 8 1 2 4-5 13 9 2 8 8l-3 4q4 7-2 10 2 10-12 12l-7 5-8 42',tone)+
    flat('M27 306q8-26 18-48l6-25-1 26-12 48Z',dim)+
    line('M67 224l15 3m-23 9q11-3 27 3m-26 6q9-2 23 3m-22 5 14 1',ink,2.55)+
    (watch?path('M33 268q18 0 34 12l-4 10q-16-12-35-11Z','#415669',ink,3)+dot(51,279,11,milk,ink,3)+line('M51 273v7l4 1',ink,2):'');
}
function folder(tone,dim,cover){
  return at('rotate(9 90 270)',box(36,218,113,110,7,cover,ink,3.3)+
    box(44,225,97,96,3,milk,ink,2.5)+box(73,213,41,19,5,'#ABC6D0',ink,2.7)+
    repeat(3,j=>line('M58 '+(244+j*13)+'h'+(j===0?35:69),'#BAD2DA',5)))+
    path('M18 306q1-36 16-39l14-4 12-12q5-4 8 0 3 4-1 10h17q10 1 7 9 5 3 1 10 4 10-13 13l-13 13',tone)+
    line('M67 261l-7 7m8 3 22-1m-24 10h24',ink,2.5)+flat('M21 305q3-15 9-23l11-7-9 16-1 15Z',dim);
}
function shirt(i,l,sk){
  const [c,d]=fabric[outfits[i][l]],[tone,dim]=sk;
  const preg=i===6,staff=i>=7,man=i<=2;
  const base='M12 309l9-69Q24 213 53 203l47-19h41l46 18q28 10 32 37l9 70';
  const sleeves=flat('M16 305l6-40q10-4 20-19l4 57ZM182 203q29 12 33 35l9 67h-60l12-65 17 37q13-35-11-74',d)+
    line('M42 246q5 23 4 60M188 244q-9 33-8 62',ink,3.4)+
    line('M33 233q3-10 15-16',milk,4.5);
  const neck=path('M98 151l-2 29q-2 7-15 11 1 18 37 32 31-10 39-32l-13-9-3-31Z',tone)+
    flat('M99 161l-1 20 38 14 7-9-4-27Z',dim);
  let detail='';
  if(staff){
    const under=fabric[[2,4,0,2][l]][0], jacket=i===8;
    if(jacket){
      detail=path('M86 192q31 28 67 0l-19 113H99Z',under)+
        path('M95 179l6 35 16 94H96l-37-64 19-12-22-7 18-36ZM143 180q0 49-24 129h20l41-64-20-13 21-9-16-33Z',c)+
        flat('M68 245l16-10-4 13 29 54H99ZM168 244l-8-8-29 64 40-53Z',d)+
        path('M113 218l-16 16-6-39 7-9ZM123 218l17 14 10-34-7-13Z',milk,ink,3);
    }else if(l===2){
      detail=path('M92 183l-17 11 43 48 44-48-16-11-28 39Z',teal,ink,3.5)+
        line('M89 189l29 39 33-40',milk,3.1)+line('M54 272v31',d,5);
    }else{
      detail=path('M95 179q-2 19 21 43l-26 11-26-38Zm49 0q-1 19-28 43l27 11 30-40Z',c)+
        line('M75 194l18 31 14-5m22 1 12 4 21-30',l===2?paper:blue,3)+
        line('M116 222v84',ink,3)+repeat(3,j=>dot(124,241+23*j,3.3,milk,ink,1.8));
    }
    detail+=line('M162 238v28',blue,6)+line('M170 242v22',mint,5)+
      path('M144 252h36v27l-18 7-18-7Z',c,ink,3)+
      (jacket?line('M155 268h14m-7-7v14',green,5.6):path('M147 251h32v19h-32Z',milk,ink,2.3)+
      dot(155,260,3.8,blue)+line('M163 258h10m-10 5h7','#6592AF',2.2));
  }else if(preg){
    detail=path('M76 193Q109 251 163 193L145 182Q123 223 96 182Z',milk)+
      path('M48 231q62 12 129-2l3 15q-60-11-131 0Z',d,ink,3)+
      path('M40 309q4-74 89-71 51 1 62 70',c)+
      flat('M136 242q47 7 52 63h-37q20-33-15-63',d)+
      line('M59 277q9-19 36-24',milk,4)+
      path('M164 236q-28-18-24 0t23 3q15 17 20 0t-19-3Z',milk,ink,3)+dot(163,237,6,amber,ink,2.8)+
      path('M183 278l-25-11q-9-3-6 5l8 6-32-7q-10-1-7 6-8 4 0 11-1 7 14 12l24 9h63q4-14-3-42l-34 11Z',tone)+
      line('M121 277l26 7m-26 4 24 7',ink,2.3)+
      path('M185 278l34-14 5 19-29 11Z',l===1?milk:c,ink,3.3)+dot(201,283,2.6,milk)+
      (l===2?line('M61 201l12 32m100-32-8 30',milk,7):l===1?line('M99 219l8 4m14 1h8m10-5 7-5',d,3.5):'');
  }else if(i===0&&l===3){
    detail=path('M99 178q-17-8-33 2t-3 29q19 19 54 27 36-9 54-27t-1-29q-11-9-25-2l-26 37Z',c)+
      line('M74 197q16 24 43 38 20-10 43-38',d,6)+line('M94 228v41m46-41v34',milk,4.5)+
      line('M94 264v8m46-15v8',amber,6);
  }else if(i===2&&l===3){
    detail=path('M92 176l-16 10q0 22 35 32l4-17q-15-9-23-25ZM147 174l16 14q-3 21-40 30l-4-16q19-10 28-28Z',d)+
      line('M118 210v99',ink,3)+line('M66 228v76m104-76v76',d,8)+
      repeat(3,j=>move(0,j*29,line('M95 232h46',milk,3.4)+dot(113,232,4,gold,ink,2)))+
      repeat(4,j=>move(0,j*24,line('M62 235l4-4 4 4-4 4ZM166 235l4-4 4 4-4 4Z',ice,2)));
  }else if(i===1&&l===1){
    detail=path('M90 181q-16 8-23 17l27 26 18-11-10-28Zm56 0 24 16-24 28-20-12 12-26Z',d)+
      path('M106 202l11 10 14-11-1 56h-23Z',d,ink,2.5)+
      dot(118,224,3.5,milk,ink,2.2)+dot(118,244,3.5,milk,ink,2.2)+
      line('M144 244l13 0',wood,5)+line('M24 261l17 3m145 0 32-7',milk,4);
  }else if((man&&i!==0)||(i===0&&l===2)||(i===4&&(l===1||l===3))){
    if((i===2&&l===0)||(i===1&&l===3)){
      detail=repeat(5,j=>line('M'+(55+j*28)+' 227v80',d,6))+
        repeat(3,j=>line('M44 '+(239+29*j)+'h137',milk,3));
    }
    detail+=path('M111 211h14v100h-14',c,ink,2.3)+repeat(3,j=>dot(118,233+25*j,3.2,milk,ink,1.9))+
      folded(c,d)+path('M138 242h36v27l-18 9-18-9Z',c,ink,2.9)+
      line('M142 249h28',d,3.6)+dot(156,255,2.7,milk,ink,1.5);
  }else{
    if(i===0&&l===0)detail=flat('M47 249h135l-3 20H47Z',milk)+flat('M48 270h130v8H48Z',amber);
    if(i===3&&l===1||i===0&&l===1)detail=path('M72 199q36 63 92-3l-9 112H85Z',milk)+
      path('M68 192l14-6 10 123H71l-12-72 12-12-17-8ZM155 185l15 9 14 27-18 5 10 14-19 68h-18Z',c);
    if(i===5&&l===1){
      detail=path('M78 191l13-8q4 18 33 32l-28 95H72l32-88Z',wood)+
        line('M85 192q10 18 29 26L87 302',rose,5.7)+
        path('M161 193l-12-10q-17 33-58 43l5 16q42-13 65-49Z',wood)+
        line('M151 197q-10 20-53 36',rose,5)+
        dot(107,230,11,gold,ink,3)+dot(107,230,4,milk);
    }else if(i===5&&l===3){
      detail=path('M52 229q68 32 134-3l-4 26q-71 31-131-1Z',d,ink,2.6)+
        repeat(6,j=>move(64+21*j,242+13*Math.sin(j*.61),flat('M-6 0l6-7 6 7-6 7Z',wood)+dot(0,0,2.5,d)));
    }else if(i===5||i===4&&l===0){
      detail=repeat(2,q=>move(q?156:73,242,repeat(3,j=>move(0,j*25,
        flat('M0-10 9 0 0 10-9 0Z',d)+flat('M0-6 4 0 0 6-4 0Z',milk)+dot(0,0,2,amber)))))+
        path('M111 213h16v96h-16Z',d,ink,2.1)+repeat(3,j=>dot(119,242+24*j,4.5,amber,ink,2.2));
    }
    if(i===3&&l===2)detail=path('M67 194l13-6 11 54h54l15-54 13 9-11 58 14 49H60l13-52Z',blue)+
      dot(82,251,4,amber,ink,2)+dot(153,251,4,amber,ink,2)+line('M92 269h52v30H92Z',ice,2.4);
    if(i===3&&l===3||i===4&&l===2)detail=repeat(4,j=>move(60+32*j,261+j%2*21,repeat(6,n=>at('rotate('+60*n+')',oval(0,-7,3.6,5.4,milk,none)))+dot(0,0,4,amber)));
    detail+=path('M78 190q39 52 80 0l8 6q-49 66-96 0Z',i===5?d:milk,ink,3);
    if(i===3&&l===0||i===0&&l===1)detail+=path('M182 202q-31 59-93 105h29q54-40 80-97Z','#51404B')+
      line('M187 213q-29 53-80 90','#AD7962',3)+at('rotate(33 166 247)',box(157,239,18,16,2,none,amber,3.4));
  }
  if(i===0&&l===0||i===1&&l===3||i===4&&l===1){
    detail+=shoulderBag(tone,dim,i===4?'#8C5847':'#2A475C',i!==4);
  }
  if(i===7&&l===0||i===8&&l===1)detail+=folder(tone,dim,i===7?sea:teal);
  if(i===5&&l===2)detail+=path('M83 193q10 50 33 51 24 2 40-52',none,wood,3.5)+dot(116,244,8,wood,ink,2.3)+dot(116,244,4,green);
  return path(base,c)+sleeves+neck+detail;
}
function patient(who,{look=0,mood='neutral',cls=''}={}){
  const i=Math.max(0,names.patients.indexOf(who)), l=[0,1,2,3].includes(+look)?+look:0;
  const m=Math.max(0,names.moods.indexOf(mood)), old=i===2||i===5, fem=i>2&&(i!==8||l%2===1);
  const sk=skin[[[2,4,0,5],[5,1,2,3],[1,0,5,2],[0,5,4,3],[5,2,1,0],[2,3,5,1],[3,1,2,0],[2,0,1,5],[5,2,1,3]][i][l]];
  const [c,h]=shadeHair[old?4+(i+l)%4:(i+l)%4];
  const [back,cut,front]=hair(styles[i][l],c,h);
  const frost=(i===1||i===4)&&l===2?flat('M58 93l2-15 5 5-2 20ZM178 78l6 11-4 14Z','#ABB5BE'):'';
  const fringe=cut+frost;
  const cap=i===7&&l!==2;
  const angle=[0,-3,4,-2,-6,3][m]+[0,1.8,-1,1][l];
  const scale=[.99,1.056,.942,1.01][l]*(i===1||old?1.022:1);
  const height=(cap ? .94 : old ? .95 : 1)*[1,.958,1.025,.99][l];
  const placement='translate(120 '+(175+(m===5?4:0))+') rotate('+angle+') scale('+scale+' '+height+') translate(-120 -175)';
  const bodyWidth=([.95,1.04,1,.88,.94,.98,1,.93,.98][i]+[0,.025,-.03,.015][l]);
  const art=at(placement,back)+at('translate(120 0) scale('+bodyWidth+' 1) translate(-120 0)',shirt(i,l,sk))+
    at(placement,face(i,l,m,fem,old,sk,c,fringe,cap)+front);
  return svg('art-patient',240,300,paint(ink,4,part('walk',part('breath',art))),cls);
}

// The narrow crop is x=480..960. The counter and queue are separate foreground layers.
const frame='#50787E', edge='#85ADB0', wood='#FFDAA1', wall='#E3F2EA';
function plus(x,y,r,c=green){return line('M'+x+' '+(y-r)+'v'+r*2+'m-'+r+' -'+r+'h'+r*2,c,r*.84)}
function windowView(t){
  const night=t===2, sky=['#99DDF3','#FFC589','#324B77'][t], cloud=['#F9FFFF','#FFF1CD','#506690'][t];
  const town=night?'#425F83':'#A2CBCE', trees=night?'#376874':'#77B69B';
  const sun=night?dot(889,130,40,'#FFF2BA')+dot(906,114,36,sky)+
    [[578,126],[744,182],[805,76],[921,188],[639,93],[511,184]].map(([x,y],j)=>sheen(x,y,j%2?6:9)).join(''):
    dot(884,t?165:114,58,t?'#FFAC58':'#C0EDF8')+dot(884,t?165:114,41,t?'#FFEA90':'#FFDE72');
  const cloudShape='M0 0q0-19 23-19c3-35 63-47 72-7q29-9 39 12 26-8 34 14Z';
  return box(440,32,560,444,20,'#B4D0CA',frame,6)+box(454,45,532,414,10,sky,frame,4)+sun+
    move(474,193,flat(cloudShape,cloud))+move(811,222,flat(cloudShape,cloud))+
    flat('M462 252h57v-10h66v27h91v-45h51v17h52v40h60v-15h73v-15h67v200H462Z',town)+
    repeat(6,i=>box(530+i*80,294-i%2*14,49,16,2,night?'#FFDE91':'#D8EEEB',none))+
    flat('M456 335q14-63 60-37 8-40 44-26 24-11 41 21 41-15 66 36l97 4q35-32 81-18 57-77 89-20 40-16 50 36v121H456Z',trees)+
    flat('M457 399q29-53 74-33 46-62 91-19 30-19 65 32 67-43 123 9 22-75 79-40 38-47 95-12v116H457Z',night?'#2B5665':'#58A590')+
    group('opacity=".18"',flat('M680 46h49L525 454h-52ZM751 46h17L564 454h-18ZM980 176v65L878 444h-34Z',paper))+
    [588,852].map(x=>box(x-7,44,14,416,2,milk,edge,3)).join('')+
    box(448,49,544,14,3,milk,edge,3)+box(439,439,562,24,6,milk,frame,5);
}
function lamp(x,t){
  const bulb=['#FFFADE','#FFF2B4','#FFDC72'][t];
  return move(x,0,line('M0-6V41',frame,6)+box(-15,32,30,26,7,frame,frame,3)+
    oval(0,88,22,23,bulb,frame,4)+path('M-55 88Q-44 44-9 44H9q35 0 46 44Z','#50B39E',frame,5)+
    flat('M3 47q25 16 21 38h27Q38 46 3 47','#338B82')+line('M-38 73q6-13 18-16',milk,5)+
    box(-58,83,116,10,5,wood,frame,4)+
    (t?flat('M-44 96h88l56 102H-100Z',t===1?'#FFF5CF65':'#FFF1A660'):''));
}
function stock(x,y,n,k){
  const colors=['#649EC4','#36AB94','#E8A35D','#EE9181','#908BC5'];
  return move(x,y,repeat(n,i=>{
    const col=colors[k%5],h=49+k%3*9;
    return move(i*(k%2?34:40),0,k%2?
      box(0,-h,32,h,3,milk,frame,3)+box(2,-h+6,28,13,1,col,none)+box(2,-14,28,9,0,col,none)+
      line('M7-'+(h-26)+'h17',edge,3.2):
      box(0,-h+13,34,h-13,8,k===2?'#9E694A':milk,frame,3.6)+box(3,-h+1,28,15,4,col,frame,3)+
      box(1,24-h,32,h-31,2,paper,edge,1.8)+box(2,25-h,30,7,0,col,none)+
      (h>55?move(16,-17,plus(0,0,5,col)):line('M8-13h13',edge,2.5)));
  }));
}
function shelves(x,flip){
  return move(x,0,at(flip?'translate(450 0) scale(-1 1)':'translate(0 0)',
    box(-8,18,447,541,16,'#83B7AE',frame,6)+box(6,42,416,351,4,'#B9D9CF',frame,5)+
    box(-20,12,470,37,7,'#58AB99',frame,6)+line('M-5 21h431',mint,5)+
    [148,252,356].map((y,i)=>{
      const k=flip?[2,0,3][i]:[1,3,2][i];
      return flat('M9 '+(y-97)+'h411v18H9Z','#98C5BE')+
        stock(19,y,3,k+2)+stock(150,y,2,k)+
        (i===1?move(250,y,at('scale(1.12 1.19)',stock(0,0,2,flip?3:4)))+
          at('rotate(12 345 '+y+')',stock(338,y,1,1)):stock(253,y,3,k+1)+stock(377,y,1,k))+
        box(-13,y,449,19,4,milk,frame,4)+box(109,y-2,51,19,4,wood,frame,2.6)+box(290,y-2,50,19,4,wood,frame,2.6);
    }).join('')+
    box(-9,381,449,180,3,'#7FBAB5',frame,4)+repeat(6,j=>{
      const x=j%3*141+5,y=j<3?391:477;
      return box(x,y,134,80,4,'#D7E9DF',frame,3)+box(x+39,y+14,56,22,5,milk,edge,3)+
        line('M'+(x+47)+' '+(y+49)+'h40',frame,8);
    })));
}
function fern(x,y,scale=1){
  return at('translate('+x+' '+y+') scale('+scale+')',
    [-68,-30,6,34,71].map((a,i)=>at('rotate('+a+') scale('+[.68,.95,1.18,.91,.73][i]+')',
      path('M0 0Q-51-56 0-108Q49-65 0 0Z',['#31A78D','#6CC2A0','#288A7E','#87C87E','#30977E'][i],frame,4)+
      line('M0 0v-78m0 28 12-14m-12 30-14-16','#C0E899',3))).join('')+
      path('M-54 1h108L43 86q-1 7-11 7h-64q-10 0-11-7Z','#F08A5F',frame,5)+
      flat('M-2 89q38-20 33-83h20L40 85q-1 4-8 4Z','#C46B51')+
      box(-59,-4,118,23,7,'#FFAC6A',frame,5)+line('M-26 34l11 43',wood,6));
}
function sign(){
  return line('M513 0V51m48-51v51',frame,5)+
    box(481,45,112,112,15,'#178774',frame,5)+box(489,53,96,95,10,'#FCF8E2',frame,3.5)+
    flat('M524 65h26v23h23v25h-23v24h-26v-24h-23V88h23Z',green)+line('M530 72h12',mint,4);
}
function shop(t){
  return shelves(-6,false)+shelves(996,true)+
    box(394,423,663,176,8,'#85BFB3',frame,5)+box(386,407,671,23,5,wood,frame,5)+
    fern(493,320,.91)+stock(906,406,2,2)+stock(870,406,1,1)+
    lamp(222,t)+lamp(1230,t)+sign()+
    move(54,-25,
    line('M969 0v75',frame,4)+dot(969,118,51,milk,frame,7)+
    repeat(12,i=>at('rotate('+30*i+' 969 118)',line('M969 77v4',frame,4)))+
    line('M952 104l17 14 17-22',frame,6)+dot(969,118,5,rose));
}
function scene(name,{time='morning',cls=''}={}){
  const t=Math.max(0,['morning','afternoon','night'].indexOf(time));
  const bg=box(0,0,1440,560,0,wall,none)+box(0,0,1440,30,0,'#BACFC6',none)+
    box(0,377,1440,184,0,'#A6CFCB',none)+windowView(t);
  return svg('art-scene',1440,560,bg+(name==='ward'?ward(t):shop(t)),cls,'xMidYMax');
}
function counter({cls=''}={}){
  const desk=path('M-20 66H1460v65H-20Z','#168574')+
    box(-20,39,1480,47,7,'#FFD397')+flat('M0 64h1440v17H0Z','#D69A65')+
    box(-20,34,1480,28,8,'#FFECB9')+line('M0 44h1440',milk,6)+
    repeat(7,i=>line('M'+(126+198*i)+' 90v30','#116659',5))+
    line('M0 90h1440','#175F59',6);
  const bell=move(1031,5,oval(9,42,59,7,'#DCA368',none)+line('M0 5v9',ink,6)+
    box(-12,0,24,7,3,amber)+path('M-40 37C-37 0 37 0 40 37Z',amber)+
    flat('M5 12Q26 18 18 35h19Q33 17 5 12','#E5872D')+line('M-23 24q5-6 12-7',milk,6)+
    box(-46,34,92,11,4,'#31515D'));
  const tray=move(238,7,oval(130,41,124,6,'#E3AC71',none)+
    path('M30 10h187l20 26-4 9H11L8 34Z','#3C9E95')+path('m45 17 128-6 13 18-133 8Z',paper,ink,3)+
    line('M69 23l64-2',edge,3)+path('M8 32h229l-4 13H11Z',mint)+
    path('M230 31l74-18 3 7-75 16-11-1Z',blue,ink,3));
  return svg('art-counter',1440,120,paint(ink,4,desk+tray+bell),cls,'xMidYMin');
}

function ward(t){
  const band='#80A3B1', linen='#AACEE4';
  const curtain=at('translate(205 0)',
    repeat(6,i=>box(10+i*50,7,10,54,5,milk,frame,3))+
    path('M-21 56q18-16 35 0 29-18 52 1 18-18 50 0 21-17 47 0 25-18 55 1 23-17 52-2c-2 138-56 213-45 260l22 246h-280Z','#92D9CE',frame,5)+
    flat('M15 69q-3 135 34 197L29 65ZM92 67q0 140 22 238L110 63ZM165 66q4 186 31 233L184 65ZM247 66q-21 106-31 179l4-144Z','#55B7AC')+
    line('M-21 91h282',milk,7)+line('M-21 106h280',edge,4));
  const monitor=move(126,100,
    box(-93,-23,148,181,12,'#C2D8E1',frame,5)+box(-78,-7,118,34,8,milk,frame,4)+
    dot(-55,10,7,band)+dot(-22,10,7,band)+box(-4,4,25,11,3,mint,frame,2.5)+
    line('M-46 71v108h104',frame,14)+
    box(-72,51,208,125,14,milk,frame,6)+box(-60,63,158,100,7,'#325F74',frame,4)+
    line('M-50 114h33l10-12 13 37 15-59 15 34h20l8-7 9 7h16',mint,5)+
    dot(116,86,8,'#5DB4A7',frame,3)+dot(116,113,8,wood,frame,3)+dot(116,146,6,band));
  const bed=path('M0 406q11-36 83-21l257 64h248v100H0Z',linen,frame,6)+
    path('M33 391q8-51 50-59c61-9 146 31 175 71l-11 44Z',milk,frame,5)+
    flat('M53 383q49-28 128 17l-56-7 77 29Z','#CEE5EA')+
    path('M191 449q54-76 136-29c74-56 195-5 274 38l-14 73H177Z','#649ED4',frame,6)+
    path('M186 445q35-62 110-41l-50 68h-74Z',ice,frame,4)+
    box(-33,472,655,82,23,milk,frame,6)+
    box(14,333,28,236,8,milk,frame,5)+
    repeat(4,j=>box(107+131*j,464,19,89,8,milk,frame,4))+
    box(84,445,482,33,12,milk,frame,6)+line('M108 458h432',shadow,7)+box(41,534,586,44,8,'#98ACBE',frame,5);
  const stand=move(987,44,
    line('M0 9v502',frame,16)+line('M0 9v502',shadow,7)+line('M-56 8v10q0 8 8 8h20V6h62v15h20V9',frame,6)+
    dot(0,6,12,frame)+line('M-42 27v28',frame,4)+
    path('M-52 46h20l20 23v84q0 12-12 12h-36q-12 0-12-12V69Z',milk,frame,5)+
    box(-65,94,46,63,5,'#8AD3E8',none)+line('M-60 76h34m-32 9h20',edge,4)+
    box(-50,165,17,29,4,milk,frame,4)+line('M-42 195C-33 312-69 380-56 520',frame,4));
  const locker=move(1050,330,box(0,12,357,222,6,'#63A2AA',frame,5)+box(-10,0,377,27,7,milk,frame,6)+
    repeat(2,i=>box(11,36+99*i,336,90,9,'#C8E3E5',frame,4)+line('M134 '+(61+99*i)+'h88',frame,9))+
    fern(252,-104,1.09)+box(61,-126,57,126,14,'#73C5CF',frame,5)+box(61,-131,57,22,6,milk,frame,5)+
    line('M74-90v56',ice,6)+box(139,-64,48,64,9,wood,frame,4));
  return box(0,0,1440,20,4,milk,frame,5)+curtain+
    at('translate(1440 0) scale(-1 1)',curtain)+monitor+bed+stand+locker+lamp(1160,t);
}

// Medi Scout's turquoise notebook, brass clip, index tabs, gloves and yellow shoes.
const gold='#FFCA52', teal='#0C8177', violet='#9389E4';
const star=(x,y,r,c=gold)=>move(x,y,at('scale('+r/20+')',
  path('M0-20 6-7 20-5 10 5 12 19 0 12-12 19-10 5-20-5-6-7Z',c)+
  line('M-10-2l7-1 2-6',milk,2.7)));
function glove(){
  return path('M-11 17q-11-4-13-15-3-10 4-10 5 0 7 6l-3-16q-1-7 5-7 5-1 8 14l3-14q2-7 8-5 4 1 1 20 6-12 12-8 5 4-4 23-3 10-12 13Z',paper)+
    flat('M-18 7q16 9 33-4-4 13-14 14l-8-1Z',shadow)+path('M-11 15q7 3 17 0l2 8q-9 4-21 0Z',milk,ink,3.6);
}
function boot(x,y,rot=0,right=false){
  return at('translate('+x+' '+y+') rotate('+rot+') scale('+(right?-1:1)+' 1)',
    path('M-15-10Q-35-10-38 3q-1 8 9 8H3q4 0 4-5v-17Z',gold)+
    flat('M-34 4H5v5h-32Z','#E98A25')+line('M-26-3l6-2',milk,4));
}
function scout(pose,{cls=''}={}){
  const p=Math.max(0,names.poses.indexOf(pose));
  const cheer=p===3, sleepy=p===5, study=p===6, seek=p===7;
  const step=cheer?'M85 169q3 34-14 26m70-25q3 32 26 20':
    sleepy?'M89 182v28m62-31v28':'M91 177l-5 33m60-33 6 33';
  const shoes=cheer?boot(78,196,-19)+boot(162,197,-21,true):boot(90,210)+boot(148,210,0,true);
  let rear='',fore='',fx='';
  const open=(x,y,a,s=1)=>at('translate('+x+' '+y+') rotate('+a+') scale('+s+')',glove());
  const grip=(x,y,a)=>at('translate('+x+' '+y+') rotate('+a+')',
    path('M-6-16Q2-20 7-12q12 0 11 9 3 13-9 19-20 5-26-9-2-5 2-8-2-13 9-15Z',paper)+
    line('M-13-2q12-5 16 2m-14 7q9-3 13 1','#89A7B3',2.6));
  if(p===0){
    rear=line('M60 113q-13 40-32 28',ink,9)+open(28,135,-47,.75)+
      part('wave',line('M178 116Q211 138 209 96',ink,9)+open(208,77,7,.8));
    fx=line('M195 36l-5-9m17 9 3-11',amber,5);
  }else if(p===1){
    rear=line('M70 114q-49 20-12 54m116-64q39 10 23 46',ink,9);
    fore=line('M198 149q-3 21-48 14',ink,9)+
      path('M132 172c-18-7-22-24-14-25 4-1 7 3 11 8l11-21q5-9 12-4c4 3 0 9-1 13q13-1 13 10-2 20-20 20Z',paper)+
      line('M149 144l-4 6m13-3-3 7',shadow,3);
    fx=dot(186,52,5,gold,ink,3)+dot(200,37,8,gold,ink,3)+dot(219,16,11,ice,ink,3);
  }else if(p===2){
    rear=line('M66 108q-49 20-19 53m119-42q34 33 36-1',ink,9)+grip(40,156,-38);
    fore=path('M190 107q-1-11 9-13l27-1q9 1 8 8-1 6-19 6 7 16-5 20-12 5-22-3-7-8 0-17Z',paper)+
      line('M215 107h-8m9 9h-7',shadow,3);
    fx=line('M215 79l3-10m7 13 9-6',amber,4);
  }else if(cheer){
    rear=line('M65 100Q23 98 26 66m135 36q43 0 51-32',ink,9)+open(25,56,-22,.8)+open(211,54,24,.83);
    fx=star(36,147,14)+star(201,121,14)+sheen(69,26,11,amber)+sheen(155,19,9,amber)+
      line('M21 117l-6-8m176 53 7 6',rose,7)+line('M190 18l-4 9M36 185l-9 5',teal,6);
  }else if(p===4){
    rear=line('M61 118q-51 19-14 55m130-60q42 20 8 58',ink,10);
    fore=path('M117 205c-19-16-56-37-37-56 10-10 26-6 37 6 22-23 46-11 43 9-3 16-26 28-43 41Z','#FB7C75')+
      flat('M117 202q27-23 31-54c26 17-7 38-31 54','#DB5264')+line('M86 159q4-9 13-7',milk,4)+
      line('M41 164l34 13m116-14-30 12',ink,10)+grip(77,176,140)+grip(159,176,-14);
  }else if(sleepy){
    rear=line('M60 127q-39 30-14 43m123-32q36 49-16 50',ink,9);
    fore=path('M41 192q-9-11 0-18 14-9 40 0 13 6 8 16-18 8-48 2Z',milk)+grip(62,164,74);
    fx=path('M216 33q-21 28 14 34c-35 27-54-28-14-34Z',gold,ink,3)+sheen(184,27,9,amber)+sheen(211,88,7,amber);
  }else if(study){
    rear=line('M62 109q-36 5-31 51m143-54q39 7 30 59',ink,9);
    fore=path('M118 159q-36-18-81-11l3 53q42-4 78 13 37-16 77-15l3-54q-47-4-80 14Z',violet)+
      path('M118 162q-22-19-74-22l2 50q41-1 72 15 31-17 71-17l3-48q-47 0-74 22Z',milk,ink,3.2)+
      line('M118 162v42',ink,3)+line('M61 158q21 0 44 11m-42-1q23 1 37 9m32-7q18-10 41-12m-41 23q9-7 25-9',shadow,3.4)+
      path('M155 147v29l8-6 7 3v-30Z',rose,ink,2.3)+grip(40,169,13)+grip(193,166,177);
  }else{
    rear=line('M57 113q-31 29-27 52m141-50q25 14 30 38',ink,9)+grip(29,168,15);
    fore=line('M166 130l36 40',ink,20)+line('M166 130l36 40',amber,12)+
      dot(145,105,32,'#A3DEFC55',ink,10)+dot(145,105,32,none,mint,4)+
      line('M126 95q4-11 20-12',paper,5)+grip(195,158,-44);
    fx=line('M184 76l12-13m-2 24 16-5',amber,5);
  }
  const eye=x=>{
    if(cheer||p===4)return move(x,108,line('M-9 2q9-15 18 0',ink,5));
    if(sleepy)return move(x,110,line('M-9-3q9 11 18 0',ink,4.6));
    const radius=seek&&x>120?11:6.8;
    return move(x+(p===1?4:0),study?109:p===1?101:107,part('blink',
      oval(0,0,radius,radius+2.7,ink,none)+dot(2,-3,radius*.38,paper)));
  };
  const cover=box(47,39,137,151,21,teal)+box(51,31,135,150,20,mint)+
    path('M67 43h94q13 0 13 14v96q0 14-13 14H67Z',milk,ink,3.2)+
    flat('M69 45h8v120h-8Z','#CCE8D9')+
    path('M172 70h17v20h-17Z',gold,ink,3)+path('M172 96h16v17h-16Z',violet,ink,3)+
    repeat(4,j=>move(0,61+28*j,dot(70,0,4.8,ink)+line('M49 0h21',ink,7)+line('M46-1h16',milk,2.7)))+
    path('M95 43v-9q0-8 8-8h8a12 12 0 0 1 24 0h8q8 0 8 8v9q0 5-6 5h-44q-6 0-6-5Z',gold)+
    line('M118 25h10m-5-5v10',ink,3)+plus(123,64,7,teal)+
    line('M87 153h17m36 0h18','#B5D9D1',3)+
    oval(91,123,9,5,'#FFAA93',none)+oval(153,123,9,5,'#FFAA93',none)+
    eye(100)+eye(145)+(study?move(31,23,at('scale(.79 .79)',glasses(2))):'')+
    (p===1?line('M91 89q8-2 14 0m32-7q7-5 14 0',ink,3.6):'')+
    move(122,study?130:126,(p===1||seek||sleepy)?lips(6):cheer?lips(3):lips(0));
  const tilt=[-6,5,-4,-4,0,-15,1,4][p];
  const body=move(0,sleepy?-7:cheer?-4:0,at('rotate('+tilt+' 117 114)',cover));
  const art=line(step,ink,9)+shoes+rear+body+fore+fx;
  return svg('art-scout',240,240,oval(119,222,80,8,'#17313A1A',none)+paint(ink,4,
    cheer?move(0,-3,art):art),cls);
}

// Small clinical objects are pictograms only. No labels, readings or dosage values.
const sea='#4E99DC', red='#F36368', lilac='#B99CEA', leaf='#77CB84';
function dial(x,y){
  return dot(x,y,18,milk,ink,3)+move(x,y,
    line('M-11 0h2m-7-1M-7-7l1 1M0-11v2m8 3 1-1',ink,2.3)+
    line('M0 2l8-6','#CB3B48',3)+dot(0,2,3.5,ink));
}
function clipBoard(c=sea){
  return box(11,8,42,51,6,c)+box(17,15,30,37,2,milk,ink,2.2)+
    path('M22 16V9h5a5 5 0 0 1 10 0h5v7Z',gold,ink,2.7);
}
function pill(){
  return at('rotate(43 32 32)',path('M18 32V19a14 14 0 0 1 28 0v13Z',rose)+
    path('M18 32v13a14 14 0 0 0 28 0V32Z',milk)+
    line('M25 22v-3q0-4 4-6',milk,4)+line('M39 41v4q0 3-4 6',shadow,4));
}
function prop(name,cls=''){
  let a;
  switch(name){
    case 'person':
      a=path('M6 58q2-22 20-23h12q19 2 20 23Z',sea)+
        path('M23 28v10q9 12 18 0V28Z','#D79264')+oval(32,22,14,16,'#FFC597')+
        path('M18 25C10 5 32-1 41 7q12 2 6 17l-8-10q-6 7-19 6Z','#523B3E')+
        dot(27,24,1.8,ink)+dot(37,24,1.8,ink)+line('M29 30q4 2 7-1',ink,2.2);
      break;
    case 'scale':
      a=box(6,6,52,52,10,mint)+path('M14 18q18-15 36 0l-6 12H20Z',milk)+
        line('M32 29l5-11','#C22F42',3.5)+line('M17 39v8m30-8v8',teal,5);
      break;
    case 'bp':
      a=line('M17 39q-3 23 15 18 8-2 9-13',ink,3.6)+
        at('rotate(-12 18 34)',box(5,16,28,33,7,sea)+box(8,24,19,14,3,ice,ink,2.5))+
        dial(41,24)+box(36,40,11,10,3,teal);
      break;
    case 'heart':
      a=path('M32 55C18 44-4 26 9 13q10-11 23 2 14-14 24-1C69 29 45 46 32 55Z',red)+
        line('M10 31h12l5-10 7 20 6-14 3 4h11',milk,3.6);
      break;
    case 'thermo':
      a=at('rotate(36 32 32)',path('M24 36V12a8 8 0 0 1 16 0v24a13 13 0 1 1-16 0Z',milk)+
        line('M32 17v29',red,5)+dot(32,46,8,red)+line('M39 15h-3m3 8h-3m3 8h-3',ink,2.1));
      break;
    case 'lungs':
      a=path('M25 18C13 11 2 37 5 51q3 10 19-1 4-3 3-14ZM39 18C51 11 62 37 59 51q-3 10-19-1-4-3-3-14Z','#FF9994')+
        line('M32 6v19L18 38m14-13 14 13',ink,8)+line('M32 6v19L18 38m14-13 14 13',milk,3.3)+
        line('M16 42l-1 4m32-4 1 4','#C94E60',2.8);
      break;
    case 'blood':
      a=path('M32 4C26 17 11 28 12 40a20 20 0 0 0 40 0C52 27 38 16 32 4Z',red)+
        flat('M47 34Q43 51 25 54q22 6 22-20','#C23248')+line('M21 39q0-4 6-12',milk,4.5);
      break;
    case 'kidney':
      a=line('M17 23l10 15v19m20-34L37 38v19',ink,6)+line('M17 23l10 15v19m20-34L37 38v19',gold,2.6)+
        path('M24 26c-5 5 3 9-1 17S4 50 4 29C4-1 37 2 24 26ZM40 26c5 5-3 9 1 17s19 7 19-14C60-1 27 2 40 26Z','#DB6262')+
        line('M11 25q1-6 6-8m36 8q-1-6-6-8','#FFBBA6',3.6);
      break;
    case 'liver':
      a=path('M5 32C7 1 31 17 51 15q14 3 6 14-9 10-21 11C19 41 3 68 5 32Z','#CE655D')+
        line('M40 17q-7 9-6 21m-1-9q-10-1-15 8',ink,3.1)+
        path('M19 44q3-8 12-6-3 11-12 6Z',leaf,ink,2.6)+line('M13 25q3-6 12-5','#FFBB95',3.4);
      break;
    case 'urine':
      a=path('M11 15h42l-4 39q0 4-6 4H21q-6 0-6-4Z',ice)+
        flat('M15 32h34l-2 21q0 3-5 3H22q-5 0-5-3Z',gold)+
        box(7,7,50,13,3,sea)+line('M20 26h8m-7 8h4m-3 7h6m-6 7h3',ink,2.3);
      break;
    case 'image':
      a=at('rotate(-6 32 32)',box(9,5,46,54,5,'#345B85')+
        line('M32 11v40m0-33Q22 31 14 23m18-5q10 13 18 5',mint,3.4)+
        repeat(3,i=>move(0,i*7,line('M30 28q-13 4-12 9m16-9q13 4 12 9',ice,2.7))));
      break;
    case 'pill':a=pill();break;
    case 'allergy':
      a=path('M27 10q5-8 10 0l22 39q3 7-6 7H11q-9 0-6-7Z',gold)+
        line('M32 22v14',ink,5)+dot(32,46,3.4,ink);
      break;
    case 'history':
      a=path('M6 49V15q0-5 5-5h15l6 6h19q5 0 5 5v28Z',gold)+
        path('M6 52v-3l5-22h49l-6 25Z',wood)+dot(43,42,15,milk,ink,3.2)+line('M43 33v10l6 2',teal,3.2);
      break;
    case 'symptom':
      a=path('M7 16q0-8 8-8h34q9 0 9 8v24q0 8-9 8H30L15 58l1-10q-9 0-9-8Z',milk)+
        line('M15 30h8l5-10 7 19 6-14 3 5h6','#D34152',3.9);
      break;
    case 'life':
      a=path('M4 42l6-23 12 6 6-11 13 19 14 6q6 3 5 10H7Z',mint)+
        path('M5 43q20 6 54 1l1 8q-22 6-54-1Z',milk)+
        line('M9 34q11 3 13 11m10-22-6 5m11 2-6 5',ink,3.1);
      break;
    case 'place':
      a=path('M32 59Q10 36 10 25a22 21 0 1 1 44 0q0 12-22 34Z',mint)+
        dot(32,25,12,milk,ink,3)+plus(32,25,5,teal);
      break;
    case 'score':
      a=box(7,34,12,21,2,sea)+box(26,25,12,30,2,mint)+box(45,13,12,42,2,gold)+
        line('M8 24 31 8m-10 0h10v9',teal,3.8);
      break;
    case 'plan':
      a=clipBoard(mint)+line('M23 25l3 3 5-6m-8 16 3 3 5-6',green,3)+line('M36 25h6m-6 13h6',ink,2.5);
      break;
    case 'brain':
      a=path('M32 10Q19 0 15 16 3 16 7 30q-7 8 3 15 1 17 22 9 21 8 22-9 10-7 3-15 4-14-8-14Q45 0 32 10Z','#F4A1B7')+
        line('M32 10v44M15 16q-1 10 8 10M8 31q12-3 10 8m14-4q-11 0-9 10m26-29q0 10-9 11m17 4q-10-3-9 7M32 36q10 0 9 9',ink,2.8);
      break;
    case 'time':
      a=dot(32,32,27,sea,ink,3.4)+dot(32,32,21,milk,ink,2.6)+line('M32 18v14l11 6',ink,4)+dot(32,32,3.4,rose);
      break;
    case 'pregnant':
      a=dot(18,11,7,'#5A4041',ink,3)+dot(28,14,10,'#FFC597',ink,3)+
        path('M17 59q4-9 1-21-3-12 10-14 12 0 13 13 15 6 8 22Z',lilac)+
        path('M23 32q-6 19 18 20 8-2 2-7-12 0-12-10',wood,ink,2.9);
      break;
    case 'baby':
      a=dot(32,32,24,'#FFC999',ink,3.6)+line('M34 6q9 16-3 13-5-2 0-6',ink,3.2)+
        dot(23,30,2.8,ink)+dot(41,30,2.8,ink)+oval(32,42,11,7,mint,ink,2.6)+dot(32,49,6,gold,ink,2.8);
      break;
    case 'food':
      a=path('M32 21C0 8 3 44 18 56q4 4 14 0 10 4 14 0C61 44 64 8 32 21Z',rose)+
        path('M33 17Q35 1 52 5 49 20 33 17Z',leaf)+line('M32 22q2-10-7-17',ink,3.3)+line('M17 36q-2-6 5-8',milk,4);
      break;
    default:a=box(7,10,50,44,8,ice)+[19,32,45].map(x=>dot(x,32,4,blue)).join('');
  }
  return svg('art-prop',64,64,paint(ink,3.5,a),cls);
}

function badge(name,{locked=false}={}){
  const i=Math.max(0,names.badges.indexOf(name));
  const outer=locked?'#7E929F':ink, face=locked?'#E9EEF1':[mint,'#FE8960',sea][i],
    trim=locked?'#CEDCE2':gold, pale=locked?'#F9FCFD':milk;
  const ribbon=path('M25 54 12 87l16-5 9 10L49 65l11 27 10-10 15 5-13-33Z',locked?shadow:[teal,'#D65245',blue][i]);
  const emblem=[star(48,40,22,pale),
    path('M47 17q18 7 13 21l9-6q6 26-21 31-26-3-21-31l7 6q1-10 8-14Z',trim),
    path('M27 26q23-13 42 0l-1 18q-3 13-20 21-21-10-21-21Z',pale)][i];
  const number=i===1?line('M41 36h15L46 54',outer,5.4):
    i===2?line('M34 37l6-5v17m10-12q0-5 5-5t5 5v7q0 5-5 5t-5-5Z',locked?outer:blue,4.6):'';
  const lock=path('M38 39V32a10 10 0 1 1 20 0v7',none,outer,5)+box(31,36,34,24,6,pale)+
    dot(48,46,4,outer)+line('M48 46v6',outer,4);
  return svg('art-badge',96,96,paint(outer,3.7,ribbon+dot(48,41,38,trim,outer,3.7)+
    dot(48,41,30,face,outer,3.2)+(locked?group('opacity=".68"',emblem+number)+at('translate(38 40) scale(.68)',lock):
      emblem+number+sheen(19,22,7)+sheen(76,56,6))));
}

const api = {patient,scene,counter,scout,icon,prop,badge,names};
if(typeof window!=='undefined')window.MCSArt=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
