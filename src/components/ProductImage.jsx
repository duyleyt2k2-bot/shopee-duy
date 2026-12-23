// "Ảnh" sản phẩm: emoji lớn trên nền màu nhạt
export default function ProductImage({ product, size = 'md', className = '' }) {
  const text = { sm: 'text-3xl', md: 'text-7xl', lg: 'text-[9rem]' }[size]
  return (
    <div
      className={`flex aspect-square items-center justify-center ${className}`}
      style={{ background: `radial-gradient(circle at 30% 25%, #ffffff 0%, ${product.color || '#f3f4f6'} 70%)` }}
      role="img"
      aria-label={product.name}
    >
      <span className={`${text} drop-shadow-sm select-none`}>{product.emoji}</span>
    </div>
  )
}
