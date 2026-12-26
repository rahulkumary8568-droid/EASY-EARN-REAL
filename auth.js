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
 $("eeGoogle").onclick=()=>run(async()=>{const p=new au.GoogleAuthProvider();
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
  /* links + promotional banners. Change BANNER_SETS if the admin panel uses another collection name. */
  const BANNER_SETS=["banners","brands","promotions","promoBrands","brandPromotions"], store={};
  const https=v=>String(v||"").startsWith("https://")?String(v):"";
  const first=(d,keys)=>keys.map(k=>d[k]).find(v=>v)||"";
  const publish=()=>{window.eeLinks=Object.values(store).flat();eeRefresh()};
  ["links",...BANNER_SETS].forEach(name=>F.onSnapshot(F.collection(db,name),s=>{
   store[name]=s.docs.map(x=>{const d=x.data(),banner=name!=="links";
    const url=https(first(d,["url","link","targetUrl","destinationUrl","website"]));
    const raw=String(first(d,["img","image","imageUrl","banner","bannerUrl","photo"]));
    const img=raw.startsWith("data:image/")?raw:https(raw);
    if(d.active===false||d.enabled===false||(!url&&!img))return null;
    return {...d,title:String(first(d,["title","name","brand"])),url,img,eeBanner:banner}}).filter(Boolean);
   if(name==="links")window.eeLinkErr=false;
   console.info("EasyEarn",name,store[name].length);publish()},
   e=>{console.warn("EasyEarn",name,e.code);if(name==="links"){window.eeLinkErr=true;eeRefresh()}}));
  F.onSnapshot(F.collection(db,"upis"),s=>{const id=s.docs.map(d=>String(d.data().upi||"").trim()).find(v=>/^[\w.-]+@[\w.-]+$/.test(v))||"";window.eeUpiId=()=>id},e=>console.warn("upis",e.code));
  F.onSnapshot(F.collection(db,"qrs"),s=>{const img=s.docs.map(d=>String(d.data().img||"")).find(v=>v.startsWith("data:image/"))||"";window.eeQrUrl=()=>img},e=>console.warn("qrs",e.code));
  F.onSnapshot(F.doc(db,"wallets",u.uid),s=>window.eeSetWallet(s.data()||{}),()=>window.toast&&toast("Could not load wallet."));
 });
})().catch(fail);
