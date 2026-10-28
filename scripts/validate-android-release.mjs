import {loadEnv} from 'vite';
const env={...loadEnv('production',process.cwd(),''),...process.env};
for(const name of ['VITE_CONVEX_URL','VITE_REVENUECAT_ANDROID_KEY','VITE_GOOGLE_WEB_CLIENT_ID'])if(!env[name])throw Error(`Missing ${name}`);
if(env.VITE_CONVEX_URL!=='https://wonderful-cassowary-1.convex.cloud')throw Error('Android release must use the production backend.');
if(!env.VITE_REVENUECAT_ANDROID_KEY.startsWith('goog_'))throw Error('Android release requires the Google Play public SDK key.');
if(!/^[\w-]+\.apps\.googleusercontent\.com$/.test(env.VITE_GOOGLE_WEB_CLIENT_ID))throw Error('Invalid Google web client ID.');
if(process.env.CI)for(const name of ['CM_KEYSTORE_PATH','CM_KEYSTORE_PASSWORD','CM_KEY_ALIAS','CM_KEY_PASSWORD'])if(!process.env[name])throw Error(`Missing signing setting ${name}`);
console.log('Android release configuration validated.');
