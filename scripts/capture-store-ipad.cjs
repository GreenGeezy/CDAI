async page => {
 const ctx=await page.context().browser().newContext({viewport:{width:1032,height:1376},deviceScaleFactor:2,storageState:await page.context().storageState(),reducedMotion:'reduce'});
 const p=await ctx.newPage(); await p.goto('http://127.0.0.1:5174/'); await p.evaluate(()=>{localStorage.setItem('infusekit-onboarding-complete','yes');localStorage.setItem('infusekit-adult-confirmed','true')}); await p.reload();
 await p.addStyleTag({content:'.preview-label,.preview-controls{display:none!important}'});
 const settle=async()=>{await p.waitForTimeout(650);await p.evaluate(()=>document.fonts.ready)};
 const snap=async name=>{await settle();await p.screenshot({path:'output/app-store/source-ipad/'+name+'.png'})};
 await p.getByRole('button',{name:'▤ Recipes',exact:true}).click();await settle();
 await p.getByRole('button',{name:/Illustrative Box-mix brownies/}).click();await snap('recipe');
 await p.getByRole('button',{name:'Add amounts & label →',exact:true}).click();await settle();
 await p.getByLabel(/^THC/).fill('2');await p.getByLabel(/^CBD/).fill('1');await p.getByLabel('Amount used in this recipe',{exact:false}).fill('10');
 await p.getByRole('button',{name:'Review estimate →',exact:true}).click();await settle();
 await p.locator('.calc-panel').scrollIntoViewIfNeeded();await snap('estimates');
 await p.getByRole('button',{name:'Save recipe & batch',exact:true}).click();await settle();
 await p.getByRole('button',{name:'▤ Recipes',exact:true}).click();await settle();
 await p.getByRole('button',{name:'Preparation',exact:true}).click();await settle();await p.getByRole('button',{name:/Preparation guide.*Cannabis butter/}).evaluate(el=>el.scrollIntoView({block:'start'}));await snap('preparation');
 await p.getByRole('button',{name:'Vegan',exact:true}).click();await settle();await p.getByRole('button',{name:/Illustrative Vegan chocolate cookies/}).evaluate(el=>el.scrollIntoView({block:'start'}));await snap('diets');
 await p.getByRole('button',{name:'＋ Create',exact:true}).click();await settle();await p.getByRole('heading',{name:'Scan my pantry',exact:true}).evaluate(el=>el.scrollIntoView({block:'start'}));await snap('pantry');
 await p.getByRole('button',{name:'♡ My Kitchen',exact:true}).click();await snap('kitchen');
 await ctx.close();
}
