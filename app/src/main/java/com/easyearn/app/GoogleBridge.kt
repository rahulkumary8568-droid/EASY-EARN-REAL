package com.easyearn.app

import android.app.Activity
import android.app.Application
import android.content.ContentProvider
import android.content.ContentValues
import android.database.Cursor
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import java.util.Collections
import java.util.WeakHashMap
import android.webkit.JavascriptInterface
import android.webkit.WebView
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import org.json.JSONObject

class GoogleBridge(private val activity: Activity, private val web: WebView) {
    private val site = "https://rahulkumary8568-droid.github.io/EASY-EARN-REAL/"

    @JavascriptInterface
    fun signIn(webClientId: String) {
        activity.runOnUiThread {
            // Only our own pages may ask for a login token.
            if (web.url?.startsWith(site) != true) return@runOnUiThread
            CoroutineScope(Dispatchers.Main).launch {
                try {
                    val option = GetSignInWithGoogleOption.Builder(webClientId).build()
                    val request = GetCredentialRequest.Builder().addCredentialOption(option).build()
                    val c = CredentialManager.create(activity).getCredential(activity, request).credential
                    if (c is CustomCredential &&
                        c.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL
                    ) {
                        call("eeGoogleToken", GoogleIdTokenCredential.createFrom(c.data).idToken)
                    } else call("eeGoogleError", "account not supported")
                } catch (e: Exception) {
                    call("eeGoogleError", e.message ?: "cancelled")
                }
            }
        }
    }

    private fun call(fn: String, value: String) =
        web.evaluateJavascript("window.$fn(${JSONObject.quote(value)})", null)
}

/** Attaches the bridge to the app's WebView by itself, so MainActivity.kt stays unchanged. */
class GoogleBridgeInit : ContentProvider(), Application.ActivityLifecycleCallbacks {
    private val done = Collections.newSetFromMap(WeakHashMap<WebView, Boolean>())

    override fun onCreate(): Boolean {
        (context?.applicationContext as? Application)?.registerActivityLifecycleCallbacks(this)
        return true
    }

    override fun onActivityResumed(activity: Activity) {
        val root = activity.window.decorView
        root.post {
            val web = find(root) ?: return@post
            if (done.add(web)) {
                web.addJavascriptInterface(GoogleBridge(activity, web), "EEAndroid")
                if (web.url != null) web.reload()
            }
        }
    }

    private fun find(v: View): WebView? {
        if (v is WebView) return v
        if (v is ViewGroup) for (i in 0 until v.childCount) find(v.getChildAt(i))?.let { return it }
        return null
    }

    override fun onActivityCreated(a: Activity, b: Bundle?) {}
    override fun onActivityStarted(a: Activity) {}
    override fun onActivityPaused(a: Activity) {}
    override fun onActivityStopped(a: Activity) {}
    override fun onActivitySaveInstanceState(a: Activity, b: Bundle) {}
    override fun onActivityDestroyed(a: Activity) {}

    override fun query(u: Uri, p: Array<out String>?, s: String?, a: Array<out String>?, o: String?): Cursor? = null
    override fun getType(u: Uri): String? = null
    override fun insert(u: Uri, v: ContentValues?): Uri? = null
    override fun delete(u: Uri, s: String?, a: Array<out String>?) = 0
    override fun update(u: Uri, v: ContentValues?, s: String?, a: Array<out String>?) = 0
}
