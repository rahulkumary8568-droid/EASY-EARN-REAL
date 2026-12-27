EASY EARN Android WebView starter

यह starter APK आपकी मौजूदा GitHub Pages वेबसाइट को Android WebView में खोलता है।
यह आपकी मौजूदा वेबसाइट की फाइलें नहीं बदलता।

SETUP:
1. GitHub repository का backup/branch बनाएं।
2. इस ZIP के अंदर की फाइलें repository के root में upload करें; मौजूदा index.html/auth.js/firebase-config.js/admin.html को overwrite न करें।
3. GitHub > Actions खोलें।
4. 'Build EASY EARN APK' workflow चुनें और Run workflow दबाएं।
5. Build पूरा होने पर run खोलें > Artifacts > easy-earn-debug-apk डाउनलोड करें।
6. ZIP extract करके app-debug.apk फोन में install करें। Android में इस स्रोत से install की अनुमति देनी पड़ सकती है।

महत्वपूर्ण:
- यह DEBUG/testing APK है, सार्वजनिक वितरण/अपडेट के लिए RELEASE signing जरूरी है।
- हर update के लिए एक ही private signing key इस्तेमाल करनी होगी। Debug APK को release APK के साथ update नहीं किया जा सकता।
- अभी इसमें AdMob SDK नहीं जोड़ा गया है। HTML वेबसाइट में AdMob Android IDs डालने से विज्ञापन नहीं चलेंगे।
- Rewarded ad का cash/withdrawable reward Google policy के अधीन हो सकता है; policy review के बिना cash reward activate न करें।
- Google Sign-In popup WebView में अलग से configure करना पड़ सकता है; यदि login popup विफल हो तो native OAuth/Chrome Custom Tabs integration चाहिए।
- package name com.easyearn.app है; publish/sign करने से पहले confirm करें कि इसे स्थायी रखना है।
