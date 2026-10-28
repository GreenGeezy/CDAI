package com.agcomsolutions.infusekit;

import com.getcapacitor.BridgeActivity;
import android.os.Bundle;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle savedInstanceState) {
        registerPlugin(GoogleIdentityPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
