(() => {
    let configActual = {};
    let todosLosProductos = [];
    let categorias = [];
    let categoriaActual = 'todos';
    let productoActual = null;
    let cantidadActual = 1;

    const productosGrid = document.getElementById('productosGrid');
    const categoriasContainer = document.getElementById('categorias');
    const categoriasVisor = document.getElementById('categoriasVisor');
    const buscador = document.getElementById('buscador');
    const btnBuscar = document.getElementById('btnBuscar');
    const menuToggle = document.getElementById('menuToggle');
    const headerNav = document.getElementById('headerNav');
    const mainHeader = document.getElementById('mainHeader');

    const modal = document.getElementById('productoModal');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');
    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    const modalPrice = document.getElementById('modalPrice');
    const modalStock = document.getElementById('modalStock');
    const qtyMenos = document.getElementById('qtyMenos');
    const qtyMas = document.getElementById('qtyMas');
    const qtyValor = document.getElementById('qtyValor');
    const btnHacerPedido = document.getElementById('btnHacerPedido');
    const pedidoForm = document.getElementById('pedidoForm');
    const pedidoNombre = document.getElementById('pedidoNombre');
    const pedidoApellido = document.getElementById('pedidoApellido');
    const pedidoCelular = document.getElementById('pedidoCelular');
    const pedidoDireccion = document.getElementById('pedidoDireccion');
    const pedidoReferencia = document.getElementById('pedidoReferencia');
    const resumenImg = document.getElementById('resumenImg');
    const resumenNombre = document.getElementById('resumenNombre');
    const resumenCantidad = document.getElementById('resumenCantidad');
    const resumenCliente = document.getElementById('resumenCliente');
    const resumenCelular = document.getElementById('resumenCelular');
    const resumenDireccion = document.getElementById('resumenDireccion');
    const resumenReferencia = document.getElementById('resumenReferencia');
    const resumenReferenciaRow = document.getElementById('resumenReferenciaRow');
    const resumenTotal = document.getElementById('resumenTotal');
    const btnVolverProducto = document.getElementById('btnVolverProducto');
    const btnVolverDatos = document.getElementById('btnVolverDatos');
    const btnConfirmarPedido = document.getElementById('btnConfirmarPedido');
    const btnWhatsApp = document.getElementById('btnWhatsApp');
    const btnVolverInicio = document.getElementById('btnVolverInicio');
    const pasoProducto = document.getElementById('pasoProducto');
    const pasoDatos = document.getElementById('pasoDatos');
    const pasoResumen = document.getElementById('pasoResumen');
    const pasoExito = document.getElementById('pasoExito');

    function mostrarPaso(paso) {
        [pasoProducto, pasoDatos, pasoResumen, pasoExito].forEach(p => p.style.display = 'none');
        paso.style.display = '';
    }

    function getWhatsAppUrl(texto) {
        const waNum = (configActual.whatsapp || '').replace(/[^0-9]/g, '');
        const num = waNum.length === 9 ? '51' + waNum : waNum;
        return num ? `https://wa.me/${num}${texto ? '?text=' + encodeURIComponent(texto) : ''}` : '#';
    }

    function abrirModal(producto) {
        productoActual = producto;
        cantidadActual = 1;
        modalImage.src = producto.imagen_url || 'assets/logo.png';
        modalImage.alt = producto.nombre;
        modalTitle.textContent = producto.nombre;
        modalDescription.textContent = producto.descripcion || '';
        modalPrice.textContent = `S/ ${producto.precio.toFixed(2)}`;
        qtyValor.textContent = '1';
        qtyMas.disabled = producto.stock <= 1;
        if (producto.stock <= 0) {
            modalStock.textContent = 'Agotado';
            modalStock.className = 'modal__stock producto-card__stock--out';
            btnHacerPedido.disabled = true;
            btnHacerPedido.textContent = 'Agotado';
        } else if (producto.stock <= 5) {
            modalStock.textContent = `Solo quedan ${producto.stock} unidades`;
            modalStock.className = 'modal__stock producto-card__stock--low';
            btnHacerPedido.disabled = false;
            btnHacerPedido.textContent = 'Hacer pedido';
        } else {
            modalStock.textContent = `${producto.stock} disponibles`;
            modalStock.className = 'modal__stock';
            btnHacerPedido.disabled = false;
            btnHacerPedido.textContent = 'Hacer pedido';
        }
        mostrarPaso(pasoProducto);
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function cerrarModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    qtyMenos.addEventListener('click', () => {
        if (cantidadActual > 1) { cantidadActual--; qtyValor.textContent = cantidadActual; }
    });
    qtyMas.addEventListener('click', () => {
        if (cantidadActual < productoActual.stock) { cantidadActual++; qtyValor.textContent = cantidadActual; }
    });
    btnHacerPedido.addEventListener('click', () => mostrarPaso(pasoDatos));
    btnVolverProducto.addEventListener('click', () => mostrarPaso(pasoProducto));
    btnVolverDatos.addEventListener('click', () => mostrarPaso(pasoDatos));

    pedidoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const total = productoActual.precio * cantidadActual;
        resumenImg.src = productoActual.imagen_url || 'assets/logo.png';
        resumenNombre.textContent = productoActual.nombre;
        resumenCantidad.textContent = `Cantidad: ${cantidadActual}`;
        resumenCliente.textContent = `${pedidoNombre.value} ${pedidoApellido.value}`;
        resumenCelular.textContent = pedidoCelular.value;
        resumenDireccion.textContent = pedidoDireccion.value;
        if (pedidoReferencia.value.trim()) {
            resumenReferencia.textContent = pedidoReferencia.value;
            resumenReferenciaRow.style.display = '';
        } else {
            resumenReferenciaRow.style.display = 'none';
        }
        resumenTotal.textContent = `S/ ${total.toFixed(2)}`;
        mostrarPaso(pasoResumen);
    });

    btnConfirmarPedido.addEventListener('click', async () => {
        btnConfirmarPedido.disabled = true;
        btnConfirmarPedido.textContent = 'Procesando...';
        const total = productoActual.precio * cantidadActual;
        const pedido = {
            cliente_nombre: pedidoNombre.value.trim(),
            cliente_apellido: pedidoApellido.value.trim(),
            cliente_celular: pedidoCelular.value.trim(),
            cliente_direccion: pedidoDireccion.value.trim(),
            cliente_referencia: pedidoReferencia.value.trim() || null,
            producto_id: productoActual.id,
            producto_nombre: productoActual.nombre,
            producto_precio: productoActual.precio,
            cantidad: cantidadActual,
            total: total,
            estado: 'pendiente'
        };
        const { error } = await supabaseClient.from('pedidos').insert([pedido]);
        if (error) {
            console.error('Error guardando pedido:', error);
            btnConfirmarPedido.disabled = false;
            btnConfirmarPedido.textContent = 'Confirmar pedido';
            alert('Error al guardar el pedido. Intenta de nuevo.');
            return;
        }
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
        btnWhatsApp.href = getWhatsAppUrl(mensaje);
        mostrarPaso(pasoExito);
        pedidoForm.reset();
        btnConfirmarPedido.disabled = false;
        btnConfirmarPedido.textContent = 'Confirmar pedido';
    });

    btnVolverInicio.addEventListener('click', () => { cerrarModal(); mostrarPaso(pasoProducto); });
    modalClose.addEventListener('click', cerrarModal);
    modalOverlay.addEventListener('click', cerrarModal);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarModal(); });

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            headerNav.classList.toggle('active');
        });
    }
    document.querySelectorAll('.header__menu-link').forEach(link => {
        link.addEventListener('click', () => {
            if (menuToggle) { menuToggle.classList.remove('active'); headerNav.classList.remove('active'); }
        });
    });

    btnBuscar.addEventListener('click', filtrarYMostrar);
    buscador.addEventListener('keyup', (e) => { if (e.key === 'Enter') filtrarYMostrar(); });
    let debounceTimer;
    buscador.addEventListener('input', () => { clearTimeout(debounceTimer); debounceTimer = setTimeout(filtrarYMostrar, 300); });

    document.querySelectorAll('.header__menu-link[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const id = link.getAttribute('href').slice(1);
            const el = document.getElementById(id);
            if (el) {
                const offset = 80;
                window.scrollTo({ top: el.offsetTop - offset, behavior: 'smooth' });
            }
            document.querySelectorAll('.header__menu-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });

    function getEmojiCategoria(nombre) {
        const lower = nombre.toLowerCase();
        if (lower.includes('rosa')) return '🌹';
        if (lower.includes('girasol')) return '🌻';
        if (lower.includes('caja')) return '🎁';
        if (lower.includes('tulip')) return '🌷';
        if (lower.includes('arregl')) return '💐';
        return '✿';
    }

    async function cargarCategorias() {
        const { data, error } = await supabaseClient.from('categorias').select('*').order('nombre');
        if (error || !data) return;
        categorias = data;
        renderCategorias();
    }

    function renderCategorias() {
        categoriasContainer.innerHTML = '<button class="categorias__btn active" data-categoria="todos">Todos</button>';
        categoriasVisor.innerHTML = '';

        const todosBtn = document.createElement('button');
        todosBtn.className = 'categorias-visor__item active';
        todosBtn.dataset.categoria = 'todos';
        todosBtn.innerHTML = `<div class="categorias-visor__icon">✿</div><p class="categorias-visor__name">Todos</p>`;
        categoriasVisor.appendChild(todosBtn);

        const countMap = {};
        todosLosProductos.forEach(p => {
            const catId = p.categoria_id;
            countMap[catId] = (countMap[catId] || 0) + 1;
        });

        categorias.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = 'categorias__btn';
            btn.dataset.categoria = cat.nombre;
            btn.textContent = cat.nombre;
            categoriasContainer.appendChild(btn);

            const card = document.createElement('div');
            card.className = 'categorias-visor__item';
            card.dataset.categoria = cat.nombre;
            card.innerHTML = `
                <div class="categorias-visor__icon">${getEmojiCategoria(cat.nombre)}</div>
                <p class="categorias-visor__name">${cat.nombre}</p>
                <p class="categorias-visor__count">${countMap[cat.id] || 0} productos</p>
            `;
            categoriasVisor.appendChild(card);
        });

        const allBtns = document.querySelectorAll('.categorias__btn, .categorias-visor__item');
        allBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                allBtns.forEach(b => b.classList.remove('active'));
                document.querySelectorAll(`[data-categoria="${btn.dataset.categoria}"]`).forEach(b => b.classList.add('active'));
                categoriaActual = btn.dataset.categoria;
                filtrarYMostrar();
            });
        });

        if (categoriaActual !== 'todos') {
            allBtns.forEach(b => b.classList.remove('active'));
            document.querySelectorAll(`[data-categoria="${categoriaActual}"]`).forEach(b => b.classList.add('active'));
        }
    }

    async function cargarProductos() {
        const { data, error } = await supabaseClient
            .from('productos')
            .select('*, categoria:categorias(id, nombre)')
            .eq('activo', true)
            .order('creado_en', { ascending: false });
        if (error || !data) return;
        todosLosProductos = data;
        filtrarYMostrar();
    }

    function filtrarYMostrar() {
        const busqueda = buscador.value.toLowerCase().trim();
        let filtrados = todosLosProductos;
        if (categoriaActual !== 'todos') {
            filtrados = filtrados.filter(p => p.categoria && p.categoria.nombre === categoriaActual);
        }
        if (busqueda) {
            filtrados = filtrados.filter(p =>
                p.nombre.toLowerCase().includes(busqueda) ||
                (p.descripcion && p.descripcion.toLowerCase().includes(busqueda))
            );
        }
        mostrarProductos(filtrados);
    }

    function mostrarProductos(productos) {
        if (!productos.length) {
            productosGrid.innerHTML = '<div class="productos__empty"><p>No se encontraron productos.</p></div>';
            return;
        }
        productosGrid.innerHTML = '';
        productos.forEach((producto, index) => {
            const card = document.createElement('div');
            card.className = 'producto-card';
            card.style.animationDelay = `${index * 0.08}s`;
            const catName = producto.categoria ? producto.categoria.nombre : '';
            const stockClass = producto.stock <= 0 ? 'producto-card__stock--out' : (producto.stock <= 5 ? 'producto-card__stock--low' : '');
            const stockText = producto.stock <= 0 ? 'Agotado' : (producto.stock <= 5 ? `Solo quedan ${producto.stock}` : `${producto.stock} disponibles`);
            card.innerHTML = `
                <div class="producto-card__image-container">
                    <img src="${producto.imagen_url || 'assets/logo.png'}" alt="${producto.nombre}" class="producto-card__image" loading="lazy">
                    ${catName ? `<span class="producto-card__badge">${catName}</span>` : ''}
                </div>
                <div class="producto-card__body">
                    <h3 class="producto-card__name">${producto.nombre}</h3>
                    <p class="producto-card__description">${producto.descripcion || ''}</p>
                    <div class="producto-card__footer">
                        <span class="producto-card__price">S/ ${producto.precio.toFixed(2)}</span>
                        <span class="producto-card__stock ${stockClass}">${stockText}</span>
                    </div>
                </div>
            `;
            card.addEventListener('click', () => abrirModal(producto));
            productosGrid.appendChild(card);
        });
    }

    function aplicarTema(tema) {
        document.body.className = '';
        if (tema && tema !== 'personalizado') {
            document.body.classList.add(`tema-${tema}`);
        }
    }

    function aplicarConfiguracion(cfg) {
        if (!cfg) return;
        configActual = { ...configActual, ...cfg };

        // Tema
        aplicarTema(cfg.tema);

        // Colores personalizados
        if (cfg.tema === 'personalizado' || !cfg.tema) {
            if (cfg.color_principal) document.documentElement.style.setProperty('--color-primary', cfg.color_principal);
            if (cfg.color_secundario) document.documentElement.style.setProperty('--color-secondary', cfg.color_secundario);
            if (cfg.color_botones) document.documentElement.style.setProperty('--color-primary', cfg.color_botones);
            if (cfg.color_fondo) document.documentElement.style.setProperty('--color-bg', cfg.color_fondo);
            if (cfg.color_texto) document.documentElement.style.setProperty('--color-text', cfg.color_texto);
            const primary = cfg.color_botones || cfg.color_principal || '#b8860b';
            const r = parseInt(primary.slice(1,3), 16), g = parseInt(primary.slice(3,5), 16), b = parseInt(primary.slice(5,7), 16);
            document.documentElement.style.setProperty('--color-primary-dark', `rgb(${Math.max(r-25,0)},${Math.max(g-25,0)},${Math.max(b-25,0)})`);
            document.documentElement.style.setProperty('--color-primary-light', `rgb(${Math.min(r+25,255)},${Math.min(g+25,255)},${Math.min(b+25,255)})`);
        }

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
        const heroBg = document.getElementById('heroBg');
        if (cfg.imagen_hero && heroBg) {
            heroBg.style.backgroundImage = `url(${cfg.imagen_hero})`;
        }
        if (cfg.hero_titulo) {
            const el = document.getElementById('heroTitle');
            if (el) el.textContent = cfg.hero_titulo;
        } else if (cfg.nombre_tienda) {
            const el = document.getElementById('heroTitle');
            if (el) el.textContent = cfg.nombre_tienda;
        }
        if (cfg.hero_subtitulo || cfg.descripcion_tienda) {
            const el = document.getElementById('heroSubtitle');
            if (el) el.textContent = cfg.hero_subtitulo || cfg.descripcion_tienda;
        }

        // Nosotros / Esencia
        if (cfg.titulo_nosotros) {
            const el = document.getElementById('nosotrosTitulo');
            if (el) el.textContent = cfg.titulo_nosotros;
        }
        if (cfg.texto_nosotros) {
            const el = document.getElementById('nosotrosTexto');
            if (el) el.textContent = cfg.texto_nosotros;
        }
        if (cfg.imagen_nosotros) {
            const el = document.getElementById('esenciaImg');
            if (el) el.src = cfg.imagen_nosotros;
        }

        // Contacto
        const waUrl = getWhatsAppUrl('');
        const elContactoWA = document.getElementById('contactoWhatsApp');
        if (elContactoWA) elContactoWA.href = waUrl;
        const elHeaderWA = document.getElementById('headerWhatsApp');
        if (elHeaderWA) elHeaderWA.href = waUrl;
        const elCtaWA = document.getElementById('ctaWhatsApp');
        if (elCtaWA) elCtaWA.href = waUrl;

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
        const year = new Date().getFullYear();
        const elCopyright = document.getElementById('footerCopyright');
        if (elCopyright) elCopyright.textContent = `\u00A9 ${year} ${cfg.nombre_tienda || ''}. Todos los derechos reservados.`;

        // Social links
        const socialContainer = document.getElementById('footerSocial');
        if (socialContainer) {
            socialContainer.innerHTML = '';
            if (cfg.instagram) {
                socialContainer.innerHTML += `<a href="${cfg.instagram}" target="_blank" rel="noopener" title="Instagram">IG</a>`;
            }
            if (cfg.facebook) {
                socialContainer.innerHTML += `<a href="${cfg.facebook}" target="_blank" rel="noopener" title="Facebook">FB</a>`;
            }
            if (cfg.tiktok) {
                socialContainer.innerHTML += `<a href="${cfg.tiktok}" target="_blank" rel="noopener" title="TikTok">TK</a>`;
            }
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

    // ---- HEADER SCROLL EFFECT ----
    window.addEventListener('scroll', () => {
        if (mainHeader) {
            mainHeader.classList.toggle('scrolled', window.scrollY > 40);
        }
    });

    // ---- PARALLAX HERO ----
    const heroBg = document.getElementById('heroBg');
    if (heroBg) {
        window.addEventListener('scroll', () => {
            if (window.scrollY < window.innerHeight) {
                heroBg.style.transform = `translateY(${window.scrollY * 0.3}px)`;
            }
        }, { passive: true });
    }

    // ---- INTERSECTION OBSERVER (fade-in animations) ----
    const animElements = document.querySelectorAll('.anim-fade');
    if (animElements.length && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });
        animElements.forEach(el => observer.observe(el));
    } else {
        animElements.forEach(el => el.classList.add('visible'));
    }

    // ---- ACTIVE MENU LINK ON SCROLL ----
    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
        const scrollPos = window.scrollY + 100;
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            const link = document.querySelector(`.header__menu-link[href="#${id}"]`);
            if (link) {
                if (scrollPos >= top && scrollPos < top + height) {
                    document.querySelectorAll('.header__menu-link').forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                }
            }
        });
    }, { passive: true });

    // ---- REALTIME ----
    supabaseClient
        .channel('config-cambios')
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'configuracion_tienda' }, (payload) => {
            aplicarConfiguracion(payload.new);
        })
        .subscribe();

    supabaseClient
        .channel('productos-cambios')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'productos' }, () => {
            cargarProductos();
        })
        .subscribe();

    supabaseClient
        .channel('categorias-cambios')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'categorias' }, () => {
            cargarCategorias();
        })
        .subscribe();

    // ---- INIT ----
    async function init() {
        await cargarConfiguracion();
        await cargarCategorias();
        await cargarProductos();
    }
    init();
})();
