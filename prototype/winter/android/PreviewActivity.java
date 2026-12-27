package cn.luoyangcampus.hekehui.uipreview;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.view.WindowInsets;
import android.window.OnBackInvokedDispatcher;

@SuppressWarnings("deprecation")
public final class PreviewActivity extends Activity {
    private static final int SELECT_DOCUMENT = 1;
    private static final int NIGHT = 0xff0c1326;
    private WebView preview;
    private ValueCallback<Uri[]> fileCallback;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(NIGHT);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                int safeArea = WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()
                        | WindowInsets.Type.ime();
                Insets margin = insets.getInsets(safeArea);
                view.setPadding(margin.left, margin.top, margin.right, margin.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        preview = new WebView(this);
        preview.setBackgroundColor(NIGHT);
        WebSettings settings = preview.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setBlockNetworkLoads(true);
        preview.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                // The bundled preview handles navigation within the same document.
                return true;
            }
        });
        preview.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try {
                    startActivityForResult(params.createIntent(), SELECT_DOCUMENT);
                } catch (ActivityNotFoundException unavailable) {
                    fileCallback.onReceiveValue(null);
                    fileCallback = null;
                }
                return true;
            }
        });
        root.addView(preview, FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT);
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
        preview.loadUrl("file:///android_asset/index.html?mobile");
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent result) {
        super.onActivityResult(requestCode, resultCode, result);
        if (requestCode != SELECT_DOCUMENT || fileCallback == null) return;
        Uri file = resultCode == RESULT_OK && result != null ? result.getData() : null;
        boolean selected = file != null && "content".equals(file.getScheme());
        fileCallback.onReceiveValue(selected ? new Uri[]{file} : null);
        fileCallback = null;
    }

    @Override
    public void onBackPressed() {
        handleBack();
    }

    private void handleBack() {
        preview.evaluateJavascript(
                "window.dispatchEvent(new Event('campus-back',{cancelable:true}))",
                shouldExit -> {
                    if ("true".equals(shouldExit)) finish();
                });
    }

    @Override
    protected void onDestroy() {
        if (fileCallback != null) fileCallback.onReceiveValue(null);
        preview.destroy();
        super.onDestroy();
    }
}
