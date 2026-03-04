let allCompanies = [];
let filteredCompanies = [];
let currentPage = 1;
const rowsPerPage = 20;

async function loadData() {
    const files = ['Brazzaville.csv', 'Cuvette-O.csv', 'Kouilou.csv', 'Lekoumou.csv', 'Likouala.csv', 'Niari.csv', 'Plateaux.csv', 'Pool.csv']; 
    
    for (const file of files) {
        try {
            const response = await fetch(file);
            const buffer = await response.arrayBuffer();
            const decoder = new TextDecoder('windows-1252'); 
            const csvText = decoder.decode(buffer);

            const result = Papa.parse(csvText, {
                header: true,
                delimiter: ";",
                skipEmptyLines: true
            });
            allCompanies = allCompanies.concat(result.data);
        } catch (e) { console.error("Erreur:", file, e); }
    }
    
    document.getElementById('loading').style.display = 'none';
    filteredCompanies = [...allCompanies];
    
    // Initialisation des filtres et affichage
    populateFilters();
    displayCompanies();
}

// Fonction pour remplir les menus déroulants avec des valeurs uniques
function populateFilters() {
    const filters = {
        'sectorFilter': 'SecteurActivite',
        'deptFilter': 'Departement',
        'genreFilter': 'Genre',
        'natioFilter': 'Nationalite',
        'brancheFilter': 'Branche_Activiteprincipale',
        'formJFilter': 'FormJ'
    };

    for (let id in filters) {
        const key = filters[id];
        const uniqueValues = [...new Set(allCompanies.map(item => item[key]))]
                             .filter(val => val && val.trim() !== "")
                             .sort();
        
        const select = document.getElementById(id);
        uniqueValues.forEach(val => {
            const opt = document.createElement('option');
            opt.value = val;
            opt.textContent = val;
            select.appendChild(opt);
        });
    }
}

function filterData() {
    const queries = {
        name: document.getElementById('nameSearch').value.toLowerCase(),
        sector: document.getElementById('sectorFilter').value,
        dept: document.getElementById('deptFilter').value,
        genre: document.getElementById('genreFilter').value,
        natio: document.getElementById('natioFilter').value,
        branche: document.getElementById('brancheFilter').value,
        formJ: document.getElementById('formJFilter').value
    };

    filteredCompanies = allCompanies.filter(c => {
        return (
            ((c.Raison_sociale || "").toLowerCase().includes(queries.name) || (c.Nom || "").toLowerCase().includes(queries.name)) &&
            (queries.sector === "" || c.SecteurActivite === queries.sector) &&
            (queries.dept === "" || c.Departement === queries.dept) &&
            (queries.genre === "" || c.Genre === queries.genre) &&
            (queries.natio === "" || c.Nationalite === queries.natio) &&
            (queries.branche === "" || c.Branche_Activiteprincipale === queries.branche) &&
            (queries.formJ === "" || c.FormJ === queries.formJ)
        );
    });

    currentPage = 1;
    displayCompanies();
}

// Ajout des écouteurs sur tous les selects
document.querySelectorAll('.search-container select, #nameSearch').forEach(el => {
    el.addEventListener('change', filterData);
    if(el.id === 'nameSearch') el.addEventListener('input', filterData);
});

function displayCompanies() {
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = '';

    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const paginatedItems = filteredCompanies.slice(start, end);

    paginatedItems.forEach(c => {
        tbody.innerHTML += `<tr>
            <td><strong>${c.Raison_sociale || c.Nom || 'N/A'}</strong></td>
            <td>${c.SecteurActivite || 'N/A'}</td>
            <td>${c.Branche_Activiteprincipale || 'N/A'}</td>
            <td>${c.Localite || 'N/A'}</td>
            <td>${c.Telephone1 || 'N/A'}</td>
        </tr>`;
    });
    updatePaginationUI();
}

// ... garder le reste des fonctions changePage et updatePaginationUI ...
loadData();

// 3. Gestion des boutons
function updatePaginationUI() {
    const totalPages = Math.ceil(filteredCompanies.length / rowsPerPage);
    document.getElementById('pageIndicator').innerText = `Page ${currentPage} sur ${totalPages || 1}`;
    
    document.getElementById('prevBtn').disabled = (currentPage === 1);
    document.getElementById('nextBtn').disabled = (currentPage === totalPages || totalPages === 0);
}

function changePage(direction) {
    currentPage += direction;
    displayCompanies();
    window.scrollTo(0, 0); // Remonte en haut de page
}

// Écouteurs d'événements
document.getElementById('nameSearch').addEventListener('input', filterData);
document.getElementById('sectorFilter').addEventListener('change', filterData);
document.getElementById('deptFilter').addEventListener('change', filterData);

loadData();