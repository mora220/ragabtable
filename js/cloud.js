/* الربط بفايربيز منصة الأستاذ محمد رجب (نفس مشروع رجب ويب وموهبة تيست ونفس الحسابات).
   الطالب يدخل بكوده وكلمة مروره، وولي الأمر بكود ولي الأمر، والمعلم بكود الإدارة.
   التقدّم يُحفظ في المجموعة tableProgress، مستند لكل طالب باسم كوده. */
const FB = "https://www.gstatic.com/firebasejs/10.7.1/";
const firebaseConfig = { apiKey: "AIzaSyAlmVnaD2CnBHJqF9ZpZ1EyJp-CvmqdSAQ", authDomain: "ragabweb-c243a.firebaseapp.com", projectId: "ragabweb-c243a" };
const DOMAIN = "@ragabweb.com", ADMIN_CODE = "1411", COL = "tableProgress";

let listener = null, last;
const tell = (u, err) => { last = [u, err]; if (listener) listener(u, err); };
window.RT = {
  ok: false,
  onUser(cb) { listener = cb; if (last) cb(last[0], last[1]); },
  signIn: () => Promise.reject({ code: "auth/network-request-failed" })
};

const slow = setTimeout(() => tell(null, "slow"), 10000);
let P, A, F;
try {
  [P, A, F] = await Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js")]);
} catch (e) {
  clearTimeout(slow); tell(null, "load"); throw e;
}
const app = P.initializeApp(firebaseConfig, "ragabtable"), auth = A.getAuth(app), db = F.getFirestore(app);
const data = d => Object.assign({ code: d.id }, d.data());

Object.assign(window.RT, {
  ok: true,
  signIn: (code, pass) => A.signInWithEmailAndPassword(auth, String(code).trim() + DOMAIN, pass),
  signOut: () => A.signOut(auth),
  load: code => F.getDoc(F.doc(db, COL, String(code))).then(x => x.exists() ? x.data() : null),
  save: (code, doc) => F.setDoc(F.doc(db, COL, String(code)), doc),
  all: () => F.getDocs(F.collection(db, COL)).then(x => x.docs.map(data)),
  students: async () => {
    const [a, b] = await Promise.all([
      F.getDocs(F.collection(db, "students")),
      F.getDocs(F.collection(db, "examStudents")).catch(() => ({ docs: [] }))
    ]);
    return a.docs.map(d => ({ code: d.data().code || d.id, name: d.data().name || "" }))
      .concat(b.docs.map(d => ({ code: d.id, name: d.data().name || "" })));
  }
});

A.onAuthStateChanged(auth, async user => {
  clearTimeout(slow);
  if (!user) return tell(null);
  const code = (user.email || "").split("@")[0];
  try {
    if (code === ADMIN_CODE) return tell({ code, role: "admin", name: "المعلم محمد رجب", kids: [] });
    const ps = await F.getDocs(F.query(F.collection(db, "students"), F.where("parentCode", "==", code)));
    if (ps.docs.length) {
      const kids = ps.docs.map(d => ({ code: d.data().code || d.id, name: d.data().name || "" }))
        .sort((a, b) => a.name.localeCompare(b.name, "ar"));
      return tell({ code, role: "parent", name: "", kids });
    }
    let s = await F.getDoc(F.doc(db, "students", code));
    if (!s.exists()) s = await F.getDoc(F.doc(db, "examStudents", code));
    if (!s.exists()) { tell(null, "notLinked"); await A.signOut(auth); return; }
    tell({ code, role: "student", name: s.data().name || "", kids: [] });
  } catch (e) {
    console.error(e);
    tell(null, e.code === "permission-denied" ? "perm" : "net");
    try { await A.signOut(auth); } catch (_) { }
  }
});
