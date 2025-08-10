// Gestión avanzada de tareas con funcionalidades mejoradas
class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentFilter = 'all';
        this.currentView = 'table';
        this.searchTerm = '';
        this.init();
    }

    init() {
        this.updateStats();
        this.renderTasks();
        this.setupEventListeners();
        this.startAutoSave();
    }

    // Cargar tareas desde localStorage con validación
    loadTasks() {
        try {
            const stored = localStorage.getItem("tareas");
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading tasks:', error);
            return [];
        }
    }

    // Guardar tareas con manejo de errores
    saveTasks() {
        try {
            localStorage.setItem("tareas", JSON.stringify(this.tasks));
            this.showToast('Tareas guardadas automáticamente', 'success');
        } catch (error) {
            console.error('Error saving tasks:', error);
            this.showToast('Error al guardar tareas', 'error');
        }
    }

    // Auto-guardado cada 30 segundos
    startAutoSave() {
        setInterval(() => {
            if (this.tasks.length > 0) {
                this.saveTasks();
            }
        }, 30000);
    }

    // Agregar nueva tarea con validación avanzada
    addTask() {
        const nombre = document.getElementById("nombreTarea").value.trim();
        const descripcion = document.getElementById("descripcionTarea").value.trim();
        const fechaVencimiento = document.getElementById("fechaVencimiento").value;
        const estado = document.getElementById("estadoTarea").value;

        // Validaciones
        if (!this.validateTask(nombre, descripcion, fechaVencimiento)) {
            return;
        }

        const newTask = {
            id: this.generateId(),
            nombre,
            descripcion,
            fechaVencimiento,
            estado,
            fechaCreacion: new Date().toISOString(),
            fechaModificacion: new Date().toISOString()
        };

        this.tasks.unshift(newTask); // Agregar al inicio
        this.saveTasks();
        this.clearForm();
        this.hideAddTaskModal();
        this.updateStats();
        this.renderTasks();
        
        this.showToast(`Tarea "${nombre}" agregada exitosamente`, 'success');
    }

    // Validar datos de tarea
    validateTask(nombre, descripcion, fechaVencimiento) {
        if (!nombre) {
            this.showToast('El nombre de la tarea es requerido', 'error');
            return false;
        }

        if (nombre.length < 3) {
            this.showToast('El nombre debe tener al menos 3 caracteres', 'error');
            return false;
        }

        if (!descripcion) {
            this.showToast('La descripción es requerida', 'error');
            return false;
        }

        if (!fechaVencimiento) {
            this.showToast('La fecha de vencimiento es requerida', 'error');
            return false;
        }

        // Validar que la fecha no sea en el pasado
        const today = new Date().toISOString().split('T')[0];
        if (fechaVencimiento < today) {
            this.showToast('La fecha de vencimiento no puede ser en el pasado', 'error');
            return false;
        }

        return true;
    }

    // Generar ID único
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Actualizar estadísticas
    updateStats() {
        const stats = this.calculateStats();
        
        document.getElementById('stat-pending').textContent = stats.pending;
        document.getElementById('stat-progress').textContent = stats.progress;
        document.getElementById('stat-completed').textContent = stats.completed;
        document.getElementById('stat-total').textContent = stats.total;

        // Animación de números
        this.animateNumbers();
    }

    // Calcular estadísticas
    calculateStats() {
        return {
            pending: this.tasks.filter(task => task.estado === 'pendiente').length,
            progress: this.tasks.filter(task => task.estado === 'en_progreso').length,
            completed: this.tasks.filter(task => task.estado === 'completada').length,
            total: this.tasks.length
        };
    }

    // Animar números en las estadísticas
    animateNumbers() {
        const statNumbers = document.querySelectorAll('.stat-number');
        statNumbers.forEach(element => {
            element.style.transform = 'scale(1.1)';
            setTimeout(() => {
                element.style.transform = 'scale(1)';
            }, 200);
        });
    }

    // Renderizar tareas según la vista actual
    renderTasks() {
        if (this.currentView === 'table') {
            this.renderTableView();
        } else {
            this.renderCardView();
        }
    }

    // Vista de tabla mejorada
    renderTableView() {
        const filteredTasks = this.getFilteredTasks();
        const tabla = document.getElementById("tablaTareas");
        
        if (filteredTasks.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 40px; color: var(--text-secondary);">
                        <div style="font-size: 3rem; margin-bottom: 15px;">📝</div>
                        <div style="font-size: 1.2rem; font-weight: 600;">No hay tareas ${this.getFilterText()}</div>
                        <div style="margin-top: 10px;">¡Agrega una nueva tarea para comenzar!</div>
                    </td>
                </tr>
            `;
            return;
        }

        tabla.innerHTML = filteredTasks.map((tarea, index) => `
            <tr data-task-id="${tarea.id}" style="animation: fadeInUp 0.3s ease-out ${index * 0.1}s both;">
                <td>
                    <div style="font-weight: 600; color: var(--text-primary);">${this.escapeHtml(tarea.nombre)}</div>
                    <div style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 4px;">
                        Creada: ${this.formatDate(tarea.fechaCreacion)}
                    </div>
                </td>
                <td>
                    <div style="max-width: 200px; overflow: hidden; text-overflow: ellipsis;">
                        ${this.escapeHtml(tarea.descripcion)}
                    </div>
                </td>
                <td>
                    <div style="font-weight: 600;">${this.formatDate(tarea.fechaVencimiento)}</div>
                    <div style="font-size: 0.8rem; color: ${this.getDateColor(tarea.fechaVencimiento)};">
                        ${this.getDateStatus(tarea.fechaVencimiento)}
                    </div>
                </td>
                <td>
                    <select onchange="taskManager.updateTaskStatus('${tarea.id}', this.value)" 
                            style="padding: 6px 12px; border-radius: 8px; border: 2px solid var(--border-color); background: white;">
                        <option value="pendiente" ${tarea.estado === 'pendiente' ? 'selected' : ''}>📋 Pendiente</option>
                        <option value="en_progreso" ${tarea.estado === 'en_progreso' ? 'selected' : ''}>⏳ En Progreso</option>
                        <option value="completada" ${tarea.estado === 'completada' ? 'selected' : ''}>✅ Completada</option>
                    </select>
                </td>
                <td>
                    <button onclick="taskManager.editTask('${tarea.id}')" class="btn-edit" title="Editar tarea">
                        ✏️ Editar
                    </button>
                    <button onclick="taskManager.deleteTask('${tarea.id}')" class="btn-delete" title="Eliminar tarea">
                        🗑️ Eliminar
                    </button>
                </td>
            </tr>
        `).join('');
    }

    // Vista de tarjetas mejorada
    renderCardView() {
        const filteredTasks = this.getFilteredTasks();
        const grid = document.getElementById("tasksGrid");
        
        if (filteredTasks.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: var(--text-secondary);">
                    <div style="font-size: 4rem; margin-bottom: 20px;">📝</div>
                    <div style="font-size: 1.5rem; font-weight: 700; margin-bottom: 10px;">No hay tareas ${this.getFilterText()}</div>
                    <div style="font-size: 1rem;">¡Agrega una nueva tarea para comenzar!</div>
                </div>
            `;
            return;
        }

        grid.innerHTML = filteredTasks.map((tarea, index) => `
            <div class="task-card" data-task-id="${tarea.id}" style="animation: slideInUp 0.4s ease-out ${index * 0.1}s both;">
                <div class="task-card-header">
                    <div>
                        <div class="task-title">${this.escapeHtml(tarea.nombre)}</div>
                        <div style="font-size: 0.8rem; color: var(--text-secondary);">
                            Creada: ${this.formatDate(tarea.fechaCreacion)}
                        </div>
                    </div>
                    <span class="task-status ${tarea.estado}">${this.getStatusIcon(tarea.estado)} ${this.getStatusText(tarea.estado)}</span>
                </div>
                
                <div class="task-description">${this.escapeHtml(tarea.descripcion)}</div>
                
                <div class="task-date">
                    <strong>Vencimiento:</strong> ${this.formatDate(tarea.fechaVencimiento)}
                    <div style="color: ${this.getDateColor(tarea.fechaVencimiento)}; font-weight: 600; margin-top: 4px;">
                        ${this.getDateStatus(tarea.fechaVencimiento)}
                    </div>
                </div>
                
                <div class="task-actions">
                    <button onclick="taskManager.editTask('${tarea.id}')" class="btn-edit" title="Editar tarea">
                        ✏️ Editar
                    </button>
                    <button onclick="taskManager.deleteTask('${tarea.id}')" class="btn-delete" title="Eliminar tarea">
                        🗑️ Eliminar
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Obtener tareas filtradas
    getFilteredTasks() {
        let filtered = this.tasks;

        // Filtrar por estado
        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(task => task.estado === this.currentFilter);
        }

        // Filtrar por búsqueda
        if (this.searchTerm) {
            const term = this.searchTerm.toLowerCase();
            filtered = filtered.filter(task => 
                task.nombre.toLowerCase().includes(term) ||
                task.descripcion.toLowerCase().includes(term)
            );
        }

        return filtered;
    }

    // Actualizar estado de tarea
    updateTaskStatus(taskId, newStatus) {
        const taskIndex = this.tasks.findIndex(task => task.id === taskId);
        if (taskIndex !== -1) {
            this.tasks[taskIndex].estado = newStatus;
            this.tasks[taskIndex].fechaModificacion = new Date().toISOString();
            this.saveTasks();
            this.updateStats();
            this.renderTasks();
            
            const statusText = this.getStatusText(newStatus);
            this.showToast(`Tarea actualizada a: ${statusText}`, 'success');
        }
    }

    // Eliminar tarea con confirmación
    deleteTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        if (confirm(`¿Estás seguro de que quieres eliminar la tarea "${task.nombre}"?`)) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.saveTasks();
            this.updateStats();
            this.renderTasks();
            this.showToast(`Tarea "${task.nombre}" eliminada`, 'success');
        }
    }

    // Editar tarea (funcionalidad básica)
    editTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        // Llenar el formulario con los datos de la tarea
        document.getElementById("nombreTarea").value = task.nombre;
        document.getElementById("descripcionTarea").value = task.descripcion;
        document.getElementById("fechaVencimiento").value = task.fechaVencimiento;
        document.getElementById("estadoTarea").value = task.estado;

        // Cambiar el botón para modo edición
        const saveBtn = document.querySelector('.btn-primary[onclick*="agregarTarea"]');
        if (saveBtn) {
            saveBtn.innerHTML = '<span class="btn-icon">💾</span>Actualizar Tarea';
            saveBtn.onclick = () => this.updateTask(taskId);
        }

        this.showAddTaskModal();
        this.showToast('Editando tarea. Modifica los campos y guarda.', 'info');
    }

    // Actualizar tarea existente
    updateTask(taskId) {
        const nombre = document.getElementById("nombreTarea").value.trim();
        const descripcion = document.getElementById("descripcionTarea").value.trim();
        const fechaVencimiento = document.getElementById("fechaVencimiento").value;
        const estado = document.getElementById("estadoTarea").value;

        if (!this.validateTask(nombre, descripcion, fechaVencimiento)) {
            return;
        }

        const taskIndex = this.tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            this.tasks[taskIndex] = {
                ...this.tasks[taskIndex],
                nombre,
                descripcion,
                fechaVencimiento,
                estado,
                fechaModificacion: new Date().toISOString()
            };

            this.saveTasks();
            this.clearForm();
            this.hideAddTaskModal();
            this.updateStats();
            this.renderTasks();
            this.showToast(`Tarea "${nombre}" actualizada exitosamente`, 'success');

            // Restaurar botón a modo agregar
            const saveBtn = document.querySelector('.btn-primary');
            if (saveBtn) {
                saveBtn.innerHTML = '<span class="btn-icon">💾</span>Guardar Tarea';
                saveBtn.onclick = () => this.addTask();
            }
        }
    }

    // Filtrar tareas
    filterTasks(filter) {
        this.currentFilter = filter;
        this.renderTasks();
        
        // Actualizar botones de filtro
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
    }

    // Buscar tareas
    searchTasks(term) {
        this.searchTerm = term;
        this.renderTasks();
    }

    // Cambiar vista
    changeView(view) {
        this.currentView = view;
        
        const tableView = document.getElementById('table-view');
        const cardsView = document.getElementById('cards-view');
        
        if (view === 'table') {
            tableView.style.display = 'block';
            cardsView.style.display = 'none';
        } else {
            tableView.style.display = 'none';
            cardsView.style.display = 'block';
        }
        
        this.renderTasks();
    }

    // Exportar tareas
    exportTasks() {
        if (this.tasks.length === 0) {
            this.showToast('No hay tareas para exportar', 'info');
            return;
        }

        const dataStr = JSON.stringify(this.tasks, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `tareas_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        this.showToast('Tareas exportadas exitosamente', 'success');
    }

    // Configurar event listeners
    setupEventListeners() {
        // Búsqueda en tiempo real
        const searchInput = document.getElementById('searchTasks');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchTasks(e.target.value);
            });
        }

        // Atajos de teclado
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 'n':
                        e.preventDefault();
                        this.showAddTaskModal();
                        break;
                    case 's':
                        e.preventDefault();
                        this.saveTasks();
                        break;
                    case 'e':
                        e.preventDefault();
                        this.exportTasks();
                        break;
                }
            }
        });
    }

    // Utilidades
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(dateString) {
        if (!dateString) return 'Sin fecha';
        
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (error) {
            return 'Fecha inválida';
        }
    }

    getDateColor(dateString) {
        const today = new Date();
        const taskDate = new Date(dateString);
        const diffTime = taskDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return 'var(--error-color)';
        if (diffDays <= 3) return 'var(--warning-color)';
        return 'var(--success-color)';
    }

    getDateStatus(dateString) {
        const today = new Date();
        const taskDate = new Date(dateString);
        const diffTime = taskDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return `Vencida hace ${Math.abs(diffDays)} día(s)`;
        if (diffDays === 0) return 'Vence hoy';
        if (diffDays === 1) return 'Vence mañana';
        if (diffDays <= 7) return `Vence en ${diffDays} días`;
        return `${diffDays} días restantes`;
    }

    getStatusIcon(status) {
        const icons = {
            'pendiente': '📋',
            'en_progreso': '⏳',
            'completada': '✅'
        };
        return icons[status] || '📋';
    }

    getStatusText(status) {
        const texts = {
            'pendiente': 'Pendiente',
            'en_progreso': 'En Progreso',
            'completada': 'Completada'
        };
        return texts[status] || 'Pendiente';
    }

    getFilterText() {
        const texts = {
            'all': '',
            'pendiente': 'pendientes',
            'en_progreso': 'en progreso',
            'completada': 'completadas'
        };
        return texts[this.currentFilter] || '';
    }

    // Mostrar modal de agregar tarea
    showAddTaskModal() {
        document.getElementById('task-form-container').style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        // Focus en el primer campo
        setTimeout(() => {
            document.getElementById('nombreTarea').focus();
        }, 100);
    }

    // Ocultar modal
    hideAddTaskModal() {
        document.getElementById('task-form-container').style.display = 'none';
        document.body.style.overflow = 'auto';
        this.clearForm();
    }

    // Limpiar formulario
    clearForm() {
        document.getElementById('nombreTarea').value = '';
        document.getElementById('descripcionTarea').value = '';
        document.getElementById('fechaVencimiento').value = '';
        document.getElementById('estadoTarea').value = 'pendiente';
    }

    // Mostrar notificación toast
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icons = {
            'success': '✅',
            'error': '❌',
            'info': 'ℹ️',
            'warning': '⚠️'
        };
        
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
            <span class="toast-message">${message}</span>
        `;
        
        const container = document.getElementById('toast-container');
        container.appendChild(toast);
        
        // Mostrar toast
        setTimeout(() => {
            toast.classList.add('show');
        }, 100);
        
        // Ocultar y remover toast
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 4000);
    }
}

// Instancia global del gestor de tareas
let taskManager;

// Funciones globales para compatibilidad
function agregarTarea() {
    taskManager.addTask();
}

function filtrarTareas(filter) {
    taskManager.filterTasks(filter);
}

function buscarTareas(term) {
    taskManager.searchTasks(term);
}

function renderTaskCards() {
    taskManager.renderCardView();
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    taskManager = new TaskManager();
    
    // Configurar fecha mínima para el input de fecha
    const fechaInput = document.getElementById('fechaVencimiento');
    if (fechaInput) {
        const today = new Date().toISOString().split('T')[0];
        fechaInput.min = today;
    }
});

// Compatibilidad con window.onload
window.onload = function() {
    if (!taskManager) {
        taskManager = new TaskManager();
    }
};


