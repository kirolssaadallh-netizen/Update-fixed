// ============================================
// CRITICAL FIXES FOR ADMIN USER & LOGIN
// ============================================
// Replace these functions in your script-UPGRADED.js

// ====================================
// FIX 1: ensureDefaultData() Function
// ====================================
// Location: Find ensureDefaultData() function (around line 145)
// REPLACE ENTIRE FUNCTION with this:

function ensureDefaultData() {
    // CRITICAL: Check if users array is empty or invalid
    const usersInvalid = !stores.users || !Array.isArray(stores.users) || stores.users.length === 0;
    
    if (usersInvalid) {
        console.log('🔧 Creating default admin user...');
        stores.users = [{
            id: 1,
            username: 'admin',
            password: '123',  // CHANGED FROM '1234' TO '123'
            role: 'admin',
            fullname: 'المدير',
            permissions: ['*']
        }];
        console.log('✅ Default admin created: admin/123');
    }
    
    if (stores.devices.length === 0) {
        console.log('🔧 Creating 20 devices...');
        for (let i = 1; i <= 20; i++) {
            stores.devices.push({ 
                id: i, 
                name: `PS${i}`, 
                status: 'available',
                invoiceId: null,
                activeSession: null
            });
        }
        console.log('✅ 20 devices created');
    }
    
    if (stores.games.length === 0) {
        console.log('🔧 Creating default games...');
        stores.games = [
            { 
                id: 1, 
                name: 'مالتي', 
                singlePricePerHour: 20, 
                multiPricePerHour: 30, 
                icon: '👥', 
                type: 'multi', 
                isDefault: true 
            },
            { 
                id: 2, 
                name: 'فردي', 
                singlePricePerHour: 20, 
                multiPricePerHour: 30, 
                icon: '🎮', 
                type: 'single', 
                isDefault: true 
            },
            { 
                id: 3, 
                name: 'بينج بونج', 
                singlePricePerHour: 10, 
                multiPricePerHour: 15, 
                icon: '🏓', 
                type: 'other' 
            },
            { 
                id: 4, 
                name: 'بلياردو', 
                singlePricePerHour: 20, 
                multiPricePerHour: 25, 
                icon: '🎱', 
                type: 'other' 
            }
        ];
        console.log('✅ Default games created');
    }
    
    // Ensure all games have dual pricing (for migration from old data)
    stores.games.forEach(game => {
        if (!game.singlePricePerHour) game.singlePricePerHour = game.price || 20;
        if (!game.multiPricePerHour) game.multiPricePerHour = game.price || 30;
    });
    
    if (!stores.invoices) {
        stores.invoices = [];
    }
    
    console.log('✅ Default data ensured');
}

// ====================================
// FIX 2: init() Function
// ====================================
// Location: Find init() function (around line 280)
// REPLACE ENTIRE FUNCTION with this:

function init() {
    console.log('🚀 Initializing PlayStation Cafe POS...');
    
    // Load data from LocalStorage
    loadStores();
    
    // Ensure default data exists (creates admin if needed)
    ensureDefaultData();
    
    // CRITICAL: Save stores after ensuring defaults
    // This persists the admin user to LocalStorage
    saveStores();
    console.log('💾 Initial data saved to LocalStorage');
    
    // Setup event listeners
    setupEventListeners();
    
    // Check if user is already logged in
    checkLogin();
    
    // Restore any active timers
    restoreTimers();
    
    console.log('✅ Initialization complete!');
}

// ====================================
// FIX 3: handleLogin() Function
// ====================================
// Location: Find handleLogin() function (around line 600)
// REPLACE ENTIRE FUNCTION with this:

function handleLogin() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    
    console.log('🔐 Login attempt:', { username, password: '***' });
    console.log('📋 Available users:', stores.users.map(u => ({ 
        username: u.username, 
        role: u.role 
    })));
    
    if (!username || !password) {
        showToast('الرجاء إدخال اسم المستخدم وكلمة المرور', 'error');
        return;
    }
    
    // Find user with matching credentials
    const user = stores.users.find(u => 
        u.username === username && 
        u.password === password
    );
    
    if (user) {
        console.log('✅ Login successful:', user.username);
        
        // Set current user
        state.currentUser = user;
        
        // Save to LocalStorage for persistence
        localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
        
        // Hide login screen and show main app
        showMainApp();
        
        // Show welcome message
        showToast('مرحباً ' + user.username);
    } else {
        console.log('❌ Login failed: Invalid credentials');
        showToast('اسم المستخدم أو كلمة المرور غير صحيحة', 'error');
    }
}

// ====================================
// FIX 4: showToast() Function Enhancement
// ====================================
// Location: Find showToast() function (around line 2500)
// REPLACE with this IMPROVED version:

function showToast(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    
    // Create toast element if it doesn't exist
    let toast = document.getElementById('toast-container');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-container';
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            max-width: 400px;
        `;
        document.body.appendChild(toast);
    }
    
    // Create toast message
    const toastMsg = document.createElement('div');
    const bgColor = type === 'error' ? '#f44336' : 
                     type === 'warning' ? '#ff9800' : 
                     type === 'success' ? '#4caf50' : '#2196f3';
    
    toastMsg.style.cssText = `
        background: ${bgColor};
        color: white;
        padding: 15px 20px;
        margin-bottom: 10px;
        border-radius: 5px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease-out;
        direction: rtl;
        text-align: right;
    `;
    
    const icon = type === 'error' ? '❌' : 
                 type === 'warning' ? '⚠️' : 
                 type === 'success' ? '✅' : 'ℹ️';
    
    toastMsg.textContent = `${icon} ${message}`;
    toast.appendChild(toastMsg);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        toastMsg.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            if (toastMsg.parentElement) {
                toastMsg.remove();
            }
        }, 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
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
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ====================================
// FIX 5: checkLogin() Function
// ====================================
// Location: Find checkLogin() function (around line 250)
// REPLACE ENTIRE FUNCTION with this:

function checkLogin() {
    console.log('🔍 Checking login status...');
    
    const raw = localStorage.getItem(STORAGE_KEYS.currentUser);
    
    if (raw) {
        try {
            const user = JSON.parse(raw);
            console.log('👤 Found stored user:', user.username);
            
            // Verify user still exists in stores
            const stored = stores.users.find(u => 
                u.username === user.username && 
                u.password === user.password
            );
            
            if (stored) {
                console.log('✅ User verified, auto-login');
                state.currentUser = stored;
                showMainApp();
                return;
            } else {
                console.log('⚠️ Stored user not found in database, clearing...');
                localStorage.removeItem(STORAGE_KEYS.currentUser);
            }
        } catch (e) {
            console.log('❌ Error parsing stored user:', e);
            localStorage.removeItem(STORAGE_KEYS.currentUser);
        }
    }
    
    console.log('🔓 No valid session, showing login screen');
    showLoginScreen();
}

// ====================================
// FIX 6: showLoginScreen() Function
// ====================================
// Location: Find showLoginScreen() function
// REPLACE with this:

function showLoginScreen() {
    console.log('🔓 Showing login screen');
    
    const loginScreen = document.getElementById('login-screen');
    const mainApp = document.getElementById('main-app');
    
    if (loginScreen) {
        loginScreen.classList.remove('hidden');
        loginScreen.style.display = 'flex';
    }
    
    if (mainApp) {
        mainApp.style.display = 'none';
    }
    
    // Clear any existing values
    const usernameInput = document.getElementById('login-username');
    const passwordInput = document.getElementById('login-password');
    if (usernameInput) usernameInput.value = '';
    if (passwordInput) passwordInput.value = '';
    
    console.log('✅ Login screen displayed');
}

// ====================================
// FIX 7: showMainApp() Function
// ====================================
// Location: Find showMainApp() function
// REPLACE with this:

function showMainApp() {
    console.log('🏠 Showing main app');
    
    const loginScreen = document.getElementById('login-screen');
    const mainApp = document.getElementById('main-app');
    
    if (loginScreen) {
        loginScreen.classList.add('hidden');
        loginScreen.style.display = 'none';
    }
    
    if (mainApp) {
        mainApp.style.display = 'block';
    }
    
    console.log('📊 Rendering initial data...');
    
    // Render all components
    renderDevices();
    renderGames();
    renderProducts();
    renderInventory();
    renderUsers();
    
    // Update UI
    updateStats();
    updateReport();
    updateUserInfo();
    applyPermissions();
    startTimerEngine();
    updateSettings();
    
    console.log('✅ Main app displayed and initialized');
}

// ====================================
// USAGE INSTRUCTIONS
// ====================================
/*
1. Open your script-UPGRADED.js file

2. Find and REPLACE these 7 functions:
   - ensureDefaultData()
   - init()
   - handleLogin()
   - showToast()
   - checkLogin()
   - showLoginScreen()
   - showMainApp()

3. Save the file

4. Open index.html in browser

5. You should see console messages:
   - "🚀 Initializing..."
   - "🔧 Creating default admin..."
   - "✅ Default admin created: admin/123"
   - "💾 Initial data saved..."
   - "🔓 Showing login screen"

6. Login with:
   Username: admin
   Password: 123

7. You should see:
   - "🔐 Login attempt: admin"
   - "✅ Login successful: admin"
   - "🏠 Showing main app"
   - Welcome toast message

8. Refresh page - you should stay logged in (auto-login)
*/

// ====================================
// DEBUGGING TIPS
// ====================================
/*
If login still doesn't work:

1. Open Browser Console (F12)

2. Clear LocalStorage:
   localStorage.clear();
   location.reload();

3. Check users array:
   console.log(stores.users);

4. Should see:
   [{
     id: 1,
     username: "admin",
     password: "123",
     role: "admin",
     fullname: "المدير",
     permissions: ["*"]
   }]

5. Test login manually:
   const user = stores.users.find(u => u.username === 'admin' && u.password === '123');
   console.log(user); // Should show the user object

6. If user is null, run:
   ensureDefaultData();
   saveStores();
   location.reload();
*/
