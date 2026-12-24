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
import type {Preset} from './presets';
import {selectRecipeTemplate,recipeSuggestions,missingIngredients,cloudTemplate} from './recipeMatching';
import {PresetLibrary} from './PresetLibrary';
import {Home} from './Home';
import {RecipeFacts,Checklist,CookProgress,TabIcon,stepMinutes,useScreenAwake,keepRanges} from './RecipeParts';
import {ShareSheet,ShareIcon} from './ShareSheet';
import {watchLinks,type LinkTarget} from './services/links';
import {labelCard,recipeCard,shoppingText,type Card} from './shareContent';
import {share} from './services/share';
import {ConvexReactClient,useAction,useConvexAuth,useQuery} from 'convex/react';
import {ConvexAuthProvider,useAuthActions} from '@convex-dev/auth/react';
import {api} from '../convex/_generated/api';
import {preparePantryPhoto} from './services/photos';
import {nativeDevice,selectNativePhoto} from './services/camera';
const convex=new ConvexReactClient((import.meta as any).env.VITE_CONVEX_URL);
const pause=(ms:number)=>new Promise<void>(resolve=>setTimeout(resolve,ms));
type GeneratedRecipe={preparation?:boolean;servings?:number;title:string;ingredients:string[];steps:string[];missingIngredients:string[];note:string;tile?:number;tags?:string[];minutes?:number};
const diets=['No preference','Vegetarian','Vegan','Pescatarian','Keto','Paleo','Carnivore','Mediterranean','Low carb','Lower sugar','High protein','Prefer organic','Gluten-free','Dairy-free'];
const allergens=['Milk','Eggs','Wheat','Peanuts','Tree nuts','Soy','Sesame','Fish','Shellfish'];
const steps=['Heat the oven to 350°F / 175°C. Line an 8-inch square pan with parchment.','Whisk ½ cup melted ordinary butter with 1 cup sugar. Add 2 eggs and 1 teaspoon vanilla.','Fold in ⅓ cup cocoa, ½ cup flour and ¼ teaspoon salt, just until combined.','Spread into the pan. Bake for 20–25 minutes, checking for moist crumbs rather than wet batter.','Cool completely, then cut into 16 pieces. This preview uses ordinary butter; no cannabis is added.'];
function Photo({className='',pantry=false}:{className?:string,pantry?:boolean}){const [failed,Failed]=useState(false);return <div className={'food-photo '+className}>{failed?<div className="image-recovery"><Glyph/><p>Photo unavailable</p><button onClick={()=>Failed(false)}>Retry image</button></div>:<img src={pantry?"/images/pantry.jpg":"/images/brownies.jpg"} width="1100" height="1100" decoding="async" onError={()=>Failed(true)} alt={pantry?"Example ingredients: oats, berries, almonds, eggs, cocoa, yogurt, avocado and olive oil":"Illustrative fudgy chocolate brownies on parchment"}/>}<small>Illustrative image</small></div>}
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
const choosePhoto=(file?:File)=>{if(!file)return;if(file.size>10000000){M('Choose an image under 10 MB.');return}PhotoFile(file);Upload(URL.createObjectURL(file));go('photo')};
const acceptAI=()=>{Consent(true);localStorage.setItem('infusekit-ai-consent-v1','yes')};
const waitForBilling=()=>{syncBilling();M('Verifying your subscription for AI features. Please try again in a moment.')};
const analyze=async()=>{if(!isPro()||!photoFile||busy)return;if(!cloudPro)return waitForBilling();if(!consent)acceptAI();Busy(true);try{await ensureSession();PendingScan(true)}catch{Busy(false);M('Couldn’t connect to InfuseKit. Check your connection and try again.')}};
useEffect(()=>{if(!pro||!pendingScan||!isAuthenticated||!photoFile)return;let active=true;
(async()=>{try{const image=await preparePantryPhoto(photoFile);if(!active||!isPro())return;const result=await recognize({image,consent:true,requestId:crypto.randomUUID()});if(active){I(result.ingredients.join(', '));ScanNote(result.note);C('Live pantry');go('review')}}catch(e){if(active){const code=(e as {data?:{code?:string}}).data?.code;if(code==='SUBSCRIPTION_REQUIRED')waitForBilling();else if(code==='ALLOWANCE_REACHED')allowanceReached();else M('We couldn’t analyze that photo. Try again, or choose a clearer photo. Your recipe allowance was not used.')}}finally{if(active){Busy(false);PendingScan(false)}}})();return()=>{active=false}},[pendingScan,isAuthenticated,pro]);
const [preferenceWarning,PreferenceWarning]=useState(false),[recipeOverride,RecipeOverride]=useState(false);

const generate=async(ignorePreferences=false)=>{if(!isPro()||busy)return;if(!cloudPro)return waitForBilling();const original=JSON.stringify({diet,avoid:allergies});if(!ignorePreferences){try{validateRecipeRestrictions(ingredients.split(','),original);selectRecipeTemplate(JSON.stringify({pantry:ingredients,diet:diet.filter(d=>d!=='Prefer organic'),avoid:allergies}));}catch{PreferenceWarning(true);return}}PreferenceWarning(false);RecipeOverride(ignorePreferences);if(!consent)acceptAI();Busy(true);try{try{await ensureSession()}catch{M('Couldn’t connect to InfuseKit. Check your connection, or choose a suggested recipe below.');return}const confirmed=JSON.stringify({pantry:ingredients,diet:ignorePreferences?[]:diet.filter(d=>d!=='Prefer organic'),avoid:ignorePreferences?[]:allergies,other:(ignorePreferences?'':other)+(diet.includes('Prefer organic')?' Prefer certified organic ingredients when available; do not infer certification from photos.':'')});try{selectRecipeTemplate(confirmed)}catch(e){M((e as Error).message);return}if(!isPro())return;const recipe=await personalize({templateId:cloudTemplate(confirmed),ingredients:confirmed,requestId:crypto.randomUUID()});if(!isPro())return;SetBatchInput(null);Generated({...recipe,note:(ignorePreferences?'Made without your saved dietary filters. Check ingredient labels for allergens. ':'')+recipe.note,steps:edibleCookingSteps(recipe.ingredients,recipe.steps)});go('recipe')}catch(e){const data=(e as {data?:{code?:string;message?:string}}).data;if(data?.code==='SUBSCRIPTION_REQUIRED')waitForBilling();else if(data?.code==='ALLOWANCE_REACHED')allowanceReached();else if(!/cancel|1001/i.test(String(e)))M('Custom recipes aren’t available right now. Pick one below and start cooking.')}finally{Busy(false)}};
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
// Cleared again after signing out, so nothing written in between survives the reload.
const eraseDevice=async()=>{try{clearDevice(localStorage)}catch{}try{await signOut()}catch{}try{clearDevice(localStorage)}catch{}window.location.reload()};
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
  const id=crypto.randomUUID(),savedAt=Date.now();
  const next=[{id,savedAt,recipe:generated,batch:batchInput},...collection];
  storeCollection(localStorage,next);
  SetCollection(next);
  if(completed){
   try{localStorage.removeItem(progressKey(generated.title));localStorage.removeItem(progressKey(generated.title)+'-timer')}catch{}
   reviewAfterSave.current=collection.some(row=>row.id!==starterRecord.id);
  }
  go('kitchen');M('Saved to My Kitchen on this device.');
  Fresh(batchInput&&labelCard(generated,batchInput,savedAt)?id:null);
 }catch{M('Could not save on this device. Please free storage and try again.')}
 finally{saving.current=false}
};
useEffect(()=>()=>{if(upload)URL.revokeObjectURL(upload)},[upload]);
const [tour,T]=useState(0),[returnPage,RP]=useState('create');
const [recipeFrom,RecipeFrom]=useState('create');
const [card,Card_]=useState<Card|null>(null);const [fresh,Fresh]=useState<string|null>(null);
const sendList=async(items:string[])=>{if(!generated)return;const result=await share({title:'Shopping list',from:'list',text:shoppingText(generated.title,items)});if(result==='shared')funnel('list_shared');if(result==='copied')M('List copied. Paste it anywhere.');if(result==='failed')M('Sharing isn’t available right now. Please try again.')};
const tellFriend=async()=>{const result=await share({title:'InfuseKit',from:'friend',text:'InfuseKit: cleaner edible recipes with a THC & CBD calculator. For adults 21+ where legal.'});if(result==='shared')funnel('app_shared');if(result==='copied')M('Link copied. Paste it anywhere.')};
const go=(p:string)=>{M('');if(p!=='library')LibraryTag('All');Card_(null);Fresh(null);if(p==='recipe'&&!['recipe','cook','tutorial'].includes(page))RecipeFrom(['create','library','kitchen','review','calculator'].includes(page)?page:'create');PreferenceWarning(false);P(p);if(['welcome','adult','goals','first','demo','preferences','paywall'].includes(p)&&localStorage.getItem('infusekit-onboarding-complete')!=='yes')localStorage.setItem('infusekit-onboarding-page',p);if(p==='first')funnel('sample_viewed');if(p==='demo')funnel('example_started');window.scrollTo(0,0)};
const keepStarter=(recipe=starterRecord.recipe)=>{try{const chosen={...starterRecord,recipe};const next=[chosen,...collection.filter(item=>item.id!==starterRecord.id)];storeCollection(localStorage,next);SetCollection(next);funnel('starter_saved');go('preferences');M('Saved for when you’re ready.')}catch{M('Could not save on this device. Please free some storage and try again.')}};
const sample=sampleFor(diet);
const openPreset=(p:Preset)=>{SetBatchInput(null);S(0);Generated({preparation:p.tags.includes('Preparation'),tags:p.tags,minutes:p.minutes,servings:p.servings,tile:p.tile,title:p.title,ingredients:p.ingredients,steps:p.tags.includes('Preparation')?p.steps:edibleCookingSteps(p.ingredients,p.steps),missingIngredients:[],note:(p.tags.includes('Preparation')?'Preparation yield varies. The single batch is not a consumption serving. ':'')+(p.allergens.length?'Contains '+p.allergens.join(', ')+'. ':'')+'Check labels and quantities.'});go('recipe')};
// A new subscriber lands on the recipe they asked to make; restoring goes home.
const finishOnboarding=(restored=false)=>{localStorage.setItem('infusekit-onboarding-complete','yes');localStorage.removeItem('infusekit-onboarding-page');if(restored)go('create');else openPreset(sample.recipe)};
// A link from the App Store waits for the age step and the subscription check.
const [link,Link]=useState<LinkTarget|null>(null),[libraryTag,LibraryTag]=useState('All');
useEffect(()=>watchLinks(Link),[]);
useEffect(()=>{
 if(!link||!adult||checkingStore)return;
 Link(null);
 if(pro){LibraryTag(link.tag||'All');go(link.page);return}
 if(link.diet&&!diet.length)D([link.diet]);
 if(requestedPage!=='goals')go('first');
},[link,adult,pro,checkingStore]);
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
useScreenAwake(page==='cook');
// Messages leave on their own; the kitchen never stays covered.
useEffect(()=>{if(!message)return;const timer=setTimeout(()=>M(''),8000);return()=>clearTimeout(timer)},[message]);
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
const headings:Record<string,string>={'Three steps. One good batch.':'How it works','Oh, you can make brownies.':'From pantry to brownies','Edibles that fit how you eat.':'How you eat','What sounds good?':'Choose a recipe','Let’s get a clearer look.':'Photo unclear','Confirm your ingredients.':'Check your ingredients','What do you have?':'What do you have?','Fudgy chocolate brownies.':'Fudgy chocolate brownies','One little step at a time.':'Fudgy chocolate brownies','My Kitchen.':'My Kitchen'};
const title=(_tag:string,h:string,_p='')=><h1 tabIndex={-1}>{headings[h]||h}</h1>;
const action=(text:string,fn:()=>void,disabled=false)=><button className="primary" onClick={fn} disabled={disabled}>{text}<span>→</span></button>;
if(checkingStore&&page==='paywall'&&!pro)return <div className="app"><p className="fine centered" role="status">Checking your subscription…</p></div>;
return <div className="workspace"><KitchenAside page={page} tile={page==='first'?sample.recipe.tile:generated?.tile}/><div className="app">{!nativeDevice()&&<div className="preview-label">INFUSEKIT · CONNECTED DEVELOPMENT BUILD</div>}{page!=='paywall'&&<header><button className="wordmark" onClick={()=>go(adult?'create':'welcome')}><img className="brand-icon" src="/images/infusekit-icon-v3.png" alt=""/>infusekit</button>{pro?<button className="kitchen-link" onClick={()=>go('kitchen')}>My Kitchen</button>:adult?<button className="kitchen-link" onClick={()=>openPaywall('first')}>Plans & restore</button>:null}</header>}<main key={page} className={'screen '+page}>
{['demo','preferences','review','recipe','photo'].includes(page)&&<div className="orientation"><button onClick={()=>go(({demo:'create',preferences:editingPrefs?'kitchen':'demo',review:'create',photo:'create',recipe:recipeFrom} as Record<string,string>)[page])}>← Back</button></div>}
{['demo','preferences'].includes(page)&&!editingPrefs&&<ol className="journey" aria-label="Getting started">{['See an example','Make it yours','Choose access'].map((x,i)=><li key={x} aria-current={i===['demo','preferences','paywall'].indexOf(page)?'step':undefined}><span>{i+1}</span>{x}</li>)}</ol>}
{page==='tutorial'&&<>{title('YOUR QUICK KITCHEN TOUR','Three steps. One good batch.')}<div className="tour-card"><span className="tour-number">0{tour+1}</span><h2>{['Pick a recipe that fits','See what’s in each portion','Save it. Make it again.'][tour]}</h2><p>{['Choose a recipe for how you eat, or scan or type what you have. Photos cannot verify allergens or cannabinoid content, so always check labels.','Enter the strength from your label, the amount you use and how many pieces you cut. InfuseKit estimates THC and CBD per portion.','Follow one step at a time, then save the batch with your notes so the next one is easier.'][tour]}</p><div className="tour-route">{['Ingredients → Recipe','Review → Cook','Cook → My Kitchen'][tour]}</div></div><div className="tour-dots" aria-label={'Step '+(tour+1)+' of 3'}>{[0,1,2].map(i=><span key={i} className={tour===i?'active':''}/>)}</div>{action(tour===2?'Find a recipe':'Next',()=>tour===2?go('library'):T(tour+1))}<button className="text-button" onClick={()=>go(returnPage)}>Skip</button></>}

{(page==='welcome'||page==='adult')&&<>
 <div className="pantry-hero"><div className="food-photo"><div className="preset-image tile-3" role="img" aria-label="Illustrative coconut berry chia pudding"/><small>Illustrative image</small></div><div className="mini-match"><div className="preset-image tile-2" aria-hidden="true"/><div><small>YOUR INGREDIENTS, YOUR LABEL</small><b>Know what’s in every portion</b></div></div></div>
 <h1>Cleaner edibles, made at home.</h1>
 <p className="camera-promise">Lower-sugar, vegan and gluten-free recipes, with THC and CBD estimated for every portion. No account needed.</p>
 <p className="adult-note">By continuing, I confirm I’m 21 or older and will only use InfuseKit where cannabis is legal.</p>
 {action('I’m 21+ · Find my recipe',()=>{A(true);go('goals')})}
 <p className="fine centered">Subscription required after the sample.</p>
</>}
{page==='goals'&&<EatingStyle diet={diet} onToggle={toggleDiet} onNext={()=>{funnel('eating_style_done');go('first')}}/>}
{page==='first'&&<FirstBatch sample={sample} pieces={samplePieces} onCut={count=>{
 if(count!==samplePieces){setSamplePieces(count);funnel('sample_portions_changed')}
}} plans={()=>{funnel('sample_cta_tapped');openPaywall('first')}}/>}
{page==='demo'&&<StarterExample onKeep={keepStarter}/>}
{page==='preferences'&&<>{!editingPrefs&&<div className="step-heading"><span>Optional</span><button onClick={()=>go('paywall')}>Skip</button></div>}{title('','Edibles that fit how you eat.')}<p className="supporting">Choose all that fit. Your recipe picks follow.</p><div className="chips">{diets.map(d=><button key={d} aria-pressed={(d==='No preference'?diet.length===0:diet.includes(d))} className={(d==='No preference'?diet.length===0:diet.includes(d))?'selected':''} onClick={()=>toggleDiet(d)}>{d}{(d==='No preference'?diet.length===0:diet.includes(d))?' ✓':''}</button>)}</div><h2 className="section-title">Anything to avoid?</h2><p className="supporting">Select allergies or ingredients you avoid.</p><div className="chips">{allergens.map(a=><button key={a} aria-pressed={allergies.includes(a)} className={allergies.includes(a)?'selected':''} onClick={()=>L(allergies.includes(a)?allergies.filter(x=>x!==a):[...allergies,a])}>{a}{allergies.includes(a)?' ✓':''}</button>)}</div><label className="field">Something else?<input value={other} onChange={e=>O(e.target.value)} placeholder="Other allergies or preferences"/></label><p className="fine">Always check labels. A photo cannot reliably identify allergens.</p><label className="consent"><input type="checkbox" checked={consent} onChange={e=>{Consent(e.target.checked);localStorage.setItem('infusekit-ai-consent-v1',e.target.checked?'yes':'no')}}/><span>Allow third-party AI to process my photos, ingredients and preferences when I request recipe suggestions. <a href="https://infusekit.mastergrowbot.com/privacy" target="_blank" rel="noreferrer">Data sharing details</a></span></label>{action(editingPrefs?'Save my preferences':'Continue with my preferences',()=>{if(editingPrefs){EP(false);go('kitchen');M('Preferences saved.')}else go('paywall')})}</>}
{page==='paywall'&&nativeDevice()&&<NativePaywall diet={diet} sessionId={accountId} alreadyPro={pro} onClose={closePaywall} onUnlocked={restored=>{funnel(restored?'pro_restored':'pro_unlocked');syncBilling();finishOnboarding(restored);M(restored?'InfuseKit Pro restored. Welcome back.':'Welcome to InfuseKit Pro.')}}/>} {page==='paywall'&&!nativeDevice()&&<>
 <small>Preview only · Sample US prices</small>
 <PaywallView diet={diet} yearly={{price:49.99,priceString:'$49.99',currencyCode:'USD'}} weekly={{price:5.99,priceString:'$5.99',currencyCode:'USD'}} annual={annual} annualTrial={eligible?'7-day':null} weeklyTrial={eligible?'7-day':null} onSelect={Y} onPurchase={()=>{closePaywall();M('Demo only. No subscription started or payment taken.')}} onClose={closePaywall} onRestore={()=>M('Store purchases require the native build.')} onRetry={()=>{}}/>
</>}

{page==='create'&&<Home diet={diet} avoid={allergies} onRecipe={openPreset} onLibrary={()=>go('library')} onCalculator={()=>{SetBatchInput(null);go('calculator')}} onTour={()=>{RP('create');T(0);go('tutorial')}}>
 <section className="home-scan" aria-labelledby="scan-title"><h2 id="scan-title">Cook with what you have</h2>
  <div className="capture-card"><Photo pantry/><div className="camera-corners"/></div>
  <div className="capture-actions"><label className="camera-input" onClick={e=>{if(nativeDevice()){e.preventDefault();nativePick('camera')}}}><Glyph/>Take a photo<input type="file" accept="image/*" capture="environment" onChange={e=>choosePhoto(e.target.files?.[0])}/></label>
   <div className="scan-options"><label className="secondary-button library-input" onClick={e=>{if(nativeDevice()){e.preventDefault();nativePick('library')}}}>Upload a photo<input type="file" accept="image/*" onChange={e=>choosePhoto(e.target.files?.[0])}/></label>
   <button className="secondary-button" onClick={()=>{C('Live pantry');I('');ScanNote('');Upload('');go('review')}}>Type ingredients</button></div></div>
  <p className="fine centered">You choose whether to send a photo for AI analysis.</p>
 </section></Home>}
{page==='calculator'&&<><h1>What’s in every portion?</h1><p className="supporting">Enter your label and batch size. See estimated THC and CBD for each piece.</p><BatchPlanner servings={16} initial={batchInput} onChange={SetBatchInput}/><button className="secondary-button" onClick={()=>go('library')}>Pick a recipe for this batch</button></>}{page==='library'&&<PresetLibrary key={libraryTag} start={libraryTag} diet={diet} avoid={allergies} onSelect={openPreset}/>}{page==='photo'&&<>{title('','Analyze your photo')}<img className="uploaded-photo" src={upload} alt="Your selected pantry photo"/>{!consent&&<div className="ai-permission"><h2>Find recipes from your photo.</h2><p>Allow your photo, ingredients and preferences to be shared with our third-party AI services to suggest recipes. Photos aren’t saved to your kitchen.</p><a href="https://infusekit.mastergrowbot.com/privacy" target="_blank" rel="noreferrer">Privacy details</a></div>}{action(busy?'Analyzing photo…':consent?'Analyze photo':'Allow & analyze photo',analyze,busy)}<button className="text-button" disabled={busy} onClick={()=>go('create')}>Choose another photo</button></>}
{page==='review'&&<>{title('PANTRY CHECK',scenario==='Unclear photo'?'Let’s get a clearer look.':upload?'Confirm your ingredients.':'What do you have?',scenario==='Unclear photo'?'This example photo was too blurry to identify ingredients.':'Make sure the ingredients and labels match what you have.')}{scenario==='Unclear photo'?<div className="empty-card"><p>A brighter photo helps. Or simply add your ingredients.</p>{action('Add Ingredients',()=>{C('Classic brownies');I('')})}</div>:<><IngredientEntry value={ingredients} onChange={value=>{I(value);PreferenceWarning(false)}}/>{preferenceWarning&&<div className="preference-warning" role="status"><b>Your ingredients, your choice.</b><p>This may not match your saved preferences{allergies.length?' or exclusions ('+allergies.join(', ')+')':''}. Continue for this recipe only, or edit your ingredients. Your preferences stay saved.</p>{allergies.length>0&&<p>Check labels: continuing does not make this recipe allergen-safe.</p>}<button className="secondary-button" disabled={busy} onClick={()=>generate(true)}>Continue with these ingredients →</button><button className="text-button" onClick={()=>PreferenceWarning(false)}>Keep my preferences</button></div>}{scenario==='Missing ingredient'&&<div className="notice">You’ll need eggs for this example. Add them to your list or choose another recipe when live recommendations are available.</div>}{scenario==='Check an allergen'&&<div className="notice">This example contains milk, eggs and wheat. Check every ingredient label.</div>}{scenario==='Unfamiliar ingredient'&&<div className="notice">Check unfamiliar ingredients and their labels before using them.</div>}{scanNote&&<p className="notice">{scanNote}</p>}{scenario==='Live pantry'&&!consent&&<p className="fine">Allow your ingredients and preferences to be shared with our third-party AI services for recipe suggestions. You can turn this off in My Kitchen. <a href="https://infusekit.mastergrowbot.com/privacy" target="_blank" rel="noreferrer">Who receives my data</a></p>}{!preferenceWarning&&action(scenario==='Live pantry'?(busy?'Creating your recipe…':consent?'Create my recipe':'Allow & create my recipe'):'View brownie recipe',()=>scenario==='Live pantry'?generate():go('recipe'),!ingredients.trim()||busy)}<p className="fine centered">Missing something? We’ll list what else you need.</p>{scenario==='Live pantry'&&suggestions.length>0&&<section className="suggested-recipes"><h2>Ready to make now</h2>{suggestions.map(p=><button key={p.id} onClick={()=>{SetBatchInput(null);Generated({title:p.title,servings:p.servings,tile:p.tile,ingredients:p.ingredients,steps:edibleCookingSteps(p.ingredients,p.steps),missingIngredients:missingIngredients(p,ingredients),note:(recipeOverride?'Made without your saved dietary filters. ':'')+'Check quantities and labels before cooking.',tags:p.tags,minutes:p.minutes});go('recipe')}}><b>{p.title} →</b><small>{p.minutes} min · {p.servings} servings</small><small>{missingIngredients(p,ingredients).length?'Also needed: '+missingIngredients(p,ingredients).join(', '):'Check the recipe quantities before starting.'}</small></button>)}</section>}</>}</>}
{page==='recipe'&&generated&&<>{generated.tile!==undefined&&generated.tile>=0&&<div className={'preset-image recipe-photo tile-'+generated.tile} role="img" aria-label={'Illustrative '+generated.title}><small>Illustrative photo</small></div>}<div className="recipe-title"><h1>{generated.title}</h1><button className="share-round" aria-label="Send this recipe" onClick={()=>Card_(recipeCard(generated))}><ShareIcon/></button></div><RecipeFacts minutes={generated.minutes} servings={generated.servings} tags={generated.tags} ingredients={generated.ingredients} preparation={generated.preparation}/><h2 className="section-title">Ingredients</h2><Checklist key={generated.title} items={generated.ingredients} onSend={sendList}/>{generated.missingIngredients.length>0&&<div className="notice"><b>You may also need</b><p>{generated.missingIngredients.join(', ')}</p></div>}{!generated.preparation&&collection.some(item=>item.recipe.preparation&&item.batch?.preparedYieldGrams)&&<label className="field">Use a saved infusion<select value="" onChange={e=>{const item=collection.find(item=>item.id===e.target.value);if(item?.batch){SetBatchInput({...item.batch,servings:generated.servings||16,recipeAmountGrams:undefined});BatchRevision(x=>x+1)}}}><option value="">Choose saved butter or oil…</option>{collection.filter(item=>item.recipe.preparation&&item.batch?.preparedYieldGrams).map(item=><option key={item.id} value={item.id}>{item.recipe.title} · {item.batch!.preparedYieldGrams} g made</option>)}</select></label>}<BatchPlanner preparation={generated.preparation} recipeTitle={generated.title} recipeIngredients={generated.ingredients} initial={batchInput} key={generated.title+'-'+batchRevision} servings={generated.servings||16} onChange={SetBatchInput}/>{action(generated.preparation?'Start my infusion':'Start cooking',startCooking)}<button className="secondary-button" onClick={saveCurrent}>Save to My Kitchen</button><h2 className="section-title">Steps</h2><ol className="recipe-steps">{generated.steps.map(x=><li key={x}>{keepRanges(x)}</li>)}</ol><p className="fine">{generated.note}</p><button className="text-button" onClick={()=>go('library')}>Find another recipe</button></>}{page==='recipe'&&!generated&&<><Photo className="recipe-photo"/>{title('THE ONE TO MAKE AGAIN','Fudgy chocolate brownies.','Crackly on top. Rich in the middle. No fancy equipment.')}<div className="recipe-meta"><span><b>10 min</b>prep</span><span><b>20–25 min</b>bake</span><span><b>16</b>pieces</span></div>{restricted&&<div className="notice"><b>Your preferences are noted.</b><p>This classic example has not been adapted to your diet or restrictions. Don’t use it if its ingredients conflict with your needs.</p></div>}<h2 className="section-title">The pantry list</h2><p className="supporting">Tap each ingredient as you get it ready. <b>{checked.length}/6 ready</b></p><ul className="ingredient-list">{['½ cup ordinary butter, melted','1 cup sugar','2 eggs','⅓ cup unsweetened cocoa','½ cup all-purpose flour','1 tsp vanilla · ¼ tsp salt'].map(x=><li key={x}><label className={checked.includes(x)?"ingredient-ready":""}><input type="checkbox" checked={checked.includes(x)} onChange={()=>Check(checked.includes(x)?checked.filter(v=>v!==x):[...checked,x])}/><span>{x}</span></label></li>)}</ul>{action('Start cooking — step by step',()=>{S(0);go('cook')})}<button className="text-button" onClick={save}>{saved?'Saved to My Kitchen ✓':'Save to My Kitchen'}</button><p className="fine">Original recipe draft; kitchen testing pending. Contains milk, eggs and wheat.</p></>}
{page==='cook'&&generated&&<><h1 className="cook-title">{generated.title}</h1>{!generated.preparation&&<BatchSummary input={batchInput}/>}<CookProgress step={step} total={generated.steps.length}/><p className={'cook-step'+(generated.steps[step].length>150?' long':'')} aria-live="polite">{keepRanges(generated.steps[step])}</p><CookingTimer key={step} minutes={stepMinutes(generated.steps[step])} storageKey={progressKey(generated.title)+'-timer'}/>{action(step===generated.steps.length-1?'Save this batch':'Next step',()=>{if(step===generated.steps.length-1)saveCurrent();else{S(step+1);window.scrollTo(0,0)}})}<button className="text-button" onClick={()=>step?S(step-1):go('recipe')}>{step?'← Previous step':'← Back to recipe'}</button></>}{page==='cook'&&!generated&&<>{title('FUDGY CHOCOLATE BROWNIES','One little step at a time.')}<div className="cook-progress" role="progressbar" aria-label="Cooking progress" aria-valuemin={0} aria-valuemax={5} aria-valuenow={step+1}>{steps.map((_,i)=><span key={i} className={i<=step?'done':''}/>)}</div><p className="eyebrow">STEP {step+1} OF {steps.length}</p><p className="supporting">{["Get set up","Mix the wet ingredients","Bring the batter together","Time to bake","Cool, cut & keep"][step]}</p><h2 className="instruction">{steps[step]}</h2>{action(step===4?'Save this recipe':'Next step',()=>step===4?save():S(step+1))}<button className="text-button" onClick={()=>step?S(step-1):go('recipe')}>← Back</button></>}
{page==='kitchen'&&<>{collection.some(item=>item.id===starterRecord.id)&&<section className="starter-saved"><span className="pro-mark">SAVED FOR WHEN YOU’RE READY</span><h2>{collection.find(item=>item.id===starterRecord.id)?.recipe.title}</h2><button className="primary" onClick={()=>{const item=collection.find(x=>x.id===starterRecord.id)!;Generated(item.recipe);SetBatchInput(item.batch);funnel('return_to_recipe');go('recipe')}}>Make this recipe →</button><button className="text-button" onClick={()=>go('library')}>Explore recipes</button></section>}<h1>My Kitchen</h1>
{fresh&&(()=>{const row=collection.find(item=>item.id===fresh);const next=row?.batch?labelCard(row.recipe,row.batch,row.savedAt||Date.now()):null;return next&&<section className="label-offer"><div><h2>Label your batch</h2><p>THC, CBD, ingredients and date on one card. Print it or keep it on your phone.</p></div><button className="primary" onClick={()=>Card_(next)}>Make my label<span>→</span></button></section>})()}
<BatchBook rows={collection.filter(item=>item.id!==starterRecord.id)}
 label={item=>item.batch?labelCard(item.recipe,item.batch,item.savedAt||Date.now()):null}
 send={item=>recipeCard(item.recipe)}
 show={Card_}
 open={item=>{Generated(item.recipe);SetBatchInput(item.batch);S(0);go('recipe')}}
 save={(id,memo)=>{
  const next=collection.map(row=>row.id===id?{...row,memo}:row);
  try{storeCollection(localStorage,next);SetCollection(next);return true}catch{return false}
 }}/>
{saved?<button className="featured" onClick={()=>go('recipe')}><Photo/><div><h2>Fudgy chocolate brownies</h2><span>Make it again →</span></div></button>:!collection.length&&<div className="empty-card"><b>Your best batches live here</b><p>Save a recipe with your label and portions, then make it the same way next time.</p></div>}{saved&&<details className="batch-notes"><summary>Your recipe notes <span>＋</span></summary><label className="field">What would you do next time?<textarea value={note} maxLength={1000} placeholder="A little more cocoa? A different pan?" onChange={e=>N(e.target.value)}/></label><button className="secondary-button" onClick={()=>{try{localStorage.setItem('infusekit-brownie-note',note);M('Note saved on this device.')}catch{M('This browser couldn’t save your note.')}}}>Save note</button></details>}{action(collection.length?'Find my next recipe':'Find my first recipe',()=>go('library'))}<div className="pro-status" role="status"><span className="pro-mark">INFUSEKIT PRO</span><p>{cloudPro?'Active. Your recipes, calculator and saved batches are ready.':cloudSync==='failed'?'Active on this device. AI recipes are still connecting.':'Active on this device. Finishing setup…'}</p>{!cloudPro&&cloudSync==='failed'&&<button className="secondary-button" onClick={()=>{syncBilling()}}>Retry</button>}<button className="text-button" onClick={()=>openPaywall('kitchen')}>See my plan</button></div><button className="secondary-button" onClick={()=>{EP(true);go('preferences')}}>Change how I eat & what I avoid</button><button className="secondary-button" onClick={tellFriend}>Tell a friend about InfuseKit</button></>}
{(page==='kitchen'||page==='paywall')&&consent&&<button className="text-button" onClick={()=>{Consent(false);localStorage.removeItem('infusekit-ai-consent-v1');M('AI permission removed. Saved recipes stay on this device.')}}>Turn off AI data sharing</button>}{(page==='kitchen'||page==='paywall')&&<AccountControls ensureSession={ensureSession} onRestored={active=>{if(active){syncBilling();if(!pro)finishOnboarding(true)}}} onErased={eraseDevice}/>}{message&&<div className="notice toast" role="status"><span>{message}</span><button aria-label="Dismiss message" onClick={()=>M('')}>×</button></div>}{card&&pro&&<ShareSheet card={card} onClose={()=>Card_(null)} onMessage={M} onLabel={()=>{if(storeAvailable())scheduleReview(localStorage,true,()=>InAppReview.requestReview())}}/>}</main>{['create','photo','review','recipe','cook','kitchen','library','calculator'].includes(page)&&<nav aria-label="Main navigation"><button aria-current={page==='create'?'page':undefined} onClick={()=>go('create')}><TabIcon kind="home"/><small>Home</small></button><button aria-current={['recipe','library'].includes(page)?'page':undefined} onClick={()=>go('library')}><TabIcon kind="recipes"/><small>Recipes</small></button><button aria-current={page==='calculator'?'page':undefined} onClick={()=>go('calculator')}><TabIcon kind="calculator"/><small>Calculator</small></button><button aria-current={page==='kitchen'?'page':undefined} onClick={()=>go('kitchen')}><TabIcon kind="kitchen"/><small>My Kitchen</small></button></nav>}</div>{(import.meta as any).env.DEV&&!nativeDevice()&&<details className="preview-controls"><summary>Preview controls</summary><button onClick={()=>go('welcome')}>Restart experience</button><button onClick={()=>go('create')}>Five scenarios</button><button onClick={()=>go('paywall')}>View paywall</button><label><input type="checkbox" checked={eligible} onChange={e=>E(e.target.checked)}/> Trial eligible</label></details>}</div>
}
const root=createRoot(document.getElementById('root')!);
if((import.meta as any).env.DEV&&new URLSearchParams(location.search).get('capture')==='paywall'){
 import('./dev/PaywallCapture').then(({default:Capture})=>root.render(<Capture/>));
}else{root.render(<ConvexAuthProvider client={convex}><App/></ConvexAuthProvider>)}
