const provider = Auth.exigir('proveedor');
initNav('../');

async function renderInventory() {
  try {
    const mine = await API.get('/productos/mis-productos');
    $('#inv').innerHTML = TablaGestion([
      { title: 'Prenda', render: product => esc(product.nombre) },
      { title: 'Precio', render: product => money(product.precio) },
      { title: 'Stock', render: product => product.stock },
      { title: 'Tallas', render: product => esc(product.tallas.join(', ')) }
    ], mine, product => `<button class="btn sm bad" data-delete="${product.id}">Retirar</button>`);
  } catch (error) { toast(error.message); }
}

$('#fPrenda').addEventListener('submit', async event => {
  event.preventDefault();
  try {
    const imageFile = $('#pImg').files[0];
    let image = '';
    if (imageFile) {
      if (imageFile.size > 300000) return toast('La imagen debe pesar máximo 300 KB.');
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
    toast('Prenda registrada.');
    renderInventory();
  } catch (error) { toast(error.message); }
});

$('#inv').addEventListener('click', async event => {
  const id = Number(event.target.dataset.delete);
  if (!id || !confirm('¿Retirar producto del catálogo?')) return;
  try { await API.delete(`/productos/${id}`); toast('Producto retirado.'); renderInventory(); }
  catch (error) { toast(error.message); }
});

renderInventory();
