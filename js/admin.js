window.onAdminReady = async function() {
    // ---- ELEMENTOS PRODUCTOS ----
    const tablaProductosBody = document.getElementById('tablaProductosBody');
    const btnNuevoProducto = document.getElementById('btnNuevoProducto');
    const btnGestionarCategorias = document.getElementById('btnGestionarCategorias');

    const statTotal = document.getElementById('statTotal');
    const statActivos = document.getElementById('statActivos');
    const statSinStock = document.getElementById('statSinStock');
    const statPendientes = document.getElementById('statPendientes');

    const filtroCategoria = document.getElementById('filtroCategoria');
    const filtroEstado = document.getElementById('filtroEstado');

    const productoModal = document.getElementById('productoModal');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');
    const productoForm = document.getElementById('productoForm');
    const modalAdminTitle = document.getElementById('modalAdminTitle');
    const cancelarBtn = document.getElementById('cancelarBtn');

    const productoId = document.getElementById('productoId');
    const productoNombre = document.getElementById('productoNombre');
    const productoCategoria = document.getElementById('productoCategoria');
    const productoDescripcion = document.getElementById('productoDescripcion');
    const productoPrecio = document.getElementById('productoPrecio');
    const productoStock = document.getElementById('productoStock');
    const productoImagen = document.getElementById('productoImagen');
    const productoActivo = document.getElementById('productoActivo');
    const imagePreview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    const removeImage = document.getElementById('removeImage');

    const categoriaModal = document.getElementById('categoriaModal');
    const categoriaModalOverlay = document.getElementById('categoriaModalOverlay');
    const categoriaModalClose = document.getElementById('categoriaModalClose');
    const nuevaCategoria = document.getElementById('nuevaCategoria');
    const agregarCategoriaBtn = document.getElementById('agregarCategoriaBtn');
    const categoriasLista = document.getElementById('categoriasLista');

    // ---- ELEMENTOS PEDIDOS ----
    const tablaPedidosBody = document.getElementById('tablaPedidosBody');
    const filtroPedidoEstado = document.getElementById('filtroPedidoEstado');

    const pedidoModal = document.getElementById('pedidoModal');
    const pedidoModalOverlay = document.getElementById('pedidoModalOverlay');
    const pedidoModalClose = document.getElementById('pedidoModalClose');
    const pedidoModalCerrar = document.getElementById('pedidoModalCerrar');
    const pedidoModalGuardar = document.getElementById('pedidoModalGuardar');

    let imagenActual = null;
    let pedidoActual = null;

    // ============================================================
    //  PRODUCTOS
    // ============================================================

    async function cargarProductosAdmin() {
        const { data, error } = await supabaseClient
            .from('productos')
            .select('*, categorias(id, nombre)')
            .order('creado_en', { ascending: false });

        if (error) {
            console.error('Error:', error);
            tablaProductosBody.innerHTML = '<tr><td colspan="7" class="admin__tabla-loading">Error al cargar productos.</td></tr>';
            return;
        }

        const productos = data || [];
        actualizarEstadisticas(productos);
        renderizarTabla(productos);
    }

    function actualizarEstadisticas(productos) {
        statTotal.textContent = productos.length;
        statActivos.textContent = productos.filter(p => p.activo).length;
        statSinStock.textContent = productos.filter(p => p.stock === 0).length;
    }

    function renderizarTabla(productos) {
        const catFiltro = filtroCategoria.value;
        const estadoFiltro = filtroEstado.value;

        let filtrados = [...productos];

        if (catFiltro !== 'todos') {
            filtrados = filtrados.filter(p => p.categoria_id == catFiltro);
        }

        if (estadoFiltro === 'activos') {
            filtrados = filtrados.filter(p => p.activo);
        } else if (estadoFiltro === 'inactivos') {
            filtrados = filtrados.filter(p => !p.activo);
        }

        if (filtrados.length === 0) {
            tablaProductosBody.innerHTML = '<tr><td colspan="7" class="admin__tabla-loading">No hay productos.</td></tr>';
            return;
        }

        tablaProductosBody.innerHTML = '';

        filtrados.forEach(producto => {
            const tr = document.createElement('tr');
            const nombreCat = producto.categorias?.nombre || '-';
            const imagenUrl = producto.imagen_url || 'https://via.placeholder.com/50x50/f0ebe5/b8860b?text=Img';
            const badgeClass = producto.activo ? 'admin__badge--active' : 'admin__badge--inactive';
            const badgeText = producto.activo ? 'Activo' : 'Inactivo';

            tr.innerHTML = `
                <td><img src="${imagenUrl}" alt="${producto.nombre}" class="admin__tabla-img"></td>
                <td data-label="Nombre">${producto.nombre}</td>
                <td data-label="Categoría">${nombreCat}</td>
                <td data-label="Precio">S/ ${Number(producto.precio).toFixed(2)}</td>
                <td data-label="Stock">${producto.stock}</td>
                <td data-label="Estado"><span class="admin__badge ${badgeClass}">${badgeText}</span></td>
                <td>
                    <div class="admin__tabla-actions">
                        <button class="admin__tabla-btn admin__tabla-btn--edit" data-id="${producto.id}">Editar</button>
                        <button class="admin__tabla-btn admin__tabla-btn--delete" data-id="${producto.id}">Eliminar</button>
                    </div>
                </td>
            `;

            tr.querySelector('.admin__tabla-btn--edit').addEventListener('click', () => editarProducto(producto));
            tr.querySelector('.admin__tabla-btn--delete').addEventListener('click', () => eliminarProducto(producto.id, producto.nombre));

            tablaProductosBody.appendChild(tr);
        });
    }

    // ============================================================
    //  CATEGORÍAS
    // ============================================================

    async function cargarCategoriasAdmin() {
        const { data, error } = await supabaseClient
            .from('categorias')
            .select('*')
            .order('nombre');

        if (error) return;

        const cats = data || [];

        productoCategoria.innerHTML = '<option value="">Seleccionar categoría</option>';
        filtroCategoria.innerHTML = '<option value="todos">Todas las categorías</option>';

        cats.forEach(cat => {
            const opt1 = new Option(cat.nombre, cat.id);
            const opt2 = new Option(cat.nombre, cat.id);
            productoCategoria.appendChild(opt1);
            filtroCategoria.appendChild(opt2);
        });

        return cats;
    }

    function renderizarCategorias(cats) {
        if (!cats || cats.length === 0) {
            categoriasLista.innerHTML = '<li>No hay categorías.</li>';
            return;
        }

        categoriasLista.innerHTML = '';
        cats.forEach(cat => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${cat.nombre}</span>
                <button class="admin__categoria-delete" data-id="${cat.id}" data-nombre="${cat.nombre}">&times;</button>
            `;
            li.querySelector('.admin__categoria-delete').addEventListener('click', () => eliminarCategoria(cat.id, cat.nombre));
            categoriasLista.appendChild(li);
        });
    }

    // Abrir modal nuevo producto
    btnNuevoProducto.addEventListener('click', () => {
        modalAdminTitle.textContent = 'Nuevo Producto';
        productoForm.reset();
        productoId.value = '';
        productoActivo.checked = true;
        imagePreview.style.display = 'none';
        imagenActual = null;
        productoModal.classList.add('active');
    });

    // Cerrar modal producto
    function cerrarProductoModal() {
        productoModal.classList.remove('active');
    }

    modalClose.addEventListener('click', cerrarProductoModal);
    modalOverlay.addEventListener('click', cerrarProductoModal);
    cancelarBtn.addEventListener('click', cerrarProductoModal);

    // Preview de imagen
    productoImagen.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                previewImg.src = ev.target.result;
                imagePreview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    });

    removeImage.addEventListener('click', () => {
        productoImagen.value = '';
        imagePreview.style.display = 'none';
        previewImg.src = '';
    });

    // Subir imagen a Supabase Storage
    async function subirImagen(file) {
        const nombreArchivo = `productos/${Date.now()}_${file.name}`;

        const { data, error } = await supabaseClient.storage
            .from('productos')
            .upload(nombreArchivo, file);

        if (error) {
            console.error('Error subiendo imagen:', error);
            return null;
        }

        const { data: urlData } = supabaseClient.storage
            .from('productos')
            .getPublicUrl(nombreArchivo);

        return urlData.publicUrl;
    }

    // Guardar producto
    productoForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const guardarBtn = document.getElementById('guardarBtn');
        guardarBtn.disabled = true;
        guardarBtn.textContent = 'Guardando...';

        let imagenUrl = imagenActual;

        if (productoImagen.files[0]) {
            imagenUrl = await subirImagen(productoImagen.files[0]);
            if (!imagenUrl && productoImagen.files[0]) {
                guardarBtn.disabled = false;
                guardarBtn.textContent = 'Guardar Producto';
                showToast('Error al subir la imagen.', 'error');
                return;
            }
        }

        const datos = {
            nombre: productoNombre.value.trim(),
            descripcion: productoDescripcion.value.trim(),
            precio: parseFloat(productoPrecio.value),
            stock: parseInt(productoStock.value),
            categoria_id: productoCategoria.value ? parseInt(productoCategoria.value) : null,
            activo: productoActivo.checked,
            imagen_url: imagenUrl
        };

        const id = productoId.value;

        let result;

        if (id) {
            result = await supabaseClient
                .from('productos')
                .update(datos)
                .eq('id', id);
        } else {
            datos.creado_en = new Date().toISOString();
            result = await supabaseClient
                .from('productos')
                .insert([datos]);
        }

        if (result.error) {
            showToast('Error al guardar: ' + result.error.message, 'error');
            guardarBtn.disabled = false;
            guardarBtn.textContent = 'Guardar Producto';
            return;
        }

        showToast(id ? 'Producto actualizado.' : 'Producto creado.', 'success');
        cerrarProductoModal();
        guardarBtn.disabled = false;
        guardarBtn.textContent = 'Guardar Producto';
        cargarProductosAdmin();
    });

    // Editar producto
    function editarProducto(producto) {
        modalAdminTitle.textContent = 'Editar Producto';
        productoId.value = producto.id;
        productoNombre.value = producto.nombre;
        productoCategoria.value = producto.categoria_id || '';
        productoDescripcion.value = producto.descripcion || '';
        productoPrecio.value = producto.precio;
        productoStock.value = producto.stock;
        productoActivo.checked = producto.activo;
        productoImagen.value = '';

        if (producto.imagen_url) {
            previewImg.src = producto.imagen_url;
            imagePreview.style.display = 'block';
            imagenActual = producto.imagen_url;
        } else {
            imagePreview.style.display = 'none';
            imagenActual = null;
        }

        productoModal.classList.add('active');
    }

    // Eliminar producto
    async function eliminarProducto(id, nombre) {
        if (!confirm(`¿Eliminar "${nombre}"? Esta acción no se puede deshacer.`)) return;

        const { error } = await supabaseClient
            .from('productos')
            .delete()
            .eq('id', id);

        if (error) {
            showToast('Error al eliminar: ' + error.message, 'error');
            return;
        }

        showToast('Producto eliminado.', 'success');
        cargarProductosAdmin();
    }

    // Filtros productos
    filtroCategoria.addEventListener('change', () => cargarProductosAdmin());
    filtroEstado.addEventListener('change', () => cargarProductosAdmin());

    // Gestión de categorías
    btnGestionarCategorias.addEventListener('click', async () => {
        const cats = await cargarCategoriasAdmin();
        renderizarCategorias(cats);
        categoriaModal.classList.add('active');
    });

    categoriaModalClose.addEventListener('click', () => categoriaModal.classList.remove('active'));
    categoriaModalOverlay.addEventListener('click', () => categoriaModal.classList.remove('active'));

    agregarCategoriaBtn.addEventListener('click', async () => {
        const nombre = nuevaCategoria.value.trim();
        if (!nombre) return;

        const { error } = await supabaseClient
            .from('categorias')
            .insert([{ nombre }]);

        if (error) {
            showToast('Error al agregar categoría.', 'error');
            return;
        }

        nuevaCategoria.value = '';
        showToast('Categoría agregada.', 'success');
        const cats = await cargarCategoriasAdmin();
        renderizarCategorias(cats);
    });

    nuevaCategoria.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            agregarCategoriaBtn.click();
        }
    });

    async function eliminarCategoria(id, nombre) {
        if (!confirm(`¿Eliminar la categoría "${nombre}"?`)) return;

        const { error } = await supabaseClient
            .from('categorias')
            .delete()
            .eq('id', id);

        if (error) {
            showToast('Error al eliminar categoría.', 'error');
            return;
        }

        showToast('Categoría eliminada.', 'success');
        const cats = await cargarCategoriasAdmin();
        renderizarCategorias(cats);
    }

    // ============================================================
    //  PEDIDOS
    // ============================================================

    async function cargarPedidos() {
        const { data, error } = await supabaseClient
            .from('pedidos')
            .select('*')
            .order('creado_en', { ascending: false });

        if (error) {
            console.error('Error cargando pedidos:', error);
            tablaPedidosBody.innerHTML = '<tr><td colspan="8" class="admin__tabla-loading">Error al cargar pedidos.</td></tr>';
            return;
        }

        const pedidos = data || [];
        statPendientes.textContent = pedidos.filter(p => p.estado === 'pendiente').length;
        renderizarPedidos(pedidos);
    }

    function renderizarPedidos(pedidos) {
        const estadoFiltro = filtroPedidoEstado.value;

        let filtrados = [...pedidos];

        if (estadoFiltro !== 'todos') {
            filtrados = filtrados.filter(p => p.estado === estadoFiltro);
        }

        if (filtrados.length === 0) {
            tablaPedidosBody.innerHTML = '<tr><td colspan="8" class="admin__tabla-loading">No hay pedidos.</td></tr>';
            return;
        }

        tablaPedidosBody.innerHTML = '';

        filtrados.forEach(pedido => {
            const tr = document.createElement('tr');
            const fecha = new Date(pedido.creado_en).toLocaleDateString('es-PE', {
                day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit'
            });

            let badgeClass = 'admin__badge--pending';
            if (pedido.estado === 'completado') badgeClass = 'admin__badge--active';
            if (pedido.estado === 'cancelado') badgeClass = 'admin__badge--inactive';

            const estadoText = pedido.estado.charAt(0).toUpperCase() + pedido.estado.slice(1);

            tr.innerHTML = `
                <td data-label="Fecha">${fecha}</td>
                <td data-label="Cliente">${pedido.cliente_nombre} ${pedido.cliente_apellido}</td>
                <td data-label="Celular">${pedido.cliente_celular}</td>
                <td data-label="Producto">${pedido.producto_nombre}</td>
                <td data-label="Cant.">${pedido.cantidad}</td>
                <td data-label="Total">S/ ${Number(pedido.total).toFixed(2)}</td>
                <td data-label="Estado"><span class="admin__badge ${badgeClass}">${estadoText}</span></td>
                <td>
                    <div class="admin__tabla-actions">
                        <button class="admin__tabla-btn admin__tabla-btn--edit pedido-ver-btn">Ver</button>
                    </div>
                </td>
            `;

            tr.querySelector('.pedido-ver-btn').addEventListener('click', () => verPedido(pedido));
            tablaPedidosBody.appendChild(tr);
        });
    }

    function verPedido(pedido) {
        pedidoActual = pedido;

        const fecha = new Date(pedido.creado_en).toLocaleDateString('es-PE', {
            day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        document.getElementById('detalleFecha').textContent = fecha;
        document.getElementById('detalleEstado').value = pedido.estado;
        document.getElementById('detalleCliente').textContent = `${pedido.cliente_nombre} ${pedido.cliente_apellido}`;
        document.getElementById('detalleCelular').textContent = pedido.cliente_celular;
        document.getElementById('detalleDireccion').textContent = pedido.cliente_direccion;
        document.getElementById('detalleProducto').textContent = pedido.producto_nombre;
        document.getElementById('detalleCantidad').textContent = pedido.cantidad;
        document.getElementById('detallePrecio').textContent = `S/ ${Number(pedido.producto_precio).toFixed(2)}`;
        document.getElementById('detalleTotal').textContent = `S/ ${Number(pedido.total).toFixed(2)}`;

        if (pedido.cliente_referencia) {
            document.getElementById('detalleReferencia').textContent = pedido.cliente_referencia;
            document.getElementById('detalleReferenciaRow').style.display = 'flex';
        } else {
            document.getElementById('detalleReferenciaRow').style.display = 'none';
        }

        pedidoModal.classList.add('active');
    }

    function cerrarPedidoModal() {
        pedidoModal.classList.remove('active');
        pedidoActual = null;
    }

    pedidoModalClose.addEventListener('click', cerrarPedidoModal);
    pedidoModalOverlay.addEventListener('click', cerrarPedidoModal);
    pedidoModalCerrar.addEventListener('click', cerrarPedidoModal);

    pedidoModalGuardar.addEventListener('click', async () => {
        if (!pedidoActual) return;

        const nuevoEstado = document.getElementById('detalleEstado').value;

        const { error } = await supabaseClient
            .from('pedidos')
            .update({ estado: nuevoEstado })
            .eq('id', pedidoActual.id);

        if (error) {
            showToast('Error al actualizar pedido.', 'error');
            return;
        }

        showToast('Pedido actualizado.', 'success');
        cerrarPedidoModal();
        cargarPedidos();
    });

    filtroPedidoEstado.addEventListener('change', () => cargarPedidos());

    // ============================================================
    //  TOAST
    // ============================================================

    function showToast(message, type = '') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        toastMessage.textContent = message;
        toast.className = `toast toast--${type}`;
        toast.style.display = 'block';

        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    }

    // ============================================================
    //  INIT
    // ============================================================

    await cargarCategoriasAdmin();
    await cargarProductosAdmin();
    await cargarPedidos();
};
