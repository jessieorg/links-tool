document.addEventListener('DOMContentLoaded', () => {
    const portForm = document.getElementById('portForm');
    const portNumberInput = document.getElementById('portNumber');
    const portDescriptionInput = document.getElementById('portDescription');
    const portsBody = document.getElementById('portsBody');
    const portCount = document.getElementById('portCount');
    const emptyState = document.getElementById('emptyState');
    const portsTable = document.getElementById('portsTable');
    const portShowLink = document.getElementById('portShowLink');
    
    // Dashboard Elements
    const linksGrid = document.getElementById('linksGrid');
    const dashboardEmptyState = document.getElementById('dashboardEmptyState');
    
    // Modal Elements
    const openModalBtn = document.getElementById('openModalBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const portModal = document.getElementById('portModal');

    const STORAGE_KEY = 'portManager_data';

    // Modal Operations
    const openModal = () => {
        portModal.classList.remove('hidden');
        // Force reflow
        void portModal.offsetWidth;
        portModal.classList.add('active');
        portNumberInput.focus();
    };

    const closeModal = () => {
        portModal.classList.remove('active');
        setTimeout(() => {
            portModal.classList.add('hidden');
        }, 300); // Wait for transition
    };

    openModalBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    portModal.addEventListener('click', (e) => {
        if (e.target === portModal) {
            closeModal();
        }
    });

    // Load data from Server
    let ports = [];
    
    const fetchPorts = async () => {
        try {
            const res = await fetch('/api/ports');
            if (res.ok) {
                ports = await res.json();
                renderPorts();
            } else {
                console.error('Failed to load ports from server');
            }
        } catch (e) {
            console.error('Error fetching ports:', e);
        }
    };

    // Render list
    const renderPorts = () => {
        // --- 1. Render Modal Table ---
        portsBody.innerHTML = '';
        portCount.textContent = ports.length;

        if (ports.length === 0) {
            emptyState.classList.remove('hidden');
            document.querySelector('.modal-list-section .table-container').classList.add('hidden');
        } else {
            emptyState.classList.add('hidden');
            document.querySelector('.modal-list-section .table-container').classList.remove('hidden');

            const sortedPorts = [...ports].sort((a, b) => a.number - b.number);

            sortedPorts.forEach(port => {
                const tr = document.createElement('tr');
                tr.className = 'port-row';
                tr.innerHTML = `
                    <td><span class="port-number">${port.number}</span></td>
                    <td>${escapeHTML(port.description)}</td>
                    <td>
                        <button class="btn-danger" onclick="deletePort(${port.id})" title="Delete Port">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                        </button>
                    </td>
                `;
                portsBody.appendChild(tr);
            });
        }

        // --- 2. Render Dashboard Links ---
        linksGrid.innerHTML = '';
        const dashboardPorts = ports.filter(p => p.showLink !== false); // fallback to true for old data
        
        if (dashboardPorts.length === 0) {
            dashboardEmptyState.classList.remove('hidden');
        } else {
            dashboardEmptyState.classList.add('hidden');
            
            const sortedDashboardPorts = dashboardPorts.sort((a, b) => a.number - b.number);
            
            sortedDashboardPorts.forEach(port => {
                const card = document.createElement('a');
                card.className = 'link-card card-blue';
                card.href = `http://192.168.6.69:${port.number}`;
                card.target = '_blank';
                card.rel = 'noopener noreferrer';
                card.innerHTML = `
                    <div class="card-indicator indicator-blue"></div>
                    <div class="link-card-header">
                        <div class="link-card-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
                        </div>
                    </div>
                    <div class="link-card-body">
                        <div class="link-card-title">${escapeHTML(port.description)}</div>
                        <div class="link-card-desc">局域网服务 - 端口 ${port.number}</div>
                    </div>
                    <div class="link-card-footer">
                        <span class="card-btn">跳转</span>
                    </div>
                `;
                linksGrid.appendChild(card);
            });
        }
    };

    // Save to Server
    const savePorts = async () => {
        try {
            const res = await fetch('/api/ports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(ports)
            });
            if (res.ok) {
                renderPorts();
            } else {
                alert('Failed to save ports to server.');
            }
        } catch (e) {
            console.error('Error saving ports:', e);
            alert('Error saving ports to server. Check console.');
        }
    };

    // Add port
    portForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const number = parseInt(portNumberInput.value, 10);
        const description = portDescriptionInput.value.trim();

        if (isNaN(number) || number < 1 || number > 65535) {
            alert('Please enter a valid port number (1-65535)');
            return;
        }

        if (ports.some(p => p.number === number)) {
            alert('This port number is already recorded!');
            return;
        }

        const newPort = {
            id: Date.now(),
            number,
            description,
            showLink: portShowLink.checked,
            date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
        };

        ports.push(newPort);
        savePorts();

        // Reset form
        portNumberInput.value = '';
        portDescriptionInput.value = '';
        portShowLink.checked = true;
        closeModal();
    });

    // Delete port global function
    window.deletePort = (id) => {
        if (confirm('Are you sure you want to delete this port record?')) {
            ports = ports.filter(p => p.id !== id);
            savePorts();
        }
    };

    // Helper: Escape HTML to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // Initialize
    fetchPorts();
});
