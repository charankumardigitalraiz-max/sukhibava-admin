import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Pencil,
  Trash2,
  ShoppingBag,
  Boxes,
  IndianRupee,
  TrendingUp,
} from 'lucide-react'
import type { ProductItem, ProductOrder } from '../../types/dashboard'
import { Button } from '../../components/common/Button'
import { Card } from '../../components/common/Card'
import { StatCardGrid, type StatItem } from '../../components/common/StatCard'
import { DataTable, type Column } from '../../components/common/DataTable'
import { PageLoader } from '../../components/common/PageLoader'
import { ConfirmDeleteModal } from '../../components/common/ConfirmDeleteModal'
import { ProductFormModal } from '../../components/common/ProductFormModal'
import { useToast } from '../../components/common/useToast'
import { useDeleteProduct, useProduct } from '../../hooks/useProducts'
import { useOrders } from '../../hooks/useOrders'

export const ProductDetailsPage: React.FC = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const productId = searchParams.get('id') || undefined

  const { data: details, isLoading, isError } = useProduct(productId)
  const deleteProduct = useDeleteProduct()
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  const orderPageSize = 5
  const [orderPage, setOrderPage] = useState(1)
  const [orderSearch, setOrderSearch] = useState('')
  const [debouncedOrderSearch, setDebouncedOrderSearch] = useState('')
  const [orderStatus, setOrderStatus] = useState('')

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedOrderSearch(orderSearch.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [orderSearch])

  const product = details?.product as ProductItem | undefined
  const orderStats = details?.stats

  const { data: ordersResponse, isFetching: isOrdersFetching } = useOrders({
    productId: product?.dbId || productId,
    page: orderPage,
    limit: orderPageSize,
    search: debouncedOrderSearch || undefined,
    status: orderStatus || undefined,
  })
  const orders: ProductOrder[] = ordersResponse?.items || []

  const confirmDelete = async () => {
    if (!product) return
    try {
      await deleteProduct.mutateAsync(product.dbId || product.id)
      toast.success('Product deleted successfully')
      navigate('/products')
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to delete product')
    } finally {
      setIsDeleteOpen(false)
    }
  }

  if (isLoading) {
    return (
      <PageLoader
        title="Loading product details"
        subtitle="Fetching product info, pricing, and recent orders"
      />
    )
  }

  if (isError || !product) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 text-center space-y-3">
        <p className="text-sm font-medium text-heading">Product not found</p>
        <Button size="sm" variant="secondary" onClick={() => navigate('/products')}>
          Back to Products
        </Button>
      </div>
    )
  }

  const kpiStats: StatItem[] = [
    {
      id: 'product_orders',
      title: 'Total Orders',
      value: (orderStats?.totalOrders ?? 0).toLocaleString(),
      icon: ShoppingBag,
      color: 'primary',
    },
    {
      id: 'units_sold',
      title: 'Units Sold',
      value: (orderStats?.totalQtySold ?? 0).toLocaleString(),
      icon: Boxes,
      color: 'sky',
    },
    {
      id: 'product_revenue',
      title: 'Total Revenue',
      value: `₹${(orderStats?.totalRevenue ?? 0).toLocaleString('en-IN')}`,
      icon: IndianRupee,
      color: 'emerald',
    },
    {
      id: 'product_bv',
      title: 'BV Generated',
      value: `${(orderStats?.totalBVGenerated ?? 0).toLocaleString()} BV`,
      icon: TrendingUp,
      color: 'amber',
    },
  ]

  const statusConfig =
    product.status === 'Selling'
      ? { badge: 'bg-sky-50 text-sky-700 border-sky-200', dot: 'bg-sky-500' }
      : product.status === 'Out of Stock'
        ? { badge: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' }
        : { badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' }

  const orderColumns: Column<ProductOrder>[] = [
    {
      key: 'id',
      header: 'Order ID',
      sortable: true,
      render: (o) => (
        <span className="font-mono text-xs font-semibold text-heading whitespace-nowrap">
          {o.id}
        </span>
      ),
    },
    {
      key: 'agentName',
      header: 'Agent',
      sortable: true,
      render: (o) => (
        <div>
          <div className="text-[13px] font-medium text-heading">{o.agentName}</div>
          {o.agentId && (
            <div className="text-[11px] font-mono text-muted">{o.agentId}</div>
          )}
        </div>
      ),
    },
    {
      key: 'orderedForName',
      header: 'Customer',
      sortable: true,
      render: (o) => (
        <div>
          <div className="text-[13px] font-medium text-heading">{o.orderedForName}</div>
          {o.orderedForId && (
            <div className="text-[11px] font-mono text-muted">{o.orderedForId}</div>
          )}
        </div>
      ),
    },
    {
      key: 'qty',
      header: 'Qty',
      align: 'center',
      sortable: true,
      render: (o) => (
        <span className="text-[13px] font-medium text-heading tabular-nums">{o.qty}</span>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      sortable: true,
      render: (o) => (
        <span className="text-[13px] font-semibold text-heading tabular-nums">
          ₹{o.amount.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'bv',
      header: 'BV',
      align: 'right',
      sortable: true,
      render: (o) => (
        <span className="text-[13px] font-semibold text-primary-700 tabular-nums">
          +{o.bv.toLocaleString()} BV
        </span>
      ),
    },
    {
      key: 'paymentMethod',
      header: 'Payment',
      render: (o) => <span className="text-xs text-text whitespace-nowrap">{o.paymentMethod}</span>,
    },
    {
      key: 'orderDate',
      header: 'Order Date',
      sortable: true,
      render: (o) => (
        <span className="text-xs text-muted tabular-nums whitespace-nowrap">{o.orderDate}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      render: (o) => {
        const style =
          o.status === 'Completed'
            ? 'bg-primary-50 text-primary-700 border-primary-200'
            : o.status === 'Pending'
              ? 'bg-secondary-50 text-secondary-700 border-secondary-200'
              : 'bg-rose-50 text-rose-700 border-rose-200'
        return (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${style}`}
          >
            {o.status}
          </span>
        )
      },
    },
  ]

  return (
    <div className="space-y-3 animate-fade-up">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="secondary"
            icon={<ArrowLeft size={14} />}
            onClick={() => navigate('/products')}
          >
            Back
          </Button>
          {/* <div>
            <h1 className="text-lg font-semibold tracking-tight text-heading">
              {product.name}
            </h1>
            <p className="text-xs font-mono text-muted">{product.id}</p>
          </div> */}
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            size="sm"
            variant="primary"
            icon={<Pencil size={14} />}
            onClick={() => setIsEditOpen(true)}
          >
            Edit Product
          </Button>
          <button
            type="button"
            onClick={() => setIsDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer transition-colors"
          >
            <Trash2 size={14} />
            <span>Delete Product</span>
          </button>
        </div>
      </div>



      {/* Product Details Card */}
      <Card padding="lg">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          {product.image && (
            <div className="w-full md:w-64 lg:w-72 shrink-0">
              <img
                src={product.image}
                alt={product.name}
                className="h-52 w-full rounded-xl border border-border object-cover bg-surface-soft"
              />
            </div>
          )}

          <div className="flex-1 w-full space-y-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between pb-4 border-b border-border-subtle">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-heading">
                  {product.name}
                </h2>
                <p className="text-xs font-mono text-muted mt-0.5">{product.id}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="inline-flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                  {product.category || 'Uncategorized'}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusConfig.badge}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot}`} />
                  {product.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 text-sm">
              <div>
                <span className="text-xs font-medium text-muted block">Price</span>
                {product.discountPrice != null &&
                product.discountPrice > 0 &&
                product.discountPrice < product.price ? (
                  <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                    <span className="text-base font-semibold text-heading">
                      ₹{product.discountPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-muted line-through">
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                ) : (
                  <span className="mt-1 text-base font-semibold text-heading tabular-nums block">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              <div>
                <span className="text-xs font-medium text-muted block">BV / Points</span>
                <span className="mt-1 text-base font-semibold text-primary-700 tabular-nums block">
                  {product.bv.toLocaleString()} BV
                </span>
              </div>
              <div>
                <span className="text-xs font-medium text-muted block">Available Stock</span>
                <span className="mt-1 text-base font-medium text-heading block">
                  {product.stock} units
                </span>
              </div>
              {product.description && (
                <div className="sm:col-span-3 pt-3 border-t border-border-subtle">
                  <span className="text-xs font-medium text-muted block">Description</span>
                  <span className="mt-1 text-text block leading-relaxed">{product.description}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>


      {/* Product Performance Stats */}
      <StatCardGrid stats={kpiStats} columns={4} />
      {/* Recent Orders for this Product */}
      <div className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-heading">Recent Orders</h2>
          <p className="text-xs text-muted">
            Latest orders containing {product.name}
          </p>
        </div>

        <DataTable
          data={orders}
          columns={orderColumns}
          keyExtractor={(item) => item.id}
          searchPlaceholder="Search order ID, agent, or customer..."
          serverSide={{
            page: orderPage,
            pageSize: orderPageSize,
            totalItems: ordersResponse?.pagination?.total ?? 0,
            search: orderSearch,
            filter: orderStatus,
            isLoading: isOrdersFetching,
            onPageChange: setOrderPage,
            onSearchChange: (value) => {
              setOrderPage(1)
              setOrderSearch(value)
            },
            onFilterChange: (value) => {
              setOrderPage(1)
              setOrderStatus(value)
            },
            filterOptions: [
              { label: 'All Orders', value: '' },
              { label: 'Completed', value: 'Completed' },
              { label: 'Pending', value: 'Pending' },
              { label: 'Cancelled', value: 'Cancelled' },
            ],
          }}
        />
      </div>

      <ConfirmDeleteModal
        isOpen={isDeleteOpen}
        title="Delete Product"
        message={`Are you sure you want to delete "${product.name}" (${product.id})?`}
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteOpen(false)}
      />

      <ProductFormModal
        isOpen={isEditOpen}
        editingProduct={product}
        onClose={() => setIsEditOpen(false)}
      />
    </div>
  )
}
