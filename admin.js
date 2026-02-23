// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    if (localStorage.getItem('userType') !== 'admin') {
        window.location.href = 'index.html';
        return;
    }
    
    initializeStocks();
    loadDashboard();
    loadCommandes();
    loadClients();
    loadCreances();
    loadStocks();
    
    document.getElementById('currentDate').textContent = new Date().toLocaleDateString('fr-FR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
});

// Initialiser les stocks
function initializeStocks() {
    if (!localStorage.getItem('stocks')) {
        const stocks = {
            bouteille: 100,
            jaune: 200,
            bleu: 200,
            historique: []
        };
        localStorage.setItem('stocks', JSON.stringify(stocks));
    }
}

// Afficher une page
function showPage(page) {
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.classList.remove('active');
    });
    event.target.closest('a').classList.add('active');
    
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });
    document.getElementById(page + '-page').classList.add('active');
    
    if (page === 'dashboard') loadDashboard();
    if (page === 'commandes') loadCommandes();
    if (page === 'clients') loadClients();
    if (page === 'creances') loadCreances();
    if (page === 'stocks') loadStocks();
}

// Charger le dashboard
function loadDashboard() {
    const commandes = JSON.parse(localStorage.getItem('commandes')) || [];
    const clients = JSON.parse(localStorage.getItem('clients')) || [];
    const stocks = JSON.parse(localStorage.getItem('stocks'));
    
    const today = new Date().toDateString();
    const commandesToday = commandes.filter(c => new Date(c.date).toDateString() === today).length;
    
    document.getElementById('statsCommandes').textContent = commandesToday;
    document.getElementById('statsClients').textContent = clients.length;
    document.getElementById('statsCreances').textContent = clients.reduce((s, c) => s + c.creance, 0) + ' FCFA';
    document.getElementById('statsStock').textContent = stocks.bouteille + stocks.jaune + stocks.bleu;
    document.getElementById('pendingBadge').textContent = commandes.filter(c => c.status === 'pending').length;
    
    // Alertes stock
    const alerts = [];
    if (stocks.bouteille < 20) alerts.push({ produit: 'Bouteilles 20L', stock: stocks.bouteille });
    if (stocks.jaune < 50) alerts.push({ produit: 'Sachets Jaunes', stock: stocks.jaune });
    if (stocks.bleu < 50) alerts.push({ produit: 'Sachets Bleus', stock: stocks.bleu });
    
    const alertsDiv = document.getElementById('stockAlerts');
    if (alerts.length === 0) {
        alertsDiv.innerHTML = '<p class="no-data">Aucune alerte</p>';
    } else {
        alertsDiv.innerHTML = alerts.map(a => `
            <div class="alert-item">
                <i class="fas fa-exclamation-triangle"></i>
                <div>
                    <strong>${a.produit}</strong>
                    <p>Stock: ${a.stock} (seuil atteint)</p>
                </div>
            </div>
        `).join('');
    }
    
    // Dernières commandes
    const recentes = commandes.slice(-5).reverse();
    const recentDiv = document.getElementById('recentOrders');
    
    if (recentes.length === 0) {
        recentDiv.innerHTML = '<p class="no-data">Aucune commande</p>';
        return;
    }
    
    let html = '<table><tr><th>Client</th><th>Produit</th><th>Total</th><th>Statut</th></tr>';
    recentes.forEach(c => {
        html += `
            <tr>
                <td>${c.clientPhone}</td>
                <td>${c.productName} x${c.quantity}</td>
                <td>${c.total} FCFA</td>
                <td><span class="status-badge ${c.status}">${getStatusText(c.status)}</span></td>
            </tr>
        `;
    });
    html += '</table>';
    recentDiv.innerHTML = html;
}

// Charger les commandes
function loadCommandes(filter = 'all') {
    const commandes = JSON.parse(localStorage.getItem('commandes')) || [];
    let filtered = commandes;
    
    if (filter !== 'all') {
        filtered = commandes.filter(c => c.status === filter);
    }
    
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const tableDiv = document.getElementById('commandesTable');
    
    if (filtered.length === 0) {
        tableDiv.innerHTML = '<p class="no-data">Aucune commande</p>';
        return;
    }
    
    let html = '<table><tr><th>Client</th><th>Produit</th><th>Qté</th><th>Total</th><th>Paiement</th><th>Statut</th><th>Date</th><th>Actions</th></tr>';
    
    filtered.forEach(c => {
        html += `
            <tr>
                <td>${c.clientPhone}</td>
                <td>${c.productName}</td>
                <td>${c.quantity}</td>
                <td>${c.total} FCFA</td>
                <td>${getPaymentText(c.payment)}</td>
                <td><span class="status-badge ${c.status}">${getStatusText(c.status)}</span></td>
                <td>${new Date(c.date).toLocaleDateString()}</td>
                <td>
                    ${c.status === 'pending' ? 
                        `<button class="action-btn confirm-btn" onclick="confirmOrder(${c.id})">Confirmer</button>` : ''}
                    ${c.status === 'credit' ?
                        `<button class="action-btn pay-btn" onclick="markAsPaid(${c.id})">Payer</button>` : ''}
                </td>
            </tr>
        `;
    });
    
    html += '</table>';
    tableDiv.innerHTML = html;
}

// Filtrer les commandes
function filterCommandes() {
    const filter = document.getElementById('commandeFilter').value;
    loadCommandes(filter);
}

// Confirmer une commande
function confirmOrder(orderId) {
    let commandes = JSON.parse(localStorage.getItem('commandes')) || [];
    const index = commandes.findIndex(c => c.id === orderId);
    
    if (index !== -1) {
        commandes[index].status = 'confirmed';
        localStorage.setItem('commandes', JSON.stringify(commandes));
        
        updateStockFromOrder(commandes[index]);
        
        showNotification('Commande confirmée', 'success');
        loadCommandes();
        loadDashboard();
    }
}

// Marquer comme payé
function markAsPaid(orderId) {
    let commandes = JSON.parse(localStorage.getItem('commandes')) || [];
    const index = commandes.findIndex(c => c.id === orderId);
    
    if (index !== -1) {
        commandes[index].status = 'paid';
        localStorage.setItem('commandes', JSON.stringify(commandes));
        
        updateClientCredit(commandes[index].clientId, -commandes[index].total);
        
        showNotification('Paiement enregistré', 'success');
        loadCreances();
        loadClients();
        loadCommandes();
    }
}

// Charger les clients
function loadClients() {
    const clients = JSON.parse(localStorage.getItem('clients')) || [];
    const commandes = JSON.parse(localStorage.getItem('commandes')) || [];
    
    const tableDiv = document.getElementById('clientsTable');
    
    if (clients.length === 0) {
        tableDiv.innerHTML = '<p class="no-data">Aucun client</p>';
        return;
    }
    
    let html = '<table><tr><th>Téléphone</th><th>Inscription</th><th>Commandes</th><th>Dépensé</th><th>Créance</th></tr>';
    
    clients.forEach(c => {
        const clientCommandes = commandes.filter(cmd => cmd.clientId === c.id);
        const totalDepense = clientCommandes.reduce((s, cmd) => s + cmd.total, 0);
        
        html += `
            <tr>
                <td>${c.phone}</td>
                <td>${new Date(c.dateInscription).toLocaleDateString()}</td>
                <td>${c.totalCommandes}</td>
                <td>${totalDepense} FCFA</td>
                <td>${c.creance} FCFA</td>
            </tr>
        `;
    });
    
    html += '</table>';
    tableDiv.innerHTML = html;
}

// Charger les créances
function loadCreances() {
    const commandes = JSON.parse(localStorage.getItem('commandes')) || [];
    const creances = commandes.filter(c => c.payment === 'credit' && c.status !== 'paid');
    
    const totalCreances = creances.reduce((s, c) => s + c.total, 0);
    const clientsCredit = new Set(creances.map(c => c.clientId)).size;
    
    document.getElementById('totalCreances').textContent = totalCreances + ' FCFA';
    document.getElementById('nbClientsCredit').textContent = clientsCredit;
    
    const tableDiv = document.getElementById('creancesTable');
    
    if (creances.length === 0) {
        tableDiv.innerHTML = '<p class="no-data">Aucune créance</p>';
        return;
    }
    
    let html = '<table><tr><th>Client</th><th>Produit</th><th>Montant</th><th>Date</th><th>Action</th></tr>';
    
    creances.forEach(c => {
        html += `
            <tr>
                <td>${c.clientPhone}</td>
                <td>${c.productName} x${c.quantity}</td>
                <td>${c.total} FCFA</td>
                <td>${new Date(c.date).toLocaleDateString()}</td>
                <td>
                    <button class="action-btn pay-btn" onclick="markAsPaid(${c.id})">Payer</button>
                </td>
            </tr>
        `;
    });
    
    html += '</table>';
    tableDiv.innerHTML = html;
}

// Charger les stocks
function loadStocks() {
    const stocks = JSON.parse(localStorage.getItem('stocks'));
    
    document.getElementById('stockBouteille').textContent = stocks.bouteille;
    document.getElementById('stockJaune').textContent = stocks.jaune;
    document.getElementById('stockBleu').textContent = stocks.bleu;
    
    // Historique
    const historyDiv = document.getElementById('stockHistory');
    
    if (!stocks.historique || stocks.historique.length === 0) {
        historyDiv.innerHTML = '<p class="no-data">Aucun mouvement</p>';
        return;
    }
    
    let html = '<table><tr><th>Date</th><th>Produit</th><th>Type</th><th>Quantité</th><th>Stock</th></tr>';
    
    stocks.historique.slice(-10).reverse().forEach(m => {
        const produit = {
            bouteille: 'Bouteilles 20L',
            jaune: 'Sachets Jaunes',
            bleu: 'Sachets Bleus'
        }[m.produit];
        
        const type = m.difference > 0 ? 'Ajout' : 'Retrait';
        
        html += `
            <tr>
                <td>${new Date(m.date).toLocaleString()}</td>
                <td>${produit}</td>
                <td>${type}</td>
                <td>${Math.abs(m.difference)}</td>
                <td>${m.nouveau}</td>
            </tr>
        `;
    });
    
    html += '</table>';
    historyDiv.innerHTML = html;
}

// Mettre à jour un stock
function updateStock(produit) {
    const stocks = JSON.parse(localStorage.getItem('stocks'));
    const input = document.getElementById(`newStock${produit.charAt(0).toUpperCase() + produit.slice(1)}`);
    const newValue = parseInt(input.value);
    
    if (isNaN(newValue) || newValue < 0) {
        showNotification('Valeur invalide', 'warning');
        return;
    }
    
    const oldValue = stocks[produit];
    stocks[produit] = newValue;
    
    stocks.historique = stocks.historique || [];
    stocks.historique.push({
        date: new Date().toISOString(),
        produit: produit,
        ancien: oldValue,
        nouveau: newValue,
        difference: newValue - oldValue
    });
    
    localStorage.setItem('stocks', JSON.stringify(stocks));
    
    showNotification('Stock mis à jour', 'success');
    loadStocks();
    loadDashboard();
}

// Mettre à jour le stock depuis une commande
function updateStockFromOrder(commande) {
    const stocks = JSON.parse(localStorage.getItem('stocks'));
    const produit = commande.productId;
    
    if (stocks[produit] !== undefined) {
        stocks[produit] -= commande.quantity;
        localStorage.setItem('stocks', JSON.stringify(stocks));
    }
}

// Mettre à jour le crédit client
function updateClientCredit(clientId, montant) {
    let clients = JSON.parse(localStorage.getItem('clients')) || [];
    const index = clients.findIndex(c => c.id === clientId);
    
    if (index !== -1) {
        clients[index].creance += montant;
        localStorage.setItem('clients', JSON.stringify(clients));
    }
}

// Recherche client
function filterClients() {
    const search = document.getElementById('clientSearch').value.toLowerCase();
    const clients = JSON.parse(localStorage.getItem('clients')) || [];
    
    const filtered = clients.filter(c => c.phone.includes(search));
    
    const tableDiv = document.getElementById('clientsTable');
    
    if (filtered.length === 0) {
        tableDiv.innerHTML = '<p class="no-data">Aucun client trouvé</p>';
        return;
    }
    
    let html = '<table><tr><th>Téléphone</th><th>Inscription</th><th>Commandes</th><th>Dépensé</th><th>Créance</th></tr>';
    
    filtered.forEach(c => {
        html += `
            <tr>
                <td>${c.phone}</td>
                <td>${new Date(c.dateInscription).toLocaleDateString()}</td>
                <td>${c.totalCommandes}</td>
                <td>${c.totalDepense} FCFA</td>
                <td>${c.creance} FCFA</td>
            </tr>
        `;
    });
    
    html += '</table>';
    tableDiv.innerHTML = html;
}

// Afficher la confirmation de déconnexion
function showLogoutConfirm() {
    const modal = document.getElementById('logoutModal');
    
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header" style="background: #e74c3c;">
                <h2><i class="fas fa-sign-out-alt"></i> Déconnexion</h2>
                <button class="modal-close" onclick="closeModal('logoutModal')">×</button>
            </div>
            <div class="modal-body">
                <p style="text-align: center; margin: 20px;">Êtes-vous sûr de vouloir vous déconnecter ?</p>
            </div>
            <div class="modal-footer">
                <button class="btn-cancel" onclick="closeModal('logoutModal')">Annuler</button>
                <button class="btn-confirm" style="background: #e74c3c;" onclick="logout()">Déconnexion</button>
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
}

// Fermer un modal
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Notification
function showNotification(message, type) {
    const notif = document.getElementById('notificationArea');
    if (!notif) return;
    
    notif.style.display = 'flex';
    notif.className = `notification ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : type === 'warning' ? 'fa-exclamation-circle' : 'fa-info-circle';
    notif.innerHTML = `<i class="fas ${icon}"></i><span>${message}</span>`;
    
    setTimeout(() => {
        notif.style.display = 'none';
    }, 3000);
}

// Utilitaires
function getPaymentText(payment) {
    const texts = {
        'orange': 'Orange Money',
        'mtn': 'Mobile Money',
        'credit': 'Crédit'
    };
    return texts[payment] || payment;
}

function getStatusText(status) {
    const texts = {
        'pending': 'En attente',
        'confirmed': 'Confirmée',
        'credit': 'À crédit',
        'paid': 'Payée'
    };
    return texts[status] || status;
}

// Déconnexion
function logout() {
    localStorage.removeItem('userType');
    window.location.href = 'index.html';
}