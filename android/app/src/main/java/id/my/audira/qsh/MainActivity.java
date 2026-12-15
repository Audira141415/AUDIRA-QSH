package id.my.audira.qsh;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        EdgeToEdge.enable(this);
        registerPlugin(NativeTtsPlugin.class);
        registerPlugin(SystemThemePlugin.class);
        registerPlugin(NativeAuthBrowserPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
