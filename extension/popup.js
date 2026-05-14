document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('searchInput');
  const tabsList = document.getElementById('tabsList');
  let allTabs = [];

  function getFaviconPlaceholder(title) {
    const char = title.trim().charAt(0).toUpperCase() || 'T';
    return `<div class="favicon-placeholder">${char}</div>`;
  }

  function renderTab(tab, isActive) {
    const hasFavicon = tab.favIconUrl && tab.favIconUrl.startsWith('http');
    const faviconHtml = hasFavicon
      ? `<img class="tab-favicon" src="${tab.favIconUrl}" alt="" />`
      : getFaviconPlaceholder(tab.title);

    return `
      <div class="tab-item ${isActive ? 'active' : ''}" data-tab-id="${tab.id}">
        ${faviconHtml}
        <div class="tab-info">
          <div class="tab-title">${escapeHtml(tab.title)}</div>
          <div class="tab-url">${escapeHtml(tab.url)}</div>
        </div>
      </div>
    `;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function renderTabs(tabs, keyword = '') {
    if (tabs.length === 0) {
      tabsList.innerHTML = '<div class="empty-state">无匹配标签页</div>';
      return;
    }

    const html = tabs.map(tab => renderTab(tab, tab.active)).join('');
    tabsList.innerHTML = html;

    document.querySelectorAll('.tab-item').forEach(item => {
      item.addEventListener('click', async () => {
        const tabId = parseInt(item.dataset.tabId, 10);
        const targetTab = allTabs.find(t => t.id === tabId);
        if (!targetTab) return;
        try {
          await chrome.tabs.update(tabId, { active: true });
          await chrome.windows.update(targetTab.windowId, { focused: true });
        } catch (e) {
          console.error(e);
        }
      });
    });
  }

  function filterTabs(keyword) {
    if (!keyword) {
      renderTabs(allTabs);
      return;
    }
    const lower = keyword.toLowerCase();
    const filtered = allTabs.filter(tab =>
      tab.title.toLowerCase().includes(lower) ||
      tab.url.toLowerCase().includes(lower)
    );
    renderTabs(filtered);
  }

  async function loadTabs() {
    try {
      allTabs = await chrome.tabs.query({});
      renderTabs(allTabs);
    } catch (err) {
      tabsList.innerHTML = '<div class="empty-state">加载失败</div>';
    }
  }

  searchInput.addEventListener('input', (e) => {
    filterTabs(e.target.value.trim());
  });

  loadTabs();
});