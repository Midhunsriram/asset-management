const root = document.querySelector('#app');
let page = 'dashboard';

function api(url, options = {}) {
  return fetch(`/api/${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  }).then(async response => {
    const data = await response.json().catch(() => null);
    if (!response.ok) throw Error(data?.message || 'Request failed');
    return data;
  });
}

function money(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0
  }).format(value || 0);
}

function badge(value) {
  return `<span class="badge badge-${value.toLowerCase().replace(' ', '')}">${value}</span>`;
}

function heading(title, subtitle) {
  return `<h1 class="page-title">${title}</h1><p class="page-subtitle">${subtitle}</p>`;
}

function renderTable(headers, rows) {
  const body = rows || `<tr><td colspan="${headers.length}" class="empty">No records found</td></tr>`;
  return `<div class="table-responsive"><table class="table table-hover data-table"><thead><tr>${headers.map(item => `<th>${item}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function assetRow(asset) {
  return `<tr><td>${asset.assetCode}</td><td><b>${asset.name}</b><br><small>${asset.make} - ${asset.model}</small></td><td>${asset.serialNumber}</td><td>${asset.branch}</td><td>${money(asset.value)}</td><td>${badge(asset.status)}</td></tr>`;
}

async function dashboard() {
  const data = await api('dashboard');
  const cards = [['Active Employees', data.employees], ['Total Assets', data.assets], ['Assets in Stock', data.stock], ['Assets Issued', data.issued]];
  root.innerHTML = heading('Dashboard', 'Overview of company assets') + `<div class="row g-3 mb-4">${cards.map(card => `<div class="col-md-3"><div class="stat"><small>${card[0]}</small><strong>${card[1]}</strong></div></div>`).join('')}</div>` + `<div class="panel"><h5>Recent Activity</h5>${renderTable(['DATE', 'ASSET', 'ACTION', 'DETAILS'], data.recent.map(item => `<tr><td>${item.actionDate}</td><td>${item.Asset?.assetCode || ''}</td><td>${badge(item.action === 'Added' ? 'Active' : item.action === 'Returned' ? 'In Stock' : item.action === 'Issued' ? 'Issued' : 'Scrapped')}</td><td>${item.notes || item.reason || '-'}</td></tr>`).join(''))}</div>`;
}

async function employees() {
  const rows = await api('employees');
  root.innerHTML = heading('Employees', 'Employee master and status') + `<div class="panel">${renderTable(['CODE', 'NAME', 'DEPARTMENT', 'BRANCH', 'STATUS'], rows.map(item => `<tr><td>${item.employeeCode}</td><td>${item.name}<br><small>${item.email}</small></td><td>${item.department}</td><td>${item.branch}</td><td>${badge(item.status)}</td></tr>`).join(''))}</div>`;
}

async function assets() {
  const rows = await api('assets');
  root.innerHTML = heading('Assets', 'Asset master with unique asset and serial numbers') + `<div class="panel">${renderTable(['CODE', 'ASSET', 'SERIAL', 'BRANCH', 'VALUE', 'STATUS'], rows.map(assetRow).join(''))}</div>`;
}

async function categories() {
  const rows = await api('categories');
  root.innerHTML = heading('Asset Categories', 'Hardware types used in the company') + `<div class="panel">${renderTable(['NAME', 'DESCRIPTION'], rows.map(item => `<tr><td>${item.name}</td><td>${item.description || '-'}</td></tr>`).join(''))}</div>`;
}

async function stock() {
  const data = await api('stock');
  const branches = Object.entries(data.branches).map(([name, item]) => `<div class="col-md-3"><div class="stat"><small>${name}</small><strong>${item.count}</strong><small>${money(item.value)}</small></div></div>`).join('');
  const total = `<tr><th colspan="4">Total Stock Value</th><th>${money(data.totalValue)}</th><th></th></tr>`;
  root.innerHTML = heading('Stock View', 'Assets currently ready to issue') + `<div class="row g-3 mb-3">${branches}</div><div class="panel">${renderTable(['CODE', 'ASSET', 'SERIAL', 'BRANCH', 'VALUE', 'STATUS'], data.assets.map(assetRow).join('') + total)}</div>`;
}

async function operation(kind) {
  const assets = await api(`assets?status=${kind === 'issue' ? 'In Stock' : 'Issued'}`);
  root.innerHTML = heading(`${kind[0].toUpperCase()}${kind.slice(1)} Asset`, 'Select an asset to continue') + `<div class="panel"><form id="operationForm"><select class="form-select mb-3" name="assetId">${assets.map(asset => `<option value="${asset.id}">${asset.assetCode} - ${asset.name}</option>`).join('')}</select><input class="form-control mb-3" name="reason" placeholder="Reason"><button class="btn btn-primary">Confirm ${kind}</button></form></div>`;
}

async function history() {
  const rows = await api('history');
  root.innerHTML = heading('Asset History', 'Complete asset lifecycle from purchase to scrap') + `<div class="panel">${renderTable(['DATE', 'ASSET', 'ACTION', 'EMPLOYEE', 'REASON', 'NOTES'], rows.map(item => `<tr><td>${item.actionDate}</td><td>${item.Asset?.assetCode || ''}</td><td>${badge(item.action === 'Added' ? 'Active' : item.action === 'Returned' ? 'In Stock' : item.action === 'Issued' ? 'Issued' : 'Scrapped')}</td><td>${item.employee?.name || '-'}</td><td>${item.reason || '-'}</td><td>${item.notes || '-'}</td></tr>`).join(''))}</div>`;
}

async function navigate(nextPage) {
  page = nextPage;
  document.querySelectorAll('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.page === page));
  const pages = { dashboard, employees, assets, categories, stock, issue: () => operation('issue'), return: () => operation('return'), scrap: () => operation('scrap'), history };

  try {
    await pages[page]();
    setTimeout(() => document.querySelectorAll('.data-table').forEach(table => new DataTable(table)), 0);
  } catch (error) {
    root.innerHTML = `<div class="alert alert-danger">${error.message}</div>`;
  }
}

document.querySelector('#navigation').addEventListener('click', event => {
  const link = event.target.closest('[data-page]');
  if (!link) return;
  event.preventDefault();
  navigate(link.dataset.page);
});

navigate(location.hash.slice(1) || 'dashboard');
