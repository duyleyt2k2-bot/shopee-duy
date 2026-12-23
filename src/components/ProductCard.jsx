import { Link } from 'react-router-dom'
import { discountPercent, formatPrice, formatSold } from '../lib/format'
import ProductImage from './ProductImage'
import Stars from './Stars'

export default function ProductCard({ product }) {
  const off = discountPercent(product.price, product.originalPrice)
  return (
    <Link
      to={`/product/${product.id}`}
      className="group relative flex flex-col overflow-hidden rounded-sm bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md hover:ring-1 hover:ring-brand"
    >
      {off > 0 && (
        <span className="absolute right-0 top-0 z-10 bg-yellow-300 px-1.5 py-0.5 text-xs font-semibold text-brand">-{off}%</span>
      )}
      {product.stock === 0 && (
        <span className="absolute inset-x-0 top-1/3 z-10 mx-auto w-fit rounded-full bg-black/60 px-3 py-1 text-xs text-white">Hết hàng</span>
      )}
      <ProductImage product={product} />
      <div className="flex flex-1 flex-col gap-1.5 p-2">
        <h3 className="line-clamp-2 min-h-10 text-sm leading-5">{product.name}</h3>
        <div className="mt-auto flex items-baseline gap-1.5">
          <span className="text-base font-medium text-brand">{formatPrice(product.price)}</span>
          {off > 0 && <span className="truncate text-xs text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>}
        </div>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <Stars rating={product.rating} className="text-[10px]" />
          <span>Đã bán {formatSold(product.sold)}</span>
        </div>
        <div className="text-xs text-gray-400">{product.location}</div>
      </div>
    </Link>
  )
}
