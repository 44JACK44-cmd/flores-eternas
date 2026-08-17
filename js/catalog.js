(() => {
    let configActual = {};
    const productosGrid = document.getElementById('productosGrid');
    const categoriasContainer = document.getElementById('categorias');
    const buscador = document.getElementById('buscador');
    const btnBuscar = document.getElementById('btnBuscar');
    const menuToggle = document.getElementById('menuToggle');
    const headerNav = document.querySelector('.header__nav');

    const modal = document.getElementById('productoModal');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');

    // Paso 1: Producto
    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    const modalPrice = document.getElementById('modalPrice');
    const modalStock = document.getElementById('modalStock');
    const qtyMenos = document.getElementById('qtyMenos');
    const qtyMas = document.getElementById('qtyMas');
    const qtyValor = document.getElementById('qtyValor');
    const btnHacerPedido = document.getElementById('btnHacerPedido');

    // Paso 2: Datos
    const pedidoForm = document.getElementById('pedidoForm');
    const pedidoNombre = document.getElementById('pedidoNombre');
    const pedidoApellido = document.getElementById('pedidoApellido');
    const pedidoCelular = document.getElementById('pedidoCelular');
    const pedidoDireccion = document.getElementById('pedidoDireccion');
    const pedidoReferencia = document.getElementById('pedidoReferencia');
    const btnVolverProducto = document.getElementById('btnVolverProducto');

    // Paso 3: Resumen
    const resumenImg = document.getElementById('resumenImg');
    const resumenNombre = document.getElementById('resumenNombre');
    const resumenCantidad = document.getElementById('resumenCantidad');
    const resumenCliente = document.getElementById('resumenCliente');
    const resumenCelular = document.getElementById('resumenCelular');
    const resumenDireccion = document.getElementById('resumenDireccion');
    const resumenReferencia = document.getElementById('resumenReferencia');
    const resumenReferenciaRow = document.getElementById('resumenReferenciaRow');
    const resumenTotal = document.getElementById('resumenTotal');
    const btnVolverDatos = document.getElementById('btnVolverDatos');
    const btnConfirmarPedido = document.getElementById('btnConfirmarPedido');

    // Paso 4: Éxito
    const btnWhatsApp = document.getElementById('btnWhatsApp');
    const btnVolverInicio = document.getElementById('btnVolverInicio');

    // Pasos
    const pasoProducto = document.getElementById('pasoProducto');
    const pasoDatos = document.getElementById('pasoDatos');
    const pasoResumen = document.getElementById('pasoResumen');
    const pasoExito = document.getElementById('pasoExito');

    let todosLosProductos = [];
    let categorias = [];
    let categoriaActual = 'todos';
    let productoActual = null;
    let cantidadActual = 1;

    // Menu toggle
    menuToggle.addEventListener('click', () => {
        headerNav.classList.toggle('active');
    });

    document.querySelectorAll('.header__menu-link').forEach(link => {
        link.addEventListener('click', () => {
            headerNav.classList.remove('active');
        });
    });

    // ---- NAVEGACIÓN DE PASOS ----
    function mostrarPaso(paso) {
        pasoProducto.style.display = 'none';
        pasoDatos.style.display = 'none';
        pasoResumen.style.display = 'none';
        pasoExito.style.display = 'none';
        paso.style.display = 'block';
    }

    function abrirModal(producto) {
        productoActual = producto;
        cantidadActual = 1;

        const imagenUrl = producto.imagen_url || 'https://via.placeholder.com/600x400/f0ebe5/b8860b?text=Sin+imagen';
        modalImage.src = imagenUrl;
        modalImage.alt = producto.nombre;
        modalTitle.textContent = producto.nombre;
        modalDescription.textContent = producto.descripcion || 'Sin descripción disponible.';
        modalPrice.textContent = `S/ ${Number(producto.precio).toFixed(2)}`;
        qtyValor.textContent = '1';

        if (producto.stock === 0) {
            modalStock.textContent = 'Agotado';
            modalStock.style.color = 'var(--color-danger)';
            btnHacerPedido.disabled = true;
            btnHacerPedido.style.opacity = '0.5';
        } else if (producto.stock <= 3) {
            modalStock.textContent = `¡Solo quedan ${producto.stock} unidades!`;
            modalStock.style.color = 'var(--color-warning)';
            btnHacerPedido.disabled = false;
            btnHacerPedido.style.opacity = '1';
        } else {
            modalStock.textContent = `Disponible (${producto.stock} en stock)`;
            modalStock.style.color = 'var(--color-text-light)';
            btnHacerPedido.disabled = false;
            btnHacerPedido.style.opacity = '1';
        }

        mostrarPaso(pasoProducto);
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function cerrarModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    // ---- CANTIDAD ----
    qtyMenos.addEventListener('click', () => {
        if (cantidadActual > 1) {
            cantidadActual--;
            qtyValor.textContent = cantidadActual;
        }
    });

    qtyMas.addEventListener('click', () => {
        if (productoActual && cantidadActual < productoActual.stock) {
            cantidadActual++;
            qtyValor.textContent = cantidadActual;
        }
    });

    // ---- PASO 1 → PASO 2 ----
    btnHacerPedido.addEventListener('click', () => {
        mostrarPaso(pasoDatos);
    });

    // ---- PASO 2 → PASO 3 ----
    pedidoForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const imagenUrl = productoActual.imagen_url || 'https://via.placeholder.com/100x100/f0ebe5/b8860b?text=Img';
        resumenImg.src = imagenUrl;
        resumenNombre.textContent = productoActual.nombre;
        resumenCantidad.textContent = `Cantidad: ${cantidadActual}`;
        resumenCliente.textContent = `${pedidoNombre.value.trim()} ${pedidoApellido.value.trim()}`;
        resumenCelular.textContent = pedidoCelular.value.trim();
        resumenDireccion.textContent = pedidoDireccion.value.trim();

        if (pedidoReferencia.value.trim()) {
            resumenReferencia.textContent = pedidoReferencia.value.trim();
            resumenReferenciaRow.style.display = 'flex';
        } else {
            resumenReferenciaRow.style.display = 'none';
        }

        const total = Number(productoActual.precio) * cantidadActual;
        resumenTotal.textContent = `S/ ${total.toFixed(2)}`;

        mostrarPaso(pasoResumen);
    });

    // ---- PASO 3 → VOLVER ----
    btnVolverDatos.addEventListener('click', () => {
        mostrarPaso(pasoDatos);
    });

    btnVolverProducto.addEventListener('click', () => {
        mostrarPaso(pasoProducto);
    });

    // ---- PASO 3 → CONFIRMAR ----
    btnConfirmarPedido.addEventListener('click', async () => {
        btnConfirmarPedido.disabled = true;
        btnConfirmarPedido.textContent = 'Procesando...';

        const total = Number(productoActual.precio) * cantidadActual;

        const pedido = {
            cliente_nombre: pedidoNombre.value.trim(),
            cliente_apellido: pedidoApellido.value.trim(),
            cliente_celular: pedidoCelular.value.trim(),
            cliente_direccion: pedidoDireccion.value.trim(),
            cliente_referencia: pedidoReferencia.value.trim(),
            producto_id: productoActual.id,
            producto_nombre: productoActual.nombre,
            producto_precio: Number(productoActual.precio),
            cantidad: cantidadActual,
            total: total,
            estado: 'pendiente'
        };

        const { error } = await supabaseClient
            .from('pedidos')
            .insert([pedido]);

        if (error) {
            console.error('Error guardando pedido:', error);
            btnConfirmarPedido.disabled = false;
            btnConfirmarPedido.textContent = 'Confirmar pedido';
            alert('Error al guardar el pedido. Intenta de nuevo.');
            return;
        }

        // Mensaje de WhatsApp
        const refLinea = pedido.referencia ? `\nReferencia: ${pedido.referencia}` : '';
        const nombreTienda = configActual.nombre_tienda || 'nuestra tienda';
        const mensaje = encodeURIComponent(
            `Hola, quiero realizar un pedido en ${nombreTienda}.\n\n` +
            `Cliente: ${pedido.cliente_nombre} ${pedido.cliente_apellido}\n` +
            `Celular: ${pedido.cliente_celular}\n` +
            `Producto: ${pedido.producto_nombre}\n` +
            `Cantidad: ${pedido.cantidad}\n` +
            `Precio unitario: S/ ${pedido.producto_precio.toFixed(2)}\n` +
            `Total: S/ ${pedido.total.toFixed(2)}\n` +
            `Dirección: ${pedido.cliente_direccion}${refLinea}`
        );

        const waNum = (configActual.whatsapp || '').replace(/[^0-9]/g, '');
        btnWhatsApp.href = waNum ? `https://wa.me/${waNum}?text=${mensaje}` : '#';

        mostrarPaso(pasoExito);

        btnConfirmarPedido.disabled = false;
        btnConfirmarPedido.textContent = 'Confirmar pedido';
    });

    // ---- VOLVER AL INICIO ----
    btnVolverInicio.addEventListener('click', () => {
        cerrarModal();
        pedidoForm.reset();
    });

    // ---- CERRAR MODAL ----
    modalClose.addEventListener('click', cerrarModal);
    modalOverlay.addEventListener('click', cerrarModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') cerrarModal();
    });

    // ---- CATEGORÍAS ----
    async function cargarCategorias() {
        const { data, error } = await supabaseClient
            .from('categorias')
            .select('*')
            .order('nombre');

        if (error) {
            console.error('Error cargando categorías:', error);
            return;
        }

        categorias = data || [];
        renderCategorias();
    }

    function renderCategorias() {
        categoriasContainer.innerHTML = `<button class="categorias__btn active" data-categoria="todos">Todos</button>`;

        categorias.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = 'categorias__btn';
            btn.dataset.categoria = cat.id;
            btn.textContent = cat.nombre;
            categoriasContainer.appendChild(btn);
        });

        categoriasContainer.querySelectorAll('.categorias__btn').forEach(btn => {
            btn.addEventListener('click', () => {
                categoriaActual = btn.dataset.categoria;
                categoriasContainer.querySelectorAll('.categorias__btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                filtrarYMostrar();
            });
        });
    }

    // ---- PRODUCTOS ----
    async function cargarProductos() {
        const { data, error } = await supabaseClient
            .from('productos')
            .select('*, categorias(id, nombre)')
            .eq('activo', true)
            .order('creado_en', { ascending: false });

        if (error) {
            console.error('Error cargando productos:', error);
            productosGrid.innerHTML = '<p class="productos__empty">Error al cargar productos.</p>';
            return;
        }

        todosLosProductos = data || [];
        filtrarYMostrar();
    }

    function filtrarYMostrar() {
        let filtrados = [...todosLosProductos];

        if (categoriaActual !== 'todos') {
            filtrados = filtrados.filter(p => p.categoria_id == categoriaActual);
        }

        const termino = buscador.value.toLowerCase().trim();
        if (termino) {
            filtrados = filtrados.filter(p =>
                p.nombre.toLowerCase().includes(termino) ||
                (p.descripcion && p.descripcion.toLowerCase().includes(termino))
            );
        }

        mostrarProductos(filtrados);
    }

    function mostrarProductos(productos) {
        if (productos.length === 0) {
            productosGrid.innerHTML = '<p class="productos__empty">No se encontraron productos.</p>';
            return;
        }

        productosGrid.innerHTML = '';

        productos.forEach(producto => {
            const card = document.createElement('div');
            card.className = 'producto-card';

            const nombreCategoria = producto.categorias?.nombre || '';

            let stockClass = '';
            let stockText = `Stock: ${producto.stock}`;
            if (producto.stock === 0) {
                stockClass = 'producto-card__stock--out';
                stockText = 'Sin stock';
            } else if (producto.stock <= 3) {
                stockClass = 'producto-card__stock--low';
                stockText = `Últimas ${producto.stock} unidades`;
            }

            const imagenUrl = producto.imagen_url || 'https://via.placeholder.com/400x300/f0ebe5/b8860b?text=Sin+imagen';

            card.innerHTML = `
                <div class="producto-card__image-container">
                    <img src="${imagenUrl}" alt="${producto.nombre}" class="producto-card__image" loading="lazy">
                    ${nombreCategoria ? `<span class="producto-card__badge">${nombreCategoria}</span>` : ''}
                </div>
                <div class="producto-card__body">
                    <h3 class="producto-card__name">${producto.nombre}</h3>
                    <p class="producto-card__description">${producto.descripcion || ''}</p>
                    <div class="producto-card__footer">
                        <span class="producto-card__price">S/ ${Number(producto.precio).toFixed(2)}</span>
                        <span class="producto-card__stock ${stockClass}">${stockText}</span>
                    </div>
                </div>
            `;

            card.addEventListener('click', () => abrirModal(producto));
            productosGrid.appendChild(card);
        });
    }

    // ---- BUSCADOR ----
    btnBuscar.addEventListener('click', () => filtrarYMostrar());
    buscador.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') filtrarYMostrar();
    });

    let debounceTimer;
    buscador.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(filtrarYMostrar, 300);
    });

    // Smooth scroll solo para links del menú
    document.querySelectorAll('.header__menu-link[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ---- CONFIGURACIÓN DE LA TIENDA ----
    function aplicarConfiguracion(cfg) {
        if (!cfg) return;
        console.log('Config aplicada:', cfg);
        configActual = { ...configActual, ...cfg };

        // Header
        if (cfg.nombre_tienda) {
            const el = document.getElementById('headerNombreTienda');
            if (el) el.textContent = cfg.nombre_tienda;
            document.title = cfg.nombre_tienda + ' - Catálogo';
        }
        if (cfg.logo_url) {
            const el = document.getElementById('headerLogoImg');
            if (el) el.src = cfg.logo_url;
        }

        // Hero
        if (cfg.descripcion_tienda) {
            const el = document.getElementById('heroSubtitle');
            if (el) el.textContent = cfg.descripcion_tienda;
        }

        // Nosotros
        if (cfg.titulo_nosotros) {
            const el = document.getElementById('nosotrosTitulo');
            if (el) el.textContent = cfg.titulo_nosotros;
        }
        if (cfg.texto_nosotros) {
            const el = document.getElementById('nosotrosTexto');
            if (el) el.textContent = cfg.texto_nosotros;
        }

        // Contacto
        if (cfg.whatsapp) {
            let waNum = cfg.whatsapp.replace(/[^0-9]/g, '');
            if (waNum.length === 9) waNum = '51' + waNum;
            const el = document.getElementById('contactoWhatsApp');
            if (el) el.href = 'https://wa.me/' + waNum;
        }
        if (cfg.telefono) {
            const el = document.getElementById('contactoTelefono');
            if (el) el.textContent = cfg.telefono;
        }
        if (cfg.direccion) {
            const el = document.getElementById('contactoDireccion');
            if (el) el.textContent = cfg.direccion;
        }
        if (cfg.correo) {
            const row = document.getElementById('contactoCorreoRow');
            const el = document.getElementById('contactoCorreo');
            if (row) row.style.display = '';
            if (el) el.textContent = cfg.correo;
        }

        // Colores
        if (cfg.color_botones) {
            document.documentElement.style.setProperty('--color-primary', cfg.color_botones);
        }
        if (cfg.color_secundario) {
            document.documentElement.style.setProperty('--color-secondary', cfg.color_secundario);
        }

        // Favicon
        if (cfg.favicon_url) {
            let link = document.querySelector("link[rel~='icon']");
            if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
            link.href = cfg.favicon_url;
        }

        // Footer
        if (cfg.nombre_tienda) {
            const el = document.getElementById('footerNombre');
            if (el) el.textContent = cfg.nombre_tienda;
        }
        if (cfg.direccion) {
            const el = document.getElementById('footerDireccion');
            if (el) el.textContent = cfg.direccion;
        }
    }

    async function cargarConfiguracion() {
        const { data, error } = await supabaseClient
            .from('configuracion_tienda')
            .select('*')
            .eq('id', 1)
            .single();

        if (error || !data) return;
        aplicarConfiguracion(data);
    }

    // ---- TIEMPO REAL: CONFIGURACIÓN ----
    supabaseClient
        .channel('config-cambios')
        .on('postgres_changes', {
            event: 'UPDATE',
            schema: 'public',
            table: 'configuracion_tienda'
        }, (payload) => {
            aplicarConfiguracion(payload.new);
        })
        .subscribe();

    // ---- TIEMPO REAL: PRODUCTOS ----
    supabaseClient
        .channel('productos-cambios')
        .on('postgres_changes', {
            event: '*',
            schema: 'public',
            table: 'productos'
        }, () => {
            cargarProductos();
        })
        .subscribe();

    // ---- TIEMPO REAL: CATEGORÍAS ----
    supabaseClient
        .channel('categorias-cambios')
        .on('postgres_changes', {
            event: '*',
            schema: 'public',
            table: 'categorias'
        }, () => {
            cargarCategorias().then(() => filtrarYMostrar());
        })
        .subscribe();

    // Init
    async function init() {
        await cargarConfiguracion();
        await cargarCategorias();
        await cargarProductos();
    }

    init();
})();
