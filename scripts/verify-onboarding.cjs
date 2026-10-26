async page => {
 const context=await page.context().browser().newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const assert=(ok,message)=>{if(!ok)throw Error(message)};
 await p.goto('http://127.0.0.1:5174/'); await p.getByRole('button',{name:/Choose an example recipe/}).waitFor();
 assert(await p.getByText(/Save on store-bought edibles/).isVisible(),'Welcome savings benefit missing');
 assert(await p.getByText(/Lower-sugar options/).isVisible(),'Diet benefit missing');
 await p.getByRole('button',{name:/Choose an example recipe/}).click();
 await p.getByRole('checkbox').check();
 await p.getByRole('button',{name:/View recipe preview/}).click();
 await p.getByRole('button',{name:'Keto cookies',exact:true}).click();
 await p.getByRole('button',{name:/See the recipe/}).click();
 await p.getByRole('button',{name:'See THC & CBD estimates',exact:true}).click();
 assert(await p.getByRole('heading',{name:'Example batch estimates',exact:true}).isVisible(),'Calculator example failed');
 await p.getByRole('button',{name:'Back to example recipe',exact:true}).click();
 await p.getByRole('button',{name:/Save for my first batch/}).click();
 await p.getByRole('button',{name:'Vegan',exact:true}).click();
 await p.getByRole('button',{name:'Prefer organic',exact:true}).click();
 await p.getByRole('button',{name:'Milk',exact:true}).click();
 await p.getByRole('button',{name:/Continue with my preferences/}).click();
 assert(await p.getByText(/Save on store-bought edibles/).isVisible(),'Paywall savings benefit missing');
 assert(await p.getByText('Lower-sugar options that fit your diet',{exact:true}).isVisible(),'Paywall diet benefit missing');
 await p.getByRole('button',{name:'Close paywall',exact:true}).click();
 assert(await p.getByRole('heading',{name:'Almond chocolate chip cookies',exact:true}).isVisible(),'Starter save missing');
 assert(errors.length===0,errors.join('; '));
 await context.close();return {onboarding:'passed',accountRequired:false,cameraRequired:false,pageErrors:errors};
}
