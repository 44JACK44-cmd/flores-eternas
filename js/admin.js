window.onAdminReady = async function() {
    // ============================================================
    //  NAVEGACIÓN
    // ============================================================
    const navBtns = document.querySelectorAll('.admin__nav-btn');
    const secciones = document.querySelectorAll('.admin__seccion');

    function cambiarSeccion(nombre) {
        navBtns.forEach(b => b.classList.remove('active'));
        secciones.forEach(s => s.style.display = 'none');
        document.querySelector(`.admin__nav-btn[data-seccion="${nombre}"]`).classList.add('active');
        const seccion = document.getElementById(`seccion${nombre.charAt(0).toUpperCase() + nombre.slice(1)}`);
        seccion.style.display = 'block';
        seccion.style.animation = 'none';
        seccion.offsetHeight;
        seccion.style.animation = 'fadeInUp 0.4s ease';
    }

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            cambiarSeccion(btn.dataset.seccion);
        });
    });

    // Botón "Gestionar Categorías" desde Productos
    document.getElementById('btnGestionarCategorias').addEventListener('click', () => {
        cambiarSeccion('categorias');
    });

    // ============================================================
    //  TOAST
    // ============================================================
    function showToast(message, type = '') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        toastMessage.textContent = message;
        toast.className = `toast toast--${type}`;
        toast.style.display = 'block';
        setTimeout(() => { toast.style.display = 'none'; }, 3000);
    }

    // ============================================================
    //  COUNTER ANIMATION
    // ============================================================
    function animateCounter(el, target) {
        const start = parseInt(el.textContent) || 0;
        const diff = target - start;
        if (diff === 0) { el.textContent = target; return; }
        const duration = 600;
        const startTime = performance.now();
        function step(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(start + diff * eased);
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    // ============================================================
    //  SUBIR IMAGEN (reutilizable)
    // ============================================================
    async function subirImagenStorage(file, carpeta = 'productos') {
        const nombreArchivo = `${carpeta}/${Date.now()}_${file.name}`;
        const { error } = await supabaseClient.storage.from('productos').upload(nombreArchivo, file);
        if (error) return null;
        const { data } = supabaseClient.storage.from('productos').getPublicUrl(nombreArchivo);
        return data.publicUrl;
    }

    // ============================================================
    //  PRODUCTOS
    // ============================================================
    const tablaProductosBody = document.getElementById('tablaProductosBody');
    const btnNuevoProducto = document.getElementById('btnNuevoProducto');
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

    let imagenActual = null;

    async function cargarProductosAdmin() {
        const { data, error } = await supabaseClient.from('productos').select('*, categorias(id, nombre)').order('creado_en', { ascending: false });
        if (error) { tablaProductosBody.innerHTML = '<tr><td colspan="7" class="admin__tabla-loading">Error al cargar productos.</td></tr>'; return; }
        const productos = data || [];
        animateCounter(statTotal, productos.length);
        animateCounter(statActivos, productos.filter(p => p.activo).length);
        animateCounter(statSinStock, productos.filter(p => p.stock === 0).length);
        renderizarTabla(productos);
    }

    function renderizarTabla(productos) {
        const catFiltro = filtroCategoria.value;
        const estadoFiltro = filtroEstado.value;
        let filtrados = [...productos];
        if (catFiltro !== 'todos') filtrados = filtrados.filter(p => p.categoria_id == catFiltro);
        if (estadoFiltro === 'activos') filtrados = filtrados.filter(p => p.activo);
        else if (estadoFiltro === 'inactivos') filtrados = filtrados.filter(p => !p.activo);

        if (filtrados.length === 0) { tablaProductosBody.innerHTML = '<tr><td colspan="7" class="admin__tabla-loading">No hay productos.</td></tr>'; return; }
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
                <td><div class="admin__tabla-actions">
                    <button class="admin__tabla-btn admin__tabla-btn--edit" data-id="${producto.id}">Editar</button>
                    <button class="admin__tabla-btn admin__tabla-btn--delete" data-id="${producto.id}">Eliminar</button>
                </div></td>`;
            tr.querySelector('.admin__tabla-btn--edit').addEventListener('click', () => editarProducto(producto));
            tr.querySelector('.admin__tabla-btn--delete').addEventListener('click', () => eliminarProducto(producto.id, producto.nombre));
            tablaProductosBody.appendChild(tr);
        });
    }

    btnNuevoProducto.addEventListener('click', () => {
        modalAdminTitle.textContent = 'Nuevo Producto';
        productoForm.reset();
        productoId.value = '';
        productoActivo.checked = true;
        imagePreview.style.display = 'none';
        imagenActual = null;
        productoModal.classList.add('active');
    });

    function cerrarProductoModal() { productoModal.classList.remove('active'); }
    modalClose.addEventListener('click', cerrarProductoModal);
    modalOverlay.addEventListener('click', cerrarProductoModal);
    cancelarBtn.addEventListener('click', cerrarProductoModal);

    productoImagen.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) { const reader = new FileReader(); reader.onload = (ev) => { previewImg.src = ev.target.result; imagePreview.style.display = 'block'; }; reader.readAsDataURL(file); }
    });
    removeImage.addEventListener('click', () => { productoImagen.value = ''; imagePreview.style.display = 'none'; previewImg.src = ''; });

    productoForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const guardarBtn = document.getElementById('guardarBtn');
        guardarBtn.disabled = true;
        guardarBtn.textContent = 'Guardando...';
        let imagenUrl = imagenActual;
        if (productoImagen.files[0]) {
            imagenUrl = await subirImagenStorage(productoImagen.files[0]);
            if (!imagenUrl) { guardarBtn.disabled = false; guardarBtn.textContent = 'Guardar Producto'; showToast('Error al subir la imagen.', 'error'); return; }
        }
        const datos = { nombre: productoNombre.value.trim(), descripcion: productoDescripcion.value.trim(), precio: parseFloat(productoPrecio.value), stock: parseInt(productoStock.value), categoria_id: productoCategoria.value ? parseInt(productoCategoria.value) : null, activo: productoActivo.checked, imagen_url: imagenUrl };
        const id = productoId.value;
        let result;
        if (id) { result = await supabaseClient.from('productos').update(datos).eq('id', id); }
        else { datos.creado_en = new Date().toISOString(); result = await supabaseClient.from('productos').insert([datos]); }
        if (result.error) { showToast('Error: ' + result.error.message, 'error'); guardarBtn.disabled = false; guardarBtn.textContent = 'Guardar Producto'; return; }
        showToast(id ? 'Producto actualizado.' : 'Producto creado.', 'success');
        cerrarProductoModal();
        guardarBtn.disabled = false;
        guardarBtn.textContent = 'Guardar Producto';
        cargarProductosAdmin();
    });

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
        if (producto.imagen_url) { previewImg.src = producto.imagen_url; imagePreview.style.display = 'block'; imagenActual = producto.imagen_url; }
        else { imagePreview.style.display = 'none'; imagenActual = null; }
        productoModal.classList.add('active');
    }

    async function eliminarProducto(id, nombre) {
        if (!confirm(`¿Eliminar "${nombre}"?`)) return;
        const { error } = await supabaseClient.from('productos').delete().eq('id', id);
        if (error) { showToast('Error: ' + error.message, 'error'); return; }
        showToast('Producto eliminado.', 'success');
        cargarProductosAdmin();
    }

    filtroCategoria.addEventListener('change', () => cargarProductosAdmin());
    filtroEstado.addEventListener('change', () => cargarProductosAdmin());

    // ============================================================
    //  CATEGORÍAS
    // ============================================================
    const categoriasLista = document.getElementById('categoriasLista');
    const nuevaCategoria = document.getElementById('nuevaCategoria');
    const agregarCategoriaBtn = document.getElementById('agregarCategoriaBtn');

    async function cargarCategoriasAdmin() {
        const { data, error } = await supabaseClient.from('categorias').select('*').order('nombre');
        if (error) return [];
        const cats = data || [];
        productoCategoria.innerHTML = '<option value="">Seleccionar categoría</option>';
        filtroCategoria.innerHTML = '<option value="todos">Todas las categorías</option>';
        cats.forEach(cat => { productoCategoria.appendChild(new Option(cat.nombre, cat.id)); filtroCategoria.appendChild(new Option(cat.nombre, cat.id)); });
        renderizarCategorias(cats);
        return cats;
    }

    function renderizarCategorias(cats) {
        if (!cats || cats.length === 0) { categoriasLista.innerHTML = '<li>No hay categorías.</li>'; return; }
        categoriasLista.innerHTML = '';
        cats.forEach(cat => {
            const li = document.createElement('li');
            li.className = 'admin__categoria-item-wrapper';
            const imgPreview = cat.imagen_url
                ? `<img src="${cat.imagen_url}" alt="${cat.nombre}" class="admin__categoria-thumb">`
                : `<span class="admin__categoria-thumb admin__categoria-thumb--empty">Sin imagen</span>`;
            li.innerHTML = `
                <div class="admin__categoria-item">
                    ${imgPreview}
                    <span class="admin__categoria-nombre">${cat.nombre}</span>
                    <div class="admin__categoria-actions">
                        <button class="admin__categoria-img-btn" data-id="${cat.id}" title="Cambiar imagen">🖼</button>
                        <button class="admin__categoria-edit" data-id="${cat.id}" data-nombre="${cat.nombre}">Editar</button>
                        <button class="admin__categoria-delete" data-id="${cat.id}">&times;</button>
                    </div>
                </div>
                <div class="admin__categoria-editar" style="display:none;">
                    <input type="text" class="admin__categoria-edit-input" value="${cat.nombre}">
                    <button class="admin__categoria-save" data-id="${cat.id}">Guardar</button>
                    <button class="admin__categoria-cancel">Cancelar</button>
                </div>
                <input type="file" class="admin__categoria-file-input" data-id="${cat.id}" accept="image/*" style="display:none;">
            `;

            // Image button
            li.querySelector('.admin__categoria-img-btn').addEventListener('click', () => {
                li.querySelector('.admin__categoria-file-input').click();
            });

            // Image file change
            li.querySelector('.admin__categoria-file-input').addEventListener('change', async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                const thumbEl = li.querySelector('.admin__categoria-thumb');
                thumbEl.textContent = 'Subiendo...';
                thumbEl.classList.add('admin__categoria-thumb--uploading');
                const url = await subirImagenStorage(file, 'categorias');
                if (url) {
                    await supabaseClient.from('categorias').update({ imagen_url: url }).eq('id', cat.id);
                    showToast('Imagen actualizada.', 'success');
                    await cargarCategoriasAdmin();
                } else {
                    thumbEl.textContent = cat.imagen_url ? '' : 'Sin imagen';
                    thumbEl.classList.remove('admin__categoria-thumb--uploading');
                    showToast('Error al subir imagen.', 'error');
                }
            });

            // Edit
            li.querySelector('.admin__categoria-edit').addEventListener('click', () => {
                li.querySelector('.admin__categoria-item').style.display = 'none';
                li.querySelector('.admin__categoria-editar').style.display = 'flex';
                li.querySelector('.admin__categoria-edit-input').focus();
            });

            // Cancel
            li.querySelector('.admin__categoria-cancel').addEventListener('click', () => {
                li.querySelector('.admin__categoria-item').style.display = 'flex';
                li.querySelector('.admin__categoria-editar').style.display = 'none';
            });

            // Save
            li.querySelector('.admin__categoria-save').addEventListener('click', async () => {
                const nuevoNombre = li.querySelector('.admin__categoria-edit-input').value.trim();
                if (!nuevoNombre) return;
                if (nuevoNombre === cat.nombre) {
                    li.querySelector('.admin__categoria-item').style.display = 'flex';
                    li.querySelector('.admin__categoria-editar').style.display = 'none';
                    return;
                }
                const { error } = await supabaseClient.from('categorias').update({ nombre: nuevoNombre }).eq('id', cat.id);
                if (error) { showToast('Error al actualizar.', 'error'); return; }
                showToast('Categoría actualizada.', 'success');
                await cargarCategoriasAdmin();
            });

            // Enter to save
            li.querySelector('.admin__categoria-edit-input').addEventListener('keydown', (e) => {
                if (e.key === 'Enter') { e.preventDefault(); li.querySelector('.admin__categoria-save').click(); }
                if (e.key === 'Escape') { li.querySelector('.admin__categoria-cancel').click(); }
            });

            // Delete
            li.querySelector('.admin__categoria-delete').addEventListener('click', async () => {
                if (!confirm(`¿Eliminar "${cat.nombre}"?`)) return;
                const { error } = await supabaseClient.from('categorias').delete().eq('id', cat.id);
                if (error) { showToast('Error al eliminar.', 'error'); return; }
                showToast('Categoría eliminada.', 'success');
                await cargarCategoriasAdmin();
            });

            categoriasLista.appendChild(li);
        });
    }

    agregarCategoriaBtn.addEventListener('click', async () => {
        const nombre = nuevaCategoria.value.trim();
        if (!nombre) return;
        const { error } = await supabaseClient.from('categorias').insert([{ nombre }]);
        if (error) { showToast('Error al agregar.', 'error'); return; }
        nuevaCategoria.value = '';
        showToast('Categoría agregada.', 'success');
        await cargarCategoriasAdmin();
    });

    nuevaCategoria.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); agregarCategoriaBtn.click(); } });

    // ============================================================
    //  PEDIDOS
    // ============================================================
    const tablaPedidosBody = document.getElementById('tablaPedidosBody');
    const filtroPedidoEstado = document.getElementById('filtroPedidoEstado');
    const pedidoModal = document.getElementById('pedidoModal');
    const pedidoModalOverlay = document.getElementById('pedidoModalOverlay');
    const pedidoModalClose = document.getElementById('pedidoModalClose');
    const pedidoModalCerrar = document.getElementById('pedidoModalCerrar');
    const pedidoModalGuardar = document.getElementById('pedidoModalGuardar');
    let pedidoActual = null;

    async function cargarPedidos() {
        const { data, error } = await supabaseClient.from('pedidos').select('*').order('creado_en', { ascending: false });
        if (error) { tablaPedidosBody.innerHTML = '<tr><td colspan="8" class="admin__tabla-loading">Error al cargar pedidos.</td></tr>'; return; }
        const pedidos = data || [];
        animateCounter(statPendientes, pedidos.filter(p => p.estado === 'pendiente').length);
        renderizarPedidos(pedidos);
    }

    function renderizarPedidos(pedidos) {
        const estadoFiltro = filtroPedidoEstado.value;
        let filtrados = [...pedidos];
        if (estadoFiltro !== 'todos') filtrados = filtrados.filter(p => p.estado === estadoFiltro);
        if (filtrados.length === 0) { tablaPedidosBody.innerHTML = '<tr><td colspan="8" class="admin__tabla-loading">No hay pedidos.</td></tr>'; return; }
        tablaPedidosBody.innerHTML = '';
        filtrados.forEach(pedido => {
            const tr = document.createElement('tr');
            const fecha = new Date(pedido.creado_en).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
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
                <td><div class="admin__tabla-actions"><button class="admin__tabla-btn admin__tabla-btn--edit pedido-ver-btn">Ver</button></div></td>`;
            tr.querySelector('.pedido-ver-btn').addEventListener('click', () => verPedido(pedido));
            tablaPedidosBody.appendChild(tr);
        });
    }

    function verPedido(pedido) {
        pedidoActual = pedido;
        document.getElementById('detalleFecha').textContent = new Date(pedido.creado_en).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
        document.getElementById('detalleEstado').value = pedido.estado;
        document.getElementById('detalleCliente').textContent = `${pedido.cliente_nombre} ${pedido.cliente_apellido}`;
        document.getElementById('detalleCelular').textContent = pedido.cliente_celular;
        document.getElementById('detalleDireccion').textContent = pedido.cliente_direccion;
        document.getElementById('detalleProducto').textContent = pedido.producto_nombre;
        document.getElementById('detalleCantidad').textContent = pedido.cantidad;
        document.getElementById('detallePrecio').textContent = `S/ ${Number(pedido.producto_precio).toFixed(2)}`;
        document.getElementById('detalleTotal').textContent = `S/ ${Number(pedido.total).toFixed(2)}`;
        if (pedido.cliente_referencia) { document.getElementById('detalleReferencia').textContent = pedido.cliente_referencia; document.getElementById('detalleReferenciaRow').style.display = 'flex'; }
        else { document.getElementById('detalleReferenciaRow').style.display = 'none'; }
        pedidoModal.classList.add('active');
    }

    function cerrarPedidoModal() { pedidoModal.classList.remove('active'); pedidoActual = null; }
    pedidoModalClose.addEventListener('click', cerrarPedidoModal);
    pedidoModalOverlay.addEventListener('click', cerrarPedidoModal);
    pedidoModalCerrar.addEventListener('click', cerrarPedidoModal);

    pedidoModalGuardar.addEventListener('click', async () => {
        if (!pedidoActual) return;
        const nuevoEstado = document.getElementById('detalleEstado').value;
        const { error } = await supabaseClient.from('pedidos').update({ estado: nuevoEstado }).eq('id', pedidoActual.id);
        if (error) { showToast('Error al actualizar.', 'error'); return; }
        showToast('Pedido actualizado.', 'success');
        cerrarPedidoModal();
        cargarPedidos();
    });

    filtroPedidoEstado.addEventListener('change', () => cargarPedidos());

    // ============================================================
    //  AJUSTES
    // ============================================================
    const ajustesForm = document.getElementById('ajustesForm');
    const ajustesTabs = document.querySelectorAll('.ajustes-tab');
    const ajustesPanels = document.querySelectorAll('.ajustes-panel');

    // Tabs
    ajustesTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            ajustesTabs.forEach(t => t.classList.remove('active'));
            ajustesPanels.forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById('tab' + tab.dataset.tab.charAt(0).toUpperCase() + tab.dataset.tab.slice(1)).classList.add('active');
        });
    });

    // Color sync
    function syncColor(colorInput, hexInput) {
        colorInput.addEventListener('input', () => { hexInput.value = colorInput.value; });
        hexInput.addEventListener('input', () => { if (/^#[0-9A-Fa-f]{6}$/.test(hexInput.value)) colorInput.value = hexInput.value; });
    }
    syncColor(document.getElementById('cfgColorPrincipal'), document.getElementById('cfgColorPrincipalHex'));
    syncColor(document.getElementById('cfgColorSecundario'), document.getElementById('cfgColorSecundarioHex'));
    syncColor(document.getElementById('cfgColorBotones'), document.getElementById('cfgColorBotonesHex'));
    syncColor(document.getElementById('cfgColorFondo'), document.getElementById('cfgColorFondoHex'));
    syncColor(document.getElementById('cfgColorTexto'), document.getElementById('cfgColorTextoHex'));

    // Theme selector
    const temaOpciones = document.querySelectorAll('.tema-opcion');
    temaOpciones.forEach(op => {
        op.addEventListener('click', () => {
            temaOpciones.forEach(o => o.classList.remove('active'));
            op.classList.add('active');
            op.querySelector('input').checked = true;
        });
    });

    // Image previews
    function setupImagePreview(inputId, previewId, imgId, removeId) {
        const input = document.getElementById(inputId);
        const preview = document.getElementById(previewId);
        const img = document.getElementById(imgId);
        const remove = document.getElementById(removeId);
        input.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) { const reader = new FileReader(); reader.onload = (ev) => { img.src = ev.target.result; preview.style.display = 'block'; }; reader.readAsDataURL(file); }
        });
        remove.addEventListener('click', () => { input.value = ''; preview.style.display = 'none'; img.src = ''; });
    }
    setupImagePreview('cfgLogo', 'logoPreview', 'logoPreviewImg', 'removeLogo');
    setupImagePreview('cfgFavicon', 'faviconPreview', 'faviconPreviewImg', 'removeFavicon');
    setupImagePreview('cfgImagenNosotros', 'nosotrosPreview', 'nosotrosPreviewImg', 'removeNosotros');
    setupImagePreview('cfgImagenHero', 'heroPreview', 'heroPreviewImg', 'removeHero');

    async function cargarAjustes() {
        const { data, error } = await supabaseClient.from('configuracion_tienda').select('*').eq('id', 1).single();
        if (error || !data) return;

        document.getElementById('cfgNombreTienda').value = data.nombre_tienda || '';
        document.getElementById('cfgDescripcionTienda').value = data.descripcion_tienda || '';
        document.getElementById('cfgDireccion').value = data.direccion || '';
        document.getElementById('cfgWhatsApp').value = data.whatsapp || '';
        document.getElementById('cfgMensajeWhatsApp').value = data.mensaje_whatsapp || '';
        document.getElementById('cfgTelefono').value = data.telefono || '';
        document.getElementById('cfgCorreo').value = data.correo || '';
        document.getElementById('cfgTituloNosotros').value = data.titulo_nosotros || '';
        document.getElementById('cfgTextoNosotros').value = data.texto_nosotros || '';
        document.getElementById('cfgInstagram').value = data.instagram || '';
        document.getElementById('cfgFacebook').value = data.facebook || '';
        document.getElementById('cfgTiktok').value = data.tiktok || '';
        document.getElementById('cfgColorPrincipal').value = data.color_principal || '#b8860b';
        document.getElementById('cfgColorPrincipalHex').value = data.color_principal || '#b8860b';
        document.getElementById('cfgColorSecundario').value = data.color_secundario || '#2c1810';
        document.getElementById('cfgColorSecundarioHex').value = data.color_secundario || '#2c1810';
        document.getElementById('cfgColorBotones').value = data.color_botones || '#b8860b';
        document.getElementById('cfgColorBotonesHex').value = data.color_botones || '#b8860b';
        document.getElementById('cfgColorFondo').value = data.color_fondo || '#faf8f5';
        document.getElementById('cfgColorFondoHex').value = data.color_fondo || '#faf8f5';
        document.getElementById('cfgColorTexto').value = data.color_texto || '#333333';
        document.getElementById('cfgColorTextoHex').value = data.color_texto || '#333333';
        document.getElementById('cfgHeroTitulo').value = data.hero_titulo || '';
        document.getElementById('cfgHeroSubtitulo').value = data.hero_subtitulo || '';

        // Theme selector
        const tema = data.tema || 'elegante';
        temaOpciones.forEach(op => {
            op.classList.remove('active');
            const radio = op.querySelector('input');
            radio.checked = false;
            if (op.dataset.tema === tema) {
                op.classList.add('active');
                radio.checked = true;
            }
        });

        if (data.logo_url) { document.getElementById('logoPreviewImg').src = data.logo_url; document.getElementById('logoPreview').style.display = 'block'; }
        if (data.favicon_url) { document.getElementById('faviconPreviewImg').src = data.favicon_url; document.getElementById('faviconPreview').style.display = 'block'; }
        if (data.imagen_nosotros) { document.getElementById('nosotrosPreviewImg').src = data.imagen_nosotros; document.getElementById('nosotrosPreview').style.display = 'block'; }
        if (data.imagen_hero) { document.getElementById('heroPreviewImg').src = data.imagen_hero; document.getElementById('heroPreview').style.display = 'block'; }

        // Effects & WhatsApp settings
        document.getElementById('cfgEfectosPetalo').checked = data.efectos_petalo !== false;
        document.getElementById('cfgEfectos3D').checked = data.efectos_3d !== false;
        document.getElementById('cfgEfectosIluminacion').checked = data.efectos_iluminacion !== false;
        document.getElementById('cfgEfectosAnimaciones').checked = data.efectos_animaciones !== false;
        document.getElementById('cfgWaFlotante').checked = data.wa_btn_flotante !== false;
        document.getElementById('cfgWaMostrarTexto').checked = data.wa_mostrar_texto !== false;
        document.getElementById('cfgWaTexto').value = data.wa_btn_texto || '¡Escríbenos!';
        document.getElementById('cfgWaPosicion').value = data.wa_posicion || 'derecha';
    }

    ajustesForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const guardarBtn = document.getElementById('guardarAjustesBtn');
        guardarBtn.disabled = true;
        guardarBtn.textContent = 'Guardando...';

        let logoUrl = null, faviconUrl = null, nosotrosImgUrl = null, heroImgUrl = null;

        const logoInput = document.getElementById('cfgLogo');
        const faviconInput = document.getElementById('cfgFavicon');
        const nosotrosInput = document.getElementById('cfgImagenNosotros');
        const heroInput = document.getElementById('cfgImagenHero');

        if (logoInput.files[0]) logoUrl = await subirImagenStorage(logoInput.files[0], 'config');
        if (faviconInput.files[0]) faviconUrl = await subirImagenStorage(faviconInput.files[0], 'config');
        if (nosotrosInput.files[0]) nosotrosImgUrl = await subirImagenStorage(nosotrosInput.files[0], 'config');
        if (heroInput.files[0]) heroImgUrl = await subirImagenStorage(heroInput.files[0], 'config');

        const { data: actual } = await supabaseClient.from('configuracion_tienda').select('*').eq('id', 1).single();

        const datos = {
            nombre_tienda: document.getElementById('cfgNombreTienda').value.trim(),
            descripcion_tienda: document.getElementById('cfgDescripcionTienda').value.trim(),
            direccion: document.getElementById('cfgDireccion').value.trim(),
            whatsapp: document.getElementById('cfgWhatsApp').value.trim(),
            mensaje_whatsapp: document.getElementById('cfgMensajeWhatsApp').value.trim(),
            telefono: document.getElementById('cfgTelefono').value.trim(),
            correo: document.getElementById('cfgCorreo').value.trim(),
            titulo_nosotros: document.getElementById('cfgTituloNosotros').value.trim(),
            texto_nosotros: document.getElementById('cfgTextoNosotros').value.trim(),
            instagram: document.getElementById('cfgInstagram').value.trim(),
            facebook: document.getElementById('cfgFacebook').value.trim(),
            tiktok: document.getElementById('cfgTiktok').value.trim(),
            color_principal: document.getElementById('cfgColorPrincipal').value,
            color_secundario: document.getElementById('cfgColorSecundario').value,
            color_botones: document.getElementById('cfgColorBotones').value,
            color_fondo: document.getElementById('cfgColorFondo').value,
            color_texto: document.getElementById('cfgColorTexto').value,
            tema: document.querySelector('input[name="tema"]:checked')?.value || 'elegante',
            hero_titulo: document.getElementById('cfgHeroTitulo').value.trim(),
            hero_subtitulo: document.getElementById('cfgHeroSubtitulo').value.trim(),
            logo_url: logoUrl || (logoInput.value ? actual?.logo_url : actual?.logo_url),
            favicon_url: faviconUrl || (faviconInput.value ? actual?.favicon_url : actual?.favicon_url),
            imagen_nosotros: nosotrosImgUrl || (nosotrosInput.value ? actual?.imagen_nosotros : actual?.imagen_nosotros),
            imagen_hero: heroImgUrl || (heroInput.value ? actual?.imagen_hero : actual?.imagen_hero),
            efectos_petalo: document.getElementById('cfgEfectosPetalo').checked,
            efectos_3d: document.getElementById('cfgEfectos3D').checked,
            efectos_iluminacion: document.getElementById('cfgEfectosIluminacion').checked,
            efectos_animaciones: document.getElementById('cfgEfectosAnimaciones').checked,
            wa_btn_flotante: document.getElementById('cfgWaFlotante').checked,
            wa_mostrar_texto: document.getElementById('cfgWaMostrarTexto').checked,
            wa_btn_texto: document.getElementById('cfgWaTexto').value.trim(),
            wa_posicion: document.getElementById('cfgWaPosicion').value
        };

        // Si se quitó la imagen (preview oculto y sin nuevo archivo)
        if (!logoUrl && !logoInput.files[0] && document.getElementById('logoPreview').style.display === 'none') datos.logo_url = null;
        if (!faviconUrl && !faviconInput.files[0] && document.getElementById('faviconPreview').style.display === 'none') datos.favicon_url = null;
        if (!nosotrosImgUrl && !nosotrosInput.files[0] && document.getElementById('nosotrosPreview').style.display === 'none') datos.imagen_nosotros = null;
        if (!heroImgUrl && !heroInput.files[0] && document.getElementById('heroPreview').style.display === 'none') datos.imagen_hero = null;

        const { error } = await supabaseClient.from('configuracion_tienda').update(datos).eq('id', 1);

        if (error) { showToast('Error al guardar: ' + error.message, 'error'); }
        else { showToast('Ajustes guardados correctamente.', 'success'); }

        guardarBtn.disabled = false;
        guardarBtn.textContent = 'Guardar Cambios';
    });

    // ============================================================
    //  APLICAR CONFIGURACIÓN AL ADMIN
    // ============================================================
    function aplicarConfigAdmin(cfg) {
        if (!cfg) return;
        if (cfg.nombre_tienda) {
            const el = document.querySelector('.admin__title');
            if (el) el.textContent = cfg.nombre_tienda + ' - Admin';
            document.title = cfg.nombre_tienda + ' - Administración';
        }
        if (cfg.logo_url) {
            const els = document.querySelectorAll('.admin__logo, .login__logo');
            els.forEach(el => el.src = cfg.logo_url);
        }
        if (cfg.favicon_url) {
            let link = document.querySelector("link[rel~='icon']");
            if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
            link.href = cfg.favicon_url;
        }
        if (cfg.color_botones) {
            document.documentElement.style.setProperty('--color-primary', cfg.color_botones);
        }
        if (cfg.color_secundario) {
            document.documentElement.style.setProperty('--color-secondary', cfg.color_secundario);
        }
    }

    async function cargarConfigAdmin() {
        const { data, error } = await supabaseClient.from('configuracion_tienda').select('*').eq('id', 1).single();
        if (error || !data) return;
        aplicarConfigAdmin(data);
    }

    // Tiempo real: configuración
    supabaseClient
        .channel('admin-config-cambios')
        .on('postgres_changes', {
            event: 'UPDATE',
            schema: 'public',
            table: 'configuracion_tienda'
        }, (payload) => {
            aplicarConfigAdmin(payload.new);
        })
        .subscribe();

    // ============================================================
    //  INIT
    // ============================================================
    await cargarConfigAdmin();
    await cargarCategoriasAdmin();
    await cargarProductosAdmin();
    await cargarPedidos();
    await cargarAjustes();
};
