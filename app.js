(() => {
  const STORAGE_KEY = 'goal-tracker-goals';

  let goals = loadGoals();
  let currentTags = [];
  let editingGoalId = null;

  // DOM Elements
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const addGoalBtn = $('#addGoalBtn');
  const goalModal = $('#goalModal');
  const closeModal = $('#closeModal');
  const goalForm = $('#goalForm');
  const deleteGoalBtn = $('#deleteGoalBtn');
  const cancelBtn = $('#cancelBtn');
  const goalProgress = $('#goalProgress');
  const progressValue = $('#progressValue');
  const tagInput = $('#tagInput');
  const tagsContainer = $('#tagsContainer');
  const goalsList = $('#goalsList');
  const filterCategory = $('#filterCategory');
  const filterStatus = $('#filterStatus');
  const sortBy = $('#sortBy');
  const modalTitle = $('#modalTitle');

  // Tabs
  $$('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      $$('.tab-content').forEach(c => c.classList.remove('active'));
      $(`#${tab.dataset.tab}`).classList.add('active');
    });
  });

  // Modal
  addGoalBtn.addEventListener('click', () => openModal());
  closeModal.addEventListener('click', closeGoalModal);
  cancelBtn.addEventListener('click', closeGoalModal);
  goalModal.addEventListener('click', (e) => {
    if (e.target === goalModal) closeGoalModal();
  });

  function openModal(goal = null) {
    goalForm.reset();
    currentTags = [];
    editingGoalId = null;
    tagsContainer.innerHTML = '';
    progressValue.textContent = '0';
    goalProgress.value = 0;

    if (goal) {
      editingGoalId = goal.id;
      modalTitle.textContent = 'Edit Goal';
      deleteGoalBtn.style.display = 'block';
      $('#goalId').value = goal.id;
      $('#goalName').value = goal.name;
      $('#goalDescription').value = goal.description || '';
      $('#goalCategory').value = goal.category;
      $('#goalPriority').value = goal.priority;
      $('#goalDeadline').value = goal.deadline || '';
      $('#goalStatus').value = goal.status;
      goalProgress.value = goal.progress;
      progressValue.textContent = goal.progress;
      currentTags = [...(goal.tags || [])];
      renderTags();
    } else {
      modalTitle.textContent = 'New Goal';
      deleteGoalBtn.style.display = 'none';
    }

    goalModal.classList.add('active');
    $('#goalName').focus();
  }

  function closeGoalModal() {
    goalModal.classList.remove('active');
    editingGoalId = null;
  }

  // Progress slider
  goalProgress.addEventListener('input', () => {
    progressValue.textContent = goalProgress.value;
  });

  // Tags
  tagInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = tagInput.value.trim();
      if (val && !currentTags.includes(val)) {
        currentTags.push(val);
        renderTags();
      }
      tagInput.value = '';
    }
  });

  function renderTags() {
    tagsContainer.innerHTML = currentTags.map(tag =>
      `<span class="tag">${tag}<button type="button" class="tag-remove" data-tag="${tag}">&times;</button></span>`
    ).join('');
  }

  tagsContainer.addEventListener('click', (e) => {
    if (e.target.classList.contains('tag-remove')) {
      currentTags = currentTags.filter(t => t !== e.target.dataset.tag);
      renderTags();
    }
  });

  // Form submit
  goalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const goalData = {
      id: editingGoalId || generateId(),
      name: $('#goalName').value.trim(),
      description: $('#goalDescription').value.trim(),
      category: $('#goalCategory').value,
      priority: $('#goalPriority').value,
      deadline: $('#goalDeadline').value || null,
      status: $('#goalStatus').value,
      progress: parseInt(goalProgress.value),
      tags: [...currentTags],
      createdAt: editingGoalId ? goals.find(g => g.id === editingGoalId)?.createdAt || Date.now() : Date.now(),
      updatedAt: Date.now()
    };

    if (goalData.progress === 100) goalData.status = 'completed';

    if (editingGoalId) {
      goals = goals.map(g => g.id === editingGoalId ? goalData : g);
    } else {
      goals.push(goalData);
    }

    saveGoals();
    closeGoalModal();
    render();
  });

  // Delete
  deleteGoalBtn.addEventListener('click', () => {
    if (confirm('Delete this goal?')) {
      goals = goals.filter(g => g.id !== editingGoalId);
      saveGoals();
      closeGoalModal();
      render();
    }
  });

  // Filters
  filterCategory.addEventListener('change', renderGoals);
  filterStatus.addEventListener('change', renderGoals);
  sortBy.addEventListener('change', renderGoals);

  // Storage
  function loadGoals() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveGoals() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  }

  // Helpers
  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function daysUntil(dateStr) {
    if (!dateStr) return null;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(dateStr);
    target.setHours(0, 0, 0, 0);
    return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  }

  // Render
  function render() {
    updateDashboard();
    renderGoals();
    updateFilterOptions();
  }

  function updateDashboard() {
    const total = goals.length;
    const completed = goals.filter(g => g.status === 'completed').length;
    const inProgress = goals.filter(g => g.status === 'in-progress').length;
    const overdue = goals.filter(g => {
      if (!g.deadline || g.status === 'completed') return false;
      return daysUntil(g.deadline) < 0;
    }).length;

    $('#totalGoals').textContent = total;
    $('#completedGoals').textContent = completed;
    $('#inProgressGoals').textContent = inProgress;
    $('#overdueGoals').textContent = overdue;

    // Overall progress
    const avgProgress = total > 0
      ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / total)
      : 0;
    $('#overallProgress').style.width = avgProgress + '%';
    $('#overallProgressText').textContent = avgProgress + '%';

    // Category stats
    const categories = {};
    goals.forEach(g => {
      categories[g.category] = (categories[g.category] || 0) + 1;
    });

    const catStats = $('#categoryStats');
    if (Object.keys(categories).length === 0) {
      catStats.innerHTML = '<div class="no-data">No goals yet</div>';
    } else {
      catStats.innerHTML = Object.entries(categories)
        .sort((a, b) => b[1] - a[1])
        .map(([cat, count]) =>
          `<div class="category-stat">
            <span class="category-name">${cat}</span>
            <span class="category-count">${count} goal${count > 1 ? 's' : ''}</span>
          </div>`
        ).join('');
    }

    // Upcoming deadlines
    const upcoming = goals
      .filter(g => g.deadline && g.status !== 'completed')
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
      .slice(0, 5);

    const upcomingList = $('#upcomingDeadlines');
    if (upcoming.length === 0) {
      upcomingList.innerHTML = '<div class="no-data">No upcoming deadlines</div>';
    } else {
      upcomingList.innerHTML = upcoming.map(g => {
        const days = daysUntil(g.deadline);
        let dateClass = '';
        let itemClass = '';
        if (days < 0) { dateClass = 'overdue'; itemClass = 'overdue'; }
        else if (days <= 3) { dateClass = 'soon'; itemClass = 'soon'; }
        return `<div class="upcoming-item ${itemClass}">
          <span class="upcoming-name">${g.name}</span>
          <span class="upcoming-date ${dateClass}">${formatDate(g.deadline)}${days < 0 ? ' (overdue)' : days === 0 ? ' (today)' : ` (${days}d)`}</span>
        </div>`;
      }).join('');
    }
  }

  function renderGoals() {
    const category = filterCategory.value;
    const status = filterStatus.value;
    const sort = sortBy.value;

    let filtered = [...goals];

    if (category !== 'all') filtered = filtered.filter(g => g.category === category);
    if (status !== 'all') filtered = filtered.filter(g => g.status === status);

    // Sort
    switch (sort) {
      case 'oldest':
        filtered.sort((a, b) => a.createdAt - b.createdAt);
        break;
      case 'deadline':
        filtered.sort((a, b) => {
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return new Date(a.deadline) - new Date(b.deadline);
        });
        break;
      case 'progress':
        filtered.sort((a, b) => b.progress - a.progress);
        break;
      default: // newest
        filtered.sort((a, b) => b.createdAt - a.createdAt);
    }

    if (filtered.length === 0) {
      goalsList.innerHTML = `<div class="empty-state">
        <h3>${goals.length === 0 ? 'No goals yet' : 'No matching goals'}</h3>
        <p>${goals.length === 0 ? 'Click "+ New Goal" to get started' : 'Try adjusting your filters'}</p>
      </div>`;
      return;
    }

    goalsList.innerHTML = filtered.map(g => {
      const days = daysUntil(g.deadline);
      let deadlineText = '';
      if (g.deadline) {
        deadlineText = days < 0 ? `${Math.abs(days)}d overdue` : days === 0 ? 'Due today' : `${days}d left`;
      }

      const progressClass = g.progress < 33 ? 'low' : g.progress < 66 ? 'medium' : 'high';

      return `<div class="goal-card" data-id="${g.id}">
        <div class="goal-card-header">
          <div>
            <span class="goal-name">${g.name}</span>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <span class="goal-status ${g.status}">${g.status.replace('-', ' ')}</span>
            <span class="goal-category ${g.category}">${g.category}</span>
          </div>
        </div>
        ${g.description ? `<div class="goal-description">${g.description}</div>` : ''}
        <div class="goal-meta">
          <span class="goal-meta-item"><span class="priority-dot ${g.priority}"></span> ${g.priority}</span>
          ${g.deadline ? `<span class="goal-meta-item ${days !== null && days < 0 && g.status !== 'completed' ? 'overdue' : ''}" style="${days !== null && days < 0 && g.status !== 'completed' ? 'color:var(--danger)' : ''}"> ${formatDate(g.deadline)} — ${deadlineText}</span>` : ''}
          <div class="goal-progress-bar"><div class="goal-progress-fill ${progressClass}" style="width:${g.progress}%"></div></div>
          <span class="goal-progress-text" style="color:var(--${progressClass === 'low' ? 'low' : progressClass === 'medium' ? 'medium' : 'primary'})">${g.progress}%</span>
        </div>
        ${g.tags && g.tags.length > 0 ? `<div class="goal-tags">${g.tags.map(t => `<span class="goal-tag">${t}</span>`).join('')}</div>` : ''}
      </div>`;
    }).join('');

    // Click to edit
    goalsList.querySelectorAll('.goal-card').forEach(card => {
      card.addEventListener('click', () => {
        const goal = goals.find(g => g.id === card.dataset.id);
        if (goal) openModal(goal);
      });
    });
  }

  function updateFilterOptions() {
    const categories = [...new Set(goals.map(g => g.category))].sort();
    const currentCat = filterCategory.value;
    filterCategory.innerHTML = '<option value="all">All Categories</option>' +
      categories.map(c => `<option value="${c}" ${c === currentCat ? 'selected' : ''}>${c}</option>`).join('');
  }

  // Keyboard shortcut
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeGoalModal();
    if (e.key === 'n' && !goalModal.classList.contains('active') && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
      openModal();
    }
  });

  // Initial render
  render();
})();
