import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import Loading from '../components/Loading'
import ProductCard from '../components/ProductCard'
import { useShop } from '../context/ShopContext'
import { CATEGORIES } from '../data/products'
import { matchesQuery } from '../lib/search'

const SORTS = [
  { id: 'popular', label: 'Phổ biến' },
  { id: 'newest', label: 'Mới nhất' },
  { id: 'price-asc', label: 'Giá thấp → cao' },
  { id: 'price-desc', label: 'Giá cao → thấp' },
]

export default function Home() {
  const { products, loading, loadError } = useShop()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const cat = params.get('cat') || ''
  const sort = params.get('sort') || 'popular'

  // Đổi 1 tham số trên URL, giữ nguyên các tham số khác
  function setParam(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  // useMemo: chỉ lọc/sắp xếp lại khi dữ liệu hoặc bộ lọc thay đổi
  const list = useMemo(() => {
    const filtered = products.filter((prod) => (!cat || prod.category === cat) && matchesQuery(prod.name, q))
    const sorters = {
      popular: (a, b) => b.sold - a.sold,
      newest: (a, b) => b.createdAt - a.createdAt,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
    }
    return filtered.sort(sorters[sort] || sorters.popular)
  }, [products, q, cat, sort])

  const isFiltering = q || cat

  return (
    <div className="mx-auto max-w-6xl px-4 py-5">
      {/* Banner: chỉ hiện ở trang chủ khi chưa lọc */}
      {!isFiltering && (
        <section className="mb-5 grid gap-2 md:grid-cols-3">
          <div className="relative overflow-hidden rounded-sm bg-gradient-to-br from-brand to-orange-400 p-6 text-white md:col-span-2 md:p-10">
            <p className="relative text-sm font-medium uppercase tracking-widest opacity-90">Siêu sale cuối năm</p>
            <h1 className="relative mt-2 text-3xl font-bold md:text-5xl">Giảm đến 50%</h1>
            <p className="relative mt-3 max-w-sm text-sm opacity-90">
              Nhập mã <b className="rounded bg-white/20 px-1.5">DUY10</b> giảm thêm 10%. Freeship cho đơn từ 500.000₫.
            </p>
            <span className="pointer-events-none absolute -bottom-6 right-2 text-[7rem] opacity-25 sm:opacity-90 md:text-[11rem]">🛍️</span>
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-1">
            <div className="flex items-center justify-between rounded-sm bg-gradient-to-br from-sky-500 to-indigo-500 p-5 text-white">
              <div>
                <p className="text-xs uppercase opacity-80">Công nghệ</p>
                <p className="text-lg font-bold">Deal điện thoại</p>
              </div>
              <span className="text-5xl">📱</span>
            </div>
            <div className="flex items-center justify-between rounded-sm bg-gradient-to-br from-emerald-500 to-teal-500 p-5 text-white">
              <div>
                <p className="text-xs uppercase opacity-80">Miễn phí</p>
                <p className="text-lg font-bold">Vận chuyển</p>
              </div>
              <span className="text-5xl">🚚</span>
            </div>
          </div>
        </section>
      )}

      {/* Danh mục */}
      <section className="mb-5 rounded-sm bg-white shadow-sm">
        <h2 className="border-b px-4 py-3 text-sm font-medium uppercase text-gray-500">Danh mục</h2>
        <div className="grid grid-cols-5 md:grid-cols-10">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setParam('cat', cat === c.id ? '' : c.id)}
              className={`flex flex-col items-center gap-1 border-b border-r p-3 text-center text-xs transition hover:shadow-inner ${
                cat === c.id ? 'bg-brand-light text-brand' : ''
              }`}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-50 text-2xl">{c.emoji}</span>
              <span className="leading-tight">{c.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Thanh sắp xếp */}
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-sm bg-gray-200/70 px-4 py-3 text-sm">
        <span className="mr-1 text-gray-600">Sắp xếp theo</span>
        {SORTS.map((s) => (
          <button
            key={s.id}
            onClick={() => setParam('sort', s.id === 'popular' ? '' : s.id)}
            className={`rounded-sm px-3 py-1.5 shadow-sm ${sort === s.id ? 'bg-brand text-white' : 'bg-white hover:bg-gray-50'}`}
          >
            {s.label}
          </button>
        ))}
        {isFiltering && (
          <button onClick={() => setParams({})} className="ml-auto text-brand hover:underline">
            Xóa bộ lọc
          </button>
        )}
      </div>

      {isFiltering && (
        <p className="mb-3 text-sm text-gray-600">
          {q && (
            <>
              Kết quả cho <b className="text-brand">"{q}"</b>{' '}
            </>
          )}
          {cat && <>trong danh mục <b>{CATEGORIES.find((c) => c.id === cat)?.name}</b> </>}
          ({list.length} sản phẩm)
        </p>
      )}

      {/* Lưới sản phẩm */}
      {loading ? (
        <Loading text="Đang tải sản phẩm..." />
      ) : loadError ? (
        <div className="rounded-sm bg-white py-16 text-center text-red-600">⚠️ {loadError}</div>
      ) : list.length > 0 ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {list.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      ) : (
        <div className="rounded-sm bg-white py-16 text-center text-gray-500">
          <div className="mb-2 text-5xl">🔍</div>
          Không tìm thấy sản phẩm nào. Thử từ khóa khác nhé!
        </div>
      )}
    </div>
  )
}
