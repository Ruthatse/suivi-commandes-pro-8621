// TrackOrder Pro Application State
const STORAGE_KEY = 'trackorder_pro_orders_v1';

const INITIAL_ORDERS = [
  {
    id: 'CMD-1089',
    client: 'Claire Duchemin',
    email: 'claire.d@outlook.fr',
    amount: 349.50,
    status: 'En cours',
    items: 'Écran 27" 4K, Câble HDMI',
    date: '2025-05-12'
  },
  {
    id: 'CMD-1090',
    client: 'Alexandre Meyer',
    email: 'a.meyer@gmail.com',
    amount: 119.00,
    status: 'Livré',
    items: 'Casque sans fil ANC',
    date: '2025-05-11'
  },
  {
    id: 'CMD-1091',
    client: 'Nadia Benali',
    email: 'nadia.benali@yahoo.fr',
    amount: 79.90,
    status: 'En attente',
    items: 'Clavier mécanique rétroéclairé',
    date: '2025-05-13'
  },
  {
    id: 'CMD-1092',
    client: 'Julien Lefebvre',
    email: 'j.lefebvre@techcorp.io',
    amount: 620.00,
    status: 'Livré',
    items: 'Bureau assis-debout électrique',
    date: '2025-05-09'
  },
  {
    id: 'CMD-1093',
    client: 'Sophie Rousseau',
    email: 'sophie.rousseau@wanadoo.fr',
    amount: 45.00,
    status: 'Annulé',
    items: 'Tapis de souris XXL',
    date: '2025-05-08'
  },
  {
    id: 'CMD-1094',
    client: 'Thomas Moreau',
    email: 't.moreau@free.fr',
    amount: 229.00,
    status: 'En attente',
    items: 'Fauteuil ergonomique mesh',
    date: '2025-05-14'
  }
];

let orders = [];

// DOM Elements
const ordersTableBody = document.getElementById('ordersTableBody');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const sortBy = document.getElementById('sortBy');
const btnResetFilters = document.getElementById('btnResetFilters');
const btnResetEmpty = document.getElementById('btnResetEmpty');
const emptyState = document.getElementById('emptyState');
const displayCount = document.getElementById('displayCount');

// Modal Elements
const orderModal = document.getElementById('orderModal');
const btnOpenNewModal = document.getElementById('btnOpenNewModal');
const btnCloseModal = document.getElementById('btnCloseModal');
const btnCancelModal = document.getElementById('btnCancelModal');
const orderForm = document.getElementById('orderForm');
const modalTitle = document.getElementById('modalTitle');

// Form Inputs
const inputOrderId = document.getElementById('orderId');
const inputClientName = document.getElementById('clientName');
const inputClientEmail = document.getElementById('clientEmail');
const inputOrderAmount = document.getElementById('orderAmount');
const inputOrderStatus = document.getElementById('orderStatus');
const inputOrderItems = document.getElementById('orderItems');
const inputOrderDate = document.getElementById('orderDate');

// Export
const btnExportCsv = document.getElementById('btnExportCsv');

// Toast
const toast = document.getElementById('toast');
const toastMsg = document.getElementById('toastMsg');
const toastIcon = document.getElementById('toastIcon');
let toastTimeout = null;

// Initialization
function init() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      orders = JSON.parse(saved);
    } catch (e) {
      orders = [...INITIAL_ORDERS];
    }
  } else {
    orders = [...INITIAL_ORDERS];
    saveOrders();
  }

  // Default date for modal input: today
  inputOrderDate.value = new Date().toISOString().split('T')[0];

  attachEventListeners();
  render();
}

function saveOrders() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

function showToast(message, icon = '✅') {
  if (toastTimeout) clearTimeout(toastTimeout);
  toastMsg.textContent = message;
  toastIcon.textContent = icon;
  toast.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-10');
  toast.classList.add('opacity-100', 'translate-y-0');
  toastTimeout = setTimeout(() => {
    toast.classList.add('opacity-0', 'pointer-events-none', 'translate-y-10');
    toast.classList.remove('opacity-100', 'translate-y-0');
  }, 3000);
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Livré':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'En cours':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'En attente':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Annulé':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200';
  }
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount);
}

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  try {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  } catch (e) {
    return dateStr;
  }
}

function updateKPIs() {
  const total = orders.length;
  const pending = orders.filter(o => o.status === 'En attente');
  const shipped = orders.filter(o => o.status === 'En cours');
  const delivered = orders.filter(o => o.status === 'Livré');
  const cancelled = orders.filter(o => o.status === 'Annulé');

  const totalRevenue = orders.reduce((acc, o) => acc + (Number(o.amount) || 0), 0);
  const deliveredRevenue = delivered.reduce((acc, o) => acc + (Number(o.amount) || 0), 0);
  const cancelledRevenue = cancelled.reduce((acc, o) => acc + (Number(o.amount) || 0), 0);

  document.getElementById('kpiTotal').textContent = total;
  document.getElementById('kpiTotalAmount').textContent = formatCurrency(totalRevenue) + ' total';

  document.getElementById('kpiPending').textContent = pending.length;
  document.getElementById('kpiPendingRatio').textContent = total ? `${Math.round((pending.length / total) * 100)}% du total` : '0%';

  document.getElementById('kpiShipped').textContent = shipped.length;
  document.getElementById('kpiShippedRatio').textContent = total ? `${Math.round((shipped.length / total) * 100)}% du total` : '0%';

  document.getElementById('kpiDelivered').textContent = delivered.length;
  document.getElementById('kpiDeliveredAmount').textContent = formatCurrency(deliveredRevenue) + ' validé';

  document.getElementById('kpiCancelled').textContent = cancelled.length;
  document.getElementById('kpiCancelledLoss').textContent = formatCurrency(cancelledRevenue) + ' annulé';

  // Update proportional progress bar
  if (total > 0) {
    document.getElementById('barPending').style.width = `${(pending.length / total) * 100}%`;
    document.getElementById('barShipped').style.width = `${(shipped.length / total) * 100}%`;
    document.getElementById('barDelivered').style.width = `${(delivered.length / total) * 100}%`;
    document.getElementById('barCancelled').style.width = `${(cancelled.length / total) * 100}%`;
  } else {
    document.getElementById('barPending').style.width = '0%';
    document.getElementById('barShipped').style.width = '0%';
    document.getElementById('barDelivered').style.width = '0%';
    document.getElementById('barCancelled').style.width = '0%';
  }
}

function getFilteredOrders() {
  const query = searchInput.value.trim().toLowerCase();
  const status = statusFilter.value;
  const sort = sortBy.value;

  let filtered = orders.filter(item => {
    const matchesStatus = status === 'all' || item.status === status;
    const matchesSearch = !query || 
      item.client.toLowerCase().includes(query) || 
      item.id.toLowerCase().includes(query) || 
      (item.items && item.items.toLowerCase().includes(query)) ||
      (item.email && item.email.toLowerCase().includes(query));
    return matchesStatus && matchesSearch;
  });

  // Sorting
  filtered.sort((a, b) => {
    if (sort === 'date-desc') {
      return new Date(b.date) - new Date(a.date);
    } else if (sort === 'date-asc') {
      return new Date(a.date) - new Date(b.date);
    } else if (sort === 'amount-desc') {
      return Number(b.amount) - Number(a.amount);
    } else if (sort === 'amount-asc') {
      return Number(a.amount) - Number(b.amount);
    } else if (sort === 'name-asc') {
      return a.client.localeCompare(b.client);
    }
    return 0;
  });

  return filtered;
}

function render() {
  updateKPIs();
  const filtered = getFilteredOrders();

  ordersTableBody.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
    displayCount.textContent = `0 commande affichée`;
  } else {
    emptyState.classList.add('hidden');
    displayCount.textContent = `Affichage de ${filtered.length} commande${filtered.length > 1 ? 's' : ''} sur ${orders.length}`;

    filtered.forEach(order => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50/70 transition-colors group';
      tr.innerHTML = `
        <td class="py-4 px-4 sm:px-6 font-semibold text-slate-900 whitespace-nowrap">
          <span class="font-mono text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-md border border-slate-200/80">${order.id}</span>
        </td>
        <td class="py-4 px-4 sm:px-6">
          <div class="font-semibold text-slate-900">${escapeHtml(order.client)}</div>
          <div class="text-xs text-slate-400">${order.email ? escapeHtml(order.email) : 'Non renseigné'}</div>
        </td>
        <td class="py-4 px-4 sm:px-6 text-xs text-slate-500 whitespace-nowrap">
          ${formatDate(order.date)}
        </td>
        <td class="py-4 px-4 sm:px-6 text-slate-600 max-w-xs truncate text-xs">
          ${order.items ? escapeHtml(order.items) : '<span class="text-slate-400 italic">Aucun détail</span>'}
        </td>
        <td class="py-4 px-4 sm:px-6 text-right font-bold text-slate-900 whitespace-nowrap text-sm">
          ${formatCurrency(order.amount)}
        </td>
        <td class="py-4 px-4 sm:px-6 text-center whitespace-nowrap">
          <select data-id="${order.id}" class="status-inline-select text-xs font-semibold rounded-lg px-2.5 py-1 border transition-all cursor-pointer ${getStatusBadgeClass(order.status)}">
            <option value="En attente" ${order.status === 'En attente' ? 'selected' : ''}>⏳ En attente</option>
            <option value="En cours" ${order.status === 'En cours' ? 'selected' : ''}>🚚 En cours</option>
            <option value="Livré" ${order.status === 'Livré' ? 'selected' : ''}>✅ Livré</option>
            <option value="Annulé" ${order.status === 'Annulé' ? 'selected' : ''}>❌ Annulé</option>
          </select>
        </td>
        <td class="py-4 px-4 sm:px-6 text-right whitespace-nowrap">
          <div class="inline-flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
            <button data-action="edit" data-id="${order.id}" title="Modifier" class="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
            </button>
            <button data-action="delete" data-id="${order.id}" title="Supprimer" class="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
        </td>
      `;
      ordersTableBody.appendChild(tr);
    });
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>'"/]/g, tag => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;',
    '/': '&#x2F;'
  }[tag] || tag));
}

// Modal Handling
function openModal(order = null) {
  orderForm.reset();
  if (order) {
    modalTitle.textContent = `Modifier ${order.id}`;
    inputOrderId.value = order.id;
    inputClientName.value = order.client;
    inputClientEmail.value = order.email || '';
    inputOrderAmount.value = order.amount;
    inputOrderStatus.value = order.status;
    inputOrderItems.value = order.items || '';
    inputOrderDate.value = order.date;
  } else {
    modalTitle.textContent = 'Nouvelle Commande';
    inputOrderId.value = '';
    inputOrderDate.value = new Date().toISOString().split('T')[0];
    inputOrderStatus.value = 'En attente';
  }
  orderModal.classList.remove('hidden');
  inputClientName.focus();
}

function closeModal() {
  orderModal.classList.add('hidden');
  orderForm.reset();
}

function generateOrderId() {
  const maxNumber = orders.reduce((max, o) => {
    const num = parseInt(o.id.replace('CMD-', ''), 10);
    return !isNaN(num) && num > max ? num : max;
  }, 1000);
  return `CMD-${maxNumber + 1}`;
}

function handleFormSubmit(e) {
  e.preventDefault();
  const id = inputOrderId.value;
  const client = inputClientName.value.trim();
  const email = inputClientEmail.value.trim();
  const amount = parseFloat(inputOrderAmount.value);
  const status = inputOrderStatus.value;
  const items = inputOrderItems.value.trim();
  const date = inputOrderDate.value || new Date().toISOString().split('T')[0];

  if (!client || isNaN(amount)) {
    showToast('Veuillez remplir correctement les champs obligatoires.', '⚠️');
    return;
  }

  if (id) {
    // Editing existing order
    const index = orders.findIndex(o => o.id === id);
    if (index !== -1) {
      orders[index] = { ...orders[index], client, email, amount, status, items, date };
      saveOrders();
      showToast(`Commande ${id} mise à jour !`);
    }
  } else {
    // Create new order
    const newOrder = {
      id: generateOrderId(),
      client,
      email,
      amount,
      status,
      items,
      date
    };
    orders.unshift(newOrder);
    saveOrders();
    showToast(`Commande ${newOrder.id} créée avec succès !`);
  }

  closeModal();
  render();
}

function deleteOrder(id) {
  if (confirm(`Voulez-vous vraiment supprimer définitivement la commande ${id} ?`)) {
    orders = orders.filter(o => o.id !== id);
    saveOrders();
    render();
    showToast(`Commande ${id} supprimée.`);
  }
}

function updateOrderStatusInline(id, newStatus) {
  const order = orders.find(o => o.id === id);
  if (order) {
    order.status = newStatus;
    saveOrders();
    render();
    showToast(`Statut de ${id} mis à jour : ${newStatus}`);
  }
}

function exportToCsv() {
  if (orders.length === 0) {
    showToast('Aucune commande à exporter.', '⚠️');
    return;
  }
  
  const headers = ['ID', 'Client', 'Email', 'Articles', 'Montant', 'Statut', 'Date'];
  const rows = orders.map(o => [
    `"${o.id}"`,
    `"${(o.client || '').replace(/"/g, '""')}"`,
    `"${(o.email || '').replace(/"/g, '""')}"`,
    `"${(o.items || '').replace(/"/g, '""')}"`,
    `"${o.amount}"`,
    `"${o.status}"`,
    `"${o.date}"`
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `commandes_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('Export CSV téléchargé !', '📥');
}

function resetAllFilters() {
  searchInput.value = '';
  statusFilter.value = 'all';
  sortBy.value = 'date-desc';
  render();
}

function attachEventListeners() {
  searchInput.addEventListener('input', render);
  statusFilter.addEventListener('change', render);
  sortBy.addEventListener('change', render);
  btnResetFilters.addEventListener('click', resetAllFilters);
  btnResetEmpty.addEventListener('click', resetAllFilters);

  btnOpenNewModal.addEventListener('click', () => openModal(null));
  btnCloseModal.addEventListener('click', closeModal);
  btnCancelModal.addEventListener('click', closeModal);
  orderForm.addEventListener('submit', handleFormSubmit);
  btnExportCsv.addEventListener('click', exportToCsv);

  // Table action clicks delegation
  ordersTableBody.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    const id = btn.getAttribute('data-id');
    if (action === 'delete') {
      deleteOrder(id);
    } else if (action === 'edit') {
      const order = orders.find(o => o.id === id);
      if (order) openModal(order);
    }
  });

  // Table inline status select change delegation
  ordersTableBody.addEventListener('change', (e) => {
    if (e.target.classList.contains('status-inline-select')) {
      const id = e.target.getAttribute('data-id');
      const newStatus = e.target.value;
      updateOrderStatusInline(id, newStatus);
    }
  });

  // Close modal on click outside backdrop
  orderModal.addEventListener('click', (e) => {
    if (e.target === orderModal) {
      closeModal();
    }
  });

  // Escape key closes modal
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !orderModal.classList.contains('hidden')) {
      closeModal();
    }
  });
}

// Run on load
document.addEventListener('DOMContentLoaded', init);
