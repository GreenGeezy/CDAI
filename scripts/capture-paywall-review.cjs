async page => {
 const context=await page.context().browser().newContext({viewport:{width:402,height:874},deviceScaleFactor:3,reducedMotion:'reduce'});
 const p=await context.newPage();
 for(const plan of ['annual','weekly']){
  await p.goto('http://127.0.0.1:5174/?capture=paywall&plan='+plan);
  await p.getByRole('button',{name:plan==='annual'?'Start my 3-day free trial':'Start weekly plan',exact:true}).waitFor();
  await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
  if(await p.evaluate(()=>document.documentElement.scrollHeight>innerHeight))throw Error('Review paywall exceeds screen height');
  await p.screenshot({path:'output/app-store/infusekit-pro-'+plan+'-review.png'});
 }
 await context.close();return {screenshots:2,width:1206,height:2622};
}
