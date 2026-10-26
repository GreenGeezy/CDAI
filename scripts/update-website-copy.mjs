import fs from 'node:fs/promises';
const path='website/src/components/Home.astro';
let home=await fs.readFile(path,'utf8');
const changes=[
 ['YOUR PANTRY HAS POTENTIAL','YOUR NEXT HOMEMADE EDIBLE'],
 ['Something good.<br/>Already in<br/><em>your kitchen.</em>','Homemade<br/>cannabis edibles.<br/><em>A clearer place to start.</em>'],
 ['Turn a photo of your ingredients into your next recipe. Make it your way. Save the ones worth making again.','Explore easy recipes, prepare cannabis butter or oil, and keep your ingredients, batch estimates, and kitchen notes together.'],
 ['See the kitchen magic ↘','Explore InfuseKit ↘'],
 ['Snap what you have.','Start with a simple recipe.'],
 ['Take a photo, upload one, or type your ingredients. Start where you are.','Choose brownies, cookies, or a butter and oil preparation guide. You can also scan a pantry photo or add ingredients.'],
 ['Make it yours.','Understand your batch.'],
 ['Confirm ingredients and quantities. Add diet preferences and anything you avoid.','Enter quantities and label information for THC and CBD estimates. Photos cannot measure potency.'],
 ['Planned US launch pricing. Final localized prices and eligibility appear in the app before purchase.','U.S. pricing. Localized prices and trial eligibility appear in the app before purchase.'],
 ['Planned free access includes starter recipes, three saved batches and one successful AI recipe.','Free access includes starter recipes, basic calculations, three saved batches and one successful AI recipe.'],
 ['No. A photo cannot establish cannabinoid content, potency or a personal dose. InfuseKit provides no cannabinoid measurement or medical advice.','No. Enter label information and quantities for estimates of the whole batch and each equal portion. Flower inputs show theoretical content unless you enter preparation assumptions. Actual amounts can vary; these are not laboratory measurements or personal consumption advice.'],
 ['Choose preferences and exclusions. AI and photos cannot guarantee allergen safety; verify every ingredient label and substitution.','Choose multiple preferences, including vegan, keto, gluten-free, or a preference for organic ingredients. You can continue with a recipe outside your saved preferences. Verify labels and substitutions: preferences do not guarantee allergen safety or organic certification.'],
 ['Your next kitchen idea<br/>is closer than you think.','Your next homemade edible<br/>starts with a clear plan.']
];
for(const [before,after] of changes){if(!home.includes(before))throw Error('Copy not found: '+before);home=home.replace(before,after);}
await fs.writeFile(path,home);
const index='website/src/pages/index.astro';await fs.writeFile(index,(await fs.readFile(index,'utf8')).replace('Your pantry. Your next recipe.','Homemade cannabis edible recipes'));
const privacy='website/src/pages/privacy.astro';await fs.writeFile(privacy,(await fs.readFile(privacy,'utf8')).replace('OpenRouter and Google Gemini','OpenRouter and Google’s AI services').replace('Google Gemini, Apple,','Google’s AI services, Apple,'));
const terms='website/src/pages/terms.astro';await fs.writeFile(terms,(await fs.readFile(terms,'utf8')).replace('InfuseKit provides no medical advice, personal-dose recommendation or cannabinoid measurement.','InfuseKit provides no medical advice, personal-dose recommendation or laboratory cannabinoid measurement. Batch estimates depend on your inputs and assumptions; preparation losses and uneven mixing change actual amounts. Calorie values are estimates.'));
console.log('Website copy updated.');
