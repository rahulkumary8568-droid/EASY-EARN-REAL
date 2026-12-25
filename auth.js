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
 let links=[];
 const paint=()=>{const s=$("s-support");if(!s||s.querySelector("#eeLinks"))return;const d=document.createElement("div");d.id="eeLinks";
  links.forEach(l=>{const x=document.createElement("a");x.className="bt w";x.style.cssText="display:block;text-align:center;margin-top:10px;text-decoration:none";x.target="_blank";x.rel="noopener";x.href=l.url;x.textContent=l.title;d.append(x)});s.append(d)};
 if($("s-support"))new MutationObserver(paint).observe($("s-support"),{childList:true});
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
  F.onSnapshot(F.collection(db,"links"),s=>{links=s.docs.map(d=>d.data()).filter(l=>String(l.url).startsWith("https://"));$("eeLinks")?.remove();paint()},()=>{});
  F.onSnapshot(F.doc(db,"wallets",u.uid),s=>window.eeSetWallet(s.data()||{}),()=>window.toast&&toast("Could not load wallet."));
 });
})().catch(fail);
