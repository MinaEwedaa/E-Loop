(function() {
    const firebaseConfig = {
        apiKey: (window.FIREBASE_API_KEY && !window.FIREBASE_API_KEY.includes('{{')) ? window.FIREBASE_API_KEY : "AIzaSyCmg9ogrZjE1adRJ2QV-L2rQbjJw4e-Eqc",
        authDomain: "eloop-web.firebaseapp.com",
        projectId: "eloop-web",
        storageBucket: "eloop-web.firebasestorage.app",
        messagingSenderId: "189044867393",
        appId: "1:189044867393:web:99e460b0ba44c0d24621c0"
    };

    if (!firebaseConfig.apiKey) console.warn("Firebase Loader: API Key missing. Running in limited mode.");

    function initFirebase() {
        if (!window.firebase) return setTimeout(initFirebase, 50);
        let app;
        if (!firebase.apps.length) {
            app = firebase.initializeApp(firebaseConfig);
        } else {
            app = firebase.app();
        }

        window.firebaseAuth = {
            auth: firebase.auth(),
            onAuthStateChanged: (auth, cb) => auth.onAuthStateChanged(cb),
            signOut: (auth) => auth.signOut(),
            signInWithEmailAndPassword: (auth, e, p) => auth.signInWithEmailAndPassword(e, p),
            createUserWithEmailAndPassword: (auth, e, p) => auth.createUserWithEmailAndPassword(e, p),
            updateProfile: (user, data) => user.updateProfile(data),
            sendPasswordResetEmail: (auth, e) => auth.sendPasswordResetEmail(e)
        };

        window.firebaseFirestore = {
            db: firebase.firestore(),
            collection: (db, path) => db.collection(path),
            doc: (db, path, id) => id ? db.collection(path).doc(id) : (typeof path === 'string' ? db.doc(path) : path.doc()),
            setDoc: (ref, data) => ref.set(data),
            getDoc: (ref) => ref.get(),
            getDocs: (q) => q.get(),
            query: (col, ...args) => {
                let q = col;
                args.forEach(a => {
                    if (!a) return;
                    if (a.type === 'where') q = q.where(a.f, a.o, a.v);
                    if (a.type === 'orderBy') q = q.orderBy(a.f, a.d);
                });
                return q;
            },
            where: (f, o, v) => ({type: 'where', f, o, v}),
            orderBy: (f, d) => ({type: 'orderBy', f, d}),
            addDoc: (col, data) => col.add(data),
            serverTimestamp: () => firebase.firestore.FieldValue.serverTimestamp(),
            updateDoc: (ref, data) => ref.update(data),
            increment: (val) => firebase.firestore.FieldValue.increment(val)
        };

        window.firebaseStorage = {
            storage: firebase.storage(),
            ref: (s, path) => {
                const storageRef = (typeof s === 'object' && s.ref) ? s : firebase.storage();
                const p = typeof s === 'string' ? s : path;
                return storageRef.ref(p);
            },
            uploadBytes: (r, file) => r.put(file),
            getDownloadURL: (r) => r.getDownloadURL()
        };
        console.log("Firebase Loader: Compat initialized via dynamic load.");
    }

    if (!window.firebase) {
        const scripts = [
            "https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js",
            "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth-compat.js",
            "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore-compat.js",
            "https://www.gstatic.com/firebasejs/9.23.0/firebase-storage-compat.js"
        ];
        let loaded = 0;
        scripts.forEach(src => {
            const s = document.createElement('script');
            s.src = src;
            s.onload = () => {
                loaded++;
                if (loaded === scripts.length) initFirebase();
            };
            document.head.appendChild(s);
        });
    } else {
        initFirebase();
    }
})();
