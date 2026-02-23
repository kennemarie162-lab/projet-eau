// Variables globales
let currentClient = null;
let currentOrder = {
    productId: '',
    productName: '',
    price: 0,
    quantity: 1,
    image: '',
    color: ''
};

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    // Vérifier la session
    const clientData = localStorage.getItem('currentClient');
    if (!clientData) {
        window.location.href = 'index.html';
        return;
    }
    
    currentClient = JSON.parse(clientData);
    
    // Afficher les informations
    document.getElementById('clientPhone').textContent = currentClient.phone;
    document.getElementById('profilePhone').textContent = currentClient.phone;
    document.getElementById('profileDate').textContent = new Date(currentClient.dateInscription).toLocaleDateString('fr-FR');
    
    // Date du jour
    document.getElementById('currentDate').textContent = new Date().toLocaleDateString('fr-FR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // Charger les données
    loadDashboard();
    loadHistory();
});

// Afficher une page
function showPage(page) {
    // Mettre à jour la navigation
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.classList.remove('active');
    });
    event.target.closest('a').classList.add('active');
    
    // Afficher la page
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });
    document.getElementById(page + '-page').classList.add('active');
    
    // Charger les données si nécessaire
    if (page === 'dashboard') loadDashboard();
    if (page === 'historique') loadHistory();
    if (page === 'profil') loadProfile();
}

// Charger le dashboard
function loadDashboard() {
    const commandes = JSON.parse(localStorage.getItem('commandes')) || [];
    const mesCommandes = commandes.filter(c => c.clientId === currentClient.id);
    
    // Statistiques
    const totalCommandes = mesCommandes.length;
    const totalDepense = mesCommandes.reduce((sum, c) => sum + c.total, 0);
    const creditEnCours = currentClient.creance;
    
    document.getElementById('totalCommandes').textContent = totalCommandes;
    document.getElementById('totalDepense').textContent = totalDepense + ' FCFA';
    document.getElementById('creditEnCours').textContent = creditEnCours + ' FCFA';
    
    // Dernières commandes
    const recentes = mesCommandes.slice(-5).reverse();
    const recentDiv = document.getElementById('recentOrders');
    
    if (recentes.length === 0) {
        recentDiv.innerHTML = '<p class="no-data">Aucune commande récente</p>';
        return;
    }
    
    recentDiv.innerHTML = recentes.map(c => `
        <div class="order-item">
            <span>${new Date(c.date).toLocaleDateString()}</span>
            <span>${c.productName} x${c.quantity}</span>
            <span>${c.total} FCFA</span>
            <span class="status-badge ${c.status}">${getStatusText(c.status)}</span>
        </div>
    `).join('');
}

// Charger l'historique
function loadHistory() {
    const commandes = JSON.parse(localStorage.getItem('commandes')) || [];
    const mesCommandes = commandes
        .filter(c => c.clientId === currentClient.id)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const historyDiv = document.getElementById('historyList');
    
    if (mesCommandes.length === 0) {
        historyDiv.innerHTML = '<p class="no-data">Aucune commande</p>';
        return;
    }
    
    historyDiv.innerHTML = mesCommandes.map(c => `
        <div class="history-item">
            <span class="date">${new Date(c.date).toLocaleDateString()}</span>
            <span class="product">${c.productName} x${c.quantity}</span>
            <span class="amount">${c.total} FCFA</span>
            <span class="status-badge ${c.status}">${getStatusText(c.status)}</span>
        </div>
    `).join('');
}

// Charger le profil
function loadProfile() {
    const commandes = JSON.parse(localStorage.getItem('commandes')) || [];
    const mesCommandes = commandes.filter(c => c.clientId === currentClient.id);
    
    document.getElementById('profileTotalCmd').textContent = mesCommandes.length;
    document.getElementById('profileTotalDep').textContent = mesCommandes.reduce((sum, c) => sum + c.total, 0) + ' FCFA';
    document.getElementById('profileCredit').textContent = currentClient.creance + ' FCFA';
}

// Filtrer l'historique
function filterHistory() {
    const filter = document.getElementById('historyFilter').value;
    const commandes = JSON.parse(localStorage.getItem('commandes')) || [];
    let mesCommandes = commandes.filter(c => c.clientId === currentClient.id);
    
    if (filter !== 'all') {
        mesCommandes = mesCommandes.filter(c => c.status === filter);
    }
    
    mesCommandes = mesCommandes.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const historyDiv = document.getElementById('historyList');
    
    if (mesCommandes.length === 0) {
        historyDiv.innerHTML = '<p class="no-data">Aucune commande</p>';
        return;
    }
    
    historyDiv.innerHTML = mesCommandes.map(c => `
        <div class="history-item">
            <span class="date">${new Date(c.date).toLocaleDateString()}</span>
            <span class="product">${c.productName} x${c.quantity}</span>
            <span class="amount">${c.total} FCFA</span>
            <span class="status-badge ${c.status}">${getStatusText(c.status)}</span>
        </div>
    `).join('');
}

// Commande rapide
function quickOrder(id, name, price, color) {
    currentOrder = {
        productId: id,
        productName: name,
        price: price,
        quantity: 1,
        image: `images/${id === 'bouteille' ? 'bouteille-20l' : id === 'jaune' ? 'sachet-jaune' : 'sachet-bleu'}.png`,
        color: color
    };
    showOrderModal();
}

// Ouvrir le modal de commande
function openOrderModal(id, name, price, image, color) {
    currentOrder = {
        productId: id,
        productName: name,
        price: price,
        quantity: 1,
        image: image,
        color: color
    };
    showOrderModal();
}

// Afficher le modal de commande
function showOrderModal() {
    const modal = document.getElementById('orderModal');
    const bgColor = currentOrder.color === 'blue' ? '#3498db' : '#f1c40f';
    const textColor = currentOrder.color === 'blue' ? 'white' : '#333';
    
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header" style="background: ${bgColor};">
                <h2><i class="fas fa-shopping-cart"></i> Commander ${currentOrder.productName}</h2>
                <button class="modal-close" onclick="closeModal('orderModal')">×</button>
            </div>
            <div class="modal-body">
                <div style="text-align: center; margin-bottom: 20px;">
                    <img src="${currentOrder.image}" alt="${currentOrder.productName}" style="max-width: 120px;">
                </div>
                
                <div class="quantity-control">
                    <button class="quantity-btn minus" onclick="updateQuantity(-1)">-</button>
                    <input type="number" id="modalQuantity" class="quantity-input" value="${currentOrder.quantity}" min="1" readonly>
                    <button class="quantity-btn plus" onclick="updateQuantity(1)">+</button>
                </div>
                
                <div class="address-field">
                    <label><i class="fas fa-map-marker-alt"></i> Adresse de livraison</label>
                    <textarea id="deliveryAddress" placeholder="Entrez votre adresse complète..."></textarea>
                </div>
                
                <div class="payment-options">
                    <div class="payment-card" onclick="selectPayment('orange')" id="payOrange">
                        <i class="fas fa-mobile-alt" style="color: #ff6b00;"></i>
                        <span>Orange Money</span>
                    </div>
                    <div class="payment-card" onclick="selectPayment('mtn')" id="payMtn">
                        <i class="fas fa-mobile-alt" style="color: #ffcc00;"></i>
                        <span>Mobile Money</span>
                    </div>
                    <div class="payment-card" onclick="selectPayment('credit')" id="payCredit">
                        <i class="fas fa-credit-card" style="color: #27ae60;"></i>
                        <span>Crédit</span>
                    </div>
                </div>
                
                <div class="modal-total">
                    <span>Total</span>
                    <span id="modalTotal">${currentOrder.price} FCFA</span>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-cancel" onclick="closeModal('orderModal')">Annuler</button>
                <button class="btn-confirm" style="background: ${bgColor};" onclick="showConfirmModal()">Continuer</button>
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
}

// Mettre à jour la quantité
function updateQuantity(delta) {
    const input = document.getElementById('modalQuantity');
    let newQty = currentOrder.quantity + delta;
    if (newQty < 1) newQty = 1;
    
    currentOrder.quantity = newQty;
    input.value = newQty;
    
    const total = currentOrder.price * newQty;
    document.getElementById('modalTotal').textContent = total + ' FCFA';
}

// Sélectionner le paiement
function selectPayment(method) {
    currentOrder.payment = method;
    
    document.querySelectorAll('.payment-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    document.getElementById('pay' + method.charAt(0).toUpperCase() + method.slice(1)).classList.add('selected');
}

// Afficher le modal de confirmation
function showConfirmModal() {
    if (!currentOrder.payment) {
        showNotification('Veuillez choisir un mode de paiement', 'warning');
        return;
    }
    
    const address = document.getElementById('deliveryAddress').value;
    if (!address) {
        showNotification('Veuillez entrer votre adresse de livraison', 'warning');
        return;
    }
    
    closeModal('orderModal');
    
    const modal = document.getElementById('confirmModal');
    const total = currentOrder.price * currentOrder.quantity;
    const bgColor = currentOrder.color === 'blue' ? '#3498db' : '#f1c40f';
    
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header" style="background: ${bgColor};">
                <h2><i class="fas fa-check-circle"></i> Confirmer la commande</h2>
                <button class="modal-close" onclick="closeModal('confirmModal')">×</button>
            </div>
            <div class="modal-body">
                <div class="confirm-details">
                    <div class="confirm-row">
                        <span>Produit</span>
                        <strong>${currentOrder.productName}</strong>
                    </div>
                    <div class="confirm-row">
                        <span>Quantité</span>
                        <strong>${currentOrder.quantity}</strong>
                    </div>
                    <div class="confirm-row">
                        <span>Prix unitaire</span>
                        <strong>${currentOrder.price} FCFA</strong>
                    </div>
                    <div class="confirm-row total">
                        <span>Total</span>
                        <strong style="color: ${bgColor};">${total} FCFA</strong>
                    </div>
                    <div class="confirm-row">
                        <span>Paiement</span>
                        <strong>${getPaymentText(currentOrder.payment)}</strong>
                    </div>
                </div>
                
                <div style="margin: 20px 0;">
                    <strong><i class="fas fa-map-marker-alt"></i> Adresse:</strong>
                    <p style="margin-top: 10px; color: var(--gray-dark);">${address}</p>
                </div>
                
                <p style="text-align: center;">Confirmez-vous cette commande ?</p>
            </div>
            <div class="modal-footer">
                <button class="btn-cancel" onclick="closeModal('confirmModal')">Annuler</button>
                <button class="btn-confirm" style="background: ${bgColor};" onclick="validateOrder()">Confirmer</button>
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
}

// Valider la commande
function validateOrder() {
    closeModal('confirmModal');
    
    const commande = {
        id: Date.now(),
        clientId: currentClient.id,
        clientPhone: currentClient.phone,
        productId: currentOrder.productId,
        productName: currentOrder.productName,
        quantity: currentOrder.quantity,
        price: currentOrder.price,
        total: currentOrder.price * currentOrder.quantity,
        payment: currentOrder.payment,
        status: currentOrder.payment === 'credit' ? 'credit' : 'pending',
        date: new Date().toISOString(),
        address: document.getElementById('deliveryAddress').value
    };
    
    // Sauvegarder la commande
    let commandes = JSON.parse(localStorage.getItem('commandes')) || [];
    commandes.push(commande);
    localStorage.setItem('commandes', JSON.stringify(commandes));
    
    // Mettre à jour les stats du client
    updateClientStats(commande);
    
    // Afficher le succès
    showSuccessModal(commande);
    
    // Notifier l'admin
    setTimeout(() => {
        showNotification('Nouvelle commande reçue!', 'info');
    }, 1000);
}

// Afficher le modal de succès
function showSuccessModal(commande) {
    const modal = document.getElementById('successModal');
    const bgColor = currentOrder.color === 'blue' ? '#3498db' : '#f1c40f';
    
    modal.innerHTML = `
        <div class="modal-content success-modal">
            <div class="modal-body">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h2 class="success-message">Commande confirmée !</h2>
                
                <div class="success-details">
                    <p>Votre commande a été enregistrée avec succès.</p>
                    <p><strong>Total:</strong> ${commande.total} FCFA</p>
                    <p><strong>Paiement:</strong> ${getPaymentText(commande.payment)}</p>
                    ${commande.payment === 'credit' ? 
                        '<p style="color: #e74c3c;">Cette commande est à crédit.</p>' : 
                        '<p style="color: #f39c12;">En attente de validation.</p>'
                    }
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-confirm" style="background: ${bgColor};" onclick="closeModal('successModal')">OK</button>
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
    
    // Simuler la validation pour les paiements normaux
    if (commande.payment !== 'credit') {
        setTimeout(() => {
            validateByAdmin(commande.id);
        }, 5000);
    }
}

// Simulation validation admin
function validateByAdmin(orderId) {
    let commandes = JSON.parse(localStorage.getItem('commandes')) || [];
    const index = commandes.findIndex(c => c.id === orderId);
    
    if (index !== -1 && commandes[index].status === 'pending') {
        commandes[index].status = 'confirmed';
        localStorage.setItem('commandes', JSON.stringify(commandes));
        
        showNotification('✅ Votre commande a été validée! Livraison gratuite en cours.', 'success');
        loadDashboard();
    }
}

// Mettre à jour les stats client
function updateClientStats(commande) {
    let clients = JSON.parse(localStorage.getItem('clients')) || [];
    const index = clients.findIndex(c => c.id === currentClient.id);
    
    if (index !== -1) {
        clients[index].totalCommandes += 1;
        clients[index].totalDepense += commande.total;
        
        if (commande.payment === 'credit') {
            clients[index].creance += commande.total;
        }
        
        localStorage.setItem('clients', JSON.stringify(clients));
        currentClient = clients[index];
    }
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
        'credit': 'À crédit'
    };
    return texts[status] || status;
}

// Déconnexion
function logout() {
    localStorage.removeItem('currentClient');
    localStorage.removeItem('userType');
    window.location.href = 'index.html';
}