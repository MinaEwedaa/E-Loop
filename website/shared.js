// document.body.style.overflow = 'hidden'; // Removed to prevent white page issues if script crashes


function performInitialRouting() {
  const hash = window.location.hash.replace('#', '');
  const validPages = ['landing', 'sell-device', 'user-profile', 'recycling-center', 'about-contact', 'admin', 'auth-page', 'ai-scanner', 'device-tracking', 'company-registration'];
  const userLogged = localStorage.getItem('userLogged');
  const userType = localStorage.getItem('selectedUserType');

  let currentFile = window.location.pathname.split('/').pop() || 'index.html';
  if (currentFile === '') currentFile = 'index.html';

  const fileToPageMap = {
    'index.html': 'landing',
    'sell-device.html': 'sell-device',
    'user-profile.html': 'user-profile',
    'recycling-center.html': 'recycling-center',
    'about-contact.html': 'about-contact',
    'admin-dashboard.html': 'admin',
    'auth.html': 'auth-page',
    'ai-scanner.html': 'ai-scanner',
    'device-tracking.html': 'device-tracking',
    'company-registration.html': 'company-registration'
  };

  let currentPageId = fileToPageMap[currentFile] || 'landing';

  // If hash is present and it doesn't match current page, redirect via switchPage
  if (hash && validPages.includes(hash) && hash !== currentPageId) {
    if (typeof switchPage === 'function') {
      switchPage(hash);
      return;
    }
  }

  // Handle Auth Requirements
  const protectedPages = ['user-profile', 'admin']; // Add more if needed

  if (userLogged !== 'true') {
    if (protectedPages.includes(currentPageId)) {
      if (typeof switchPage === 'function') switchPage('auth-page');
      return;
    }
  } else {
    // If logged in as admin and trying to access regular user pages, optionally redirect to admin
    if (userType === 'admin' && currentPageId === 'landing') {
      if (typeof switchPage === 'function') switchPage('admin');
      return;
    }
    // If logged in and on auth page
    if (currentPageId === 'auth-page') {
      if (typeof switchPage === 'function') switchPage('landing');
      return;
    }
  }

  // Trigger page specific initializations
  if (currentPageId === 'user-profile' && typeof renderUserProfile === 'function') renderUserProfile();
  if (currentPageId === 'admin' && typeof renderAdminRequests === 'function') renderAdminRequests();
  if (currentPageId === 'recycling-center') {
    setTimeout(() => {
      if (typeof initMap === 'function') initMap();
      if (typeof animateRCPage === 'function') animateRCPage();
    }, 100);
  }
  if (currentPageId === 'about-contact') {
    setTimeout(() => {
      if (typeof animateAboutImpact === 'function') animateAboutImpact();
    }, 400);
  }
}

const hashForSplash = window.location.hash.replace('#', '');
const isInnerPage = hashForSplash && hashForSplash !== 'landing';
const splashTimeout = isInnerPage ? 0 : 2000;

setTimeout(() => {
  const splash = document.getElementById('splash-screen');
  if (splash) {
    if (isInnerPage) {
      splash.remove();
      document.body.style.overflow = '';
      performInitialRouting();
    } else {
      splash.classList.add('hidden');
      setTimeout(() => {
        splash.remove();
        document.body.style.overflow = '';
        performInitialRouting();
      }, 600);
    }
  } else {
    document.body.style.overflow = '';
    performInitialRouting();
  }
}, splashTimeout);

// Dynamic access to Firebase to support delayed loading of modules
const getAuth = () => window.firebaseAuth?.auth;
const getDb = () => window.firebaseFirestore?.db;
const getSignIn = () => window.firebaseAuth?.signInWithEmailAndPassword;
const getSignUp = () => window.firebaseAuth?.createUserWithEmailAndPassword;
const getUpdateProfile = () => window.firebaseAuth?.updateProfile;



// window.firebaseAuth and window.firebaseFirestore are now expected to be set by a separate loader script or globals


window.authMode = 'login';

window.toggleAuthMode = () => {
  window.authMode = window.authMode === 'login' ? 'signup' : 'login';
  document.getElementById('authTitle').textContent = window.authMode === 'login' ? 'Welcome Back' : 'Join E-Loop';
  document.getElementById('authBtn').textContent = window.authMode === 'login' ? 'Login' : 'Sign Up';
  document.getElementById('toggleAuth').textContent = window.authMode === 'login' ? 'New here? Create an account' : 'Already have an account? Login';
};

// Auth functions are defined later in the file with more robust logic


window.handleAuth = async () => {
  const email = document.getElementById('authEmail').value;
  const password = document.getElementById('authPassword').value;

  try {
    if (window.authMode === 'login') {
      await getSignIn()(getAuth(), email, password);
    } else {
      await getSignUp()(getAuth(), email, password);
    }
    closeAuthModal();
  } catch (error) {
    alert(error.message);
  }
};

window.logout = () => {
  const auth = getAuth();
  const signOut = window.firebaseAuth?.signOut;
  if (auth && signOut) signOut(auth);
};

// Wait for Firebase to load before setting up the listener
const setupAuthListener = () => {
  const auth = getAuth();
  const onAuthStateChanged = window.firebaseAuth?.onAuthStateChanged;

  if (auth && onAuthStateChanged) {
    onAuthStateChanged(auth, async (user) => {
      const wrappers = document.querySelectorAll('.user-auth-wrapper');

      if (user) {
        localStorage.setItem('userLogged', 'true');
        localStorage.setItem('userEmail', user.email);
        localStorage.setItem('userName', user.displayName || user.email.split('@')[0]);

        const displayName = user.displayName || user.email.split('@')[0];

        const db = getDb();
        if (db) {
          try {
            const { doc, getDoc } = window.firebaseFirestore;
            const firestorePromise = getDoc(doc(db, "users", user.uid));
            const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 1000));
            const userDoc = await Promise.race([firestorePromise, timeoutPromise]);
            if (userDoc.exists()) {
              localStorage.setItem('selectedUserType', userDoc.data().userType || 'user');
            }
          } catch (e) {
            console.warn("Auth Listener: Failed to fetch userDoc within timeout:", e);
          }
        }

        wrappers.forEach(wrapper => {
          wrapper.innerHTML = window.getUserProfileDropdownHTML ? window.getUserProfileDropdownHTML(displayName) : `
                <button class="btn-lang" onclick="handleLogout()" style="background: transparent; border: 1px solid var(--border); border-radius: 20px; padding: 5px 12px; display: flex; align-items: center; gap: 8px;">
                  <i class="fas fa-user-circle" style="font-size:1.2rem; color:var(--g-primary);"></i> 
                  <b style="color:var(--g-dark); font-size:0.9rem;">${displayName}</b> 
                  <i class="fas fa-sign-out-alt" style="color: #c62828; margin-left:5px;" title="Logout"></i>
                </button>
              `;
        });

        document.querySelectorAll('.nav-user-name').forEach(el => {
          el.textContent = displayName;
        });
      } else {
        // If there's an active local session (mock or offline), do NOT let Firebase destroy it!
        if (localStorage.getItem('userLogged') === 'true') {
            console.log("Auth Listener: Offline/Mock session detected, preserving session.");
            if (typeof updateUserProfile === 'function') updateUserProfile();
            return;
        }

        if (window.firebaseAuth && window.firebaseAuth.auth) {
          console.log("Auth Listener: No user detected, clearing session.");
          localStorage.removeItem('userLogged');
          localStorage.removeItem('userEmail');
          localStorage.removeItem('userName');
          localStorage.removeItem('selectedUserType');

          wrappers.forEach(wrapper => {
            wrapper.innerHTML = `<button class="btn-nav-cta" onclick="openAuthModal()">Login / Sign Up</button>`;
          });

          document.querySelectorAll('.nav-user-name').forEach(el => {
            el.textContent = 'Account';
          });
        }
      }
    });

  } else {
    // If Firebase is not available (file://), fallback to local storage
    if (localStorage.getItem('userLogged') === 'true') {
      const wrappers = document.querySelectorAll('.user-auth-wrapper');
      const email = localStorage.getItem('userEmail') || 'User';
      const displayName = email.split('@')[0];

      wrappers.forEach(wrapper => {
        wrapper.innerHTML = window.getUserProfileDropdownHTML ? window.getUserProfileDropdownHTML(displayName) : '';
      });
    }
  }
};

// Check for auth state every second until it's loaded or just once on load
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(setupAuthListener, 1000);
});

// Language logic moved to js/language.js

//  Page Switcher with Admin Security 
async function switchPage(id) {
  const pageMap = {
    'landing': 'index.html',
    'sell-device': 'sell-device.html',
    'user-profile': 'user-profile.html',
    'recycling-center': 'recycling-center.html',
    'about-contact': 'about-contact.html',
    'admin': 'admin-dashboard.html',
    'auth-page': 'auth.html'
  };

  const targetFile = pageMap[id];
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';

  if (targetFile && targetFile !== currentFile) {
    console.log(`Redirecting to ${targetFile}...`);
    window.location.href = targetFile;
    return;
  }

  // If we are already on the correct file, handle internal switching (if any)
  const targetEl = document.getElementById(id);
  if (targetEl) {
    // Handle Page Visibility
    document.querySelectorAll('.page').forEach(p => {
      p.classList.remove('active');
      p.style.display = 'none';
      p.style.opacity = '0';
    });

    targetEl.style.display = (id === 'admin' || id === 'about-contact') ? 'flex' : 'block';
    targetEl.classList.add('active');
    setTimeout(() => { targetEl.style.opacity = '1'; }, 10);
    window.location.hash = id;
  }

  if (id === 'user-profile') renderUserProfile();
  if (id === 'admin') renderAdminRequests();
  if (id === 'recycling-center') {
    setTimeout(() => {
      initMap();
      animateRCPage();
    }, 100);
  }
  if (id === 'about-contact') {
    setTimeout(animateAboutImpact, 400);
  }

  window.scrollTo(0, 0);
}

// Handle Page Load from Query Params
window.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const page = urlParams.get('page');
  if (page) {
    setTimeout(() => switchPage(page), 100);
  }
});

//  Leaflet Map Logic 
let map = null;
async function initMap() {
  if (map) return; // Already init

  const mapEl = document.getElementById('rc-map');
  if (!mapEl) return;

  map = L.map('rc-map').setView([30.0444, 31.2357], 6); // Centered on Egypt

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);

  const greenIcon = L.icon({
    iconUrl: 'https://cdn.rawgit.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34]
  });

  // Fetch from Firestore
  const db = window.firebaseFirestore?.db;
  if (db) {
    const { collection, getDocs } = window.firebaseFirestore;
    try {
      const firestorePromise = getDocs(collection(db, "recycling_centers"));
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 1000));
      const snapshot = await Promise.race([firestorePromise, timeoutPromise]);
      if (!snapshot.empty) {
        snapshot.forEach(docSnap => {
          const c = docSnap.data();
          L.marker(c.pos, { icon: greenIcon }).addTo(map)
            .bindPopup(`<b>${c.name}</b><br>${c.type || 'Center'}<br>Status: <b>${c.status || 'Open'}</b>`);
        });
        return; // Success, skip fallbacks
      }
    } catch (e) {
      console.warn("Failed to fetch centers from Firestore, using fallbacks", e);
    }
  }

  // Fallback Premium Markers
  const centers = [
    { name: "Cairo Central Hub", pos: [30.0444, 31.2357], status: "Open", type: "pickup" },
    { name: "Alexandria Coastal Center", pos: [31.2001, 29.9187], status: "Open", type: "dropoff" },
    { name: "Giza 24/7 Facility", pos: [30.0131, 31.2089], status: "Open", type: "24/7" }
  ];

  centers.forEach(c => {
    L.marker(c.pos, { icon: greenIcon }).addTo(map)
      .bindPopup(`<b>${c.name}</b><br>Premium Certified Hub<br>Status: <b>${c.status}</b>`);
  });
}


//  Auth View Switcher 
function toggleAuthView(view) {
  const wrappers = document.querySelectorAll('.auth-form-wrapper');
  const target = document.getElementById('view-' + view);

  wrappers.forEach(vw => {
    vw.classList.add('hidden');
    vw.classList.remove('leaving', 'entering');
  });

  if (target) {
    target.classList.remove('hidden');
    target.classList.add('entering');
    setTimeout(() => target.classList.remove('entering'), 600);
  }

  // Reset error message
  const err = document.querySelector('.auth-error-msg');
  if (err) err.style.display = 'none';
}

window.selectUserType = function (type) {
  localStorage.setItem('selectedUserType', type);
  const typeLabel = type === 'admin' ? 'Admin' : 'Regular User';

  if (type === 'admin') {
    showNotification("Welcome Admin! Access Secure Portal.", "success");
    toggleAuthView('admin-login');
  } else {
    showNotification("Welcome, Regular User! Please log in.", "success");
    toggleAuthView('login');
  }
}

// Handler for the Admin ID badge login flow (No signup, just verify secure ID)
window.handleAdminIdLogin = function () {
  const idInput = document.getElementById('admin-id-input');
  if (!idInput) return;

  const adminId = idInput.value.trim().toUpperCase();

  if (!adminId) {
    showNotification("Please enter your Admin ID Badge Number", "error");
    return;
  }

  // Set of accepted Admin IDs (e.g. ADM-101, ADM-789, or 12345)
  const validAdminIds = ['ADM-101', 'ADM-789', '12345'];

  if (validAdminIds.includes(adminId)) {
    showNotification("Admin ID Verified! Redirecting to ESG Dashboard...", "success");
    
    // Trigger eco-confetti!
    if (typeof confetti === 'function') {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#8cb389', '#1a2f18', '#c2d6c0']
      });
    }

    // Set local authenticated state for Admin
    localStorage.setItem('userLogged', 'true');
    localStorage.setItem('userEmail', 'admin@eloop.com'); // Admin email matches what rebuildNavbar expects!
    localStorage.setItem('userName', `Admin (${adminId})`);
    localStorage.setItem('selectedUserType', 'admin');

    // Redirect to Admin Dashboard page directly
    setTimeout(() => {
      window.location.href = 'admin-dashboard.html';
    }, 1500);
  } else {
    showNotification("Access Denied: Invalid Admin ID Number", "error");
  }
}

window.getUserProfileDropdownHTML = function (displayName) {
  return `
        <div class="user-profile-dropdown-container" style="position: relative;">
          <div class="nav-user-profile" onclick="const menu = this.nextElementSibling; const isVisible = menu.style.display === 'block'; document.querySelectorAll('.user-dropdown-menu').forEach(m => m.style.display = 'none'); if(!isVisible) menu.style.display = 'block'; event.stopPropagation();" style="display:flex; align-items:center; gap:10px; cursor:pointer; background:var(--bg); padding:5px 15px; border-radius:30px; border:1px solid var(--border); transition: all 0.3s ease;">
            <div style="width:30px; height:30px; border-radius:50%; background:var(--g-primary); color:white; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:1rem;">
              ${displayName.charAt(0).toUpperCase()}
            </div>
            <span class="nav-user-name" style="font-weight:700; color:var(--g-dark);">${displayName}</span>
            <i class="fas fa-chevron-down" style="font-size:0.8rem; color:var(--muted);"></i>
          </div>
          <div class="user-dropdown-menu" style="display: none; position: absolute; top: calc(100% + 10px); right: 0; background: white; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); border: 1px solid var(--border); overflow: hidden; min-width: 180px; z-index: 10000;">
            <div onclick="switchPage('user-profile'); this.parentElement.style.display='none';" style="padding: 12px 16px; cursor: pointer; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid var(--border); font-size: 0.95rem; font-weight: 600; color: var(--g-dark);" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='white'">
              <i class="fas fa-user" style="color: var(--g-primary); width: 20px; text-align: center;"></i> My Profile
            </div>
            <div onclick="handleLogout(); this.parentElement.style.display='none';" style="padding: 12px 16px; cursor: pointer; display: flex; align-items: center; gap: 10px; font-size: 0.95rem; font-weight: 600; color: #e53935;" onmouseover="this.style.background='#fef2f2'" onmouseout="this.style.background='white'">
              <i class="fas fa-sign-out-alt" style="width: 20px; text-align: center;"></i> Logout
            </div>
          </div>
        </div>
      `;
};

document.addEventListener('click', () => {
  document.querySelectorAll('.user-dropdown-menu').forEach(m => m.style.display = 'none');
});

// Helper functions for mock mode fallbacks
function executeMockLogin(email) {
  console.log("Using mock login mode");
  showNotification(`Login successful (Mock Mode) for ${email}.`, "success");
  localStorage.setItem('userLogged', 'true');
  localStorage.setItem('userEmail', email);

  // Lookup in mockDB or derive name
  let loginName = 'User';
  if (email.toLowerCase().includes('temo')) loginName = 'Temo';
  else loginName = email.split('@')[0];

  localStorage.setItem('userName', loginName);
  const targetPage = localStorage.getItem('selectedUserType') === 'admin' ? 'admin' : 'landing';
  switchPage(targetPage);
  setTimeout(() => window.location.reload(), 500);
}

function executeMockSignup(name, email) {
  console.log("Using mock signup mode");
  showNotification(`Account created successfully (Mock Mode)! Please log in.`, "success");
  if (window.triggerEcoConfetti) window.triggerEcoConfetti();

  // Clear auto-login mock variables
  localStorage.removeItem('userLogged');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userName');

  toggleAuthView('login');
  // Pre-fill the email for convenience
  const loginEmailEl = document.getElementById('login-email-page');
  if (loginEmailEl) loginEmailEl.value = email;
}

window.handlePageLogin = async () => {
  const loginBtn = document.querySelector('#view-login .btn-auth-submit');
  try {
    // Get form elements
    const emailEl = document.getElementById('login-email-page');
    const passwordEl = document.getElementById('login-password-page');

    if (!emailEl || !passwordEl) {
      showNotification("Form fields not found. Please refresh the page.", "error");
      return;
    }

    const email = emailEl.value.trim().toLowerCase();
    const password = passwordEl.value;

    // Validation
    if (!email) return showNotification("Please enter your email address", "error");
    if (!password) return showNotification("Please enter your password", "error");

    // Try Firebase first
    if (window.firebaseAuth && window.firebaseAuth.auth) {
      try {
        console.log("Attempting Firebase login...");
        const signInFunc = getSignIn();
        const authObj = getAuth();

        if (!signInFunc || !authObj) {
          throw new Error("Firebase functions not available");
        }

        // Disable button and show spinner
        if (loginBtn) {
          loginBtn.disabled = true;
          loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
        }

        await signInFunc(authObj, email, password);
        const targetPage = localStorage.getItem('selectedUserType') === 'admin' ? 'admin' : 'landing';
        showNotification("Login successful!", "success");
        switchPage(targetPage);
      } catch (firebaseError) {
        console.error("Firebase login error:", firebaseError);
        
        // If Firebase blocked us or had connection issue, trigger self-healing fallback to Mock Login
        if (firebaseError.code === 'auth/too-many-requests' || firebaseError.code === 'auth/network-request-failed' || firebaseError.code === 'auth/invalid-login-credentials' || firebaseError.code === 'auth/user-not-found' || firebaseError.code === 'auth/wrong-password') {
          console.warn("Firebase auth failed or restricted. Falling back to Mock Login...");
          showNotification("Using local offline mode for presentation...", "warning");
          executeMockLogin(email);
          return;
        }
        throw firebaseError;
      }
    } else {
      executeMockLogin(email);
    }
  } catch (error) {
    console.error("Login error:", error);
    const errorMsg = error.code === 'auth/user-not-found'
      ? 'Email not found. Please create an account first.'
      : error.code === 'auth/wrong-password'
        ? 'Incorrect password. Please try again.'
        : error.message || 'Login failed. Please try again.';
    showNotification(errorMsg, "error");
  } finally {
    if (loginBtn) {
      loginBtn.disabled = false;
      loginBtn.innerHTML = 'Log in';
    }
  }
};

window.handleForgotPassword = async () => {
  const forgotBtn = document.querySelector('#view-forgot .btn-auth-submit');
  try {
    const emailInput = document.getElementById('forgot-email');
    if (!emailInput) {
      showNotification("Email field not found. Please refresh the page.", "error");
      return;
    }

    const email = emailInput.value.trim().toLowerCase();

    if (!email) {
      showNotification("Please enter your email address.", "error");
      return;
    }

    // Email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showNotification("Please enter a valid email address.", "error");
      return;
    }

    if (window.firebaseAuth && window.firebaseAuth.auth && window.firebaseAuth.sendPasswordResetEmail) {
      try {
        console.log("Sending reset email...");
        if (forgotBtn) {
          forgotBtn.disabled = true;
          forgotBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        }
        await window.firebaseAuth.sendPasswordResetEmail(window.firebaseAuth.auth, email);
        showNotification('Reset link sent to your email! Check your inbox.', 'success');
        toggleAuthView('login');
      } catch (firebaseError) {
        console.error("Firebase forgot password error:", firebaseError);
        if (firebaseError.code === 'auth/too-many-requests' || firebaseError.code === 'auth/network-request-failed') {
          showNotification("Firebase busy. Mock Mode: Reset link sent (mock) to " + email, "warning");
          toggleAuthView('login');
          return;
        }
        throw firebaseError;
      }
    } else {
      showNotification('Mock mode: Reset link would be sent to ' + email, 'success');
      toggleAuthView('login');
    }
  } catch (error) {
    console.error("Password reset error:", error);
    const errorMsg = error.code === 'auth/user-not-found'
      ? 'Email not found in our system.'
      : error.message || 'Failed to send reset link. Please try again.';
    showNotification(errorMsg, "error");
  } finally {
    if (forgotBtn) {
      forgotBtn.disabled = false;
      forgotBtn.innerHTML = 'Send Reset Link';
    }
  }
};

window.handlePageSignup = async () => {
  const signupBtn = document.querySelector('#view-signup .btn-auth-submit');
  try {
    // Get form values
    const nameEl = document.getElementById('signup-name');
    const emailEl = document.getElementById('signup-email');
    const passwordEl = document.getElementById('signup-password');

    if (!nameEl || !emailEl || !passwordEl) {
      showNotification("Form fields not found. Please refresh the page.", "error");
      return;
    }

    const name = nameEl.value.trim();
    const email = emailEl.value.trim().toLowerCase();
    const password = passwordEl.value;

    // Validation
    if (!name) return showNotification("Please enter your full name", "error");
    if (!email) return showNotification("Please enter your email address", "error");
    if (!password) return showNotification("Please enter a password", "error");

    // Email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return showNotification("Please enter a valid email address", "error");

    if (password.length < 6) return showNotification("Password must be at least 6 characters", "error");

    // Try Firebase first
    if (window.firebaseAuth && window.firebaseAuth.auth) {
      try {
        const signUpFunc = getSignUp();
        const authObj = getAuth();

        if (!signUpFunc || !authObj) {
          throw new Error("Firebase functions not available");
        }

        console.log("Creating account with Firebase...");
        if (signupBtn) {
          signupBtn.disabled = true;
          signupBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';
        }
        
        const userCredential = await signUpFunc(authObj, email, password);
        console.log("Account created, updating profile...");

        const updateProfileFunc = getUpdateProfile();
        if (updateProfileFunc) {
          await updateProfileFunc(userCredential.user, { displayName: name });
        }

        const db = getDb();
        if (db && window.firebaseFirestore) {
          try {
            const { doc, setDoc, serverTimestamp } = window.firebaseFirestore;
            const firestorePromise = setDoc(doc(db, "users", userCredential.user.uid), {
              name: name,
              email: email,
              points: 0,
              co2Saved: 0,
              userType: localStorage.getItem('selectedUserType') || 'user',
              createdAt: serverTimestamp()
            });
            const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 1500));
            await Promise.race([firestorePromise, timeoutPromise]);
          } catch (e) {
            console.warn("Signup Firestore write failed/timed out, continuing locally.", e);
          }
        }

        // Sign out the user so they have to log in manually
        if (window.firebaseAuth.signOut) {
          await window.firebaseAuth.signOut(window.firebaseAuth.auth);
        }

        showNotification(`Account created successfully! Please log in.`, 'success');
        if (window.triggerEcoConfetti) window.triggerEcoConfetti();
        toggleAuthView('login');
        // Pre-fill the email for convenience
        const loginEmailEl = document.getElementById('login-email-page');
        if (loginEmailEl) loginEmailEl.value = email;
      } catch (firebaseError) {
        console.error("Firebase signup error:", firebaseError);
        if (firebaseError.code === 'auth/too-many-requests' || firebaseError.code === 'auth/network-request-failed') {
          console.warn("Firebase restricted/offline. Falling back to Mock Signup...");
          showNotification("Firebase server blocked or busy. Switched to Offline Mock Mode to register you!", "warning");
          executeMockSignup(name, email);
          return;
        }
        throw firebaseError;
      }
    } else {
      executeMockSignup(name, email);
    }
  } catch (error) {
    console.error("Signup error:", error);
    const errorMsg = error.code === 'auth/email-already-in-use'
      ? 'This email is already registered. Please log in or use a different email.'
      : error.message || 'Failed to create account. Please try again.';
    showNotification(errorMsg, "error");
  } finally {
    if (signupBtn) {
      signupBtn.disabled = false;
      signupBtn.innerHTML = 'Sign up';
    }
  }
};

window.handleLogout = function () {
  if (window.firebaseAuth && window.firebaseAuth.auth) {
    window.firebaseAuth.signOut(window.firebaseAuth.auth);
  }
  localStorage.removeItem('userLogged');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userName');
  localStorage.removeItem('selectedUserType');
  switchPage('auth-page');
  toggleAuthView('user-type');
  showNotification("Successfully logged out.", "info");
  setTimeout(() => window.location.reload(), 500);
}

function handleSignup() {
  // Deprecated: Using handlePageSignup instead
  console.log("Using handlePageSignup instead");
}

window.openAuthModal = () => {
  switchPage('auth-page');
  toggleAuthView('user-type');
};
window.closeAuthModal = () => switchPage('landing');

//  Custom Cursor 
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursorFollower');
let mx = 0, my = 0, fx = 0, fy = 0;
document.addEventListener('mousemove', e => {
  mx = e.clientX;
  my = e.clientY;
});
function animFollower() {
  fx += (mx - fx) * 0.12; fy += (my - fy) * 0.12;
  if (cursor) cursor.style.transform = `translate3d(calc(${mx}px - 50%), calc(${my}px - 50%), 0)`;
  if (follower) follower.style.transform = `translate3d(calc(${fx}px - 50%), calc(${fy}px - 50%), 0)`;
  requestAnimationFrame(animFollower);
}
animFollower();
document.querySelectorAll('button, a, .nav-item, .feat-card, .imp-card, .testi-card').forEach(el => {
  el.addEventListener('mouseenter', () => { cursor.classList.add('hover'); follower.classList.add('hover'); });
  el.addEventListener('mouseleave', () => { cursor.classList.remove('hover'); follower.classList.remove('hover'); });
});

//  Scroll Reveal 
const observer = new IntersectionObserver(entries => {
  entries.forEach((e, i) => { if (e.isIntersecting) { setTimeout(() => e.target.classList.add('visible'), i * 80); } });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

//  Admin Dashboard Views 
document.querySelectorAll('.sidebar .nav-item').forEach(item => {
  item.addEventListener('click', function () {
    const target = this.getAttribute('data-target');
    const title = this.getAttribute('data-title');

    // Handle Logout
    if (target === 'logout') {
      switchPage('landing');
      return;
    }

    // Update active nav item
    document.querySelectorAll('.sidebar .nav-item').forEach(n => n.classList.remove('active'));
    this.classList.add('active');

    // Switch views
    if (target) {
      document.querySelectorAll('.admin-view').forEach(v => v.classList.remove('active'));
      const tgtEl = document.getElementById(target);
      if (tgtEl) tgtEl.classList.add('active');
    }

    // Update title
    if (title) {
      const titleEl = document.getElementById('admin-topbar-title');
      if (titleEl) titleEl.innerText = title;
    }
  });
});
//  Search & Filter Logic 
const searchInput = document.querySelector('.topbar-search input');
if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    // Filter rows in tables across admin dashboard
    document.querySelectorAll('.admin-view.active tbody tr').forEach(row => {
      const text = row.innerText.toLowerCase();
      row.style.display = text.includes(q) ? '' : 'none';
    });
  });
}

//  Modals Logic 
window.openModal = function (type, id = '') {
  const modal = document.getElementById('genericModal');
  const title = document.getElementById('modalTitle');
  const body = document.getElementById('modalBody');

  if (type === 'add-user') {
    title.innerText = 'Add New Standard User';
    body.innerHTML = `
      <div class="form-group"><label>Full Name</label><input type="text" placeholder="e.g. Adam Hassan"></div>
      <div class="form-group"><label>Email Address</label><input type="email" placeholder="adam@example.com"></div>
      <div class="form-group"><label>Initial Eco-Points</label><input type="number" value="0"></div>
    `;
  } else if (type === 'review-request') {
    title.innerText = 'Review Request ' + id;
    body.innerHTML = `
      <div style="background:var(--pale); padding: 16px; border-radius: 8px; margin-bottom: 20px;">
        <p style="margin-bottom:8px;"><strong>Device Details:</strong> iPhone 14 Pro (Good Condition)</p>
        <p style="margin-bottom:8px;"><strong>AI Estimated Value:</strong> EGP 1,200</p>
        <p><strong>Physical State:</strong> Minor scratches, battery 84%</p>
      </div>
      <p style="font-weight:700; color:var(--g-dark); margin-bottom: 12px;">Do you confirm the final payout value matches the AI estimate?</p>
      <div class="form-group"><label>Final Value (EGP)</label><input type="number" value="1200"></div>
    `;
  } else if (type === 'add-partner') {
    title.innerText = 'Register Partner / Location';
    body.innerHTML = `
      <div class="form-group"><label>Name</label><input type="text" placeholder="e.g. City Stars Drop-off"></div>
      <div class="form-group"><label>Address / Geo-coordinates</label><input type="text" placeholder="..."></div>
      <div class="form-group"><label>Type</label><select style="width:100%; border:1.5px solid var(--border); padding:10px 14px; border-radius:8px;"><option>Smart Bin</option><option>Company Office</option></select></div>
    `;
  } else {
    title.innerText = 'Information';
    body.innerHTML = '<p>Details are not available for this entry yet.</p>';
  }

  modal.classList.add('active');
}
window.closeModal = function () {
  document.getElementById('genericModal').classList.remove('active');
}
//  RECYCLING CENTER DYNAMIC ANIMATIONS 
function animateRCPage() {
  // Trigger entrance animations
  const elements = [
    '.rc-premium-hero .hero-badge',
    '.rc-premium-hero h1',
    '.rc-premium-hero p',
    '.rc-search-pill',
    '.rc-filter-pills',
    '.rc-stat'
  ];

  elements.forEach((sel, i) => {
    const el = document.querySelector(sel);
    if (el) {
      el.classList.add('animate-up');
      el.style.animationDelay = (i * 0.1) + 's';
    }
  });

  // Count Up Stats
  animateValue("rc-stat-centers", 0, 42, 2000);
  animateValue("rc-stat-cities", 0, 18, 2000);
}

function animateAboutImpact() {
  const stats = document.querySelectorAll('.about-impact-stat');
  stats.forEach((el, i) => {
    el.classList.add('animate-up');
    el.style.animationDelay = (0.2 + (i * 0.15)) + 's';
  });
}

function animateValue(id, start, end, duration) {
  const obj = document.getElementById(id);
  if (!obj) return;
  animateValueByElement(obj, start, end, duration);
}

function animateValueByElement(obj, start, end, duration) {
  let startTimestamp = null;
  const easeOutExpo = (t) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

  // Use the actual length of the target number to avoid weird leading zeros
  const targetLength = end.toString().length;

  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    let progress = Math.min((timestamp - startTimestamp) / (duration || 4500), 1);

    let easedProgress = easeOutExpo(progress);
    const val = Math.floor(easedProgress * (end - start) + start);

    // Create zero-padded string dynamically, but don't force commas if not needed
    let valStr = val.toString();
    // Only pad if progress is less than 1 to show a rolling effect, but don't over-pad
    if (progress < 1 && end > 999) {
      valStr = valStr.padStart(targetLength, '0');
    }

    valStr = valStr.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    obj.innerHTML = valStr;

    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      let endStr = end.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      obj.innerHTML = endStr;
    }
  };
  window.requestAnimationFrame(step);
}

// Auto-animate stats on scroll
document.addEventListener('DOMContentLoaded', () => {
  const statsObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const targetVal = parseInt(el.getAttribute('data-target')) || 0;

        animateValueByElement(el, 0, targetVal, 4500);
        observer.unobserve(el); // Only animate once
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-number[data-target]').forEach(el => {
    statsObserver.observe(el);
  });
});

// --- ADVANCED ANIMATIONS (Magnetic, Parallax, Tilt, Confetti) ---

// 1. Magnetic Buttons
function initMagneticButtons() {
  const magnets = document.querySelectorAll('.hero-cta, .btn-nav-cta, .submit-btn, .btn-primary, .btn-secondary, .magnetic');

  magnets.forEach(magnet => {
    magnet.addEventListener('mousemove', function (e) {
      const position = magnet.getBoundingClientRect();
      const x = e.pageX - position.left - position.width / 2;
      const y = e.pageY - position.top - window.scrollY - position.height / 2;

      magnet.style.transform = `translate(${x * 0.3}px, ${y * 0.5}px)`;
      magnet.style.transition = 'transform 0.1s ease-out';
    });

    magnet.addEventListener('mouseleave', function () {
      magnet.style.transform = 'translate(0px, 0px)';
      magnet.style.transition = 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    });
  });
}

// 2. Parallax Scrolling
function initParallax() {
  window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.float-icon, [data-parallax]');

    parallaxElements.forEach(el => {
      const speed = el.getAttribute('data-parallax-speed') || 0.3;
      const yPos = -(scrolled * speed);
      el.style.transform = `translateY(${yPos}px)`;
    });
  });
}

// 3. 3D Tilt Effect
function initTiltEffect() {
  const tiltCards = document.querySelectorAll('.feat-card, .center-card-premium, .step, .about-card, .tilt-card');

  tiltCards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const multiplier = 20;
      const xRotate = multiplier * ((x - rect.width / 2) / rect.width);
      const yRotate = -multiplier * ((y - rect.height / 2) / rect.height);

      card.style.transform = `perspective(1000px) rotateX(${yRotate}deg) rotateY(${xRotate}deg) scale3d(1.02, 1.02, 1.02)`;
      card.style.transition = 'transform 0.1s ease-out';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
      card.style.transition = 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    });
  });
}

// 4. Eco-Success Confetti
window.triggerEcoConfetti = function () {
  if (typeof confetti === 'function') {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 999999 };

    function randomInRange(min, max) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      // Eco Colors: Greens, Golds, Whites
      confetti(Object.assign({}, defaults, {
        particleCount,
        origin: { x: randomInRange(0.1, 0.9), y: Math.random() - 0.2 },
        colors: ['#8cb389', '#2d4a2a', '#f1d875', '#ffffff']
      }));
    }, 250);
  } else {
    console.warn("canvas-confetti library not loaded.");
  }
}

// Initialize all advanced animations
document.addEventListener('DOMContentLoaded', () => {
  initMagneticButtons();
  initParallax();
  initTiltEffect();
});

//  RECYCLING CENTER PREMIUM LOGIC 
function initRecyclingCenter() {
  // Filter Pills Logic
  const pills = document.querySelectorAll('.filter-pill');
  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const type = pill.innerText.toLowerCase();
      const cards = document.querySelectorAll('.center-card-premium');

      cards.forEach(card => {
        if (type === 'all centers') {
          card.style.display = '';
        } else if (type === 'pickup available') {
          card.style.display = card.querySelector('.cc-badge-premium').innerText.toLowerCase().includes('pickup') ? '' : 'none';
        } else if (type === 'drop-off only') {
          card.style.display = card.querySelector('.cc-badge-premium').innerText.toLowerCase().includes('drop-off') ? '' : 'none';
        } else if (type === '24/7') {
          card.style.display = card.querySelector('.cc-badge-premium').innerText.toLowerCase().includes('24/7') ? '' : 'none';
        }
      });

      showNotification(`Filtering by: ${pill.innerText}`, "success");
    });
  });

  // Search Logic
  const rcSearchInput = document.querySelector('.rc-search-pill input');
  const rcSearchBtn = document.querySelector('.btn-search');

  // Function to calculate distance using Haversine formula
  function getDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Radius of the Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  }

  const performSearch = () => {
    const query = rcSearchInput.value.toLowerCase().trim();
    if (!query) return;

    const cards = Array.from(document.querySelectorAll('.center-card-premium'));
    let count = 0;
    cards.forEach(card => {
      const keywords = card.dataset.keywords ? card.dataset.keywords.toLowerCase() : '';
      const title = card.querySelector('h3').innerText.toLowerCase();
      const address = card.querySelector('.cc-address-box p').innerText.toLowerCase();
      const match = keywords.includes(query) || title.includes(query) || address.includes(query);
      card.style.display = match ? '' : 'none';
      if (match) count++;
    });

    if (count === 0) {
      // Show Aswan as nearest center
      cards.forEach(card => {
        if (card.dataset.keywords.includes('أسوان') || card.dataset.keywords.includes('Aswan')) {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });
      // Focus map on Aswan
      if (map) {
        map.setView([24.0889, 32.8998], 12);
      }
      document.querySelector('.count-badge').innerText = `لم نجد "${query}"، إليك أقرب المراكز`;
      showNotification(`لم نجد المكان المطلوب، إليك أقرب المراكز بناءً على موقعك`, "info");
    } else {
      // Focus map on first visible center
      const firstVisibleCard = cards.find(card => card.style.display !== 'none');
      if (firstVisibleCard && map) {
        const lat = parseFloat(firstVisibleCard.dataset.lat);
        const lng = parseFloat(firstVisibleCard.dataset.lng);
        map.setView([lat, lng], 12);
      }
      document.querySelector('.count-badge').innerText = `${count} centers found`;
      showNotification(`لم نجد المكان المطلوب، إليك أقرب المراكز بناءً على موقعك`, "info");
    }
  };

  if (rcSearchBtn) rcSearchBtn.addEventListener('click', performSearch);
  if (rcSearchInput) {
    rcSearchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') performSearch();
    });
  }
}

//  SELL WIZARD LOGIC 
window.currentSellStep = 1;
window.nextSellStep = function (step) {
  // Don't auto-login user - let subscription modal handle this

  document.querySelectorAll('.wizard-view').forEach(el => el.classList.remove('active'));
  document.getElementById('sell-step-' + step).classList.add('active');

  const wSteps = document.querySelectorAll('.w-step');
  wSteps.forEach((st, idx) => {
    st.classList.remove('active', 'completed');
    if (idx + 1 < step) st.classList.add('completed');
    else if (idx + 1 === step) st.classList.add('active');
  });

  const fill = document.getElementById('progressFill');
  if (step === 1) fill.style.width = '0%';
  if (step === 2) fill.style.width = '50%';
  if (step === 3) {
    fill.style.width = '100%';
    const priceEl = document.getElementById('animatedPrice');
    if (priceEl) {
      priceEl.innerText = '0 EGP';
      const targetPrice = 2500;
      let startPrice = 0;
      const duration = 1200;
      const interval = 30;
      const stepValue = Math.max(1, Math.floor(targetPrice / (duration / interval)));
      const timer = setInterval(() => {
        startPrice += stepValue;
        if (startPrice >= targetPrice) {
          startPrice = targetPrice;
          clearInterval(timer);
        }
        priceEl.innerText = startPrice.toLocaleString() + ' EGP';
      }, interval);
    }
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// startWizardScan removed — AI scan UI no longer used in sell wizard
window.startWizardScan = function () { /* removed */ };
if (false) {
  const scanner = null; // dead code block start

  // Check if video element exists, if not create it
  let video = document.getElementById('scanVideo');
  if (!video) {
    video = document.createElement('video');
    video.id = 'scanVideo';
    video.autoplay = true;
    video.playsinline = true;
    video.style.width = '100%';
    video.style.height = '100%';
    video.style.objectFit = 'cover';
    video.style.position = 'absolute';
    video.style.top = '0';
    video.style.left = '0';
    video.style.zIndex = '1';
    scanner.appendChild(video);
  }

  scanner.classList.add('scanning');

  // Access REAL Camera
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      .then(stream => {
        video.srcObject = stream;

        setTimeout(() => {
          // Capture "Analysis"
          scanner.classList.remove('scanning');
          document.getElementById('w-detected').style.display = 'block';

          // Stop stream after "detection"
          stream.getTracks().forEach(track => track.stop());

          // Check subscription after successful scan
          setTimeout(() => {
            checkSubscriptionBeforeSell();
          }, 500);
        }, 3500);
      })
      .catch(err => {
        console.error("Camera Error:", err);
        // Fallback for demo
        setTimeout(() => {
          scanner.classList.remove('scanning');
          document.getElementById('w-detected').style.display = 'block';

          // Check subscription after successful scan
          setTimeout(() => {
            checkSubscriptionBeforeSell();
          }, 500);
        }, 2500);
      });
  }
}

//  SUBSCRIPTION MODAL FUNCTIONS 
window.checkSubscriptionBeforeSell = function () {
  // Always show subscription modal after scan for now
  const modal = document.getElementById('subscriptionModal');
  modal.classList.add('active');
}

window.closeSubscriptionModal = function () {
  const modal = document.getElementById('subscriptionModal');
  modal.classList.remove('active');
}

window.switchToSignUp = function () {
  closeSubscriptionModal();
  // Scroll to auth page and show signup form
  switchPage('auth-page');
  // Set focus on signup view
  setTimeout(() => {
    toggleAuthView('signup');
  }, 300);
}

window.switchToSignIn = function () {
  closeSubscriptionModal();
  // Switch to auth page and show signin form
  switchPage('auth-page');
  // Set focus on signin view
  setTimeout(() => {
    toggleAuthView('login');
  }, 300);
}

window.selectPlan = function (planType) {
  // Store selected plan in localStorage
  localStorage.setItem('selectedPlan', planType);

  const planLabel = {
    basic: 'Basic',
    pro: 'Pro',
    premium: 'Premium',
  }[planType] || 'Plan';

  const planPrice = {
    basic: '$5/mo',
    pro: '$10/mo',
    premium: '$20/mo',
  }[planType] || '';

  // Save to Firestore if user is logged in
  try {
    const { auth } = window.firebaseAuth || {};
    const { db, doc, setDoc } = window.firebaseFirestore || {};
    if (auth && db) {
      if (auth.currentUser) {
        setDoc(doc(db, 'users', auth.currentUser.uid), {
          subscription: {
            plan: planType,
            price: planPrice,
            status: 'ACTIVE',
            selectedAt: new Date().toISOString()
          }
        }, { merge: true }).catch(err => console.warn('Firestore write failed:', err));
      }
    }
  } catch (e) { console.error('Firebase error:', e); }

  // Show success notification and close modal — NO redirect
  showNotification(`✅ ${planLabel} plan selected (${planPrice})! You can now fill in your device details.`, 'success');
  closeSubscriptionModal();

  // Advance to device details step
  if (typeof nextSellStep === 'function') nextSellStep(2);
}

window.showNotification = function (message, type = 'info', duration = 5000) {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
        <div class="notification-content">
          <span class="notification-message">${message}</span>
          <button class="notification-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
      `;

  // Add to page
  document.body.appendChild(notification);

  // Auto remove after specified duration
  setTimeout(() => {
    if (notification.parentElement) {
      notification.remove();
    }
  }, duration);
}

window.previewImage = function (input, boxId) {
  const box = document.getElementById(boxId);
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function (e) {
      box.style.backgroundImage = `url(${e.target.result})`;
      box.classList.add('has-img');
    };
    reader.readAsDataURL(input.files[0]);
  }
}

window.selectCondition = function (btn) {
  document.querySelectorAll('.r-card').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// NEW ABOUT & CONTACT PAGE JAVASCRIPT

// Statistics Counter Animation
function animateStats() {
  const statNumbers = document.querySelectorAll('.stat-number');

  statNumbers.forEach(stat => {
    const target = parseInt(stat.getAttribute('data-target'));
    const duration = 2000; // 2 seconds
    const increment = target / (duration / 16); // 60fps
    let current = 0;

    const updateCounter = () => {
      current += increment;
      if (current < target) {
        stat.textContent = Math.floor(current).toLocaleString();
        requestAnimationFrame(updateCounter);
      } else {
        stat.textContent = target.toLocaleString();
        // Add % sign for recovery rate
        if (target === 95) {
          stat.textContent = target + '%';
        }
      }
    };

    updateCounter();
  });
}

// Contact Form Submission
window.submitContactForm = function (form) {
  const formData = new FormData(form);
  const data = Object.fromEntries(formData);

  // Show loading state
  const submitBtn = form.querySelector('.submit-btn');
  const originalText = submitBtn.innerHTML;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  submitBtn.disabled = true;

  // Simulate form submission
  setTimeout(() => {
    // Show success message
    showNotification('Message sent successfully! We\'ll get back to you within 24 hours.', 'success');

    // Reset form
    form.reset();

    // Reset button
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;

    // Log submission (in real app, send to server)
    console.log('Contact form submitted:', data);
  }, 1500);
};

// Notification System
// Notification system is handled by the global window.showNotification function


// Hero CTA Button Action
document.addEventListener('DOMContentLoaded', function () {
  // Initialize animations when about page becomes active
  const observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      if (mutation.target.id === 'about-contact' && mutation.target.classList.contains('active')) {
        // Start statistics animation
        setTimeout(animateStats, 500);

        // Add scroll reveal animations
        initScrollReveal();
      }
    });
  });

  const aboutPage = document.getElementById('about-contact');
  if (aboutPage) {
    observer.observe(aboutPage, {
      attributes: true,
      attributeFilter: ['class']
    });
  }

  // Hero CTA click handler
  const heroCta = document.querySelector('.hero-cta');
  if (heroCta) {
    heroCta.addEventListener('click', function () {
      // Scroll to contact form
      const contactForm = document.querySelector('.contact-form-card');
      if (contactForm) {
        contactForm.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }
    });
  }

  // Social media links
  const socialLinks = document.querySelectorAll('.social-link');
  socialLinks.forEach(link => {
    link.addEventListener('click', function (e) {
      // Removed e.preventDefault() to allow real links to work
      const platform = this.querySelector('i').className.split('-')[1];
      showNotification(`Opening ${platform.charAt(0).toUpperCase() + platform.slice(1)}...`, 'info');
    });
  });

  // Contact method clicks
  const contactItems = document.querySelectorAll('.contact-item');
  contactItems.forEach(item => {
    item.addEventListener('click', function () {
      const method = this.querySelector('h5').textContent;
      showNotification(`${method} feature coming soon!`, 'info');
    });
  });
});

// Scroll Reveal Animation
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.about-card, .feature-item, .team-member, .contact-item');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, index * 100); // Stagger animation
      }
    });
  }, { threshold: 0.1 });

  revealElements.forEach(element => {
    element.style.opacity = '0';
    element.style.transform = 'translateY(30px)';
    element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    revealObserver.observe(element);
  });
}

// Form field animations
document.addEventListener('DOMContentLoaded', function () {
  const formInputs = document.querySelectorAll('.contact-form input, .contact-form select, .contact-form textarea');

  formInputs.forEach(input => {
    // Add focus effects
    input.addEventListener('focus', function () {
      this.parentElement.classList.add('focused');
    });

    input.addEventListener('blur', function () {
      this.parentElement.classList.remove('focused');
      if (this.value) {
        this.parentElement.classList.add('filled');
      } else {
        this.parentElement.classList.remove('filled');
      }
    });

    // Check if field has value on load
    if (input.value) {
      this.parentElement.classList.add('filled');
    }
  });
});

// Add notification styles
const notificationStyles = `
      <style>
        .notification {
          position: fixed;
          top: 20px;
          right: 20px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.15);
          padding: 16px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          z-index: 10000;
          min-width: 300px;
          animation: slideIn 0.3s ease;
        }
        
        .notification-success {
          border-left: 4px solid var(--g-primary);
        }
        
        .notification-info {
          border-left: 4px solid var(--accent);
        }
        
        .notification-content {
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
        }
        
        .notification i {
          font-size: 1.2rem;
        }
        
        .notification-success i {
          color: var(--g-primary);
        }
        
        .notification-info i {
          color: var(--accent);
        }
        
        .notification-close {
          background: none;
          border: none;
          color: var(--muted);
          cursor: pointer;
          padding: 4px;
        }
        
        .notification-close:hover {
          color: var(--text);
        }
        
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        .form-group.focused label {
          color: var(--g-primary);
        }
        
        .form-group.filled input,
        .form-group.filled select,
        .form-group.filled textarea {
          border-color: var(--g-primary);
        }
      </style>
    `;

document.head.insertAdjacentHTML('beforeend', notificationStyles);

//  REAL FUNCTIONALITY: SUBMIT ORDER 
window.submitWizardOrder = function (type) {
  // Check for login/subscription before allowing order submission
  const isLoggedIn = localStorage.getItem('userLogged');
  if (!isLoggedIn) {
    const modal = document.getElementById('subscriptionModal');
    modal.classList.add('active');
    return;
  }

  const deviceType = document.getElementById('w-type').value;
  const brand = document.getElementById('w-brand').value;
  const model = document.getElementById('w-model').value;
  const condition = document.querySelector('.r-card.active .r-card-title').innerText;
  const priceText = document.getElementById('animatedPrice').innerText;

  const orderId = '#EL-' + Math.floor(1000 + Math.random() * 9000);
  const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  // Get user name from navbar or auth
  const userNameEl = document.querySelector('.nav-user-name');
  const currentUserName = userNameEl ? userNameEl.innerText : (localStorage.getItem('userName') || 'User');

  const newOrder = {
    id: orderId,
    user: currentUserName === 'User' ? 'Eco Warrior' : currentUserName,
    device: (brand.split(' ')[1] || brand) + " " + model,
    condition: condition,
    value: priceText,
    status: type === 'Accept' ? 'Processing' : 'Completed',
    date: date,
    timestamp: new Date().toISOString()
  };

  // Save to Firestore if logged in
  try {
    const { auth } = window.firebaseAuth || {};
    const { db, collection, addDoc, serverTimestamp } = window.firebaseFirestore || {};
    if (auth && db && auth.currentUser) {
      addDoc(collection(db, 'orders'), {
        ...newOrder,
        userId: auth.currentUser.uid,
        createdAt: serverTimestamp()
      }).catch(err => console.warn('Firestore order save failed:', err));
    }
  } catch (e) { console.error('Firebase order error:', e); }

  // Save to LocalStorage (as fallback/legacy)
  const existing = JSON.parse(localStorage.getItem('eloop_orders') || '[]');
  existing.unshift(newOrder);
  localStorage.setItem('eloop_orders', JSON.stringify(existing));

  // Update Admin Table UI
  renderAdminRequests();

  // Show Success Modal
  openModal('success-confirm', orderId);

  // Reset Wizard and Go to Profile
  setTimeout(() => {
    nextSellStep(1);
    // Clear inputs
    document.getElementById('w-model').value = "";

    // Auto navigate to profile to see the new request
    switchPage('user-profile');
  }, 2500);
}

//  USER PROFILE DYNAMIC LOGIC 
window.renderUserProfile = async function () {
  const list = document.getElementById('userSubmissionsList');
  if (!list) return;

  let orders = [];

  // Try fetching from Firestore
  try {
    const { auth } = window.firebaseAuth || {};
    const { db, collection, query, where, orderBy, getDocs } = window.firebaseFirestore || {};
      if (auth && db && auth.currentUser) {
        const q = query(collection(db, 'orders'), where('userId', '==', auth.currentUser.uid), orderBy('createdAt', 'desc'));
        const firestorePromise = getDocs(q);
        const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 1000));
        const querySnapshot = await Promise.race([firestorePromise, timeoutPromise]);
        querySnapshot.forEach((doc) => {
          orders.push(doc.data());
        });
      }
  } catch (e) {
    console.warn('Firestore fetch failed, using local storage:', e);
  }

  if (orders.length === 0) {
    orders = JSON.parse(localStorage.getItem('eloop_orders') || '[]');
  }

  list.innerHTML = '';
  let totalCO2 = 0;
  let totalPoints = 0;

  if (orders.length === 0) {
    list.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:20px; color:var(--muted);">No submissions found.</td></tr>';
    return;
  }

  orders.forEach(order => {
    totalCO2 += 3.5;
    totalPoints += 50;

    const row = document.createElement('tr');
    const status = order.status || 'Pending';
    const statusClass = status === 'Processing' ? 'st-processing' : (status === 'Completed' ? 'st-completed' : 'st-pending');
    const deviceName = order.device || `${order.brand || ''} ${order.model || 'Device'}`;
    const date = order.date || (order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Recent');
    const value = order.value || (order.estimatedPrice ? `EGP ${order.estimatedPrice.toLocaleString()}` : 'EGP 0');

    row.innerHTML = `
            <td style="font-weight:700;">${deviceName}</td>
            <td style="color:var(--muted); font-size:0.8rem;">${date}</td>
            <td style="font-weight:800; color:var(--g-dark);">${value}</td>
            <td><span class="status-tag ${statusClass}">${status}</span></td>
        `;
    list.appendChild(row);
  });

  document.getElementById('prof-co2').innerText = totalCO2.toFixed(1);
  document.getElementById('prof-points').innerText = totalPoints;
  document.getElementById('prof-trees').innerText = (totalCO2 / 21.0).toFixed(1);

  if (orders.length >= 5) document.getElementById('badge-warrior').classList.add('unlocked');
  if (totalCO2 >= 100) document.getElementById('badge-guardian').classList.add('unlocked');
}

//  ADMIN DATA SYNC 
window.renderAdminRequests = async function () {
  const tbody = document.getElementById('adminRequestsBody');
  if (!tbody) return;

  let orders = [];

  // Try fetching from Firestore
  try {
    const { db, collection, query, orderBy, getDocs } = window.firebaseFirestore || {};
    if (db) {
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      const firestorePromise = getDocs(q);
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 1000));
      const querySnapshot = await Promise.race([firestorePromise, timeoutPromise]);
      querySnapshot.forEach((doc) => {
        orders.push(doc.data());
      });
    }
  } catch (e) {
    console.warn('Firestore admin fetch failed:', e);
    orders = JSON.parse(localStorage.getItem('eloop_orders') || '[]');
  }

  if (orders.length === 0) {
    orders = JSON.parse(localStorage.getItem('eloop_orders') || '[]');
  }

  // Clear and render all for admin
  tbody.innerHTML = '';

  orders.forEach(order => {
    const row = document.createElement('tr');
    const statusClass = order.status === 'Processing' ? 'sp-processing' : 'sp-completed';
    row.innerHTML = `
              <td><span class="req-id">${order.id}</span></td>
              <td>
                <div class="user-cell">
                  <div class="user-av">${(order.user || 'U').split(' ').map(n => n[0]).join('')}</div>
                  <div>
                    <div class="user-uname">${order.user}</div>
                    <div class="user-email">${(order.user || '').toLowerCase().replace(' ', '')}@gmail.com</div>
                  </div>
                </div>
              </td>
              <td>${order.device}</td>
              <td>${order.condition}</td>
              <td><span class="val-chip">${order.value}</span></td>
              <td><span class="status-pill ${statusClass}">${order.status}</span></td>
              <td>${order.date}</td>
        `;
    tbody.appendChild(row);
  });
}

// Initial load
document.addEventListener('DOMContentLoaded', () => {
  renderAdminRequests();

  // Fallback for file:// environments where module script fails
  if (localStorage.getItem('userLogged') === 'true') {
    const wrappers = document.querySelectorAll('.user-auth-wrapper');
    const email = localStorage.getItem('userEmail') || 'User';
    const displayName = email.split('@')[0];

    wrappers.forEach(wrapper => {
      wrapper.innerHTML = window.getUserProfileDropdownHTML ? window.getUserProfileDropdownHTML(displayName) : '';
    });
  }

  // Initialize components
  setLanguage(currentLang);
  initRecyclingCenter();
  initScrollReveal();
  initFormAnimations();

  // Routing is now handled by the splash screen script for a smoother transition
});

// Handle browser back/forward buttons
window.addEventListener('hashchange', () => {
  const hash = window.location.hash.replace('#', '');
  const validPages = ['landing', 'sell-device', 'user-profile', 'recycling-center', 'about-contact', 'admin', 'auth-page'];
  if (hash && validPages.includes(hash)) {
    switchPage(hash);
  }
});

// Extend openModal for success
const originalOpenModal = window.openModal;
window.openModal = function (type, id = '') {
  if (type === 'success-confirm') {
    const modal = document.getElementById('genericModal');
    document.getElementById('modalTitle').innerText = 'Order Confirmed! 🎉';
    document.getElementById('modalBody').innerHTML = `
            <div style="text-align:center; padding: 20px;">
                <div style="font-size: 3rem; margin-bottom: 15px;">🚀</div>
                <h3 style="margin-bottom: 10px;">Request ${id} Received</h3>
                <p>Your request has been sent to our admin team. Check the Admin Dashboard to see it in real-time!</p>
                <button class="btn-cta-accent btn-wizard-green" style="margin-top: 20px; width: 100%;" onclick="closeModal()">Great!</button>
            </div>
          `;
    modal.classList.add('active');
    return;
  }
  originalOpenModal(type, id);
}

function renderGlobalFooter() {
  const footer = document.querySelector('.footer');
  if (!footer) return;

  footer.innerHTML = `
      <div class="footer-top">
        <div>
          <div class="footer-brand-logo">
            <div class="logo-icon" style="width:28px;height:28px;font-size:.9rem;">♻️</div> e-loop
          </div>
          <p class="footer-brand-desc" data-t="footerDesc">Egypt's first AI-powered e-waste management platform — connecting users with certified recycling companies for a greener tomorrow.</p>
          <div class="footer-social">
            <a href="https://www.facebook.com/share/17VopqeTha/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" class="soc-btn"><i class="fab fa-facebook-f"></i></a>
            <a href="https://x.com/eloop62735" target="_blank" rel="noopener noreferrer" class="soc-btn">𝕏</a>
            <a href="https://www.instagram.com/eloop.platform?igsh=MThiNTJta2doZXE3" target="_blank" rel="noopener noreferrer" class="soc-btn"><i class="fab fa-instagram"></i></a>
          </div>
        </div>
        <div class="footer-col">
          <h4 data-t="platform">Platform</h4>
          <ul>
            <li><a href="landing.html" data-t="howLabel">How It Works</a></li>
            <li><a href="sell-device.html" data-t="smartPricing">AI Pricing</a></li>
            <li><a href="recycling-center.html" data-t="recycling">Drop-off Map</a></li>
            <li><a href="landing.html" data-t="earnRewards">Rewards</a></li>
            <li><a href="device-tracking.html" data-t="orderTracking">Order Tracking</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4 data-t="company">Company</h4>
          <ul>
            <li><a href="about-contact.html" data-t="aboutEloop">About E-Loop</a></li>
            <li><a href="landing.html" data-t="ourPartners">Our Partners</a></li>
            <li><a href="landing.html" data-t="careers">Careers</a></li>
            <li><a href="landing.html" data-t="pressMedia">Press & Media</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4 data-t="support">Support</h4>
          <ul>
            <li><a href="about-contact.html" data-t="helpCenter">Help Center</a></li>
            <li><a href="about-contact.html" data-t="about">Contact Us</a></li>
            <li><a href="landing.html" data-t="privacyPolicy">Privacy Policy</a></li>
            <li><a href="landing.html" data-t="termsOfUse">Terms of Use</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; 2026 E-Loop</p>
        <p data-t="madeWith">Made with 💚 for a greener Egypt</p>
      </div>
  `;

  if (typeof setLanguage === 'function') {
    setLanguage(localStorage.getItem('language') || 'ar');
  }
}

// Intercept original routing to inject footer
const originalPerformRouting = window.performInitialRouting;
window.performInitialRouting = function () {
  renderGlobalFooter();
  if (typeof originalPerformRouting === 'function') originalPerformRouting();
};

document.addEventListener('DOMContentLoaded', () => {
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      once: true,
      offset: 50
    });
  }
});
