// Connexion client
function loginClient(event) {
    event.preventDefault();
    
    const phone = document.getElementById('clientPhone').value;
    
    if (!phone) {
        showNotification('Veuillez entrer votre numéro de téléphone', 'warning');
        return;
    }
    
    if (phone.length < 9 || phone.length > 12) {
        showNotification('Numéro de téléphone invalide', 'warning');
        return;
    }
    
    // Récupérer la liste des clients
    let clients = JSON.parse(localStorage.getItem('clients')) || [];
    
    // Chercher le client
    let client = clients.find(c => c.phone === phone);
    
    if (!client) {
        // Nouveau client
        client = {
            id: Date.now(),
            phone: phone,
            dateInscription: new Date().toISOString(),
            totalCommandes: 0,
            totalDepense: 0,
            creance: 0
        };
        clients.push(client);
        localStorage.setItem('clients', JSON.stringify(clients));
    }
    
    // Sauvegarder la session
    localStorage.setItem('currentClient', JSON.stringify(client));
    localStorage.setItem('userType', 'client');
    
    showNotification('Connexion réussie! Redirection...', 'success');
    
    setTimeout(() => {
        window.location.href = 'client.html';
    }, 1500);
}

// Connexion admin
function loginAdmin(event) {
    event.preventDefault();
    
    const username = document.getElementById('adminUser').value;
    const password = document.getElementById('adminPass').value;
    
    if (username === 'admin' && password === 'admin123') {
        localStorage.setItem('userType', 'admin');
        showNotification('Connexion administrateur réussie!', 'success');
        
        setTimeout(() => {
            window.location.href = 'admin.html';
        }, 1500);
    } else {
        showNotification('Identifiants incorrects', 'warning');
    }
}

// Notification
function showNotification(message, type) {
    const notif = document.getElementById('notificationArea');
    if (!notif) return;
    
    notif.style.display = 'flex';
    notif.className = `notification ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
    notif.innerHTML = `<i class="fas ${icon}"></i><span>${message}</span>`;
    
    setTimeout(() => {
        notif.style.display = 'none';
    }, 3000);
}