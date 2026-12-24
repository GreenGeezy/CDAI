import {screenFor} from './subscription';
import {InAppReview} from '@capacitor-community/in-app-review';
import {recordKitchenUse,scheduleReview} from './reviewPolicy';
import {KitchenAside} from './KitchenAside';
import {BatchBook} from './BatchBook';
import {BatchSummary} from './BatchSummary';
import {infusionRecipes} from './infusionRecipes';
import {validateRecipeRestrictions} from './recipeValidation';
import {PaywallView} from './PaywallView';
import {FirstBatch} from './FirstBatch';
import {EatingStyle} from './EatingStyle';
import {sampleFor,sampleCuts} from './sampleRecipe';
import {RecipeCalories} from './RecipeCalories';
import {StarterExample} from './StarterExample';
import {starterRecord,funnel} from './starterRecipe';
import React,{useState,useEffect,useRef} from 'react';
import {createRoot} from 'react-dom/client';

import './prototype.css';
import {IngredientEntry} from './IngredientEntry';
import {CookingTimer} from './CookingTimer';
import {AccountControls} from './AccountControls';
import {warmOfferings,ensurePurchases,recheckOnResume,refreshPurchases,onProChange,isPro,storeAvailable} from './services/purchases';
import {loadCollection,storeCollection,clearDevice} from './deviceStore';
import {NativePaywall} from './NativePaywall';

import {BatchPlanner} from './BatchPlanner';
import type {BatchInput} from './batchCalculation';
import {edibleCookingSteps} from './edibleCooking';
import {preparedIngredientStep,type Preset} from './presets';
import {selectRecipeTemplate,recipeSuggestions,missingIngredients,cloudTemplate} from './recipeMatching';
import {PresetLibrary} from './PresetLibrary';
import {ConvexReactClient,useAction,useConvexAuth,useQuery} from 'convex/react';
import {ConvexAuthProvider,useAuthActions} from '@convex-dev/auth/react';
import {api} from '../convex/_generated/api';
import {preparePantryPhoto} from './services/photos';
import {nativeDevice,selectNativePhoto} from './services/camera';
const convex=new ConvexReactClient((import.meta as any).env.VITE_CONVEX_URL);
const pause=(ms:number)=>new Promise<void>(resolve=>setTimeout(resolve,ms));
type GeneratedRecipe={preparation?:boolean;servings?:number;title:string;ingredients:string[];steps:string[];missingIngredients:string[];note:string;tile?:number};
const diets=['No preference','Vegetarian','Vegan','Pescatarian','Keto','Paleo','Carnivore','Mediterranean','Low carb','Lower sugar','High protein','Prefer organic','Gluten-free','Dairy-free'];
const allergens=['Milk','Eggs','Wheat','Peanuts','Tree nuts','Soy','Sesame','Fish','Shellfish'];
const steps=['Heat the oven to 350°F / 175°C. Line an 8-inch square pan with parchment.','Whisk ½ cup melted ordinary butter with 1 cup sugar. Add 2 eggs and 1 teaspoon vanilla.','Fold in ⅓ cup cocoa, ½ cup flour and ¼ teaspoon salt, just until combined.','Spread into the pan. Bake for 20–25 minutes, checking for moist crumbs rather than wet batter.','Cool completely, then cut into 16 pieces. This preview uses ordinary butter; no cannabis is added.'];
function Photo({className='',pantry=false}:{className?:string,pantry?:boolean}){const [failed,Failed]=useState(false);return <div className={'food-photo '+className}>{failed?<div className="image-recovery"><Glyph/><p>Photo unavailable</p><button onClick={()=>Failed(false)}>Retry image</button></div>:<img src={pantry?"/images/pantry.jpg":"/images/brownies.jpg"} width="1254" height="1254" decoding="async" onError={()=>Failed(true)} alt={pantry?"Example pantry: cocoa, eggs, flour, butter, sugar and vanilla":"Illustrative fudgy chocolate brownies on parchment"}/>}<small>Illustrative image</small></div>}
function Glyph({kind='camera'}:{kind?:string}){return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{kind==='camera'?<><path d="M3 7h5l2-3h4l2 3h5v13H3z"/><circle cx="12" cy="13" r="4"/></>:kind==='leaf'?<><path d="M20 3C6 2 2 9 6 16s16 2 14-13ZM5 20 16 8"/></>:kind==='book'?<><path d="M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 6v15"/></>:<path d="m5 12 4 4L19 6"/>}</svg>}
function App(){
const {signIn,signOut}=useAuthActions();const {isAuthenticated,isLoading:authLoading}=useConvexAuth();
// Silent, account-free session. Nothing is asked of the person: it only gives
// private requests, limits and reports an owner on the server.
const sessionTask=useRef<Promise<void>|null>(null);
const ensureSession=():Promise<void>=>{if(sessionTask.current)return sessionTask.current;const work=(async()=>{if(await convex.query(api.account.identity,{}))return;let failure:unknown;for(let attempt=0;attempt<3;attempt++){try{await signIn('install');for(let i=0;i<40;i++){if(await convex.query(api.account.identity,{}))return;await pause(150)}}catch(e){failure=e}await pause(700*(attempt+1))}throw failure||Error('Session unavailable')})();const task=Promise.race([work,new Promise<void>((_,reject)=>setTimeout(()=>reject(Error('Session timed out')),25000))]).finally(()=>{sessionTask.current=null});task.catch(()=>{});sessionTask.current=task;return task};
const reconcileBilling=useAction(api.billing.reconcile);const access=useQuery(api.billing.status);const saving=useRef(false);const accountId=useQuery(api.account.identity);
// Pro is active as soon as Apple confirms it on this device. AI allowance follows the server's own verification.
const [storePro,StorePro]=useState(isPro);useEffect(()=>onProChange(StorePro),[]);
const cloudPro=!!access&&access.expiresAt>Date.now();const pro=storePro&&isPro();
const cloudRows=useQuery(api.batches.list,accountId&&pro&&cloudPro?{}:'skip');
const [cloudSync,CloudSync]=useState<'idle'|'syncing'|'failed'>('idle');const syncing=useRef(false);
const syncBilling=async()=>{if(syncing.current)return;syncing.current=true;CloudSync('syncing');try{for(const wait of [0,2000,5000,10000,20000]){await pause(wait);try{await ensureSession();const id=await convex.query(api.account.identity,{});if(id&&storeAvailable())await ensurePurchases(id);if((await reconcileBilling({})).active){CloudSync('idle');return}}catch{/* retry with backoff */}}CloudSync('failed')}finally{syncing.current=false}};
const recognize=useAction(api.vision.recognize),personalize=useAction(api.ai.personalize);
const [photoFile,PhotoFile]=useState<File|null>(null),[consent,Consent]=useState(()=>localStorage.getItem('infusekit-ai-consent-v1')==='yes'),[busy,Busy]=useState(false),[pendingScan,PendingScan]=useState(false),[scanNote,ScanNote]=useState(''),[generated,Generated]=useState<GeneratedRecipe|null>(null);
const nativePick=async(source:'camera'|'library')=>{if(!isPro())return;try{const file=await selectNativePhoto(source);if(!isPro())return;PhotoFile(file);Upload(URL.createObjectURL(file));go('photo')}catch(e){if(!/cancel/i.test(String(e)))M(e instanceof Error?e.message:'Could not open the camera. Please try again.')}};
const acceptAI=()=>{Consent(true);localStorage.setItem('infusekit-ai-consent-v1','yes')};
const waitForBilling=()=>{syncBilling();M('Verifying your subscription for AI features. Please try again in a moment.')};
const analyze=async()=>{if(!isPro()||!photoFile||busy)return;if(!cloudPro)return waitForBilling();if(!consent)acceptAI();Busy(true);try{await ensureSession();PendingScan(true)}catch{Busy(false);M('Couldn’t connect to InfuseKit. Check your connection and try again.')}};
useEffect(()=>{if(!pro||!pendingScan||!isAuthenticated||!photoFile)return;let active=true;
(async()=>{try{const image=await preparePantryPhoto(photoFile);if(!active||!isPro())return;const result=await recognize({image,consent:true,requestId:crypto.randomUUID()});if(active){I(result.ingredients.join(', '));ScanNote(result.note);C('Live pantry');go('review')}}catch(e){if(active){const code=(e as {data?:{code?:string}}).data?.code;if(code==='SUBSCRIPTION_REQUIRED')waitForBilling();else if(code==='ALLOWANCE_REACHED')allowanceReached();else M('We couldn’t analyze that photo. Try again, or choose a clearer photo. Your recipe allowance was not used.')}}finally{if(active){Busy(false);PendingScan(false)}}})();return()=>{active=false}},[pendingScan,isAuthenticated,pro]);
const [preferenceWarning,PreferenceWarning]=useState(false),[recipeOverride,RecipeOverride]=useState(false);

const generate=async(ignorePreferences=false)=>{if(!isPro()||busy)return;if(!cloudPro)return waitForBilling();const original=JSON.stringify({diet,avoid:allergies});if(!ignorePreferences){try{validateRecipeRestrictions(ingredients.split(','),original);selectRecipeTemplate(JSON.stringify({pantry:ingredients,diet:diet.filter(d=>d!=='Prefer organic'),avoid:allergies}));}catch{PreferenceWarning(true);return}}PreferenceWarning(false);RecipeOverride(ignorePreferences);if(!consent)acceptAI();Busy(true);try{try{await ensureSession()}catch{M('Couldn’t connect to InfuseKit. Check your connection, or choose a suggested recipe below.');return}const confirmed=JSON.stringify({pantry:ingredients,diet:ignorePreferences?[]:diet.filter(d=>d!=='Prefer organic'),avoid:ignorePreferences?[]:allergies,other:(ignorePreferences?'':other)+(diet.includes('Prefer organic')?' Prefer certified organic ingredients when available; do not infer certification from photos.':'')});try{selectRecipeTemplate(confirmed)}catch(e){M((e as Error).message);return}if(!isPro())return;const recipe=await personalize({templateId:cloudTemplate(confirmed),ingredients:confirmed,requestId:crypto.randomUUID()});if(!isPro())return;SetBatchInput(null);Generated({...recipe,note:(ignorePreferences?'Made without your saved dietary filters. Check ingredient labels for allergens. ':'')+recipe.note,steps:edibleCookingSteps(recipe.ingredients,recipe.steps)});go('recipe')}catch(e){const data=(e as {data?:{code?:string;message?:string}}).data;if(data?.code==='SUBSCRIPTION_REQUIRED')waitForBilling();else if(data?.code==='ALLOWANCE_REACHED')allowanceReached();else if(!/cancel|1001/i.test(String(e)))M('Personalization is unavailable right now. You can still make one of the recipes below.')}finally{Busy(false)}};
const [requestedPage,P]=useState<string>(()=>localStorage.getItem('infusekit-adult-confirmed')!=='true'?'welcome':localStorage.getItem('infusekit-onboarding-complete')==='yes'?'create':(localStorage.getItem('infusekit-onboarding-page')||'welcome')),[adult,A]=useState(()=>localStorage.getItem('infusekit-adult-confirmed')==='true'),[diet,D]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem('infusekit-diets')||'[]')}catch{return []}}),[allergies,L]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem('infusekit-allergens')||'[]')}catch{return []}}),[other,O]=useState(()=>localStorage.getItem('infusekit-other-preferences')||''),[frame,F]=useState(0),[annual,Y]=useState(true),[eligible,E]=useState(true),[message,M]=useState(''),[scenario,C]=useState('Classic brownies'),[ingredients,I]=useState('Butter, sugar, eggs, cocoa, flour, vanilla, salt'),[step,S]=useState(0),[saved,B]=useState(()=>{try{return localStorage.getItem('infusekit-brownie-saved')==='true'}catch{return false}});
// Resolve every screen on every render, including restored local navigation,
 // deep returns from the camera, and stale onboarding state from 1.0.
const page=screenFor(requestedPage,adult,pro);
const [checkingStore,CheckingStore]=useState(()=>adult&&storeAvailable()&&!pro);
const [checked,Check]=useState<string[]>([]),[editingPrefs,EP]=useState(false),[note,N]=useState(()=>{try{return localStorage.getItem('infusekit-brownie-note')||''}catch{return ''}}),[feedback,FB]=useState('');
const [upload,Upload]=useState('');
const [batchInput,SetBatchInput]=useState<BatchInput|null>(null);
const [batchRevision,BatchRevision]=useState(0);
const [collection,SetCollection]=useState<{id:string;recipe:GeneratedRecipe;batch:BatchInput|null;memo?:string;savedAt?:number}[]>(()=>loadCollection(localStorage));
// Installations that saved to the cloud in an earlier build keep those recipes on this device.
useEffect(()=>{if(!accountId||!cloudRows)return;SetCollection(current=>{const merged=[...current];for(const row of cloudRows){if(row.owner!==accountId)continue;try{const data=JSON.parse(row.snapshot||'null');if(!data?.recipe||!Array.isArray(data.recipe.steps)||!Array.isArray(data.recipe.ingredients))continue;const id=data.clientId||row._id;const entry={id,recipe:data.recipe,batch:data.batch||null};const index=merged.findIndex(item=>item.id===id);if(index<0)merged.push(entry);else merged[index]={...merged[index],...entry};}catch{}}try{storeCollection(localStorage,merged)}catch{}return merged})},[accountId,cloudRows]);
const eraseDevice=async()=>{try{clearDevice(localStorage)}catch{}try{await signOut()}catch{}window.location.reload()};
// Start the silent session and the store once the adult acknowledgment is complete.
useEffect(()=>{if(!adult||authLoading||isAuthenticated)return;ensureSession().catch(()=>{})},[adult,authLoading,isAuthenticated]);
useEffect(()=>{
 if(!adult||!storeAvailable())return;
 let pending=true;
 const done=()=>{if(pending)CheckingStore(false)};
 const timer=setTimeout(done,4000);
 ensurePurchases(accountId||undefined).then(done,done);
 return()=>{pending=false;clearTimeout(timer)};
},[adult,accountId]);
useEffect(()=>{
 if(!adult||!storeAvailable())return;
 const resume=()=>{
  if(document.visibilityState!=='visible')return;
  recheckOnResume();
  if(!isAuthenticated&&!authLoading)ensureSession().catch(()=>{});
 };
 document.addEventListener('visibilitychange',resume);
 window.addEventListener('pageshow',resume);
 const timer=setInterval(()=>{if(document.visibilityState==='visible')refreshPurchases().catch(()=>{})},60000);
 return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',resume);window.removeEventListener('pageshow',resume)};
},[adult,isAuthenticated,authLoading]);
useEffect(()=>{
 if(pro)return;
 PendingScan(false);Busy(false);PhotoFile(null);Upload('');M('');
},[pro]);
useEffect(()=>{if(storePro&&accountId&&access!==undefined&&!cloudPro)syncBilling()},[storePro,accountId,access===undefined,cloudPro]);
const allowanceReached=()=>{if(!pro){openPaywall(page);return}M(access?.trial?'You’ve used the AI recipes included in your free trial. Choose a suggested recipe below.':'You’ve reached your AI recipe allowance for now. Choose a suggested recipe below; more become available soon.')};
const progressKey=(name:string)=>'infusekit-progress-device-'+name;
useEffect(()=>{if(page==='cook'&&generated){try{localStorage.setItem(progressKey(generated.title),String(step))}catch{}}},[page,step,generated,accountId]);
const startCooking=()=>{let index=0;try{index=Number(localStorage.getItem(progressKey(generated!.title))||0)}catch{}S(Number.isInteger(index)&&index>=0&&index<generated!.steps.length?index:0);go('cook')};
const reviewAfterSave=useRef<boolean|null>(null);
useEffect(()=>{if(adult&&storeAvailable())recordKitchenUse(localStorage,Date.now())},[adult]);
useEffect(()=>{
 const previous=reviewAfterSave.current;
 reviewAfterSave.current=null;
 if(page==='kitchen'&&previous!==null&&storeAvailable()){
  return scheduleReview(localStorage,previous,()=>InAppReview.requestReview());
 }
},[page]);
const saveCurrent=async()=>{
 if(!generated||saving.current)return;
 if(!isPro())return;
 saving.current=true;
 const completed=page==='cook'&&step===generated.steps.length-1;
 try{
  const next=[{id:crypto.randomUUID(),savedAt:Date.now(),recipe:generated,batch:batchInput},...collection];
  storeCollection(localStorage,next);
  SetCollection(next);
  if(completed){
   try{localStorage.removeItem(progressKey(generated.title));localStorage.removeItem(progressKey(generated.title)+'-timer')}catch{}
   reviewAfterSave.current=collection.some(row=>row.id!==starterRecord.id);
  }
  go('kitchen');M('Saved to My Kitchen on this device.');
 }catch{M('Could not save on this device. Please free storage and try again.')}
 finally{saving.current=false}
};
useEffect(()=>()=>{if(upload)URL.revokeObjectURL(upload)},[upload]);
const [tour,T]=useState(0),[returnPage,RP]=useState('create');
const go=(p:string)=>{M('');PreferenceWarning(false);P(p);if(['welcome','adult','goals','first','demo','preferences','paywall'].includes(p)&&localStorage.getItem('infusekit-onboarding-complete')!=='yes')localStorage.setItem('infusekit-onboarding-page',p);if(p==='first')funnel('sample_viewed');if(p==='demo')funnel('example_started');window.scrollTo(0,0)};
const keepStarter=(recipe=starterRecord.recipe)=>{try{const chosen={...starterRecord,recipe};const next=[chosen,...collection.filter(item=>item.id!==starterRecord.id)];storeCollection(localStorage,next);SetCollection(next);funnel('starter_saved');go('preferences');M('Saved for when you’re ready.')}catch{M('Could not save on this device. Please free some storage and try again.')}};
const sample=sampleFor(diet);
const openPreset=(p:Preset)=>{SetBatchInput(null);S(0);Generated({preparation:p.tags.includes('Preparation'),servings:p.servings,tile:p.tile,title:p.title,ingredients:p.ingredients,steps:p.tags.includes('Preparation')?p.steps:edibleCookingSteps(p.ingredients,p.steps),missingIngredients:[],note:(p.tags.includes('Preparation')?'Preparation yield varies. The single batch is not a consumption serving. ':'')+(p.allergens.length?'Contains '+p.allergens.join(', ')+'. ':'')+'Recipe draft. Check labels and quantities.'});go('recipe')};
// A new subscriber lands on the recipe they asked to make; restoring goes home.
const finishOnboarding=(restored=false)=>{localStorage.setItem('infusekit-onboarding-complete','yes');localStorage.removeItem('infusekit-onboarding-page');if(restored)go('create');else openPreset(sample.recipe)};
const [chosenCut,setSamplePieces]=useState(0);
const cuts=sampleCuts(sample.recipe.servings);
const samplePieces=cuts.includes(chosenCut)?chosenCut:cuts[1];
useEffect(()=>{
 if(page==='first'&&storeAvailable())warmOfferings();
},[page]);
const paywallReturn=useRef('first');
useEffect(()=>{if(page==='paywall'&&!pro&&!checkingStore){window.scrollTo(0,0);funnel('paywall_viewed')}},[page,pro,checkingStore]);
const openPaywall=(from:string)=>{paywallReturn.current=from==='paywall'?'kitchen':from;go('paywall')};
const closePaywall=()=>{if(!isPro())go('first');else go(paywallReturn.current)};
useEffect(()=>{
 if(pro&&requestedPage==='paywall'&&paywallReturn.current==='first')finishOnboarding();
},[pro,requestedPage]);
useEffect(()=>{localStorage.setItem('infusekit-other-preferences',other)},[other]);
useEffect(()=>{const heading=document.querySelector('h1') as HTMLElement|null;if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}},[page]);


const save=()=>{B(true);try{localStorage.setItem('infusekit-brownie-saved','true')}catch{}go('kitchen');M('Recipe saved. Find it here whenever you want to make it again.')};
useEffect(()=>{localStorage.setItem('infusekit-adult-confirmed',String(adult))},[adult]);
const toggleDiet=(value:string)=>D(current=>value==='No preference'?[]:current.includes(value)?current.filter(d=>d!==value):[...current,value]);
useEffect(()=>{localStorage.setItem('infusekit-diets',JSON.stringify(diet));localStorage.setItem('infusekit-allergens',JSON.stringify(allergies))},[diet,allergies]);
useEffect(()=>{RecipeOverride(false)},[ingredients,diet,allergies,other]);
useEffect(()=>{if(preferenceWarning)document.querySelector('.preference-warning')?.scrollIntoView({block:'center',behavior:'auto'})},[preferenceWarning]);
const suggestions=ingredients.trim()?recipeSuggestions(JSON.stringify({pantry:ingredients,diet:recipeOverride?[]:diet.filter(d=>d!=='Prefer organic'),avoid:recipeOverride?[]:allergies,other:other+(diet.includes('Prefer organic')?' Prefer certified organic ingredients when available; do not infer certification from photos.':'')})):[];
const restricted=diet.some(d=>d!=='Vegetarian')||allergies.some(a=>['Milk','Eggs','Wheat'].includes(a))||!!other.trim();
const headings:Record<string,string>={'Three steps. One good batch.':'How it works','Oh, you can make brownies.':'From pantry to brownies','Edibles that fit how you eat.':'Diet preferences','What sounds good?':'Choose a recipe','Let’s get a clearer look.':'Photo unclear','Confirm your ingredients.':'Review ingredients','Fudgy chocolate brownies.':'Fudgy chocolate brownies','One little step at a time.':'Fudgy chocolate brownies','My Kitchen.':'My Kitchen'};
const title=(_tag:string,h:string,_p='')=><h1 tabIndex={-1}>{headings[h]||h}</h1>;
const action=(text:string,fn:()=>void,disabled=false)=><button className="primary" onClick={fn} disabled={disabled}>{text}<span>→</span></button>;
if(checkingStore&&page==='paywall'&&!pro)return <div className="app"><p className="fine centered" role="status">Checking your subscription…</p></div>;
return <div className="workspace"><KitchenAside page={page} tile={page==='first'?sample.recipe.tile:generated?.tile}/><div className="app">{!nativeDevice()&&<div className="preview-label">INFUSEKIT · CONNECTED DEVELOPMENT BUILD</div>}{page!=='paywall'&&<header><button className="wordmark" onClick={()=>go(adult?'create':'welcome')}><img className="brand-icon" src="/images/infusekit-icon-v3.png" alt=""/>infusekit</button>{pro?<button className="kitchen-link" onClick={()=>go('kitchen')}>My Kitchen</button>:adult?<button className="kitchen-link" onClick={()=>openPaywall('first')}>Plans & restore</button>:null}</header>}<main key={page} className={'screen '+page}>
{!['welcome','adult','goals','first','tutorial','cook','paywall'].includes(page)&&<div className="orientation"><button onClick={()=>go(({demo:localStorage.getItem('infusekit-onboarding-complete')==='yes'?'create':'first',preferences:'demo',paywall:'preferences',review:'create',recipe:'library',library:'create',calculator:'create',kitchen:'create',create:'kitchen'} as Record<string,string>)[page]||'welcome')}>← Back</button><button onClick={()=>{RP(page);T(0);go('tutorial')}}>How it works ?</button></div>}
{['demo','preferences'].includes(page)&&<ol className="journey" aria-label="Getting started">{['See an example','Make it yours','Choose access'].map((x,i)=><li key={x} aria-current={i===['demo','preferences','paywall'].indexOf(page)?'step':undefined}><span>{i+1}</span>{x}</li>)}</ol>}
{page==='tutorial'&&<>{title('YOUR QUICK KITCHEN TOUR','Three steps. One good batch.')}<div className="tour-card"><span className="tour-number">0{tour+1}</span><h2>{['Start with your ingredients','Check before you cook','Make it. Save it. Repeat.'][tour]}</h2><p>{['Take a pantry photo, add your ingredients, or choose an easy edible recipe.','Review ingredients and quantities. Check labels for allergens. Image recognition cannot verify allergens or cannabinoid content.','Follow one cooking step at a time. Save a favorite to My Kitchen so it’s easy to find next time.'][tour]}</p><div className="tour-route">{['Ingredients → Recipe','Review → Cook','Cook → My Kitchen'][tour]}</div></div><div className="tour-dots" aria-label={'Step '+(tour+1)+' of 3'}>{[0,1,2].map(i=><span key={i} className={tour===i?'active':''}/>)}</div>{action(tour===2?'Explore my kitchen':'Next tip',()=>tour===2?go(returnPage):T(tour+1))}<button className="text-button" onClick={()=>go(returnPage)}>Skip tutorial</button></>}

{(page==='welcome'||page==='adult')&&<>
 <div className="pantry-hero"><div className="food-photo"><div className="preset-image tile-3" role="img" aria-label="Illustrative coconut berry chia pudding"/><small>Illustrative image</small></div><div className="mini-match"><div className="preset-image tile-2" aria-hidden="true"/><div><small>FOR YOUR OWN BATCH</small><b>Estimate THC and CBD per portion</b></div></div></div>
 <h1>Cleaner edibles, made at home.</h1>
 <p className="camera-promise">Lower-sugar, vegan and gluten-free recipes, with an estimate of what’s in every portion. No account needed.</p>
 <p className="adult-note">By continuing, I confirm I’m 21 or older and will only use InfuseKit where cannabis is legal.</p>
 {action('I’m 21+ · Get started',()=>{A(true);go('goals')})}
 <p className="fine centered">Subscription required after the sample.</p>
</>}
{page==='goals'&&<EatingStyle diet={diet} onToggle={toggleDiet} onNext={()=>{funnel('eating_style_done');go('first')}}/>}
{page==='first'&&<FirstBatch sample={sample} pieces={samplePieces} onCut={count=>{
 if(count!==samplePieces){setSamplePieces(count);funnel('sample_portions_changed')}
}} plans={()=>{funnel('sample_cta_tapped');openPaywall('first')}}/>}
{page==='demo'&&<StarterExample onKeep={keepStarter}/>}
{page==='preferences'&&<><div className="step-heading"><span>Optional</span><button onClick={()=>go(editingPrefs?'kitchen':'paywall')}>{editingPrefs?'Back to My Kitchen':'Skip'}</button></div>{title('','Edibles that fit how you eat.')}<p className="supporting">Choose all that fit, or skip.</p><div className="chips">{diets.map(d=><button key={d} aria-pressed={(d==='No preference'?diet.length===0:diet.includes(d))} className={(d==='No preference'?diet.length===0:diet.includes(d))?'selected':''} onClick={()=>toggleDiet(d)}>{d}{(d==='No preference'?diet.length===0:diet.includes(d))?' ✓':''}</button>)}</div><h2 className="section-title">Anything to avoid?</h2><p className="supporting">Select allergies or ingredients you avoid.</p><div className="chips">{allergens.map(a=><button key={a} aria-pressed={allergies.includes(a)} className={allergies.includes(a)?'selected':''} onClick={()=>L(allergies.includes(a)?allergies.filter(x=>x!==a):[...allergies,a])}>{a}{allergies.includes(a)?' ✓':''}</button>)}</div><label className="field">Something else?<input value={other} onChange={e=>O(e.target.value)} placeholder="Other allergies or preferences"/></label><p className="fine">Always check labels. A photo cannot reliably identify allergens.</p><label className="consent"><input type="checkbox" checked={consent} onChange={e=>{Consent(e.target.checked);localStorage.setItem('infusekit-ai-consent-v1',e.target.checked?'yes':'no')}}/><span>Allow third-party AI to process my photos, ingredients and preferences when I request recipe suggestions. <a href="https://infusekit.mastergrowbot.com/privacy" target="_blank" rel="noreferrer">Data sharing details</a></span></label>{action(editingPrefs?'Save preferences':'Continue with my preferences',()=>{if(editingPrefs){EP(false);go('kitchen');M('Preferences saved.')}else go('paywall')})}</>}
{page==='paywall'&&nativeDevice()&&<NativePaywall diet={diet} sessionId={accountId} alreadyPro={pro} onClose={closePaywall} onUnlocked={restored=>{funnel(restored?'pro_restored':'pro_unlocked');syncBilling();finishOnboarding(restored);M(restored?'InfuseKit Pro restored. Welcome back.':'Welcome to InfuseKit Pro.')}}/>} {page==='paywall'&&!nativeDevice()&&<>
 <small>Preview only · Sample US prices</small>
 <PaywallView diet={diet} yearly={{price:49.99,priceString:'$49.99',currencyCode:'USD'}} weekly={{price:5.99,priceString:'$5.99',currencyCode:'USD'}} annual={annual} annualTrial={eligible?'7-day':null} weeklyTrial={eligible?'7-day':null} onSelect={Y} onPurchase={()=>{closePaywall();M('Demo only. No subscription started or payment taken.')}} onClose={closePaywall} onRestore={()=>M('Store purchases require the native build.')} onRetry={()=>{}}/>
</>}

{page==='create'&&<><h1>What’s in your kitchen?</h1>{action('Add Ingredients',()=>{C('Live pantry');I('');ScanNote('');go('review')})}<div className="home-tools"><button onClick={()=>go('library')}>▤<b>Easy edible recipes</b></button><button onClick={()=>go('calculator')}>＋<b>THC & CBD calculator</b></button></div><button className="text-button" onClick={()=>go('kitchen')}>My saved batches</button><section className="infusion-shortcuts"><h2>Make your infused ingredients</h2>{infusionRecipes.map(p=><button key={p.id} onClick={()=>{SetBatchInput(null);Generated({preparation:true,title:p.title,ingredients:p.ingredients,steps:p.steps,servings:1,tile:-1,missingIngredients:[],note:'Preparation yield varies. One batch is not a consumption serving. Record the actual finished weight.'});go('recipe')}}><span aria-hidden="true">{p.id==='cannabis-butter'?'🧈':'🫒'}</span>{p.title}<span>→</span></button>)}</section><h2>Scan my pantry</h2><div className="capture-card"><Photo pantry/><div className="camera-corners"/><span className="capture-icon"><Glyph/></span></div><div className="capture-actions"><label className="camera-input" onClick={e=>{if(nativeDevice()){e.preventDefault();nativePick('camera')}}}><Glyph/>Take a photo<input type="file" accept="image/*" capture="environment" onChange={e=>{const file=e.target.files?.[0];if(file){if(file.size>10000000){M('Choose an image under 10 MB.');return}PhotoFile(file);Upload(URL.createObjectURL(file));go('photo')}}}/></label><label className="secondary-button library-input" onClick={e=>{if(nativeDevice()){e.preventDefault();nativePick('library')}}}>Upload a photo<input type="file" accept="image/*" onChange={e=>{const file=e.target.files?.[0];if(file){if(file.size>10000000){M('Choose an image under 10 MB.');return}PhotoFile(file);Upload(URL.createObjectURL(file));go('photo')}}}/></label></div><button className="text-button" onClick={()=>{C('Live pantry');I('');ScanNote('');go('review')}}>Add Ingredients</button><p className="fine centered">You choose whether to send a photo for AI analysis.</p><button className="sample-shortcut" onClick={()=>go('demo')}><img src="/images/brownies.jpg" alt="Illustrative brownies"/><div><b>Explore example recipes</b><small>Get started →</small></div></button>{!nativeDevice()&&<details className="scenario-drawer"><summary>More demo scenarios</summary><div className="scenario-options">{['Missing ingredient','Check an allergen','Unfamiliar ingredient','Unclear photo'].map(s=><button key={s} onClick={()=>{C(s);go('review')}}>{s}<span>→</span></button>)}</div></details>}</>}
{page==='calculator'&&<><h1>THC & CBD calculator</h1><BatchPlanner servings={16} initial={batchInput} onChange={SetBatchInput}/><button className="secondary-button" onClick={()=>go('library')}>Choose an edible recipe →</button></>}{page==='library'&&<PresetLibrary onSelect={openPreset}/>}{page==='photo'&&<>{title('','Analyze your photo')}<img className="uploaded-photo" src={upload} alt="Your selected pantry photo"/>{!consent&&<div className="ai-permission"><h2>Find recipes from your photo.</h2><p>Allow your photo, ingredients and preferences to be shared with our third-party AI services to suggest recipes. Photos aren’t saved to your kitchen.</p><a href="https://infusekit.mastergrowbot.com/privacy" target="_blank" rel="noreferrer">Privacy details</a></div>}{action(busy?'Analyzing photo…':consent?'Analyze photo':'Allow & analyze photo',analyze,busy)}<button className="text-button" disabled={busy} onClick={()=>go('create')}>Choose another photo</button></>}
{page==='review'&&<>{title('PANTRY CHECK',scenario==='Unclear photo'?'Let’s get a clearer look.':'Confirm your ingredients.',scenario==='Unclear photo'?'This example photo was too blurry to identify ingredients.':'Make sure the ingredients and labels match what you have.')}{scenario==='Unclear photo'?<div className="empty-card"><p>A brighter photo helps. Or simply add your ingredients.</p>{action('Add Ingredients',()=>{C('Classic brownies');I('')})}</div>:<><IngredientEntry value={ingredients} onChange={value=>{I(value);PreferenceWarning(false)}}/>{preferenceWarning&&<div className="preference-warning" role="status"><b>Your ingredients, your choice.</b><p>This may not match your saved preferences{allergies.length?' or exclusions ('+allergies.join(', ')+')':''}. Continue for this recipe only, or edit your ingredients. Your preferences stay saved.</p>{allergies.length>0&&<p>Check labels: continuing does not make this recipe allergen-safe.</p>}<button className="secondary-button" disabled={busy} onClick={()=>generate(true)}>Continue with these ingredients →</button><button className="text-button" onClick={()=>PreferenceWarning(false)}>Keep my preferences</button></div>}{scenario==='Missing ingredient'&&<div className="notice">You’ll need eggs for this example. Add them to your list or choose another recipe when live recommendations are available.</div>}{scenario==='Check an allergen'&&<div className="notice">This example contains milk, eggs and wheat. Check every ingredient label.</div>}{scenario==='Unfamiliar ingredient'&&<div className="notice">Check unfamiliar ingredients and their labels before using them.</div>}{scanNote&&<p className="notice">{scanNote}</p>}{scenario==='Live pantry'&&!consent&&<p className="fine">Allow your ingredients and preferences to be shared with our third-party AI services for recipe suggestions. You can turn this off in My Kitchen. <a href="https://infusekit.mastergrowbot.com/privacy" target="_blank" rel="noreferrer">Who receives my data</a></p>}{!preferenceWarning&&action(scenario==='Live pantry'?(busy?'Creating your recipe…':consent?'Create my edible recipe':'Allow & create my recipe'):'View brownie recipe',()=>scenario==='Live pantry'?generate():go('recipe'),!ingredients.trim()||busy)}<p className="fine">Missing something? We’ll list what else you need.</p>{scenario==='Live pantry'&&suggestions.length>0&&<section className="suggested-recipes"><h2>Make something with these</h2>{suggestions.map(p=><button key={p.id} onClick={()=>{SetBatchInput(null);Generated({title:p.title,servings:p.servings,tile:p.tile,ingredients:p.ingredients,steps:edibleCookingSteps(p.ingredients,p.steps),missingIngredients:missingIngredients(p,ingredients),note:(recipeOverride?'Made without your saved dietary filters. ':'')+'Recipe from your saved catalogue. Check quantities and labels before cooking.'});go('recipe')}}><b>{p.title} →</b><small>{p.minutes} min · {p.servings} servings</small><small>{missingIngredients(p,ingredients).length?'Also needed: '+missingIngredients(p,ingredients).join(', '):'Check the recipe quantities before starting.'}</small></button>)}</section>}</>}</>}
{page==='recipe'&&generated&&<>{generated.tile!==undefined&&generated.tile>=0&&<div className={'preset-image recipe-photo tile-'+generated.tile} role="img" aria-label={'Illustrative '+generated.title}/>}<h1>{generated.title}</h1>{!generated.preparation&&<RecipeCalories ingredients={generated.ingredients} servings={generated.servings||16}/>}<p className="fine">Recipe draft · check ingredients and labels</p><ul className="ingredient-list">{generated.ingredients.map(x=><li key={x}>{x}</li>)}</ul>{generated.missingIngredients.length>0&&<div className="notice"><b>You may also need</b><p>{generated.missingIngredients.join(', ')}</p></div>}{!generated.preparation&&preparedIngredientStep(generated.ingredients)&&<p className="fine">{preparedIngredientStep(generated.ingredients)}</p>}{!generated.preparation&&collection.some(item=>item.recipe.preparation&&item.batch?.preparedYieldGrams)&&<label className="field">Use a saved infusion<select value="" onChange={e=>{const item=collection.find(item=>item.id===e.target.value);if(item?.batch){SetBatchInput({...item.batch,servings:generated.servings||16,recipeAmountGrams:undefined});BatchRevision(x=>x+1)}}}><option value="">Choose saved butter or oil…</option>{collection.filter(item=>item.recipe.preparation&&item.batch?.preparedYieldGrams).map(item=><option key={item.id} value={item.id}>{item.recipe.title} · {item.batch!.preparedYieldGrams} g made</option>)}</select></label>}<BatchPlanner preparation={generated.preparation} recipeTitle={generated.title} recipeIngredients={generated.ingredients} initial={batchInput} key={generated.title+'-'+batchRevision} servings={generated.servings||16} onChange={SetBatchInput}/>{action('Start cooking',startCooking)}<button className="text-button" onClick={saveCurrent}>Save recipe & batch</button><ol>{generated.steps.map(x=><li key={x}>{x}</li>)}</ol><p>{generated.note}</p>{action('Scan another pantry',()=>{Generated(null);go('create')})}</>}{page==='recipe'&&!generated&&<><Photo className="recipe-photo"/>{title('THE ONE TO MAKE AGAIN','Fudgy chocolate brownies.','Crackly on top. Rich in the middle. No fancy equipment.')}<div className="recipe-meta"><span><b>10 min</b>prep</span><span><b>20–25 min</b>bake</span><span><b>16</b>pieces</span></div>{restricted&&<div className="notice"><b>Your preferences are noted.</b><p>This classic example has not been adapted to your diet or restrictions. Don’t use it if its ingredients conflict with your needs.</p></div>}<h2 className="section-title">The pantry list</h2><p className="supporting">Tap each ingredient as you get it ready. <b>{checked.length}/6 ready</b></p><ul className="ingredient-list">{['½ cup ordinary butter, melted','1 cup sugar','2 eggs','⅓ cup unsweetened cocoa','½ cup all-purpose flour','1 tsp vanilla · ¼ tsp salt'].map(x=><li key={x}><label className={checked.includes(x)?"ingredient-ready":""}><input type="checkbox" checked={checked.includes(x)} onChange={()=>Check(checked.includes(x)?checked.filter(v=>v!==x):[...checked,x])}/><span>{x}</span></label></li>)}</ul>{action('Start cooking — step by step',()=>{S(0);go('cook')})}<button className="text-button" onClick={save}>{saved?'Saved to My Kitchen ✓':'Save to My Kitchen'}</button><p className="fine">Original recipe draft; kitchen testing pending. Contains milk, eggs and wheat.</p></>}
{page==='cook'&&generated&&<><h1>{generated.title}</h1>{!generated.preparation&&<BatchSummary input={batchInput}/>}<p>Step {step+1} of {generated.steps.length}</p><h2 className="instruction">{generated.steps[step]}</h2><CookingTimer storageKey={progressKey(generated.title)+'-timer'}/>{action(step===generated.steps.length-1?'Save this batch':'Next step',()=>step===generated.steps.length-1?saveCurrent():S(step+1))}<button className="text-button" onClick={()=>step?S(step-1):go('recipe')}>← Back</button></>}{page==='cook'&&!generated&&<>{title('FUDGY CHOCOLATE BROWNIES','One little step at a time.')}<div className="cook-progress" role="progressbar" aria-label="Cooking progress" aria-valuemin={0} aria-valuemax={5} aria-valuenow={step+1}>{steps.map((_,i)=><span key={i} className={i<=step?'done':''}/>)}</div><p className="eyebrow">STEP {step+1} OF {steps.length}</p><p className="supporting">{["Get set up","Mix the wet ingredients","Bring the batter together","Time to bake","Cool, cut & keep"][step]}</p><h2 className="instruction">{steps[step]}</h2>{action(step===4?'Save this recipe':'Next step',()=>step===4?save():S(step+1))}<button className="text-button" onClick={()=>step?S(step-1):go('recipe')}>← Back</button></>}
{page==='kitchen'&&<>{collection.some(item=>item.id===starterRecord.id)&&<section className="starter-saved"><span className="pro-mark">SAVED FOR WHEN YOU’RE READY</span><h2>{collection.find(item=>item.id===starterRecord.id)?.recipe.title}</h2><button className="primary" onClick={()=>{const item=collection.find(x=>x.id===starterRecord.id)!;Generated(item.recipe);SetBatchInput(item.batch);funnel('return_to_recipe');go('recipe')}}>Make this recipe →</button><button className="text-button" onClick={()=>go('library')}>Explore recipes</button></section>}<h1>My Kitchen</h1>
<BatchBook rows={collection.filter(item=>item.id!==starterRecord.id)}
 open={item=>{Generated(item.recipe);SetBatchInput(item.batch);S(0);go('recipe')}}
 save={(id,memo)=>{
  const next=collection.map(row=>row.id===id?{...row,memo}:row);
  try{storeCollection(localStorage,next);SetCollection(next);return true}catch{return false}
 }}/>
{saved?<button className="featured" onClick={()=>go('recipe')}><Photo/><div><h2>Fudgy chocolate brownies</h2><span>Make it again →</span></div></button>:!collection.length&&<div className="empty-card">Your saved recipes will live here.</div>}{saved&&<details className="batch-notes"><summary>Your recipe notes <span>＋</span></summary><label className="field">What would you do next time?<textarea value={note} maxLength={1000} placeholder="A little more cocoa? A different pan?" onChange={e=>N(e.target.value)}/></label><button className="secondary-button" onClick={()=>{try{localStorage.setItem('infusekit-brownie-note',note);M('Note saved on this device.')}catch{M('This browser couldn’t save your note.')}}}>Save note</button></details>}{action('Find my next recipe',()=>go('create'))}<div className="pro-status" role="status"><span className="pro-mark">INFUSEKIT PRO</span><p>{cloudPro?'Active. Your custom AI recipes and saved kitchen are ready.':cloudSync==='failed'?'Active on this device. AI recipes are still connecting.':'Active on this device. Finishing setup…'}</p>{!cloudPro&&cloudSync==='failed'&&<button className="secondary-button" onClick={()=>{syncBilling()}}>Retry</button>}<button className="text-button" onClick={()=>openPaywall('kitchen')}>View InfuseKit Pro</button></div><button className="secondary-button" onClick={()=>{EP(true);go('preferences')}}>Edit diet & allergy preferences →</button></>}
{(page==='kitchen'||page==='paywall')&&consent&&<button className="text-button" onClick={()=>{Consent(false);localStorage.removeItem('infusekit-ai-consent-v1');M('AI permission removed. Saved recipes stay on this device.')}}>Turn off AI data sharing</button>}{(page==='kitchen'||page==='paywall')&&<AccountControls ensureSession={ensureSession} onRestored={active=>{if(active){syncBilling();if(!pro)finishOnboarding(true)}}} onErased={eraseDevice}/>}{message&&<p className="notice" role="status">{message}</p>}</main>{['create','photo','review','recipe','cook','kitchen','library','calculator'].includes(page)&&<nav aria-label="Main navigation"><button aria-current={page==='create'?'page':undefined} onClick={()=>go('create')}>＋<small>Create</small></button><button aria-current={['recipe','library'].includes(page)?'page':undefined} onClick={()=>go('library')}>▤<small>Recipes</small></button><button aria-current={page==='calculator'?'page':undefined} onClick={()=>go('calculator')}>±<small>Calculator</small></button><button aria-current={page==='kitchen'?'page':undefined} onClick={()=>go('kitchen')}>♡<small>My Kitchen</small></button></nav>}</div>{(import.meta as any).env.DEV&&!nativeDevice()&&<details className="preview-controls"><summary>Preview controls</summary><button onClick={()=>go('welcome')}>Restart experience</button><button onClick={()=>go('create')}>Five scenarios</button><button onClick={()=>go('paywall')}>View paywall</button><label><input type="checkbox" checked={eligible} onChange={e=>E(e.target.checked)}/> Trial eligible</label></details>}</div>
}
const root=createRoot(document.getElementById('root')!);
if((import.meta as any).env.DEV&&new URLSearchParams(location.search).get('capture')==='paywall'){
 import('./dev/PaywallCapture').then(({default:Capture})=>root.render(<Capture/>));
}else{root.render(<ConvexAuthProvider client={convex}><App/></ConvexAuthProvider>)}
