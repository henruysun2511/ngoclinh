export enum ProductStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  ARCHIVED = 'archived',
}

export enum ProductSortBy {
  CREATED_AT = 'created_at',
  UPDATED_AT = 'updated_at',
  NAME = 'name',
  SKU = 'sku',
  PRICE_VND = 'price_vnd',
  STOCK = 'stock',
}

export const PRODUCT_ERROR_CODE = {
  NOT_FOUND: 'PRODUCT_NOT_FOUND',
  SKU_ALREADY_EXISTS: 'PRODUCT_SKU_ALREADY_EXISTS',
  VERSION_CONFLICT: 'PRODUCT_VERSION_CONFLICT',
  EMPTY_UPDATE: 'PRODUCT_EMPTY_UPDATE',
  INVALID_FILTER: 'PRODUCT_INVALID_FILTER',
  INVALID_TUTOR: 'PRODUCT_INVALID_TUTOR',
} as const;
