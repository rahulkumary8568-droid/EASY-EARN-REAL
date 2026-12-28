import {firebaseConfig} from "./firebase-config.js";
const V="https://www.gstatic.com/firebasejs/10.12.5/";
const $=id=>document.getElementById(id), msg=(t)=>{$("eeMsg").textContent=t};
const ERR={"auth/invalid-credential":"Wrong email or password.","auth/email-already-in-use":"An account already exists. Please log in.","auth/weak-password":"Password must be at least 6 characters.","auth/invalid-email":"Enter a valid email address.","auth/unauthorized-domain":"Add this domain in Firebase Authentication > Authorized domains.","auth/too-many-requests":"Too many attempts. Try again later.","auth/network-request-failed":"Network error. Check your connection.","auth/account-exists-with-different-credential":"Use the sign-in method you registered with."};
const fail=e=>msg(ERR[e.code]||"Error: "+(e.code||e.message));
const btns=[...document.querySelectorAll("#eeLoginGate button")];
btns.forEach(b=>b.onclick=()=>msg("Login is still loading. Please wait."));
(async()=>{
 if(firebaseConfig.apiKey.startsWith("YOUR_")){btns.forEach(b=>b.onclick=()=>msg("Firebase is not configured. Edit firebase-config.js."));msg("Firebase is not configured. Edit firebase-config.js.");return}
 const [A,au,F]=await Promise.all(["app","auth","firestore"].map(n=>import(V+"firebase-"+n+".js")));
 const app=A.initializeApp(firebaseConfig), auth=au.getAuth(app), db=F.getFirestore(app);
 const creds=()=>[$("eeEmail").value.trim(),$("eePass").value];
 const run=async f=>{msg("Please wait…");try{await f()}catch(e){fail(e)}};
 /* Inside the Android app Google blocks web popups, so the phone's own account picker is used. */
 const GOOGLE_WEB_CLIENT_ID="PASTE_WEB_CLIENT_ID.apps.googleusercontent.com";
 window.eeGoogleToken=t=>run(()=>au.signInWithCredential(auth,au.GoogleAuthProvider.credential(t)));
 window.eeGoogleError=m=>msg("Google login: "+m);
 $("eeGoogle").onclick=()=>run(async()=>{
  if(window.EEAndroid){window.EEAndroid.signIn(GOOGLE_WEB_CLIENT_ID);return}
  const p=new au.GoogleAuthProvider();p.setCustomParameters({prompt:"select_account"});
  try{await au.signInWithPopup(auth,p)}catch(e){
   if(["auth/popup-blocked","auth/operation-not-supported-in-this-environment"].includes(e.code))await au.signInWithRedirect(auth,p);else throw e}});
 $("eeLogin").onclick=()=>run(()=>au.signInWithEmailAndPassword(auth,...creds()));
 $("eeRegister").onclick=()=>run(()=>au.createUserWithEmailAndPassword(auth,...creds()));
 $("eeForgot").onclick=()=>run(async()=>{await au.sendPasswordResetEmail(auth,creds()[0]);msg("If this email is registered, a reset link has been sent.")});
 window.eeLogout=()=>au.signOut(auth).then(()=>location.reload());
 au.getRedirectResult(auth).catch(fail);
 au.onAuthStateChanged(auth,u=>{
  $("eeLoginGate").style.display=u?"none":"flex"; msg("");
  if(!u)return;
  window.eeSetUser(u);
  F.setDoc(F.doc(db,"users",u.uid),{email:u.email||"",name:u.displayName||(u.email||"").split("@")[0],createdAt:Date.parse(u.metadata.creationTime),lastSeen:Date.now()}).catch(e=>console.warn("users",e.code));
  /* shared lists change rarely: fetch once, reuse for 10 minutes. Only the user's own wallet stays live. */
  const cached=async(name,use,fail)=>{const key="ee_c_"+name,wrap=a=>({docs:a.map(d=>({data:()=>d}))});let old;
   try{old=JSON.parse(localStorage.getItem(key))}catch(e){}
   if(old&&Date.now()-old.t<600000)return use(wrap(old.d));
   try{const q=await F.getDocs(F.collection(db,name)),d=q.docs.map(x=>x.data());try{localStorage.setItem(key,JSON.stringify({t:Date.now(),d}))}catch(e){}use(wrap(d))}
   catch(e){if(old)use(wrap(old.d));else if(fail)fail(e)}};
  /* links + promotional banners. Change BANNER_SETS if the admin panel uses another collection name. */
  const BANNER_SETS=["banners","brands","promotions","promoBrands","brandPromotions"], store={};
  const https=v=>String(v||"").startsWith("https://")?String(v):"";
  const first=(d,keys)=>keys.map(k=>d[k]).find(v=>v)||"";
  const publish=()=>{window.eeLinks=Object.values(store).flat();eeRefresh()};
  ["links",...BANNER_SETS].forEach(name=>cached(name,s=>{
   store[name]=s.docs.map(x=>{const d=x.data(),banner=name!=="links";
    const url=https(first(d,["url","link","targetUrl","destinationUrl","website"]));
    const raw=String(first(d,["img","image","imageUrl","banner","bannerUrl","photo"]));
    const img=raw.startsWith("data:image/")?raw:https(raw);
    if(d.active===false||d.enabled===false||(!url&&!img))return null;
    return {...d,title:String(first(d,["title","name","brand"])),url,img,eeBanner:banner}}).filter(Boolean);
   if(name==="links")window.eeLinkErr=false;
   console.info("EasyEarn",name,store[name].length);publish()},
   e=>{console.warn("EasyEarn",name,e.code);if(name==="links"){window.eeLinkErr=true;eeRefresh()}}));
  cached("upis",s=>{const id=s.docs.map(d=>String(d.data().upi||"").trim()).find(v=>/^[\w.-]+@[\w.-]+$/.test(v))||"";window.eeUpiId=()=>id},e=>console.warn("upis",e.code));
  cached("qrs",s=>{const img=s.docs.map(d=>String(d.data().img||"")).find(v=>v.startsWith("data:image/"))||"";window.eeQrUrl=()=>img},e=>console.warn("qrs",e.code));
  F.onSnapshot(F.doc(db,"wallets",u.uid),s=>{const w={...(s.data()||{})};w.premium=w.premium===true&&(!w.premiumUntil||w.premiumUntil>Date.now());window.eeSetWallet(w)},()=>window.toast&&toast("Could not load wallet."));
 });
})().catch(fail);
