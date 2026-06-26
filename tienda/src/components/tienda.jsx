import React, { useState, useEffect } from 'react';

const Tienda = () => {
  const [productos, setProductos] = useState([]);
  const [carrito, setCarrito] = useState([]);
  const [mensajeExito, setMensajeExito] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    fetch('/productos')
      .then((res) => {
        if (!res.ok) throw new Error('Error al cargar productos');
        return res.json();
      })
      .then((data) => {
        setProductos(data);
        setCargando(false);
      })
      .catch((err) => {
        console.error(err);
        setCargando(false);
      });
  }, []);

  const agregarAlCarrito = (producto) => {

    const existe = carrito.find((item) => item.id === producto.id);
    
    const cantidadActual = existe ? existe.cantidad : 0;
    if (cantidadActual >= producto.stock) {
      alert('No hay más stock disponible de este producto.');
      return;
    }

    if (existe) {
      setCarrito(
        carrito.map((item) =>
          item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
        )
      );
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  };

  const finalizarCompra = () => {
    if (carrito.length === 0) return;

    const pedido = {
      items: carrito.map(item => ({ productoId: item.id, cantidad: item.cantidad }))
    };

    fetch('/comprar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pedido),
    })
      .then((res) => {
        if (res.ok) {
          setMensajeExito('¡Compra realizada con éxito! Gracias por tu preferencia.');
          setCarrito([]); 
        } else {
          alert('Hubo un problema al procesar tu compra.');
        }
      })
      .catch((err) => console.error(err));
  };

  const totalGeneral = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  if (mensajeExito) {
    return (
      <div style={estilos.contenedorMensaje}>
        <h2>{mensajeExito}</h2>
        <button style={estilos.boton} onClick={() => setMensajeExito('')}>
          Volver a la Tienda
        </button>
      </div>
    );
  }

  return (
    <div style={estilos.pantalla}>
      <header style={estilos.header}>
        <h1>Mi Tienda Online</h1>
      </header>

      <div style={estilos.contenedorPrincipal}>
        <section style={estilos.seccionCatalogo}>
          <h2>Catálogo de Productos</h2>
          {cargando ? (
            <p>Cargando productos...</p>
          ) : (
            <div style={estilos.gridProductos}>
              {productos.map((producto) => (
                <div key={producto.id} style={estilos.tarjeta}>
                  <h3>{producto.nombre}</h3>
                  <p style={estilos.precio}>${producto.precio.toFixed(2)}</p>
                  <p style={estilos.stock}>Stock: {producto.stock}</p>
                  <button
                    style={estilos.botonAgregar}
                    onClick={() => agregarAlCarrito(producto)}
                    disabled={producto.stock === 0}
                  >
                    {producto.stock === 0 ? 'Sin Stock' : 'Agregar al Carrito'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section style={estilos.seccionCarrito}>
          <h2>Tu Carrito</h2>
          {carrito.length === 0 ? (
            <p style={{ color: '#666' }}>El carrito está vacío.</p>
          ) : (
            <div>
              <table style={estilos.tabla}>
                <thead>
                  <tr>
                    <th style={estilos.th}>Producto</th>
                    <th style={estilos.th}>Cant.</th>
                    <th style={estilos.th}>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {carrito.map((item) => (
                    <tr key={item.id} style={estilos.fila}>
                      <td style={estilos.td}>{item.nombre}</td>
                      <td style={estilos.td}>{item.cantidad}</td>
                      <td style={estilos.td}>
                        ${(item.precio * item.cantidad).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={estilos.totalContenedor}>
                <h3>Total General: ${totalGeneral.toFixed(2)}</h3>
                <button style={estilos.botonFinalizar} onClick={finalizarCompra}>
                  Finalizar Compra
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

// Objeto de estilos optimizado para alto contraste y legibilidad
const estilos = {
  pantalla: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    backgroundColor: '#ffffff', // Fondo completamente blanco para contrastar con las tarjetas
    minHeight: '100vh',
    color: '#000000', // Texto principal negro puro
    paddingBottom: '60px',
  },
  header: {
    backgroundColor: '#576789', // Header oscuro para un contraste drástico
    padding: '24px 40px',
    textAlign: 'center',
    borderBottom: '3px solid #000000',
    marginBottom: '32px',
  },
  contenedorPrincipal: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '32px',
    padding: '0 24px',
    maxWidth: '1280px',
    margin: '0 auto',
  },
  seccionCatalogo: {
    flex: '2 1 650px',
  },
  seccionCarrito: {
    flex: '1 1 380px',
    backgroundColor: '#f8fafc', // Fondo gris claro sutil para diferenciar la sección
    padding: '28px',
    borderRadius: '12px',
    border: '2px solid #000000', // Borde negro grueso y visible
    height: 'fit-content',
    position: 'sticky',
    top: '20px',
  },
  gridProductos: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '24px',
    marginTop: '20px',
  },
  tarjeta: {
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '12px',
    border: '2px solid #1e293b', // Bordes de tarjeta muy definidos
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  precio: {
    fontSize: '1.5rem',
    fontWeight: '800',
    color: '#000000', // Precio en negro puro
    margin: '12px 0 4px 0',
  },
  stock: {
    fontSize: '1rem',
    color: '#1e293b', // Texto de stock mucho más oscuro y grande
    marginBottom: '20px',
    fontWeight: '700',
  },
  botonAgregar: {
    backgroundColor: '#1d4ed8', // Azul más oscuro y fuerte (Accessible Blue)
    color: '#ffffff', // Texto blanco sobre fondo oscuro (Alto contraste)
    border: 'none',
    padding: '12px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '700',
    fontSize: '1rem',
  },
  tabla: {
    width: '100%',
    borderCollapse: 'collapse',
    marginBottom: '24px',
  },
  th: {
    textAlign: 'left',
    padding: '12px 8px',
    borderBottom: '3px solid #000000', // Línea divisoria negra y gruesa
    color: '#000000', // Encabezados de tabla en negro
    fontSize: '0.95rem',
    fontWeight: '700',
  },
  td: {
    padding: '16px 8px',
    borderBottom: '1px solid #cbd5e1',
    fontSize: '1rem',
    color: '#000000', // Elementos del carrito en negro puro
    fontWeight: '500',
  },
  totalContenedor: {
    borderTop: '3px solid #000000',
    paddingTop: '20px',
    textAlign: 'right',
    color: '#000000',
  },
  botonFinalizar: {
    backgroundColor: '#047857', // Verde esmeralda oscuro de alta visibilidad
    color: '#ffffff',
    border: 'none',
    padding: '14px 24px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '700',
    fontSize: '1.1rem',
    width: '100%',
    marginTop: '16px',
  },
  contenedorMensaje: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: '#ffffff',
    maxWidth: '500px',
    margin: '100px auto',
    borderRadius: '12px',
    border: '3px solid #047857',
  },
  boton: {
    backgroundColor: '#1d4ed8',
    color: '#ffffff',
    border: 'none',
    padding: '12px 28px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '700',
    marginTop: '24px',
  }
};
export default Tienda;