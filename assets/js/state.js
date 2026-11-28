const FDState = (() => {
  const e = "flowdesk_state_v1";
  function getDefaultState() {
    return {
      projects: JSON.parse(JSON.stringify(FD_MOCK.projects)),
      tasks: JSON.parse(JSON.stringify(FD_MOCK.tasks)),
      users: JSON.parse(JSON.stringify(FD_MOCK.users)),
      teams: JSON.parse(JSON.stringify(FD_MOCK.teams)),
      deliverables: JSON.parse(JSON.stringify(FD_MOCK.deliverables)),
      files: JSON.parse(JSON.stringify(FD_MOCK.files)),
      notifications: JSON.parse(JSON.stringify(FD_MOCK.notifications)),
      activityLog: JSON.parse(JSON.stringify(FD_MOCK.activityLog)),
      messages: JSON.parse(JSON.stringify(FD_MOCK.messages)),
      auditLogs: JSON.parse(JSON.stringify(FD_MOCK.auditLogs)),
      invitations: JSON.parse(JSON.stringify(FD_MOCK.invitations)),
      currentUserId: "u2",
      currentRole: "leader",
      theme: "light",
      sidebarCollapsed: !1,
      prefs: {
        emailNotifs: !0,
        taskReminders: !0,
        weeklyDigest: !1,
        compactView: !1,
        language: "en",
      },
    };
  }
  function save(t) {
    try {
      localStorage.setItem(e, JSON.stringify(t));
    } catch (e) {
      console.warn("[FlowDesk] Could not save state:", e.message);
    }
  }
  let t = (function load() {
    try {
      const t = localStorage.getItem(e);
      return t ? JSON.parse(t) : getDefaultState();
    } catch {
      return getDefaultState();
    }
  })();
  return {
    reset() {
      ((t = getDefaultState()), save(t), window.location.reload());
    },
    getCurrentUser: () =>
      t.users.find((e) => e.id === t.currentUserId) || t.users[0],
    getCurrentRole: () => t.currentRole,
    switchUser(e) {
      const s = t.users.find((t) => t.id === e);
      s && ((t.currentUserId = e), (t.currentRole = s.role), save(t));
    },
    getTheme: () => t.theme,
    setTheme(e) {
      ((t.theme = e),
        save(t),
        document.documentElement.setAttribute("data-theme", e));
    },
    toggleTheme() {
      const e = "light" === t.theme ? "dark" : "light";
      return (this.setTheme(e), e);
    },
    isSidebarCollapsed: () => t.sidebarCollapsed,
    setSidebarCollapsed(e) {
      ((t.sidebarCollapsed = e), save(t));
    },
    getProjects: (e) => (e ? t.projects.filter(e) : t.projects),
    getProject: (e) => t.projects.find((t) => t.id === e),
    updateProject(e, s) {
      const r = t.projects.findIndex((t) => t.id === e);
      return (
        -1 !== r && ((t.projects[r] = { ...t.projects[r], ...s }), save(t), !0)
      );
    },
    addProject(e) {
      (t.projects.push(e), save(t));
    },
    approveProposal(e, s) {
      const r = this.updateProject(e, {
        status: "approved",
        proposalStatus: "approved",
        approvedAt: new Date().toISOString(),
        teacherFeedback: s || "Approved.",
        startDate: new Date().toISOString().split("T")[0],
      });
      return (
        r &&
          (this.addAuditLog(
            "u1",
            "APPROVE_PROJECT",
            "project",
            e,
            `Project approved. Feedback: ${s}`,
          ),
          this.addActivityLog(
            "u1",
            "approved_project",
            "project",
            e,
            this.getProject(e)?.title,
            "bi-check-circle",
            "success",
          ),
          this.addNotification({
            userId: this.getProject(e)?.leaderId,
            type: "approval",
            title: "Project Approved!",
            body: `Your project "${this.getProject(e)?.title}" has been approved.`,
            link: "project-details.html?id=" + e,
          }),
          save(t)),
        r
      );
    },
    rejectProposal(e, s, r) {
      const i = this.updateProject(e, {
        status: "rejected",
        proposalStatus: "rejected",
        rejectedAt: new Date().toISOString(),
        teacherFeedback: s,
        rejectionReason: r,
      });
      return (
        i &&
          (this.addAuditLog(
            "u1",
            "REJECT_PROJECT",
            "project",
            e,
            `Project rejected. Reason: ${r}`,
          ),
          this.addActivityLog(
            "u1",
            "rejected_project",
            "project",
            e,
            this.getProject(e)?.title,
            "bi-x-circle",
            "danger",
          ),
          this.addNotification({
            userId: this.getProject(e)?.leaderId,
            type: "rejection",
            title: "Project Proposal Rejected",
            body: `Your proposal "${this.getProject(e)?.title}" was not approved. Check the feedback.`,
            link: "leader-project-proposals.html",
          }),
          save(t)),
        i
      );
    },
    requestRevision(e, s) {
      const r = this.updateProject(e, {
        status: "revision",
        proposalStatus: "revision",
        revisionRequestedAt: new Date().toISOString(),
        teacherFeedback: s,
      });
      return (
        r &&
          (this.addAuditLog(
            "u1",
            "REQUEST_REVISION",
            "project",
            e,
            `Revision requested. Feedback: ${s}`,
          ),
          this.addActivityLog(
            "u1",
            "requested_revision",
            "project",
            e,
            this.getProject(e)?.title,
            "bi-arrow-counterclockwise",
            "warning",
          ),
          this.addNotification({
            userId: this.getProject(e)?.leaderId,
            type: "revision",
            title: "Revision Requested",
            body: `Dr. Mitchell requested revisions for "${this.getProject(e)?.title}".`,
            link: "leader-project-proposals.html",
          }),
          save(t)),
        r
      );
    },
    getTasks: (e) => (e ? t.tasks.filter(e) : t.tasks),
    getTask: (e) => t.tasks.find((t) => t.id === e),
    addTask(e) {
      const s = {
        id: "tk" + Date.now(),
        ...e,
        createdAt: new Date().toISOString(),
      };
      return (t.tasks.push(s), save(t), s);
    },
    updateTask(e, s) {
      const r = t.tasks.findIndex((t) => t.id === e);
      return -1 !== r && ((t.tasks[r] = { ...t.tasks[r], ...s }), save(t), !0);
    },
    moveTask(e, t) {
      return this.updateTask(e, {
        column: t,
        status:
          {
            backlog: "backlog",
            todo: "todo",
            progress: "in-progress",
            review: "review",
            done: "done",
          }[t] || t,
        completedAt: "done" === t ? new Date().toISOString() : null,
      });
    },
    deleteTask(e) {
      ((t.tasks = t.tasks.filter((t) => t.id !== e)), save(t));
    },
    getDeliverables: (e) => (e ? t.deliverables.filter(e) : t.deliverables),
    updateDeliverable(e, s) {
      const r = t.deliverables.findIndex((t) => t.id === e);
      return (
        -1 !== r &&
        ((t.deliverables[r] = { ...t.deliverables[r], ...s }), save(t), !0)
      );
    },
    acceptDeliverable(e, s) {
      return this.updateDeliverable(e, {
        status: "accepted",
        reviewedAt: new Date().toISOString(),
        reviewedBy: t.currentUserId,
        feedback: s,
      });
    },
    requestDeliverableRevision(e, s) {
      return this.updateDeliverable(e, {
        status: "revision-requested",
        reviewedAt: new Date().toISOString(),
        reviewedBy: t.currentUserId,
        feedback: s,
      });
    },
    addDeliverable(e) {
      const s = {
        id: "d" + Date.now(),
        submittedAt: new Date().toISOString(),
        status: "pending-review",
        version: 1,
        ...e,
      };
      return (t.deliverables.unshift(s), save(t), s);
    },
    getNotifications(e) {
      const s = e || t.currentUserId;
      return t.notifications.filter((e) => e.userId === s);
    },
    getUnreadCount(e) {
      return this.getNotifications(e).filter((e) => !e.read).length;
    },
    markNotificationRead(e) {
      const s = t.notifications.find((t) => t.id === e);
      s && ((s.read = !0), save(t));
    },
    markAllNotificationsRead(e) {
      const s = e || t.currentUserId;
      (t.notifications.forEach((e) => {
        e.userId === s && (e.read = !0);
      }),
        save(t));
    },
    addNotification(e) {
      const s = "n" + Date.now();
      (t.notifications.unshift({
        id: s,
        read: !1,
        createdAt: new Date().toISOString(),
        ...e,
      }),
        save(t));
    },
    getActivityLog: (e) => (e ? t.activityLog.filter(e) : t.activityLog),
    addActivityLog(e, s, r, i, a, o, n) {
      (t.activityLog.unshift({
        id: "a" + Date.now(),
        userId: e,
        action: s,
        entity: r,
        entityId: i,
        entityTitle: a,
        timestamp: new Date().toISOString(),
        icon: o || "bi-activity",
        color: n || "primary",
      }),
        save(t));
    },
    getAuditLogs: () => t.auditLogs,
    addAuditLog(e, s, r, i, a) {
      const o = t.users.find((t) => t.id === e);
      (t.auditLogs.unshift({
        id: "al" + Date.now(),
        actor: o?.name || "Unknown",
        actorId: e,
        action: s,
        target: r + ":" + i,
        targetId: i,
        timestamp: new Date().toISOString(),
        ip: "192.168.1.x",
        details: a,
      }),
        save(t));
    },
    getFiles: (e) => (e ? t.files.filter(e) : t.files),
    addFile(e) {
      const s = "f" + Date.now();
      (t.files.unshift({ id: s, uploadedAt: new Date().toISOString(), ...e }),
        save(t));
    },
    deleteFile(e) {
      const s = t.files.findIndex((t) => t.id === e);
      return -1 !== s && (t.files.splice(s, 1), save(t), !0);
    },
    getUsers: (e) => (e ? t.users.filter(e) : t.users),
    getUser: (e) => t.users.find((t) => t.id === e),
    getTeams: (e) => (e ? t.teams.filter(e) : t.teams),
    getTeam: (e) => t.teams.find((t) => t.id === e),
    updateTeam(e, s) {
      const r = t.teams.findIndex((t) => t.id === e);
      return -1 !== r && ((t.teams[r] = { ...t.teams[r], ...s }), save(t), !0);
    },
    getConversations: () => t.messages,
    getConversation: (e) => t.messages.find((t) => t.id === e),
    sendMessage(e, s) {
      const r = this.getConversation(e);
      r &&
        (r.messages.push({
          from: t.currentUserId,
          text: s,
          time: new Date().toISOString(),
        }),
        (r.lastMessage = s),
        (r.lastTime = new Date().toISOString()),
        save(t));
    },
    getInvitations: (e) => (e ? t.invitations.filter(e) : t.invitations),
    addInvitation(e) {
      const s = "inv" + Date.now();
      return (
        t.invitations.push({
          id: s,
          sentAt: new Date().toISOString(),
          status: "pending",
          ...e,
        }),
        save(t),
        s
      );
    },
    getPrefs: () => t.prefs,
    setPref(e, s) {
      ((t.prefs[e] = s), save(t));
    },
    relativeTime(e) {
      const t = new Date(e),
        s = new Date(),
        r = Math.floor((s - t) / 1e3);
      return r < 60
        ? "just now"
        : r < 3600
          ? Math.floor(r / 60) + "m ago"
          : r < 86400
            ? Math.floor(r / 3600) + "h ago"
            : r < 604800
              ? Math.floor(r / 86400) + "d ago"
              : t.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                });
    },
    userName: (e) => t.users.find((t) => t.id === e)?.name || "Unknown",
    userAvatar: (e) => t.users.find((t) => t.id === e)?.avatar || "??",
    getStats() {
      const e = t.projects,
        s = t.tasks,
        r = t.users,
        i = new Date();
      return {
        totalProjects: e.length,
        approved: e.filter((e) => "approved" === e.proposalStatus).length,
        pending: e.filter((e) => "pending" === e.proposalStatus).length,
        rejected: e.filter((e) => "rejected" === e.proposalStatus).length,
        revision: e.filter((e) => "revision" === e.proposalStatus).length,
        completed: e.filter((e) => "completed" === e.status).length,
        totalUsers: r.length,
        totalTasks: s.length,
        openTasks: s.filter((e) => "done" !== e.status).length,
        overdueTasks: s.filter(
          (e) => "done" !== e.status && e.dueDate && new Date(e.dueDate) < i,
        ).length,
        doneTasks: s.filter((e) => "done" === e.status).length,
      };
    },
  };
})();
