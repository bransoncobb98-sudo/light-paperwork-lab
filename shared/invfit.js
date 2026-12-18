// ---------- does a costume fit an actor? The garment's measurements against the actor's, in inches ----------
// Used by Theatre Inventory (Find a fit) and by Costume Lab (Find in stock). Each row: actor key, garment key, label,
// the range (garment minus actor) that fits as is, and the wider range a stitcher can usually alter.
const FIT_KEYS=[['chest','chest','Chest',[0,4],[-2,7]],['waist','waist','Waist',[0,3],[-2,6]],['hips','hip','Hips',[0,4],[-2,7]],['inseam','inseam','Inseam',[-.5,1.5],[-2.5,4]],
 ['neck','neck','Neck',[0,1],[-.5,2]],['sleeve','sleeve','Sleeve',[-.5,1],[-2,3]],['girth','girth','Girth',[0,3],[-1,5]],['head','head','Head',[-.25,.75],[-.5,1.5]],['shoe','shoe','Shoe',[0,.5],[-.5,1]]];
function fitNum(v){const m=String(v??'').match(/(\d+(?:\.\d+)?)(?:\s+(\d+)\/(\d+))?/);if(!m)return null;let n=parseFloat(m[1]);if(m[2])n+=(+m[2])/(+m[3]||1);return isFinite(n)?n:null}
const fitIn=n=>{const a=Math.abs(n),w=Math.floor(a),f=a-w,fr=f>=.875?'':f>=.625?'¾':f>=.375?'½':f>=.125?'¼':'';return (n<0?'−':'+')+(f>=.875?w+1:w||(fr?'':'0'))+fr+'″'};
// fitOf(garment measurements, actor measurements) -> null when nothing can be compared, else {level:'good'|'alter'|'no', score, notes}
function fitOf(g,a){if(!g||!a)return null;let score=0,level='good',n=0;const notes=[];
 for(const [ak,gk,l,ok,alt] of FIT_KEYS){const gv=fitNum(g[gk]),av=fitNum(a[ak]);if(gv==null||av==null)continue;n++;const d=Math.round((gv-av)*100)/100,mid=(ok[0]+ok[1])/2;
  if(d>=ok[0]&&d<=ok[1]){score+=Math.abs(d-mid)/2;notes.push(`${l} ${fitIn(d)}`)}
  else if(d>=alt[0]&&d<=alt[1]){score+=2+Math.abs(d-mid);if(level==='good')level='alter';notes.push(`${l} ${fitIn(d)}: ${d<ok[0]?'let out':'take in'}`)}
  else{score+=10+Math.abs(d-mid);level='no';notes.push(`${l} ${fitIn(d)}: ${d<0?'too small':'too big'}`)}}
 return n?{level,score,notes,n}:null}
const FIT_LABEL={good:'Fits',alter:'Fits with alterations',no:'Doesn’t fit'};
