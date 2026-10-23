import Google from '@auth/core/providers/google';
import Apple from '@auth/core/providers/apple';
import {convexAuth} from '@convex-dev/auth/server';
import {Anonymous} from '@convex-dev/auth/providers/Anonymous';
export const {auth,signIn,signOut,store,isAuthenticated}=convexAuth({providers:[Google,Apple,...(process.env.ALLOW_GUEST_PILOT==='true'?[Anonymous]:[])]});
