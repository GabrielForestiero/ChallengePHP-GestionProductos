const API_URL = 'http://localhost:8080/productos';

const form = document.getElementById('producto-form');
const formTitle = document.getElementById('form-title');
const idInput = document.getElementById('producto-id');
const nombreInput = document.getElementById('nombre');
const descripcionInput = document.getElementById('descripcion');
const precioInput = document.getElementById('precio');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const tbody = document.getElementById('productos-body');
const emptyMessage = document.getElementById('empty-message');
const alertBox = document.getElementById('alert');
const refreshBtn = document.getElementById('refresh-btn');

document.addEventListener('DOMContentLoaded', cargarProductos);
form.addEventListener('submit', manejarSubmit);
cancelBtn.addEventListener('click', cancelarEdicion);
refreshBtn.addEventListener('click', cargarProductos);

function mostrarAlerta(mensaje, tipo = 'success') {
    alertBox.textContent = mensaje;
    alertBox.className = `alert alert-${tipo}`;
    alertBox.hidden = false;
    setTimeout(() => {
        alertBox.hidden = true;
    }, 4000);
}

function formatearMoneda(valor, moneda) {
    return new Intl.NumberFormat('es-AR', { style: 'currency', currency: moneda }).format(valor);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function cargarProductos() {
    try {
        const res = await fetch(API_URL);
        const body = await res.json();

        if (!res.ok) {
            throw new Error(body.message || 'Error al obtener los productos');
        }

        renderizarProductos(body.data);
    } catch (error) {
        mostrarAlerta(error.message, 'error');
    }
}

function renderizarProductos(productos) {
    tbody.innerHTML = '';

    if (!productos || productos.length === 0) {
        emptyMessage.hidden = false;
        return;
    }

    emptyMessage.hidden = true;

    productos.forEach((producto) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${producto.id}</td>
            <td>${escapeHtml(producto.nombre)}</td>
            <td>${escapeHtml(producto.descripcion || '')}</td>
            <td>${formatearMoneda(producto.precio, 'ARS')}</td>
            <td>${formatearMoneda(producto.precio_usd, 'USD')}</td>
            <td>
                <button class="edit-btn" type="button" data-id="${producto.id}">Editar</button>
                <button class="delete-btn" type="button" data-id="${producto.id}">Eliminar</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.edit-btn').forEach((btn) => {
        btn.addEventListener('click', () => editarProducto(btn.dataset.id));
    });

    tbody.querySelectorAll('.delete-btn').forEach((btn) => {
        btn.addEventListener('click', () => eliminarProducto(btn.dataset.id));
    });
}

async function manejarSubmit(event) {
    event.preventDefault();

    const payload = {
        nombre: nombreInput.value.trim(),
        descripcion: descripcionInput.value.trim(),
        precio: parseFloat(precioInput.value),
    };

    const id = idInput.value;
    const esEdicion = Boolean(id);

    try {
        const res = await fetch(esEdicion ? `${API_URL}/${id}` : API_URL, {
            method: esEdicion ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        const body = await res.json();

        if (!res.ok) {
            const detalle = body.errors ? body.errors.join(' ') : body.message;
            throw new Error(detalle || 'Error al guardar el producto');
        }

        mostrarAlerta(body.message || 'Operación exitosa');
        cancelarEdicion();
        cargarProductos();
    } catch (error) {
        mostrarAlerta(error.message, 'error');
    }
}

async function editarProducto(id) {
    try {
        const res = await fetch(`${API_URL}/${id}`);
        const body = await res.json();

        if (!res.ok) {
            throw new Error(body.message || 'Producto no encontrado');
        }

        const producto = body.data;
        idInput.value = producto.id;
        nombreInput.value = producto.nombre;
        descripcionInput.value = producto.descripcion || '';
        precioInput.value = producto.precio;

        formTitle.textContent = `Editar Producto #${producto.id}`;
        submitBtn.textContent = 'Actualizar';
        cancelBtn.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
        mostrarAlerta(error.message, 'error');
    }
}

function cancelarEdicion() {
    form.reset();
    idInput.value = '';
    formTitle.textContent = 'Agregar Producto';
    submitBtn.textContent = 'Guardar';
    cancelBtn.hidden = true;
}

async function eliminarProducto(id) {
    if (!confirm('¿Seguro que deseas eliminar este producto?')) {
        return;
    }

    try {
        const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        const body = await res.json();

        if (!res.ok) {
            throw new Error(body.message || 'Error al eliminar el producto');
        }

        mostrarAlerta(body.message || 'Producto eliminado');
        cargarProductos();
    } catch (error) {
        mostrarAlerta(error.message, 'error');
    }
}
