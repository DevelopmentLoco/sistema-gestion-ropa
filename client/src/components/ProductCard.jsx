const PRODUCT_IMAGES = {
  'camiseta básica': '/assets/images/camiseta-basica.svg',
  'vestido floral': '/assets/images/vestido-floral.svg',
  'jeans slim': '/assets/images/jeans-slim.svg',
  'chaqueta denim': '/assets/images/chaqueta-denim.svg',
  'blusa elegante': '/assets/images/blusa-elegante.svg',
  'sudadera con capucha': '/assets/images/sudadera-capucha.svg',
  'falda midi': '/assets/images/falda-midi.svg',
  'camisa formal': '/assets/images/camisa-formal.svg'
};

export function money(value) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

export default function ProductCard({ product, onAdd }) {
  const name = String(product.nombre || '');
  const imageUrl = product.imagen ||
    PRODUCT_IMAGES[name.toLocaleLowerCase('es')] ||
    '/assets/images/camiseta-basica.svg';
  const sizes = Array.isArray(product.tallas) ? product.tallas : [];

  return (
    <article className="card">
      <div className="img">
        <img src={imageUrl} alt={product.nombre} loading="lazy" />
      </div>
      <div className="body">
        <span className="cat">{product.categoria}</span>
        <h3>{product.nombre}</h3>
        <div className="price">
          <b>{money(product.precio)}</b>
          {product.antes ? <s>{money(product.antes)}</s> : null}
        </div>
        <span className="stock">{product.color} · Stock: {product.stock}</span>
        <label className="sr-only" htmlFor={`talla-${product.id}`}>Seleccionar talla</label>
        <select id={`talla-${product.id}`} defaultValue={sizes[0] || ''} aria-label={`Talla de ${product.nombre}`}>
          {sizes.length
            ? sizes.map(size => <option key={size} value={size}>{size}</option>)
            : <option value="">Única</option>}
        </select>
        <button
          className="btn brand"
          type="button"
          disabled={Number(product.stock) < 1}
          onClick={event => {
            const size = event.currentTarget.parentElement.querySelector('select').value;
            onAdd(product, size);
          }}
        >
          {Number(product.stock) < 1 ? 'Agotado' : 'Añadir al carrito'}
        </button>
      </div>
    </article>
  );
}
