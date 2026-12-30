const db=require('./cafes.json');
const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f®]/g,'').toLowerCase().trim();
const cold=c=>['hielo','fría'].includes(c.mode);
function matches(c,f){
 const text=clean([c.name,c.notes,c.aroma].join(' '));
 if(f.includes('descafeinado'))return text.includes('decaffeinato');
 if(f.startsWith('intenso'))return c.level>=8 && (!f.includes('leche')||c.milk>0);
 if(f.startsWith('con leche'))return c.milk>0 && (f==='con leche'||f.endsWith(clean(c.mode)));
 if(/^(frio|con hielos?)$/.test(f))return cold(c);
 if(f==='caliente')return !cold(c)&&c.mode!=='tibia';
 if(f==='solo'||f==='sin leche')return !c.milk;
 if(f==='suave')return c.level>0&&c.level<=5;
 if(f.includes('chocolate'))return /chocolate|cacao/.test(text);
 if(f==='vainilla')return text.includes('vainilla');
 return f==='todos'||(!!f&&text.includes(f));
}
function slot(s){
 const v=s?.resolutions?.resolutionsPerAuthority?.find(a=>a.status.code==='ER_SUCCESS_MATCH')?.values[0].value;
 return v||{name:s?.value};
}
const oz=n=>(n/29.57353).toFixed(1)+' oz';
const button=(text,action)=>({type:'TouchWrapper',width:'24%',height:'100%',onPress:[{type:'SendEvent',arguments:[action]}],item:{type:'Frame',backgroundColor:'#37554B',borderRadius:18,item:{type:'Text',text,color:'white',fontSize:'3.6vh',textAlign:'center',textAlignVertical:'center',height:'100%'}}});
function display(c,title,detail,recipe,position){
 const line=(text,size,color='#FFF9EC')=>({type:'Text',text,fontSize:size+'vh',color,maxLines:3,paddingBottom:'1vh'});
 const image=c?[{type:'Image',source:c.image,width:'24vw',height:'38vh',scale:'best-fit'}]:[];
 return {type:'Alexa.Presentation.APL.RenderDocument',token:'barista',document:{type:'APL',version:'1.4',mainTemplate:{items:[{type:'Frame',backgroundColor:'#221C19',width:'100vw',height:'100vh',item:{type:'Container',paddingLeft:'4vw',paddingRight:'4vw',paddingTop:'4vh',items:[
 line('MI BARISTA    /    '+position,3.4,'#EAC08C'),
 {type:'Container',direction:'row',alignItems:'center',height:'69vh',items:[...image,{type:'Container',grow:1,shrink:1,width:c?'67vw':'90vw',items:[line(title,5.6),line(detail,3.4,'#EAC08C'),line(recipe,4.1),line(c?.tip||'Di el nombre de una cápsula o toca una opción.',3.6)]}]},
 {type:'Container',direction:'row',height:'14vh',justifyContent:'spaceBetween',items:[button('Fríos','frio'),button('Con leche','con leche'),button('Descafeinados','descafeinados'),button('Siguiente','next')]}
 ]}}]}}};
}
exports.handler=async e=>{
 const r=e.request,i=r.intent||{},a=e.session?.attributes||{};
 if(r.type==='SessionEndedRequest')return {version:'1.0',response:{}};
 if(['AMAZON.CancelIntent','AMAZON.StopIntent'].includes(i.name))return {version:'1.0',response:{shouldEndSession:true}};
 const touch=r.arguments?.[0];
 let f=a.f||'todos',idx=a.idx||0,show=true;
 let speech='Bienvenido a Mi Barista. Pide una cápsula, por ejemplo Bianco Doppio, o di, recomiéndame un café frío.';
 if(i.name==='CafeIntent'){
  const v=slot(i.slots.cafe),c=db.find(x=>x.id===v.id||clean(x.name)===clean(v.name));
  if(c){f='todos';idx=db.indexOf(c)}
  else{show=false;speech='No reconocí esa cápsula. Prueba con Melozio o Bianco Doppio.'}
 }else if(i.name==='FiltroIntent'||(touch&&touch!=='next')){
  f=clean(touch||slot(i.slots.filtro).name);idx=0;
 }else if(i.name==='AMAZON.NextIntent'||touch==='next')idx=a.f?idx+1:0;
 else if(i.name==='AMAZON.PreviousIntent')idx--;
 else if(i.name!=='AMAZON.RepeatIntent'||!a.f)show=false;
 const list=db.filter(x=>matches(x,f));
 if(!list.length){show=false;speech='No encontré esa combinación. Prueba con intenso con leche o descafeinado.'}
 let args=[null,'Tu café de hoy','44 cápsulas  ·  Vertuo','Prueba con “Cómo preparo Bianco Doppio” o “Quiero un café frío”.','MENÚ'];
 if(show){
  idx=(idx%list.length+list.length)%list.length;
  const c=list[idx], milk=c.milk?'Leche '+c.mode+': '+c.milk+' ml / '+oz(c.milk):cold(c)?'Con hielo, sin leche':'Caliente, sin leche';
  args=[c,c.name,c.type+' · '+c.ml+' ml / '+oz(c.ml)+' · Intensidad '+(c.level||'—')+' · Tueste '+c.roast+'<br>'+c.notes,milk, (idx+1)+' DE '+list.length+'   ·   '+f.toUpperCase()];
  speech=c.name+'. '+c.notes+'. Prepara '+c.ml+' mililitros de café. '+(c.milk?'Usa '+c.milk+' mililitros de leche '+c.mode:milk)+'. '+c.tip+' Di siguiente para otra opción.';
 }
 const response={outputSpeech:{type:'PlainText',text:speech},reprompt:{outputSpeech:{type:'PlainText',text:'Di un nombre, siguiente o salir.'}},shouldEndSession:false};
 if(e.context?.System?.device?.supportedInterfaces?.['Alexa.Presentation.APL'])response.directives=[display(...args)];
 return {version:'1.0',sessionAttributes:show?{f,idx}:{},response};
};
