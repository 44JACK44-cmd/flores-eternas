(() => {
    const productosGrid = document.getElementById('productosGrid');
    const categoriasContainer = document.getElementById('categorias');
    const buscador = document.getElementById('buscador');
    const btnBuscar = document.getElementById('btnBuscar');
    const menuToggle = document.getElementById('menuToggle');
    const headerNav = document.querySelector('.header__nav');

    const modal = document.getElementById('productoModal');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');
    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    const modalPrice = document.getElementById('modalPrice');
    const modalStock = document.getElementById('modalStock');
    const modalCta = document.getElementById('modalCta');

    let todosLosProductos = [];
    let categorias = [];
    let categoriaActual = 'todos';

    // Menu toggle
    menuToggle.addEventListener('click', () => {
        headerNav.classList.toggle('active');
    });

    // Cerrar menú al hacer click en un link
    document.querySelectorAll('.header__menu-link').forEach(link => {
        link.addEventListener('click', () => {
            headerNav.classList.remove('active');
        });
    });

    // Cargar categorías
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

    // Cargar productos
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

    // Modal
    function abrirModal(producto) {
        const imagenUrl = producto.imagen_url || 'https://via.placeholder.com/600x400/f0ebe5/b8860b?text=Sin+imagen';
        modalImage.src = imagenUrl;
        modalImage.alt = producto.nombre;
        modalTitle.textContent = producto.nombre;
        modalDescription.textContent = producto.descripcion || 'Sin descripción disponible.';
        modalPrice.textContent = `S/ ${Number(producto.precio).toFixed(2)}`;

        if (producto.stock === 0) {
            modalStock.textContent = 'Agotado';
            modalStock.style.color = 'var(--color-danger)';
        } else if (producto.stock <= 3) {
            modalStock.textContent = `¡Solo quedan ${producto.stock} unidades!`;
            modalStock.style.color = 'var(--color-warning)';
        } else {
            modalStock.textContent = `Disponible (${producto.stock} en stock)`;
            modalStock.style.color = 'var(--color-text-light)';
        }

        const mensaje = encodeURIComponent(`Hola, me interesa el producto: ${producto.nombre} - S/ ${Number(producto.precio).toFixed(2)}`);
        modalCta.href = `https://wa.me/51999999999?text=${mensaje}`;

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function cerrarModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    modalClose.addEventListener('click', cerrarModal);
    modalOverlay.addEventListener('click', cerrarModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') cerrarModal();
    });

    // Buscador
    btnBuscar.addEventListener('click', () => filtrarYMostrar());
    buscador.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') filtrarYMostrar();
    });

    let debounceTimer;
    buscador.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(filtrarYMostrar, 300);
    });

    // Smooth scroll para links del menú
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // Inicializar
    async function init() {
        await cargarCategorias();
        await cargarProductos();
    }

    init();
})();
