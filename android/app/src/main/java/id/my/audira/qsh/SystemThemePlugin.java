package id.my.audira.qsh;

import android.app.Activity;
import android.graphics.Color;
import android.view.View;
import android.view.ViewParent;
import android.view.Window;
import android.webkit.WebView;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "SystemTheme")
public class SystemThemePlugin extends Plugin {

    @PluginMethod
    public void setSystemTheme(PluginCall call) {
        String color = call.getString("color", "#FAF7F0");
        boolean darkIcons = Boolean.TRUE.equals(call.getBoolean("darkIcons", true));
        Activity activity = getActivity();
        if (activity == null) {
            call.resolve();
            return;
        }

        activity.runOnUiThread(() -> {
            try {
                int bgColor = Color.parseColor(color);
                Window window = activity.getWindow();
                if (window != null) {
                    window.getDecorView().setBackgroundColor(bgColor);
                    View contentView = window.findViewById(android.R.id.content);
                    if (contentView != null) {
                        contentView.setBackgroundColor(bgColor);
                    }
                    WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(
                        window,
                        window.getDecorView()
                    );
                    if (controller != null) {
                        controller.setAppearanceLightStatusBars(darkIcons);
                        controller.setAppearanceLightNavigationBars(darkIcons);
                    }
                }

                if (getBridge() != null) {
                    WebView webView = getBridge().getWebView();
                    if (webView != null) {
                        webView.setBackgroundColor(bgColor);
                        ViewParent parent = webView.getParent();
                        if (parent instanceof View) {
                            ((View) parent).setBackgroundColor(bgColor);
                        }
                    }
                }
            } catch (Exception ignored) {
                // Ignore invalid color strings or detached window edge cases
            }
            call.resolve();
        });
    }
}
