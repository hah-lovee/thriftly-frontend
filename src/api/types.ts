import type { components } from './schema'

type Schemas = components['schemas']

/* DTO aliases — the single source of truth is the generated schema.d.ts.
   Do not declare API types by hand. */
export type Product = Schemas['Product']
export type ProductListResponse = Schemas['ProductListResponse']
export type Booking = Schemas['Booking']
export type BookingListResponse = Schemas['BookingListResponse']
export type AdminBooking = Schemas['AdminBooking']
export type AdminBookingListResponse = Schemas['AdminBookingListResponse']
export type Shipment = Schemas['Shipment']
export type User = Schemas['User']
export type CreateShipmentRequest = Schemas['CreateShipmentRequest']
export type CreateProductRequest = Schemas['CreateProductRequest']
export type UploadPhotoResponse = Schemas['UploadPhotoResponse']

export type ProductStatus = Schemas['ProductStatus']
export type BookingStatus = Schemas['BookingStatus']

/* Machine-readable error code from ErrorResponse.error.code */
export type ErrorCode = Schemas['Error']['code']
