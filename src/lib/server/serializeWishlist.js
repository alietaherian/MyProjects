export function serializeWishlistRows(rows) {
  return (rows || [])
    .map((row) => row.product)
    .filter(Boolean)
    .map((product) => ({
      _id: String(product._id),
      name: product.name,
      price: product.price,
      score: product.score,
      img: product.img,
      discount: product.discount || 0,
      stock: product.stock,
      category: product.category
        ? { title: product.category.title || "" }
        : null,
    }));
}
