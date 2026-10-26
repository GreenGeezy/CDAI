async page => {
 const assert=(ok,message)=>{if(!ok)throw Error(message)};
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const state of [
  {query:'',cta:'Start my 3-day free trial',name:'annual'},
  {query:'&plan=weekly',cta:'Start weekly plan',name:'weekly'},
  {query:'&eligible=false',cta:'Start yearly plan',name:'annual-ineligible'},
 ]){
  await page.setViewportSize({width:402,height:874});
  await page.goto('http://127.0.0.1:5174/?capture=paywall'+state.query);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(500);
  assert(await page.getByRole('button',{name:state.cta,exact:true}).isVisible(),state.name+' CTA missing');
  assert(await page.getByText('$49.99',{exact:false}).first().isVisible(),'Annual price missing');
  assert(await page.getByText('$5.99',{exact:false}).first().isVisible(),'Weekly price missing');
  for(const label of ['Restore purchases','Terms','Privacy'])assert(await page.getByText(label,{exact:true}).isVisible(),label+' missing');
  assert(await page.getByText(/24 hours/).isVisible(),'Renewal disclosure missing');
  assert(await page.getByText('Save on store-bought edibles',{exact:true}).isVisible(),'Savings benefit missing');
  assert(await page.getByText('Lower-sugar options that fit your diet',{exact:true}).isVisible(),'Diet benefit missing');
  assert(await page.getByText('20 AI sessions per rolling 30 days.',{exact:true}).count()===0,'Removed sentence still present');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow');
  await page.screenshot({path:'output/playwright/infusekit-'+state.name+'-verified.png',fullPage:true});
 }
 assert(errors.length===0,errors.join('; '));
 return {paywallStates:3,pageErrors:errors};
}
