const provider = Auth.exigir('proveedor');
initNav('../');

let editingProductId = null;

async function renderInventory() {
  try {
    const products = await API.get('/productos/mis-productos');

    $('#inv').innerHTML = TablaGestion(
      [
        { title: 'Prenda', render: product => esc(product.nombre) },
        { title: 'Precio', render: product => money(product.precio) },
        { title: 'Stock', render: product => product.stock },
        { title: 'Tallas', render: product => esc(product.tallas.join(', ')) }
      ],
      products,
      product => `
        <button class="btn sm light" type="button" data-edit="${product.id}">Editar</button>
        <button class="btn sm ok" type="button" data-entry="${product.id}">Entrada</button>
        <button class="btn sm bad" type="button" data-delete="${product.id}">Retirar</button>
      `
    );
  } catch (error) {
    toast(error.message);
  }
}

$('#fPrenda').addEventListener('submit', async event => {
  event.preventDefault();

  try {
    const imageFile = $('#pImg').files[0];
    let image = '';

    if (imageFile) {
      if (imageFile.size > 300000) {
        return toast('La imagen debe pesar máximo 300 KB.');
      }

      image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(imageFile);
      });
    }

    await API.post('/productos', {
      nombre: $('#pNom').value.trim(),
      categoria: $('#pCat').value,
      material: $('#pMat').value.trim(),
      color: $('#pCol').value.trim(),
      tallas: $('#pTal').value.split(',').map(value => value.trim()).filter(Boolean),
      precio: Number($('#pPre').value),
      stock: Number($('#pSto').value),
      imagen: image
    });

    event.target.reset();
    $('#pTal').value = 'S,M,L,XL';
    toast('Prenda registrada correctamente.');
    await renderInventory();
  } catch (error) {
    toast(error.message);
  }
});

$('#inv').addEventListener('click', async event => {
  const editButton = event.target.closest('[data-edit]');
  const entryButton = event.target.closest('[data-entry]');
  const deleteButton = event.target.closest('[data-delete]');

  if (editButton) {
    const products = await API.get('/productos/mis-productos');
    const product = products.find(item => item.id === Number(editButton.dataset.edit));

    if (!product) return toast('No se encontró la prenda.');

    editingProductId = product.id;
    $('#editName').value = product.nombre;
    $('#editCategory').value = product.categoria;
    $('#editMaterial').value = product.material || '';
    $('#editColor').value = product.color;
    $('#editSizes').value = product.tallas.join(', ');
    $('#editPrice').value = product.precio;
    $('#editProductDialog').showModal();
  }

  if (entryButton) {
    const quantityText = window.prompt('¿Cuántas unidades recibiste?', '1');
    if (quantityText === null) return;

    const quantity = Number(quantityText);

    if (!Number.isInteger(quantity) || quantity < 1) {
      return toast('Ingresa una cantidad entera mayor que cero.');
    }

    try {
      await API.post(`/productos/${entryButton.dataset.entry}/entradas`, {
        cantidad: quantity,
        observacion: 'Entrada registrada por el proveedor'
      });

      toast('Entrada de inventario registrada.');
      await renderInventory();
    } catch (error) {
      toast(error.message);
    }
  }

  if (deleteButton) {
    if (!window.confirm('¿Retirar esta prenda del catálogo?')) return;

    try {
      await API.delete(`/productos/${deleteButton.dataset.delete}`);
      toast('Prenda retirada del catálogo.');
      await renderInventory();
    } catch (error) {
      toast(error.message);
    }
  }
});

$('#editProductForm').addEventListener('submit', async event => {
  event.preventDefault();

  try {
    await API.put(`/productos/${editingProductId}`, {
      nombre: $('#editName').value.trim(),
      categoria: $('#editCategory').value,
      material: $('#editMaterial').value.trim(),
      color: $('#editColor').value.trim(),
      tallas: $('#editSizes').value.split(',').map(value => value.trim()).filter(Boolean),
      precio: Number($('#editPrice').value)
    });

    $('#editProductDialog').close();
    toast('Prenda actualizada.');
    await renderInventory();
  } catch (error) {
    toast(error.message);
  }
});

$('#cancelEdit').addEventListener('click', () => $('#editProductDialog').close());

renderInventory();
