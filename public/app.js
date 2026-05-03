// Variables globales
let lignesVente = [];
let lignesAchat = [];

// Navigation entre sections
function showSection(sectionId) {
    document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
    
    // Charger les données selon la section
    switch(sectionId) {
        case 'fournisseurs': chargerFournisseurs(); break;
        case 'clients': chargerClients(); break;
        case 'produits': chargerProduits(); break;
        case 'ventes': chargerVentes(); populateSelects(); break;
        case 'achats': chargerAchats(); populateSelects(); break;
    }
}

// Réinitialiser un formulaire
function resetForm(formId) {
    const form = document.getElementById(formId);
    form.reset();
    const hiddenId = form.querySelector('input[type="hidden"]');
    if (hiddenId) hiddenId.value = '';
}

// ==================== FOURNISSEURS ====================
document.getElementById('form-fournisseur').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('fournisseur-id').value;
    const data = {
        nom: document.getElementById('fournisseur-nom').value,
        rc: document.getElementById('fournisseur-rc').value,
        nif: document.getElementById('fournisseur-nif').value,
        adresse: document.getElementById('fournisseur-adresse').value,
        telephone: document.getElementById('fournisseur-telephone').value
    };

    const url = id ? `/api/fournisseurs/${id}` : '/api/fournisseurs';
    const method = id ? 'PUT' : 'POST';

    await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    resetForm('form-fournisseur');
    chargerFournisseurs();
});

async function chargerFournisseurs() {
    const res = await fetch('/api/fournisseurs');
    const data = await res.json();
    const tbody = document.getElementById('table-fournisseurs');
    tbody.innerHTML = data.map(f => `
        <tr>
            <td>${f.id_fournisseur}</td>
            <td>${f.nom}</td>
            <td>${f.rc || '-'}</td>
            <td>${f.nif || '-'}</td>
            <td>${f.adresse || '-'}</td>
            <td>${f.telephone || '-'}</td>
            <td>
                <button class="action-btn edit-btn" onclick="editFournisseur(${f.id_fournisseur})">Modifier</button>
                <button class="action-btn delete-btn" onclick="deleteFournisseur(${f.id_fournisseur})">Supprimer</button>
            </td>
        </tr>
    `).join('');
}

async function editFournisseur(id) {
    const res = await fetch('/api/fournisseurs');
    const data = await res.json();
    const f = data.find(x => x.id_fournisseur === id);
    if (f) {
        document.getElementById('fournisseur-id').value = f.id_fournisseur;
        document.getElementById('fournisseur-nom').value = f.nom;
        document.getElementById('fournisseur-rc').value = f.rc;
        document.getElementById('fournisseur-nif').value = f.nif;
        document.getElementById('fournisseur-adresse').value = f.adresse;
        document.getElementById('fournisseur-telephone').value = f.telephone;
    }
}

async function deleteFournisseur(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce fournisseur ?')) {
        await fetch(`/api/fournisseurs/${id}`, { method: 'DELETE' });
        chargerFournisseurs();
    }
}

// ==================== CLIENTS ====================
document.getElementById('form-client').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('client-id').value;
    const data = {
        nom: document.getElementById('client-nom').value,
        rc: document.getElementById('client-rc').value,
        nif: document.getElementById('client-nif').value,
        adresse: document.getElementById('client-adresse').value,
        telephone: document.getElementById('client-telephone').value
    };

    const url = id ? `/api/clients/${id}` : '/api/clients';
    const method = id ? 'PUT' : 'POST';

    await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    resetForm('form-client');
    chargerClients();
});

async function chargerClients() {
    const res = await fetch('/api/clients');
    const data = await res.json();
    const tbody = document.getElementById('table-clients');
    tbody.innerHTML = data.map(c => `
        <tr>
            <td>${c.id_client}</td>
            <td>${c.nom}</td>
            <td>${c.rc || '-'}</td>
            <td>${c.nif || '-'}</td>
            <td>${c.adresse || '-'}</td>
            <td>${c.telephone || '-'}</td>
            <td>
                <button class="action-btn edit-btn" onclick="editClient(${c.id_client})">Modifier</button>
                <button class="action-btn delete-btn" onclick="deleteClient(${c.id_client})">Supprimer</button>
            </td>
        </tr>
    `).join('');
}

async function editClient(id) {
    const res = await fetch('/api/clients');
    const data = await res.json();
    const c = data.find(x => x.id_client === id);
    if (c) {
        document.getElementById('client-id').value = c.id_client;
        document.getElementById('client-nom').value = c.nom;
        document.getElementById('client-rc').value = c.rc;
        document.getElementById('client-nif').value = c.nif;
        document.getElementById('client-adresse').value = c.adresse;
        document.getElementById('client-telephone').value = c.telephone;
    }
}

async function deleteClient(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
        await fetch(`/api/clients/${id}`, { method: 'DELETE' });
        chargerClients();
    }
}

// ==================== PRODUITS ====================
document.getElementById('form-produit').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('produit-id').value;
    const data = {
        designation: document.getElementById('produit-designation').value,
        dernier_prix_achat: parseFloat(document.getElementById('produit-prix-achat').value) || 0,
        categorie: document.getElementById('produit-categorie').value
    };

    const url = id ? `/api/produits/${id}` : '/api/produits';
    const method = id ? 'PUT' : 'POST';

    await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    resetForm('form-produit');
    chargerProduits();
});

async function chargerProduits() {
    const res = await fetch('/api/produits');
    const data = await res.json();
    const tbody = document.getElementById('table-produits');
    tbody.innerHTML = data.map(p => `
        <tr>
            <td>${p.id_produit}</td>
            <td>${p.designation}</td>
            <td>${p.dernier_prix_achat.toFixed(2)} DA</td>
            <td>${p.categorie || '-'}</td>
            <td>
                <button class="action-btn edit-btn" onclick="editProduit(${p.id_produit})">Modifier</button>
                <button class="action-btn delete-btn" onclick="deleteProduit(${p.id_produit})">Supprimer</button>
            </td>
        </tr>
    `).join('');
}

async function editProduit(id) {
    const res = await fetch('/api/produits');
    const data = await res.json();
    const p = data.find(x => x.id_produit === id);
    if (p) {
        document.getElementById('produit-id').value = p.id_produit;
        document.getElementById('produit-designation').value = p.designation;
        document.getElementById('produit-prix-achat').value = p.dernier_prix_achat;
        document.getElementById('produit-categorie').value = p.categorie;
    }
}

async function deleteProduit(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
        await fetch(`/api/produits/${id}`, { method: 'DELETE' });
        chargerProduits();
    }
}

// ==================== VENTES ====================
function ajouterLigneVente() {
    const produitSelect = document.querySelector('.detail-produit');
    const quantiteInput = document.querySelector('.detail-quantite');
    const prixInput = document.querySelector('.detail-prix');

    const produitId = parseInt(produitSelect.value);
    const produitNom = produitSelect.options[produitSelect.selectedIndex].text;
    const quantite = parseInt(quantiteInput.value);
    const prix = parseFloat(prixInput.value);

    if (!produitId || !quantite || !prix) {
        alert('Veuillez remplir tous les champs');
        return;
    }

    lignesVente.push({
        id_produit: produitId,
        produit_nom: produitNom,
        quantite,
        prix_vente_unitaire: prix,
        montant_vente: quantite * prix
    });

    updateDetailsVente();
    quantiteInput.value = '';
    prixInput.value = '';
}

function updateDetailsVente() {
    const container = document.getElementById('details-vente');
    let html = '<h3>Détails de la vente</h3>';
    
    lignesVente.forEach((ligne, index) => {
        html += `
            <div class="detail-row">
                <span>${ligne.produit_nom}</span>
                <span>${ligne.quantite} x ${ligne.prix_vente_unitaire.toFixed(2)} DA</span>
                <span>= ${ligne.montant_vente.toFixed(2)} DA</span>
                <button type="button" onclick="supprimerLigneVente(${index})" style="background:#e74c3c;padding:5px 10px;">×</button>
            </div>
        `;
    });

    html += `
        <div class="detail-row">
            <select class="detail-produit" required>
                <option value="">Produit</option>
                ${getProduitsOptions()}
            </select>
            <input type="number" class="detail-quantite" placeholder="Quantité" min="1" required>
            <input type="number" class="detail-prix" placeholder="Prix Unitaire" step="0.01" min="0" required>
            <button type="button" onclick="ajouterLigneVente()">+</button>
        </div>
    `;

    container.innerHTML = html;
    
    const total = lignesVente.reduce((sum, l) => sum + l.montant_vente, 0);
    document.getElementById('vente-total').textContent = total.toFixed(2);
}

function getProduitsOptions() {
    return Array.from(document.querySelectorAll('#produits table tbody tr'))
        .map(row => {
            const cells = row.querySelectorAll('td');
            const id = cells[0].textContent;
            const nom = cells[1].textContent;
            return `<option value="${id}">${nom}</option>`;
        }).join('');
}

function supprimerLigneVente(index) {
    lignesVente.splice(index, 1);
    updateDetailsVente();
}

document.getElementById('form-vente').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (lignesVente.length === 0) {
        alert('Veuillez ajouter au moins un produit');
        return;
    }

    const data = {
        id_client: parseInt(document.getElementById('vente-client').value),
        id_utilisateur: 1, // Utilisateur par défaut
        mode_paiement: document.getElementById('vente-mode-paiement').value,
        details: lignesVente
    };

    await fetch('/api/ventes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    lignesVente = [];
    updateDetailsVente();
    document.getElementById('form-vente').reset();
    chargerVentes();
});

async function chargerVentes() {
    const res = await fetch('/api/ventes');
    const data = await res.json();
    const tbody = document.getElementById('table-ventes');
    tbody.innerHTML = data.map(v => `
        <tr>
            <td>${v.id_vente}</td>
            <td>${new Date(v.date_heure).toLocaleString('fr-FR')}</td>
            <td>${v.client_nom || '-'}</td>
            <td>${v.montant_total.toFixed(2)} DA</td>
            <td>${v.mode_paiement}</td>
            <td>
                <button class="action-btn view-btn" onclick="voirDetailsVente(${v.id_vente})">Voir</button>
            </td>
        </tr>
    `).join('');
}

async function voirDetailsVente(id) {
    const res = await fetch(`/api/ventes/${id}/details`);
    const data = await res.json();
    
    let details = data.map(d => 
        `${d.designation}: ${d.quantite} x ${d.prix_vente_unitaire.toFixed(2)} = ${d.montant_vente.toFixed(2)} DA`
    ).join('<br>');
    
    alert('Détails de la vente:\n\n' + details);
}

// ==================== ACHATS ====================
function ajouterLigneAchat() {
    const produitSelect = document.querySelector('.detail-produit-achat');
    const quantiteInput = document.querySelector('.detail-quantite-achat');
    const prixInput = document.querySelector('.detail-prix-achat');

    const produitId = parseInt(produitSelect.value);
    const produitNom = produitSelect.options[produitSelect.selectedIndex].text;
    const quantite = parseInt(quantiteInput.value);
    const prix = parseFloat(prixInput.value);

    if (!produitId || !quantite || !prix) {
        alert('Veuillez remplir tous les champs');
        return;
    }

    lignesAchat.push({
        id_produit: produitId,
        produit_nom: produitNom,
        quantite,
        prix_unitaire_achat: prix
    });

    updateDetailsAchat();
    quantiteInput.value = '';
    prixInput.value = '';
}

function updateDetailsAchat() {
    const container = document.getElementById('details-achat');
    let html = '<h3>Détails de l\'achat</h3>';
    
    lignesAchat.forEach((ligne, index) => {
        html += `
            <div class="detail-row">
                <span>${ligne.produit_nom}</span>
                <span>${ligne.quantite} x ${ligne.prix_unitaire_achat.toFixed(2)} DA</span>
                <span>= ${(ligne.quantite * ligne.prix_unitaire_achat).toFixed(2)} DA</span>
                <button type="button" onclick="supprimerLigneAchat(${index})" style="background:#e74c3c;padding:5px 10px;">×</button>
            </div>
        `;
    });

    html += `
        <div class="detail-row">
            <select class="detail-produit-achat" required>
                <option value="">Produit</option>
                ${getProduitsOptions()}
            </select>
            <input type="number" class="detail-quantite-achat" placeholder="Quantité" min="1" required>
            <input type="number" class="detail-prix-achat" placeholder="Prix Unitaire Achat" step="0.01" min="0" required>
            <button type="button" onclick="ajouterLigneAchat()">+</button>
        </div>
    `;

    container.innerHTML = html;
    
    const total = lignesAchat.reduce((sum, l) => sum + (l.quantite * l.prix_unitaire_achat), 0);
    document.getElementById('achat-total').textContent = total.toFixed(2);
}

function supprimerLigneAchat(index) {
    lignesAchat.splice(index, 1);
    updateDetailsAchat();
}

document.getElementById('form-achat').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (lignesAchat.length === 0) {
        alert('Veuillez ajouter au moins un produit');
        return;
    }

    const data = {
        num_facture_fournisseur: document.getElementById('achat-num-facture').value,
        id_fournisseur: parseInt(document.getElementById('achat-fournisseur').value),
        id_utilisateur: 1, // Utilisateur par défaut
        details: lignesAchat
    };

    await fetch('/api/achats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    lignesAchat = [];
    updateDetailsAchat();
    document.getElementById('form-achat').reset();
    chargerAchats();
});

async function chargerAchats() {
    const res = await fetch('/api/achats');
    const data = await res.json();
    const tbody = document.getElementById('table-achats');
    tbody.innerHTML = data.map(a => `
        <tr>
            <td>${a.id_achat}</td>
            <td>${new Date(a.date_achat).toLocaleString('fr-FR')}</td>
            <td>${a.fournisseur_nom || '-'}</td>
            <td>${a.num_facture_fournisseur || '-'}</td>
            <td>${a.montant_total.toFixed(2)} DA</td>
            <td>
                <button class="action-btn view-btn" onclick="voirDetailsAchat(${a.id_achat})">Voir</button>
            </td>
        </tr>
    `).join('');
}

async function voirDetailsAchat(id) {
    const res = await fetch(`/api/achats/${id}/details`);
    const data = await res.json();
    
    let details = data.map(d => 
        `${d.designation}: ${d.quantite} x ${d.prix_unitaire_achat.toFixed(2)} = ${(d.quantite * d.prix_unitaire_achat).toFixed(2)} DA`
    ).join('<br>');
    
    alert('Détails de l\'achat:\n\n' + details);
}

// ==================== UTILITAIRES ====================
async function populateSelects() {
    // Populate clients select
    const clientsRes = await fetch('/api/clients');
    const clients = await clientsRes.json();
    const clientSelect = document.getElementById('vente-client');
    clientSelect.innerHTML = '<option value="">Sélectionner Client</option>' + 
        clients.map(c => `<option value="${c.id_client}">${c.nom}</option>`).join('');

    // Populate fournisseurs select
    const fournisseursRes = await fetch('/api/fournisseurs');
    const fournisseurs = await fournisseursRes.json();
    const fournisseurSelect = document.getElementById('achat-fournisseur');
    fournisseurSelect.innerHTML = '<option value="">Sélectionner Fournisseur</option>' + 
        fournisseurs.map(f => `<option value="${f.id_fournisseur}">${f.nom}</option>`).join('');

    // Populate produits selects
    const produitsRes = await fetch('/api/produits');
    const produits = await produitsRes.json();
    const produitsOptions = produits.map(p => `<option value="${p.id_produit}">${p.designation}</option>`).join('');
    
    const produitSelects = document.querySelectorAll('.detail-produit, .detail-produit-achat');
    produitSelects.forEach(select => {
        select.innerHTML = '<option value="">Produit</option>' + produitsOptions;
    });
}

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    showSection('fournisseurs');
});
