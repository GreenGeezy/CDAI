package com.agcomsolutions.infusekit;

import android.os.CancellationSignal;
import androidx.credentials.ClearCredentialStateRequest;
import androidx.core.content.ContextCompat;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.ClearCredentialException;
import androidx.credentials.exceptions.GetCredentialException;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "GoogleIdentity")
public class GoogleIdentityPlugin extends Plugin {
    private boolean signingIn = false;

    @PluginMethod
    public void signIn(PluginCall call) {
        String clientId = call.getString("clientId");
        String nonce = call.getString("nonce");
        if (clientId == null || !clientId.endsWith(".apps.googleusercontent.com") || nonce == null || nonce.length() != 72) {
            call.reject("Google sign-in configuration is unavailable.");
            return;
        }
        getActivity().runOnUiThread(() -> {
            if (signingIn) { call.reject("Sign-in is already open."); return; }
            signingIn = true;
            CredentialManager manager = CredentialManager.create(getContext());
            GetSignInWithGoogleOption option = new GetSignInWithGoogleOption.Builder(clientId).setNonce(nonce).build();
            GetCredentialRequest request = new GetCredentialRequest.Builder().addCredentialOption(option).build();
            manager.getCredentialAsync(getActivity(), request, new CancellationSignal(), ContextCompat.getMainExecutor(getContext()),
                new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                    @Override public void onResult(GetCredentialResponse result) {
                        signingIn = false;
                        try {
                            if (!(result.getCredential() instanceof CustomCredential)) throw new IllegalStateException();
                            CustomCredential credential = (CustomCredential) result.getCredential();
                            if (!GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(credential.getType())) throw new IllegalStateException();
                            GoogleIdTokenCredential google = GoogleIdTokenCredential.createFrom(credential.getData());
                            JSObject response = new JSObject(); response.put("identityToken", google.getIdToken()); call.resolve(response);
                        } catch (Exception ignored) { call.reject("Google did not return a valid sign-in token."); }
                    }
                    @Override public void onError(GetCredentialException error) {
                        signingIn = false;
                        call.reject(error.getType().contains("CANCELED") ? "Sign-in cancelled." : "Could not sign in with Google. Please try again.");
                    }
                });
        });
    }

    @PluginMethod
    public void clearSession(PluginCall call) {
        CredentialManager.create(getContext()).clearCredentialStateAsync(new ClearCredentialStateRequest(), new CancellationSignal(), ContextCompat.getMainExecutor(getContext()),
            new CredentialManagerCallback<Void, ClearCredentialException>() {
                @Override public void onResult(Void result) { call.resolve(); }
                @Override public void onError(ClearCredentialException error) { call.reject("Could not clear Google sign-in state."); }
            });
    }
}
