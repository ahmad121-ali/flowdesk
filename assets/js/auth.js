/**
 * Authentication handling (Supports Laravel API + Quick Demo Mock)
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

function loginAs(userId) {
  FDState.switchUser(userId);
  const user = FDState.getCurrentUser();
  window.location.href = getRedirectUrlForRole(user?.role);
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
    if (FDApi.isUsingBackend()) {
      const res = await FDApi.auth.login(email, password);
      FDToast.success('Login Successful', `Welcome back, ${res.user?.name || 'User'}!`);
      const targetRole = res.user?.role || 'member';
      setTimeout(() => {
        window.location.href = getRedirectUrlForRole(targetRole);
      }, 700);
    } else {
      // Demo fallback: check if user exists in mock state
      const users = (FDState.getUsers ? FDState.getUsers() : []) || [];
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (user) {
        FDState.switchUser(user.id);
        FDToast.success('Demo Login Successful', `Welcome back, ${user.name}!`);
        setTimeout(() => {
          window.location.href = getRedirectUrlForRole(user.role);
        }, 700);
      } else {
        FDToast.error('Account Not Found', 'No mock account matches this email. Try quick demo buttons below.');
      }
    }
  } catch (err) {
    FDToast.error('Authentication Failed', err.message || 'Invalid credentials.');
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

  if (!name || !email) {
    return FDToast.error('Validation Error', 'Please provide your name and email address.');
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Creating Account...';
  }

  try {
    if (FDApi.isUsingBackend()) {
      const res = await FDApi.auth.register({
        name,
        email,
        password,
        role,
        department: dept,
      });
      FDToast.success('Account Created', `Welcome to FlowDesk, ${name}!`);
      setTimeout(() => {
        window.location.href = getRedirectUrlForRole(role);
      }, 1000);
    } else {
      // Mock register
      const initials = name
        .split(' ')
        .map((e) => e[0])
        .join('')
        .substring(0, 2)
        .toUpperCase() || 'U';
      const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6'];
      const color = colors[Math.floor(Math.random() * colors.length)];

      const newUser = {
        name,
        email,
        role,
        department: dept,
        avatar: initials,
        avatarColor: color,
        status: 'active',
        joined: new Date().toISOString().split('T')[0],
      };

      const created = FDState.addUser(newUser);
      FDState.switchUser(created.id);
      FDToast.success('Account Created', `Welcome to FlowDesk, ${name}!`);
      setTimeout(() => {
        window.location.href = getRedirectUrlForRole(role);
      }, 1000);
    }
  } catch (err) {
    FDToast.error('Registration Failed', err.message || 'Could not register account.');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="bi bi-person-plus-fill me-1"></i> Register & Enter Dashboard';
    }
  }
}
