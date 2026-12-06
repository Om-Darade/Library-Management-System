// components.js — shared UI components for the Library Management System

// ── LOGOUT ──
function doLogout() {
  sessionStorage.clear();
  localStorage.clear();
  window.location.href = 'login.html';
}


// ── SIDEBAR HTML ──
function getSidebar(activePage = '') {
  const links = [
    { href: 'index.html', icon: '📊', label: 'Dashboard', id: 'dashboard' },
  ];

  const navItems = [
    {
      icon: '📚', label: 'Books Management', id: 'books', children: [
        { href: 'addnew-book.html', icon: '➕', label: 'Add New Book' },
        { href: 'manage-book.html', icon: '📋', label: 'Manage Books' },
      ]
    },
    {
      icon: '🎓', label: 'Student Management', id: 'students', children: [
        { href: 'addstudent.html', icon: '➕', label: 'Add Student' },
        { href: 'managestudent.html', icon: '📋', label: 'Manage Students' },
      ]
    },
    {
      icon: '🔖', label: 'Books Loan', id: 'loan', children: [
        { href: 'new-loan.html', icon: '➕', label: 'New Loan' },
        { href: 'manage-loans.html', icon: '📋', label: 'Manage Loans' },
      ]
    },
    {
      icon: '₹', label: 'Subscription', id: 'subscription', children: [
        { href: 'subscription-plans.html', icon: '📋', label: 'Plans' },
        { href: 'purchase-history.html', icon: '🕐', label: 'Purchase History' },
      ]
    },
  ];

  let html = `
  <div id="sidebar-overlay" class="sidebar-overlay" onclick="closeSidebar()"></div>
  <aside id="sidebar" class="sidebar">
    <div class="sidebar-inner">
      <div class="sidebar-section">Core</div>
      <a href="index.html" class="nav-link-item ${activePage === 'dashboard' ? 'active' : ''}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
        Dashboard
      </a>
      <hr class="sidebar-divider">
      <div class="sidebar-section">Inventory</div>`;

  navItems.slice(0, 2).forEach(item => {
    const isActive = item.children.some(c => c.href === activePage + '.html' || window?.location?.pathname?.includes(item.id));
    html += `
      <button class="nav-link-item ${isActive ? 'expanded' : ''}" onclick="toggleSub('${item.id}')">
        <span>${item.icon}</span>
        ${item.label}
        <svg class="chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      <div class="sub-nav ${isActive ? 'open' : ''}" id="sub-${item.id}">
        ${item.children.map(c => `<a href="${c.href}">${c.icon} ${c.label}</a>`).join('')}
      </div>`;
  });

  html += `<hr class="sidebar-divider"><div class="sidebar-section">Business</div>`;

  navItems.slice(2).forEach(item => {
    html += `
      <button class="nav-link-item" onclick="toggleSub('${item.id}')">
        <span>${item.icon}</span>
        ${item.label}
        <svg class="chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      <div class="sub-nav" id="sub-${item.id}">
        ${item.children.map(c => `<a href="${c.href}">${c.icon} ${c.label}</a>`).join('')}
      </div>`;
  });

  html += `
      <hr class="sidebar-divider">
      <button class="nav-link-item" onclick="doLogout()" style="width:100%;text-align:left;background:none;border:none;cursor:pointer;color:var(--red, #ef4444)">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        Logout
      </button>
    </div>
  </aside>`;

  return html;
}

// ── TOPNAV HTML ──
function getTopNav(adminName = 'ADMIN') {
  return `
  <nav class="topnav">
    <button class="hamburger" onclick="toggleSidebar()" id="hamburger">
      <span></span><span></span><span></span>
    </button>
    <a href="index.html" class="brand" style = >LIBRARY <span>Management System</span></a>
    <div class="search-bar">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <input type="text" placeholder="Search books, students...">
    </div>
    <div class="nav-actions">
      <div class="avatar-btn" id="avatarBtn" tabindex="0">
        <div class="av">${adminName.charAt(0)}</div>
        <span class="name">Hi, ${adminName}</span>
        <div class="dropdown-menu-custom" id="avatarDropdown">
          
          <a href="changepassword.html">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            Change Password
          </a>
          <div class="divider"></div>
          <a href="#" onclick="doLogout();return false;" style="color:var(--red, #ef4444)">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Logout
          </a>
        </div>
      </div>
    </div>
  </nav>`;
}

// ── TOAST ──
function showToast(msg, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span class="toast-icon">${type === 'success' ? '✅' : '❌'}</span><span class="toast-msg">${msg}</span>`;
  container.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

// ── SIDEBAR TOGGLE ──
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebar-overlay').classList.toggle('open');
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('open');
}
function toggleSub(id) {
  const sub = document.getElementById('sub-' + id);
  const btn = sub.previousElementSibling;
  sub.classList.toggle('open');
  btn.classList.toggle('expanded');
}

// ── AVATAR DROPDOWN ──
document.addEventListener('click', (e) => {
  const btn = document.getElementById('avatarBtn');
  if (btn && !btn.contains(e.target)) btn.classList.remove('open');
});
window.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('avatarBtn');
  if (btn) btn.addEventListener('click', () => btn.classList.toggle('open'));
});