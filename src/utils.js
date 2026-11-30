export function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

export function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export function parseId(value) {
  const id = Number(value);

  if (!Number.isInteger(id) || id < 1) {
    throw httpError(400, 'El identificador no es válido.');
  }

  return id;
}

export function requiredString(value, field, maxLength = 150) {
  if (typeof value !== 'string' || !value.trim()) {
    throw httpError(400, `El campo ${field} es obligatorio.`);
  }

  const result = value.trim();

  if (result.length > maxLength) {
    throw httpError(
      400,
      `El campo ${field} supera ${maxLength} caracteres.`
    );
  }

  return result;
}

export function normalizeSaleItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw httpError(400, 'La venta debe contener al menos un producto.');
  }

  const groupedItems = new Map();
  const quantitiesByProduct = new Map();

  for (const item of items) {
    const productId = Number(item.productId);
    const quantity = Number(item.quantity);

    if (
      !Number.isInteger(productId) || productId < 1 ||
      !Number.isInteger(quantity) || quantity < 1
    ) {
      throw httpError(400, 'Los productos y cantidades de la venta no son válidos.');
    }

    const size = item.talla
      ? String(item.talla).trim().toUpperCase()
      : null;

    const key = `${productId}:${size || ''}`;
    const existingItem = groupedItems.get(key);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      groupedItems.set(key, {
        productId,
        quantity,
        talla: size
      });
    }

    quantitiesByProduct.set(
      productId,
      (quantitiesByProduct.get(productId) || 0) + quantity
    );
  }

  return {
    items: [...groupedItems.values()],
    quantitiesByProduct
  };
}
