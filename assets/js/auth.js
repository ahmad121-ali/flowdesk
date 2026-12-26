/**
 * Authentication handling for Laravel API
 */

function getRedirectUrlForRole(role) {
  const routes = {
    teacher: 'admin/dashboard.html',
    admin: 'admin/dashboard.html',
    leader: 'leader/dashboard.html',
    member: 'member/dashboard.html',
  };
  return routes[role] || 'member/dashboard.html';
}

async function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('login-email')?.value.trim();
  const password = document.getElementById('login-password')?.value;
  const submitBtn = document.getElementById('btn-login-submit');

  if (!email || !password) {
    return FDToast.error('Validation Error', 'Please enter your email and password.');
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Signing In...';
  }

  try {
    const res = await FDApi.auth.login(email, password);
    const user = res.user || FDApi.getStoredUser();
    
    // Clear any stale cached state and sync current session
    localStorage.removeItem('flowdesk_state_v1');
    if (user && typeof FDState !== 'undefined') {
      FDState.setCurrentUser(user);
    }

    FDToast.success('Login Successful', `Welcome back, ${user?.name || 'User'}!`);
    const targetRole = user?.role || 'member';
    setTimeout(() => {
      window.location.href = getRedirectUrlForRole(targetRole);
    }, 700);
  } catch (err) {
    FDToast.error('Authentication Failed', err.message || 'Invalid email or password.');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="bi bi-box-arrow-in-right me-1"></i> Sign In';
    }
  }
}

async function handleRegister(event) {
  event.preventDefault();
  const name = document.getElementById('reg-name')?.value.trim();
  const email = document.getElementById('reg-email')?.value.trim();
  const password = document.getElementById('reg-password')?.value;
  const role = document.getElementById('reg-role')?.value || 'member';
  const dept = document.getElementById('reg-dept')?.value.trim() || 'Computer Science';
  const submitBtn = document.getElementById('btn-register-submit');

  if (!name || !email || !password) {
    return FDToast.error('Validation Error', 'Please fill in all required fields.');
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Creating Account...';
  }

  try {
    const res = await FDApi.auth.register({
      name,
      email,
      password,
      role,
      department: dept,
    });
    const user = res.user || FDApi.getStoredUser();
    localStorage.removeItem('flowdesk_state_v1');
    if (user && typeof FDState !== 'undefined') {
      FDState.setCurrentUser(user);
    }
    FDToast.success('Account Created', `Welcome to FlowDesk, ${name}!`);
    setTimeout(() => {
      window.location.href = getRedirectUrlForRole(role);
    }, 900);
  } catch (err) {
    FDToast.error('Registration Failed', err.message || 'Could not register account.');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="bi bi-person-plus-fill me-1"></i> Register & Enter Dashboard';
    }
  }
}

async function handleLogout() {
  try {
    await FDApi.auth.logout();
  } catch (e) {
    console.warn(e);
  }
  localStorage.removeItem('flowdesk_state_v1');
  localStorage.removeItem('flowdesk_workspace_code');
  const isSub = window.location.pathname.includes('/admin/') || window.location.pathname.includes('/leader/') || window.location.pathname.includes('/member/') || window.location.pathname.includes('/shared/');
  window.location.href = (isSub ? '../' : '') + 'login.html';
}
