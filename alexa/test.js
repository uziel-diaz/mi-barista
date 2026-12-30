const {handler}=require('./lambda'),assert=require('node:assert/strict'),db=require('./lambda/cafes.json'),model=require('./modelo-es-MX.json').interactionModel.languageModel;
async function run(name,slots={},attributes={},action,screen=true){
 const e={session:{attributes},request:action?{type:'Alexa.Presentation.APL.UserEvent',arguments:[action]}:name?{type:'IntentRequest',intent:{name,slots}}:{type:'LaunchRequest'},context:{System:{device:{supportedInterfaces:screen?{'Alexa.Presentation.APL':{}}:{}}}}};
 const result=await handler(e);assert(JSON.stringify(result).length<24000);return result;
}
(async()=>{
assert.equal(db.length,44);
for(const c of db){
 const t=await run('CafeIntent',{cafe:{value:c.name}});
 assert(t.response.outputSpeech.text.startsWith(c.name));assert(JSON.stringify(t.response.directives).includes(c.image));
}
for(const v of model.types[1].values){
 const t=await run('FiltroIntent',{filtro:{value:v.name.value}});
 assert(t.sessionAttributes.f,v.name.value);
}
const t=await run(null,{}, {},'frio');
assert.equal((await run(null,{},t.sessionAttributes,'next')).sessionAttributes.idx,1);
assert(!(await run(null,{}, {},null,false)).response.directives);
assert((await run('AMAZON.StopIntent')).response.shouldEndSession);
console.log('OK',db.length,model.types[1].values.length);
})();
