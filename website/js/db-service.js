// db-service.js - Unified Database & Storage Service for E-Loop with 100% Offline/Local Presentation Fallback
(function () {
    window.dbService = {
        initialized: false,

        // Helper: Get currently logged-in user
        getCurrentUser: function () {
            if (window.firebaseAuth && window.firebaseAuth.auth) {
                return window.firebaseAuth.auth.currentUser;
            }
            // Mock auth for local fallback
            const localUser = localStorage.getItem('e_loop_local_user');
            return localUser ? JSON.parse(localUser) : null;
        },

        // Helper: Ensure user exists in database and has points set up
        initUserInDb: async function (userId, email, name) {
            const defaultUserObj = {
                userId: userId,
                email: email || '',
                name: name || 'Green User',
                totalPoints: 250, // Welcome points
                createdAt: new Date().toISOString()
            };

            if (window.firebaseFirestore && window.firebaseFirestore.db) {
                try {
                    const db = window.firebaseFirestore.db;
                    const docRef = window.firebaseFirestore.doc(db, "users", userId);
                    const docSnap = await window.firebaseFirestore.getDoc(docRef);

                    if (!docSnap.exists) {
                        await window.firebaseFirestore.setDoc(docRef, defaultUserObj);
                        console.log("DB Service: Initialized user in Firestore:", userId);
                    }
                    return;
                } catch (e) {
                    console.warn("DB Service: Failed to init user in Firestore, falling back to LocalStorage.", e);
                }
            }

            // LocalStorage Fallback
            let users = JSON.parse(localStorage.getItem('e_loop_local_users') || '{}');
            if (!users[userId]) {
                users[userId] = defaultUserObj;
                localStorage.setItem('e_loop_local_users', JSON.stringify(users));
                console.log("DB Service: Initialized user in LocalStorage:", userId);
            }
        },

        // 1. Fetch User Points and Info
        getUserPoints: async function (userId) {
            if (!userId) return 0;

            if (window.firebaseFirestore && window.firebaseFirestore.db) {
                try {
                    const db = window.firebaseFirestore.db;
                    const docRef = window.firebaseFirestore.doc(db, "users", userId);
                    const docSnap = await window.firebaseFirestore.getDoc(docRef);
                    if (docSnap.exists) {
                        return docSnap.data().totalPoints || 0;
                    }
                } catch (e) {
                    console.warn("DB Service: Error fetching points from Firestore, checking localStorage.", e);
                }
            }

            // LocalStorage Fallback
            const users = JSON.parse(localStorage.getItem('e_loop_local_users') || '{}');
            return users[userId] ? (users[userId].totalPoints || 0) : 0;
        },

        // 2. Add or Subtract User Points
        updateUserPoints: async function (userId, pointsChange) {
            if (!userId) return false;

            if (window.firebaseFirestore && window.firebaseFirestore.db) {
                try {
                    const db = window.firebaseFirestore.db;
                    const docRef = window.firebaseFirestore.doc(db, "users", userId);
                    await window.firebaseFirestore.updateDoc(docRef, {
                        totalPoints: window.firebaseFirestore.increment(pointsChange)
                    });
                    console.log(`DB Service: Points updated in Firestore for ${userId}: ${pointsChange}`);

                    // Keep localStorage in sync
                    const users = JSON.parse(localStorage.getItem('e_loop_local_users') || '{}');
                    if (users[userId]) {
                        users[userId].totalPoints = (users[userId].totalPoints || 0) + pointsChange;
                        localStorage.setItem('e_loop_local_users', JSON.stringify(users));
                    }
                    return true;
                } catch (e) {
                    console.warn("DB Service: Points update failed in Firestore, falling back to LocalStorage.", e);
                }
            }

            // LocalStorage Fallback
            const users = JSON.parse(localStorage.getItem('e_loop_local_users') || '{}');
            if (users[userId]) {
                users[userId].totalPoints = (users[userId].totalPoints || 0) + pointsChange;
                localStorage.setItem('e_loop_local_users', JSON.stringify(users));
                console.log(`DB Service: Points updated in LocalStorage for ${userId}: ${pointsChange}`);
                return true;
            }
            return false;
        },

        // 3. Save Device Scan to Database
        saveDeviceScan: async function (userId, scanDetails) {
            const scanId = "scan_" + Date.now();
            const deviceRecord = {
                id: scanId,
                userId: userId || 'anonymous',
                brand: scanDetails.brand || 'Unknown',
                model: scanDetails.model || 'Unknown',
                category: scanDetails.category || 'Smartphone',
                condition: scanDetails.condition || 'Good',
                price: parseFloat(scanDetails.price || 0),
                pointsAwarded: parseInt(scanDetails.pointsAwarded || 100),
                status: 'Scanned', // Scanned -> Listed -> Sold -> Recycled
                trackingLocation: 'Cairo sorting facility',
                listedDate: new Date().toISOString().split('T')[0],
                lastUpdate: new Date().toLocaleDateString(),
                frontImage: scanDetails.frontImage || null,
                backImage: scanDetails.backImage || null,
                extraImages: scanDetails.extraImages || []
            };

            // Save to Firestore
            if (window.firebaseFirestore && window.firebaseFirestore.db) {
                try {
                    const db = window.firebaseFirestore.db;
                    const docRef = window.firebaseFirestore.doc(db, "devices", scanId);
                    await window.firebaseFirestore.setDoc(docRef, deviceRecord);
                    console.log("DB Service: Device scan saved to Firestore:", scanId);

                    // If logged in, award points
                    if (userId && userId !== 'anonymous') {
                        await this.updateUserPoints(userId, deviceRecord.pointsAwarded);
                    }
                } catch (e) {
                    console.warn("DB Service: Failed to save scan to Firestore, checking localStorage.", e);
                }
            }

            // LocalStorage Fallback (always save locally too for smooth local display)
            let localScans = JSON.parse(localStorage.getItem('e_loop_local_scans') || '[]');
            localScans.unshift(deviceRecord);
            localStorage.setItem('e_loop_local_scans', JSON.stringify(localScans));

            // Sync offline user points locally if offline
            if ((!window.firebaseFirestore || !window.firebaseFirestore.db) && userId && userId !== 'anonymous') {
                const users = JSON.parse(localStorage.getItem('e_loop_local_users') || '{}');
                if (users[userId]) {
                    users[userId].totalPoints = (users[userId].totalPoints || 0) + deviceRecord.pointsAwarded;
                    localStorage.setItem('e_loop_local_users', JSON.stringify(users));
                }
            }

            return deviceRecord;
        },

        // 4. Fetch User's Scans/Devices
        getUserScans: async function (userId) {
            if (!userId) return [];

            if (window.firebaseFirestore && window.firebaseFirestore.db) {
                try {
                    const db = window.firebaseFirestore.db;
                    const col = window.firebaseFirestore.collection(db, "devices");
                    const q = window.firebaseFirestore.query(col, window.firebaseFirestore.where("userId", "==", userId));
                    const querySnapshot = await window.firebaseFirestore.getDocs(q);

                    let devices = [];
                    querySnapshot.forEach(doc => {
                        devices.push(doc.data());
                    });
                    if (devices.length > 0) {
                        return devices;
                    }
                } catch (e) {
                    console.warn("DB Service: Failed to fetch scans from Firestore, falling back to LocalStorage.", e);
                }
            }

            // LocalStorage Fallback
            const localScans = JSON.parse(localStorage.getItem('e_loop_local_scans') || '[]');
            return localScans.filter(s => s.userId === userId);
        },

        // 5. Get All Devices (For Admin & Companies)
        getAllDevices: async function () {
            if (window.firebaseFirestore && window.firebaseFirestore.db) {
                try {
                    const db = window.firebaseFirestore.db;
                    const col = window.firebaseFirestore.collection(db, "devices");
                    const querySnapshot = await window.firebaseFirestore.getDocs(col);

                    let devices = [];
                    querySnapshot.forEach(doc => {
                        devices.push(doc.data());
                    });
                    if (devices.length > 0) return devices;
                } catch (e) {
                    console.warn("DB Service: Failed to fetch all devices from Firestore, checking localStorage.", e);
                }
            }

            // LocalStorage Fallback
            return JSON.parse(localStorage.getItem('e_loop_local_scans') || '[]');
        },

        // 6. Redeem Reward Function
        redeemReward: async function (userId, rewardDetails) {
            if (!userId) return { success: false, message: 'Please login first!' };

            const cost = parseInt(rewardDetails.points || 0);
            const userPoints = await this.getUserPoints(userId);

            if (userPoints < cost) {
                return { success: false, message: 'Insufficient points!' };
            }

            // Deduct Points
            const deducted = await this.updateUserPoints(userId, -cost);
            if (!deducted) return { success: false, message: 'Failed to deduct points.' };

            const redeemId = "red_" + Date.now();
            const promoCode = "ELOOP-" + Math.random().toString(36).substr(2, 6).toUpperCase();

            const logRecord = {
                id: redeemId,
                userId: userId,
                rewardTitle: rewardDetails.title || 'Reward Voucher',
                pointsSpent: cost,
                promoCode: promoCode,
                redeemDate: new Date().toISOString().split('T')[0]
            };

            // Save redemption log
            if (window.firebaseFirestore && window.firebaseFirestore.db) {
                try {
                    const db = window.firebaseFirestore.db;
                    const docRef = window.firebaseFirestore.doc(db, "redemptions", redeemId);
                    await window.firebaseFirestore.setDoc(docRef, logRecord);
                } catch (e) {
                    console.warn("DB Service: Failed to save redemption log to Firestore.", e);
                }
            }

            // LocalStorage
            let localLogs = JSON.parse(localStorage.getItem('e_loop_local_redemptions') || '[]');
            localLogs.unshift(logRecord);
            localStorage.setItem('e_loop_local_redemptions', JSON.stringify(localLogs));

            return { success: true, promoCode: promoCode, pointsRemaining: userPoints - cost };
        },

        // 7. Get user redemption logs
        getRedeemLogs: async function (userId) {
            if (!userId) return [];

            if (window.firebaseFirestore && window.firebaseFirestore.db) {
                try {
                    const db = window.firebaseFirestore.db;
                    const col = window.firebaseFirestore.collection(db, "redemptions");
                    const q = window.firebaseFirestore.query(col, window.firebaseFirestore.where("userId", "==", userId));
                    const querySnapshot = await window.firebaseFirestore.getDocs(q);

                    let logs = [];
                    querySnapshot.forEach(doc => {
                        logs.push(doc.data());
                    });
                    if (logs.length > 0) return logs;
                } catch (e) {
                    console.warn("DB Service: Failed to fetch redemptions from Firestore, checking localStorage.", e);
                }
            }

            // LocalStorage Fallback
            const localLogs = JSON.parse(localStorage.getItem('e_loop_local_redemptions') || '[]');
            return localLogs.filter(l => l.userId === userId);
        },

        // 8. Update Device Status (e.g. Scanned -> Sold -> Recycled)
        updateDeviceStatus: async function (deviceId, newStatus, companyId) {
            const updateObj = {
                status: newStatus,
                trackingLocation: newStatus === 'Sold' ? 'Transporting to center' : (newStatus === 'Recycled' ? 'Recycling Complete' : 'Cairo sorting facility'),
                lastUpdate: new Date().toLocaleDateString()
            };
            if (companyId) updateObj.companyId = companyId;

            if (window.firebaseFirestore && window.firebaseFirestore.db) {
                try {
                    const db = window.firebaseFirestore.db;
                    const docRef = window.firebaseFirestore.doc(db, "devices", deviceId);
                    await window.firebaseFirestore.updateDoc(docRef, updateObj);
                } catch (e) {
                    console.warn("DB Service: Failed to update status in Firestore.", e);
                }
            }

            // LocalStorage sync
            let localScans = JSON.parse(localStorage.getItem('e_loop_local_scans') || '[]');
            localScans = localScans.map(s => {
                if (s.id === deviceId) {
                    return { ...s, ...updateObj };
                }
                return s;
            });
            localStorage.setItem('e_loop_local_scans', JSON.stringify(localScans));
            return true;
        }
    };

    // Auto setup listener to link with dynamic Firebase Auth loaded in workspace
    function setupAuthListener() {
        if (window.firebaseAuth && window.firebaseAuth.auth) {
            window.firebaseAuth.auth.onAuthStateChanged(async (user) => {
                if (user) {
                    console.log("DB Service: Auth state changed. Active user:", user.email);
                    // Fetch or init user record in DB
                    await window.dbService.initUserInDb(user.uid, user.email, user.displayName);
                }
            });
        } else {
            setTimeout(setupAuthListener, 100);
        }
    }

    setupAuthListener();
})();
if (user) {
    console.log("DB Service: Auth state changed. Active user:", user.email);
    // Fetch or init user record in DB
    await window.dbService.initUserInDb(user.uid, user.email, user.displayName);
}
            });
        } else {
    setTimeout(setupAuthListener, 100);
}
    }

setupAuthListener();
}) ();
    }

setupAuthListener();
}) ();
