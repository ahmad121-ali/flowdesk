/**
 * FlowDesk Client State Management
 * Connects with Laravel API (FDApi) and stores synced session/entity caches
 */
const FDState = (() => {
  const STORAGE_KEY = "flowdesk_state_v1";

  function getEmptyState() {
    return {
      projects: [],
      tasks: [],
      users: [],
      teams: [],
      deliverables: [],
      files: [],
      notifications: [],
      activityLog: [],
      messages: [],
      auditLogs: [],
      invitations: [],
      currentUserId: null,
      currentRole: "member",
      theme: "light",
      sidebarCollapsed: false,
      prefs: {
        emailNotifs: true,
        taskReminders: true,
        weeklyDigest: false,
        compactView: false,
        language: "en",
      },
    };
  }

  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("[FlowDesk] Could not save state to localStorage:", e.message);
    }
  }

  let state = (() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : getEmptyState();
    } catch {
      return getEmptyState();
    }
  })();

  // Synchronize authenticated user from FDApi
  if (typeof FDApi !== "undefined") {
    const apiUser = FDApi.getStoredUser();
    if (apiUser) {
      state.currentUserId = apiUser.id;
      state.currentRole = apiUser.role || "member";
      if (!state.users.some((u) => u.id === apiUser.id)) {
        state.users.push(apiUser);
      }
    }
  }

  return {
    reset() {
      state = getEmptyState();
      save(state);
      window.location.reload();
    },

    // User & Session
    getCurrentUser() {
      const stored = (typeof FDApi !== "undefined" && FDApi.getStoredUser()) || null;
      if (stored) return stored;
      return state.users.find((u) => u.id === state.currentUserId) || {
        id: "guest",
        name: "Guest User",
        email: "",
        role: state.currentRole || "member",
        avatar: "U",
        avatarColor: "#6366f1",
      };
    },
    setCurrentUser(user) {
      if (!user) return;
      state.currentUserId = user.id;
      state.currentRole = user.role;
      const idx = state.users.findIndex((u) => u.id === user.id);
      if (idx !== -1) {
        state.users[idx] = { ...state.users[idx], ...user };
      } else {
        state.users.push(user);
      }
      save(state);
    },
    getCurrentRole: () => state.currentRole,
    switchUser(userId) {
      const u = state.users.find((user) => user.id === userId);
      if (u) {
        state.currentUserId = userId;
        state.currentRole = u.role;
        save(state);
      }
    },

    // Theme & Preferences
    getTheme: () => state.theme || "light",
    setTheme(theme) {
      state.theme = theme;
      save(state);
      document.documentElement.setAttribute("data-theme", theme);
    },
    toggleTheme() {
      const theme = state.theme === "light" ? "dark" : "light";
      this.setTheme(theme);
      return theme;
    },
    isSidebarCollapsed: () => !!state.sidebarCollapsed,
    setSidebarCollapsed(collapsed) {
      state.sidebarCollapsed = !!collapsed;
      save(state);
    },
    getPrefs: () => state.prefs,
    setPref(key, val) {
      state.prefs[key] = val;
      save(state);
    },

    // Projects Cache & Local Handlers
    setProjects(projects) {
      state.projects = projects || [];
      save(state);
    },
    getProjects: (filterFn) => (filterFn ? state.projects.filter(filterFn) : state.projects),
    getProject: (id) => {
      if (!id) return state.projects[0] || null;
      return state.projects.find((p) => p.id === id || String(p.id) === String(id)) || state.projects[0] || null;
    },
    async addProject(project) {
      try {
        if (typeof FDApi !== "undefined" && FDApi.isAuthenticated()) {
          const res = await FDApi.projects.create(project);
          if (res && res.id) {
            state.projects.unshift(res);
            save(state);
            return res;
          }
        }
      } catch (e) {
        console.warn("API addProject fallback:", e);
      }
      state.projects.push(project);
      save(state);
      return project;
    },
    async updateProject(id, updates) {
      const idx = state.projects.findIndex((p) => p.id === id || String(p.id) === String(id));
      if (idx !== -1) {
        state.projects[idx] = { ...state.projects[idx], ...updates };
        save(state);
      }
      if (typeof FDApi !== "undefined" && FDApi.isAuthenticated()) {
        try {
          await FDApi.projects.update(id, updates);
        } catch (e) {
          console.warn("API updateProject error:", e);
        }
      }
      return idx !== -1;
    },
    async deleteProject(id) {
      state.projects = state.projects.filter((p) => p.id !== id && String(p.id) !== String(id));
      save(state);
      if (typeof FDApi !== "undefined" && FDApi.isAuthenticated()) {
        try {
          await FDApi.projects.delete(id);
        } catch (e) {
          console.warn("API deleteProject error:", e);
        }
      }
      return true;
    },

    // Proposal approvals
    async approveProposal(id, feedback) {
      const updated = await this.updateProject(id, {
        status: "in_progress",
        proposalStatus: "approved",
        approvedAt: new Date().toISOString(),
        teacherFeedback: feedback || "Approved.",
      });
      if (typeof FDApi !== "undefined" && FDApi.isAuthenticated()) {
        await FDApi.projects.approve(id, feedback).catch((err) => console.warn("API approve sync:", err));
      }
      return updated;
    },
    async rejectProposal(id, feedback, reason) {
      const updated = await this.updateProject(id, {
        status: "rejected",
        proposalStatus: "rejected",
        teacherFeedback: feedback,
        rejectionReason: reason,
      });
      if (typeof FDApi !== "undefined" && FDApi.isAuthenticated()) {
        await FDApi.projects.reject(id, feedback, reason).catch((err) => console.warn("API reject sync:", err));
      }
      return updated;
    },
    async requestRevision(id, feedback) {
      const updated = await this.updateProject(id, {
        status: "revision",
        proposalStatus: "revision",
        revisionRequestedAt: new Date().toISOString(),
        teacherFeedback: feedback,
      });
      if (typeof FDApi !== "undefined" && FDApi.isAuthenticated()) {
        await FDApi.projects.requestRevision(id, feedback).catch((err) => console.warn("API revision sync:", err));
      }
      return updated;
    },

    // Tasks
    setTasks(tasks) {
      state.tasks = tasks || [];
      save(state);
    },
    getTasks: (filterFn) => (filterFn ? state.tasks.filter(filterFn) : state.tasks),
    getTask: (id) => state.tasks.find((t) => t.id === id || String(t.id) === String(id)),
    async addTask(task) {
      let created = null;
      if (typeof FDApi !== "undefined" && FDApi.isAuthenticated()) {
        try {
          created = await FDApi.tasks.create({
            title: task.title,
            description: task.description,
            project_id: task.projectId || task.project_id || (state.projects[0] ? state.projects[0].id : null),
            column: task.column || "todo",
            status: task.status || "todo",
            priority: task.priority || "medium",
            assignee_id: task.assigneeId || task.assignee_id || null,
            dueDate: task.dueDate || task.due_date || null,
          });
        } catch (e) {
          console.warn("API addTask error:", e);
        }
      }
      const newTask = created || {
        id: task.id || "tk" + Date.now(),
        ...task,
        createdAt: new Date().toISOString(),
      };
      state.tasks.push(newTask);
      save(state);
      return newTask;
    },
    async updateTask(id, updates) {
      const idx = state.tasks.findIndex((t) => t.id === id || String(t.id) === String(id));
      if (idx !== -1) {
        state.tasks[idx] = { ...state.tasks[idx], ...updates };
        save(state);
      }
      if (typeof FDApi !== "undefined" && FDApi.isAuthenticated()) {
        try {
          await FDApi.tasks.update(id, updates);
        } catch (e) {
          console.warn("API updateTask error:", e);
        }
      }
      return idx !== -1;
    },
    async moveTask(id, col) {
      const statusMap = {
        backlog: "backlog",
        todo: "todo",
        progress: "in-progress",
        review: "review",
        done: "done",
      };
      const status = statusMap[col] || col;
      if (typeof FDApi !== "undefined" && FDApi.isAuthenticated()) {
        try {
          await FDApi.tasks.updateStatus(id, status);
        } catch (err) {
          console.warn("API task move sync:", err);
        }
      }
      return this.updateTask(id, {
        column: col,
        status: status,
        completedAt: status === "done" ? new Date().toISOString() : null,
      });
    },
    async deleteTask(id) {
      state.tasks = state.tasks.filter((t) => t.id !== id && String(t.id) !== String(id));
      save(state);
      if (typeof FDApi !== "undefined" && FDApi.isAuthenticated()) {
        try {
          await FDApi.tasks.delete(id);
        } catch (err) {
          console.warn("API task delete sync:", err);
        }
      }
    },

    // Deliverables
    getDeliverables: (filterFn) => (filterFn ? state.deliverables.filter(filterFn) : state.deliverables),
    setDeliverables(deliverables) {
      state.deliverables = deliverables || [];
      save(state);
    },
    updateDeliverable(id, updates) {
      const idx = state.deliverables.findIndex((d) => d.id === id || String(d.id) === String(id));
      if (idx !== -1) {
        state.deliverables[idx] = { ...state.deliverables[idx], ...updates };
        save(state);
        return true;
      }
      return false;
    },
    addDeliverable(d) {
      const item = {
        id: d.id || "d" + Date.now(),
        submittedAt: new Date().toISOString(),
        status: "pending-review",
        version: 1,
        ...d,
      };
      state.deliverables.unshift(item);
      save(state);
      return item;
    },

    // Notifications
    getNotifications(userId) {
      const targetUser = userId || state.currentUserId;
      return state.notifications.filter((n) => !targetUser || n.userId === targetUser);
    },
    setNotifications(notifications) {
      state.notifications = notifications || [];
      save(state);
    },
    getUnreadCount(userId) {
      return this.getNotifications(userId).filter((n) => !n.read).length;
    },
    markNotificationRead(id) {
      const notif = state.notifications.find((n) => n.id === id);
      if (notif) {
        notif.read = true;
        save(state);
        if (typeof FDApi !== "undefined") {
          FDApi.notifications.markAsRead(id).catch((err) => console.warn("API notif sync:", err));
        }
      }
    },
    markAllNotificationsRead(userId) {
      const targetUser = userId || state.currentUserId;
      state.notifications.forEach((n) => {
        if (!targetUser || n.userId === targetUser) n.read = true;
      });
      save(state);
      if (typeof FDApi !== "undefined") {
        FDApi.notifications.markAllAsRead().catch((err) => console.warn("API notifs sync:", err));
      }
    },
    addNotification(notif) {
      state.notifications.unshift({
        id: "n" + Date.now(),
        read: false,
        createdAt: new Date().toISOString(),
        ...notif,
      });
      save(state);
    },

    // Activity Log & Audit
    getActivityLog: (filterFn) => (filterFn ? state.activityLog.filter(filterFn) : state.activityLog),
    setActivityLog(logs) {
      state.activityLog = logs || [];
      save(state);
    },
    addActivityLog(userId, action, entity, entityId, entityTitle, icon, color) {
      state.activityLog.unshift({
        id: "a" + Date.now(),
        userId,
        action,
        entity,
        entityId,
        entityTitle,
        timestamp: new Date().toISOString(),
        icon: icon || "bi-activity",
        color: color || "primary",
      });
      save(state);
    },
    getAuditLogs: () => state.auditLogs,
    setAuditLogs(logs) {
      state.auditLogs = logs || [];
      save(state);
    },
    addAuditLog(userId, action, target, targetId, details) {
      const user = state.users.find((u) => u.id === userId);
      state.auditLogs.unshift({
        id: "al" + Date.now(),
        actor: user?.name || "System User",
        actorId: userId,
        action,
        target: target + ":" + targetId,
        targetId,
        timestamp: new Date().toISOString(),
        ip: "Client",
        details,
      });
      save(state);
    },

    // Files
    getFiles: (filterFn) => (filterFn ? state.files.filter(filterFn) : state.files),
    setFiles(files) {
      state.files = files || [];
      save(state);
    },
    addFile(file) {
      state.files.unshift({
        id: file.id || "f" + Date.now(),
        uploadedAt: new Date().toISOString(),
        ...file,
      });
      save(state);
    },
    deleteFile(id) {
      const idx = state.files.findIndex((f) => f.id === id || String(f.id) === String(id));
      if (idx !== -1) {
        state.files.splice(idx, 1);
        save(state);
        return true;
      }
      return false;
    },

    // Users & Teams
    getUsers: (filterFn) => (filterFn ? state.users.filter(filterFn) : state.users),
    getUser: (id) => state.users.find((u) => u.id === id || String(u.id) === String(id)),
    addUser(user) {
      const newUser = {
        id: user.id || "u" + (state.users.length + 1),
        ...user,
      };
      state.users.push(newUser);
      save(state);
      return newUser;
    },
    setUsers(users) {
      state.users = users || [];
      save(state);
    },
    getTeams: (filterFn) => (filterFn ? state.teams.filter(filterFn) : state.teams),
    getTeam: (id) => state.teams.find((t) => t.id === id || String(t.id) === String(id)),
    addTeam(team) {
      const newTeam = {
        id: team.id || "t" + (state.teams.length + 1),
        ...team,
      };
      state.teams.push(newTeam);
      save(state);
      return newTeam;
    },
    setTeams(teams) {
      state.teams = teams || [];
      save(state);
    },
    updateTeam(id, updates) {
      const idx = state.teams.findIndex((t) => t.id === id || String(t.id) === String(id));
      if (idx !== -1) {
        state.teams[idx] = { ...state.teams[idx], ...updates };
        save(state);
        return true;
      }
      return false;
    },

    // Messages
    getConversations: () => state.messages,
    getConversation: (id) => state.messages.find((m) => m.id === id),
    sendMessage(convId, text) {
      const conv = this.getConversation(convId);
      if (conv) {
        conv.messages.push({
          from: state.currentUserId,
          text,
          time: new Date().toISOString(),
        });
        conv.lastMessage = text;
        conv.lastTime = new Date().toISOString();
        save(state);
      }
    },

    // Invitations
    getInvitations: (filterFn) => (filterFn ? state.invitations.filter(filterFn) : state.invitations),
    addInvitation(inv) {
      const id = "inv" + Date.now();
      state.invitations.push({
        id,
        sentAt: new Date().toISOString(),
        status: "pending",
        ...inv,
      });
      save(state);
      return id;
    },

    // Utilities
    relativeTime(isoString) {
      if (!isoString) return "";
      const t = new Date(isoString);
      const s = new Date();
      const r = Math.floor((s - t) / 1000);
      return r < 60
        ? "just now"
        : r < 3600
        ? Math.floor(r / 60) + "m ago"
        : r < 86400
        ? Math.floor(r / 3600) + "h ago"
        : r < 604800
        ? Math.floor(r / 86400) + "d ago"
        : t.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    },
    userName: (id) => state.users.find((u) => u.id === id || String(u.id) === String(id))?.name || "Unknown",
    userAvatar: (id) => state.users.find((u) => u.id === id || String(u.id) === String(id))?.avatar || "??",
    // Asynchronously synchronize all entities from Laravel API
    async syncFromBackend() {
      if (typeof FDApi === "undefined" || !FDApi.isAuthenticated()) return;
      try {
        const [projects, tasks, teams, users] = await Promise.all([
          FDApi.projects.getAll().catch(() => []),
          FDApi.tasks.getAll().catch(() => []),
          FDApi.teams.getAll().catch(() => []),
          FDApi.users.getAll().catch(() => []),
        ]);
        if (Array.isArray(projects)) state.projects = projects;
        if (Array.isArray(tasks)) state.tasks = tasks;
        if (Array.isArray(teams)) state.teams = teams;
        if (Array.isArray(users) && users.length) state.users = users;
        save(state);
      } catch (err) {
        console.warn("[FDState] Backend sync error:", err);
      }
    },
    getStats() {
      const p = state.projects;
      const t = state.tasks;
      const u = state.users;
      const now = new Date();
      return {
        totalProjects: p.length,
        approved: p.filter((item) => "approved" === item.proposalStatus).length,
        pending: p.filter((item) => "pending" === item.proposalStatus).length,
        rejected: p.filter((item) => "rejected" === item.proposalStatus).length,
        revision: p.filter((item) => "revision" === item.proposalStatus).length,
        completed: p.filter((item) => "completed" === item.status).length,
        totalUsers: u.length,
        totalTasks: t.length,
        openTasks: t.filter((item) => "done" !== item.status).length,
        overdueTasks: t.filter((item) => "done" !== item.status && item.dueDate && new Date(item.dueDate) < now).length,
        doneTasks: t.filter((item) => "done" === item.status).length,
      };
    },
  };
})();
