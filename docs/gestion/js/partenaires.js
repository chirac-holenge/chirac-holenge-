
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: Arial, sans-serif;
    background: #f3f5f9;
    color: #263247;
}

.topbar {
    min-height: 70px;
    background: #102b50;
    color: white;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 22px;
    gap: 15px;
}

.brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: bold;
}

.brand img {
    width: 42px;
    height: 42px;
    object-fit: contain;
    background: white;
    border-radius: 8px;
}

.menu-button {
    background: transparent;
    color: white;
    border: none;
    font-size: 25px;
    cursor: pointer;
}

#connectionStatus {
    font-size: 12px;
    color: #b9d8ff;
}

.layout {
    display: flex;
    min-height: calc(100vh - 70px);
}

.sidebar {
    width: 250px;
    background: #102b50;
    padding: 20px 14px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    flex-shrink: 0;
}

.sidebar h2 {
    color: white;
    font-size: 18px;
    margin-bottom: 15px;
}

.sidebar a {
    color: #dce8f7;
    text-decoration: none;
    padding: 11px;
    border-radius: 7px;
    font-size: 14px;
}

.sidebar a:hover,
.sidebar a.active {
    background: #1d4778;
    color: white;
}

#logoutButton {
    margin-top: 15px;
    padding: 12px;
    background: #c0392b;
    border: none;
    border-radius: 7px;
    color: white;
    cursor: pointer;
}

.content {
    flex: 1;
    min-width: 0;
    padding: 28px;
}

.page-heading {
    margin-bottom: 25px;
}

.page-heading p {
    color: #2876c7;
    font-size: 12px;
    font-weight: bold;
    letter-spacing: 1px;
}

.page-heading h1 {
    font-size: 28px;
    margin: 8px 0;
    color: #102b50;
}

.page-heading span,
.section-heading p {
    color: #748094;
    font-size: 14px;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 25px;
}

.stat-card,
.panel {
    background: white;
    border-radius: 12px;
    padding: 22px;
    box-shadow: 0 3px 12px rgba(0, 0, 0, 0.05);
}

.stat-card span {
    display: block;
    color: #758196;
    font-size: 13px;
}

.stat-card strong {
    display: block;
    color: #102b50;
    font-size: 28px;
    margin-top: 12px;
}

.panel {
    margin-bottom: 24px;
}

.section-heading {
    margin-bottom: 20px;
}

.section-heading h2 {
    color: #102b50;
    font-size: 19px;
    margin-bottom: 6px;
}

.form-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    margin-bottom: 15px;
}

#partnerForm label {
    display: block;
    font-size: 13px;
    font-weight: bold;
    margin: 10px 0 8px;
}

#partnerForm input,
#partnerForm select,
#partnerForm textarea {
    width: 100%;
    padding: 12px;
    border: 1px solid #dce2eb;
    border-radius: 7px;
    font-size: 14px;
    font-family: inherit;
}

#partnerForm textarea {
    resize: vertical;
}

.primary-button {
    margin-top: 18px;
    padding: 13px 18px;
    background: #1769aa;
    color: white;
    border: none;
    border-radius: 7px;
    font-weight: bold;
    cursor: pointer;
}

.primary-button:hover {
    background: #105184;
}

.notice {
    margin-top: 15px;
    padding: 12px;
    background: #fff5dc;
    color: #805b13;
    border-radius: 7px;
    font-size: 13px;
    line-height: 1.5;
}

.filters {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 12px;
    margin-bottom: 18px;
}

.filters input,
.filters select {
    width: 100%;
    padding: 12px;
    border: 1px solid #dce2eb;
    border-radius: 7px;
    font-size: 14px;
}

.table-container {
    width: 100%;
    overflow-x: auto;
}

table {
    width: 100%;
    min-width: 650px;
    border-collapse: collapse;
}

th,
td {
    padding: 14px;
    border-bottom: 1px solid #edf0f4;
    text-align: left;
    font-size: 13px;
}

th {
    background: #f4f7fb;
    color: #34445c;
}

@media (max-width: 1000px) {
    .stats-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (max-width: 700px) {
    .layout {
        display: block;
    }

    .sidebar {
        display: none;
        width: 100%;
    }

    .sidebar.active {
        display: flex;
    }

    .content {
        padding: 18px 12px;
    }

    .page-heading h1 {
        font-size: 23px;
    }

    .stats-grid {
        grid-template-columns: 1fr 1fr;
        gap: 10px;
    }

    .form-grid {
        grid-template-columns: 1fr;
    }

    .filters {
        grid-template-columns: 1fr;
    }

    .stat-card,
    .panel {
        padding: 15px;
    }
}

@media (max-width: 380px) {
    .stats-grid {
        grid-template-columns: 1fr;
    }
}
