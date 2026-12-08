import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { productService, type QueryParams } from '../services/productService'

export const useProducts = (params: QueryParams = {}) =>
  useQuery({
    queryKey: ['products', params],
    queryFn: () => productService.listProducts(params),
  })

export const useProduct = (id?: string) =>
  useQuery({
    queryKey: ['product', id],
    queryFn: () => productService.getProduct(id as string),
    enabled: Boolean(id),
  })

export const useProductCategories = (params: QueryParams = {}) =>
  useQuery({
    queryKey: ['product-categories', params],
    queryFn: () => productService.listCategories(params),
  })

const useProductMutation = <TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>
) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['product'] })
      queryClient.invalidateQueries({ queryKey: ['product-categories'] })
    },
  })
}

export const useCreateProduct = () => useProductMutation(productService.createProduct)
export const useUpdateProduct = () => useProductMutation(productService.updateProduct)
export const useDeleteProduct = () => useProductMutation(productService.deleteProduct)
export const useCreateProductCategory = () => useProductMutation(productService.createCategory)
export const useUpdateProductCategory = () => useProductMutation(productService.updateCategory)
export const useDeleteProductCategory = () => useProductMutation(productService.deleteCategory)
