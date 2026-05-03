const express = require('express');
const initSqlJs = require('sql.js');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../public')));

let db;

// Initialisation de la base de données
async function initDatabase() {
    const SQL = await initSqlJs();
    
    // Charger ou créer la base de données
    const dbPath = path.join(__dirname, '../cafe.db');
    let fileBuffer;
    
    if (fs.existsSync(dbPath)) {
        fileBuffer = fs.readFileSync(dbPath);
        db = new SQL.Database(fileBuffer);
    } else {
        db = new SQL.Database();
    }
    
    // Création des tables
    db.run(`CREATE TABLE IF NOT EXISTS FOURNISSEUR (
        id_fournisseur INTEGER PRIMARY KEY AUTOINCREMENT,
        nom TEXT NOT NULL,
        rc TEXT,
        nif TEXT,
        adresse TEXT,
        telephone TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS CLIENT (
        id_client INTEGER PRIMARY KEY AUTOINCREMENT,
        nom TEXT NOT NULL,
        rc TEXT,
        nif TEXT,
        adresse TEXT,
        telephone TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS PRODUIT (
        id_produit INTEGER PRIMARY KEY AUTOINCREMENT,
        designation TEXT NOT NULL,
        dernier_prix_achat REAL DEFAULT 0,
        categorie TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS UTILISATEUR (
        id_utilisateur INTEGER PRIMARY KEY AUTOINCREMENT,
        nom TEXT NOT NULL,
        role TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS VENTE (
        id_vente INTEGER PRIMARY KEY AUTOINCREMENT,
        date_heure DATETIME DEFAULT CURRENT_TIMESTAMP,
        montant_total REAL,
        mode_paiement TEXT,
        id_client INTEGER,
        id_utilisateur INTEGER,
        FOREIGN KEY (id_client) REFERENCES CLIENT(id_client),
        FOREIGN KEY (id_utilisateur) REFERENCES UTILISATEUR(id_utilisateur)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS DETAIL_VENTE (
        id_detail_vente INTEGER PRIMARY KEY AUTOINCREMENT,
        quantite INTEGER NOT NULL,
        prix_vente_unitaire REAL,
        montant_vente REAL,
        id_vente INTEGER,
        id_produit INTEGER,
        FOREIGN KEY (id_vente) REFERENCES VENTE(id_vente),
        FOREIGN KEY (id_produit) REFERENCES PRODUIT(id_produit)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS ACHAT_FOURNISSEUR (
        id_achat INTEGER PRIMARY KEY AUTOINCREMENT,
        num_facture_fournisseur TEXT,
        date_achat DATETIME DEFAULT CURRENT_TIMESTAMP,
        montant_total REAL,
        id_fournisseur INTEGER,
        id_utilisateur INTEGER,
        FOREIGN KEY (id_fournisseur) REFERENCES FOURNISSEUR(id_fournisseur),
        FOREIGN KEY (id_utilisateur) REFERENCES UTILISATEUR(id_utilisateur)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS DETAIL_ACHAT (
        id_detail_achat INTEGER PRIMARY KEY AUTOINCREMENT,
        quantite INTEGER NOT NULL,
        prix_unitaire_achat REAL,
        id_achat INTEGER,
        id_produit INTEGER,
        FOREIGN KEY (id_achat) REFERENCES ACHAT_FOURNISSEUR(id_achat),
        FOREIGN KEY (id_produit) REFERENCES PRODUIT(id_produit)
    )`);

    // Insérer un utilisateur par défaut s'il n'existe pas
    try {
        db.run(`INSERT INTO UTILISATEUR (nom, role) VALUES ('Admin', 'Administrateur')`);
    } catch(e) {
        // Déjà existant
    }

    saveDatabase();
    console.log('Base de données initialisée avec succès.');
}

// Sauvegarder la base de données
function saveDatabase() {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(path.join(__dirname, '../cafe.db'), buffer);
}

// Helper pour exécuter les requêtes
function queryAll(sql, params = []) {
    const stmt = db.prepare(sql);
    stmt.bind(params);
    const results = [];
    while(stmt.step()) {
        results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
}

function queryRun(sql, params = []) {
    db.run(sql, params);
    saveDatabase();
    return db.getRowsModified();
}

function getLastInsertId() {
    const result = queryAll("SELECT last_insert_rowid() as id");
    return result[0].id;
}

// ==================== API FOURNISSEUR ====================
app.get('/api/fournisseurs', (req, res) => {
    try {
        const rows = queryAll('SELECT * FROM FOURNISSEUR');
        res.json(rows);
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/fournisseurs', (req, res) => {
    try {
        const { nom, rc, nif, adresse, telephone } = req.body;
        queryRun('INSERT INTO FOURNISSEUR (nom, rc, nif, adresse, telephone) VALUES (?, ?, ?, ?, ?)',
            [nom, rc, nif, adresse, telephone]);
        res.json({ id: getLastInsertId(), ...req.body });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/fournisseurs/:id', (req, res) => {
    try {
        const { nom, rc, nif, adresse, telephone } = req.body;
        queryRun('UPDATE FOURNISSEUR SET nom=?, rc=?, nif=?, adresse=?, telephone=? WHERE id_fournisseur=?',
            [nom, rc, nif, adresse, telephone, req.params.id]);
        res.json({ message: 'Fournisseur mis à jour' });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/fournisseurs/:id', (req, res) => {
    try {
        queryRun('DELETE FROM FOURNISSEUR WHERE id_fournisseur=?', [req.params.id]);
        res.json({ message: 'Fournisseur supprimé' });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

// ==================== API CLIENT ====================
app.get('/api/clients', (req, res) => {
    try {
        const rows = queryAll('SELECT * FROM CLIENT');
        res.json(rows);
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/clients', (req, res) => {
    try {
        const { nom, rc, nif, adresse, telephone } = req.body;
        queryRun('INSERT INTO CLIENT (nom, rc, nif, adresse, telephone) VALUES (?, ?, ?, ?, ?)',
            [nom, rc, nif, adresse, telephone]);
        res.json({ id: getLastInsertId(), ...req.body });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/clients/:id', (req, res) => {
    try {
        const { nom, rc, nif, adresse, telephone } = req.body;
        queryRun('UPDATE CLIENT SET nom=?, rc=?, nif=?, adresse=?, telephone=? WHERE id_client=?',
            [nom, rc, nif, adresse, telephone, req.params.id]);
        res.json({ message: 'Client mis à jour' });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/clients/:id', (req, res) => {
    try {
        queryRun('DELETE FROM CLIENT WHERE id_client=?', [req.params.id]);
        res.json({ message: 'Client supprimé' });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

// ==================== API PRODUIT ====================
app.get('/api/produits', (req, res) => {
    try {
        const rows = queryAll('SELECT * FROM PRODUIT');
        res.json(rows);
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/produits', (req, res) => {
    try {
        const { designation, dernier_prix_achat, categorie } = req.body;
        queryRun('INSERT INTO PRODUIT (designation, dernier_prix_achat, categorie) VALUES (?, ?, ?)',
            [designation, dernier_prix_achat || 0, categorie]);
        res.json({ id: getLastInsertId(), ...req.body });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/produits/:id', (req, res) => {
    try {
        const { designation, dernier_prix_achat, categorie } = req.body;
        queryRun('UPDATE PRODUIT SET designation=?, dernier_prix_achat=?, categorie=? WHERE id_produit=?',
            [designation, dernier_prix_achat, categorie, req.params.id]);
        res.json({ message: 'Produit mis à jour' });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/produits/:id', (req, res) => {
    try {
        queryRun('DELETE FROM PRODUIT WHERE id_produit=?', [req.params.id]);
        res.json({ message: 'Produit supprimé' });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

// ==================== API VENTE ====================
app.get('/api/ventes', (req, res) => {
    try {
        const rows = queryAll(`SELECT v.*, c.nom as client_nom, u.nom as utilisateur_nom 
                FROM VENTE v 
                LEFT JOIN CLIENT c ON v.id_client = c.id_client 
                LEFT JOIN UTILISATEUR u ON v.id_utilisateur = u.id_utilisateur 
                ORDER BY v.date_heure DESC`);
        res.json(rows);
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/ventes', (req, res) => {
    try {
        const { id_client, id_utilisateur, mode_paiement, details } = req.body;
        
        let montantTotal = 0;
        details.forEach(d => {
            montantTotal += d.montant_vente;
        });

        queryRun('INSERT INTO VENTE (montant_total, mode_paiement, id_client, id_utilisateur) VALUES (?, ?, ?, ?)',
            [montantTotal, mode_paiement, id_client, id_utilisateur]);
        
        const idVente = getLastInsertId();
        
        details.forEach(d => {
            queryRun('INSERT INTO DETAIL_VENTE (quantite, prix_vente_unitaire, montant_vente, id_vente, id_produit) VALUES (?, ?, ?, ?, ?)',
                [d.quantite, d.prix_vente_unitaire, d.montant_vente, idVente, d.id_produit]);
        });
        
        res.json({ message: 'Vente enregistrée', id_vente: idVente });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/ventes/:id/details', (req, res) => {
    try {
        const rows = queryAll(`SELECT dv.*, p.designation 
                FROM DETAIL_VENTE dv 
                INNER JOIN PRODUIT p ON dv.id_produit = p.id_produit 
                WHERE dv.id_vente = ?`, [req.params.id]);
        res.json(rows);
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

// ==================== API ACHAT ====================
app.get('/api/achats', (req, res) => {
    try {
        const rows = queryAll(`SELECT a.*, f.nom as fournisseur_nom, u.nom as utilisateur_nom 
                FROM ACHAT_FOURNISSEUR a 
                LEFT JOIN FOURNISSEUR f ON a.id_fournisseur = f.id_fournisseur 
                LEFT JOIN UTILISATEUR u ON a.id_utilisateur = u.id_utilisateur 
                ORDER BY a.date_achat DESC`);
        res.json(rows);
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/achats', (req, res) => {
    try {
        const { num_facture_fournisseur, id_fournisseur, id_utilisateur, details } = req.body;
        
        let montantTotal = 0;
        details.forEach(d => {
            montantTotal += d.quantite * d.prix_unitaire_achat;
        });

        queryRun('INSERT INTO ACHAT_FOURNISSEUR (num_facture_fournisseur, montant_total, id_fournisseur, id_utilisateur) VALUES (?, ?, ?, ?)',
            [num_facture_fournisseur, montantTotal, id_fournisseur, id_utilisateur]);
        
        const idAchat = getLastInsertId();
        
        details.forEach(d => {
            queryRun('INSERT INTO DETAIL_ACHAT (quantite, prix_unitaire_achat, id_achat, id_produit) VALUES (?, ?, ?, ?)',
                [d.quantite, d.prix_unitaire_achat, idAchat, d.id_produit]);
            // Mettre à jour le dernier_prix_achat dans PRODUIT
            queryRun('UPDATE PRODUIT SET dernier_prix_achat = ? WHERE id_produit = ?', [d.prix_unitaire_achat, d.id_produit]);
        });
        
        res.json({ message: 'Achat enregistré', id_achat: idAchat });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/achats/:id/details', (req, res) => {
    try {
        const rows = queryAll(`SELECT da.*, p.designation 
                FROM DETAIL_ACHAT da 
                INNER JOIN PRODUIT p ON da.id_produit = p.id_produit 
                WHERE da.id_achat = ?`, [req.params.id]);
        res.json(rows);
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

// Démarrage du serveur
initDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Serveur démarré sur http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error('Erreur initialisation DB:', err);
});
