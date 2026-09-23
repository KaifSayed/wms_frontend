import * as yup from 'yup';

// ---------------------------------------------------------------------------
// Auth Validators
// ---------------------------------------------------------------------------
export const loginSchema = yup.object({
  email: yup.string().email('Invalid email address').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
});

export const changePasswordSchema = yup.object({
  currentPassword: yup.string().required('Current password is required'),
  newPassword: yup
    .string()
    .min(8, 'Password must be at least 8 characters')
    .matches(/[A-Z]/, 'Must contain at least one uppercase letter')
    .matches(/[0-9]/, 'Must contain at least one number')
    .required('New password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('newPassword')], 'Passwords do not match')
    .required('Please confirm your password'),
});

// ---------------------------------------------------------------------------
// User Validator
// ---------------------------------------------------------------------------
export const createUserSchema = yup.object({
  name: yup.string().min(2).max(100).required('Name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  phone: yup.string().matches(/^\d{10}$/, 'Phone must be 10 digits').optional(),
  role: yup
    .string()
    .oneOf(['System Admin', 'Warehouse Manager', 'Shop Manager', 'Accountant', 'Viewer'])
    .required('Role is required'),
  password: yup.string().min(6).required('Password is required'),
});

// ---------------------------------------------------------------------------
// Product Validator
// ---------------------------------------------------------------------------
export const productSchema = yup.object({
  name: yup.string().min(2).max(200).required('Product name is required'),
  nameHi: yup.string().optional(),
  description: yup.string().optional(),
  category: yup.string().required('Category is required'),
  pieceType: yup
    .string()
    .oneOf(['1-piece', '2-piece', '3-piece'])
    .required('Piece type is required'),
  piecesPerSet: yup.number().min(1).max(10).required('Pieces per set is required'),
  wholesalePrice: yup
    .number()
    .min(1, 'Wholesale price must be positive')
    .required('Wholesale price is required'),
  retailPrice: yup.number().min(1).optional(),
  color: yup.string().optional(),
  size: yup.string().optional(),
  season: yup.string().optional(),
  batchNumber: yup.string().optional(),
});

// ---------------------------------------------------------------------------
// Receive Goods Validator
// ---------------------------------------------------------------------------
export const receiveGoodsSchema = yup.object({
  product: yup.string().required('Product is required'),
  quantityReceived: yup
    .number()
    .min(1, 'Must receive at least 1 set')
    .required('Quantity is required'),
  notes: yup.string().optional(),
});

// ---------------------------------------------------------------------------
// Client Validator
// ---------------------------------------------------------------------------
export const clientSchema = yup.object({
  name: yup.string().min(2).max(150).required('Client name is required'),
  nameHi: yup.string().optional(),
  shopName: yup.string().min(2).max(200).required('Shop name is required'),
  phone: yup
    .string()
    .matches(/^\d{10}$/, 'Phone must be 10 digits')
    .required('Phone number is required'),
  whatsapp: yup.string().matches(/^\d{10}$/, 'WhatsApp must be 10 digits').optional(),
  address: yup.string().optional(),
  city: yup.string().optional(),
  creditLimit: yup.number().min(0).default(50000),
  creditPeriod: yup.number().min(7).max(365).default(30),
  notes: yup.string().optional(),
});

// ---------------------------------------------------------------------------
// Dispatch Validator
// ---------------------------------------------------------------------------
const dispatchItemSchema = yup.object({
  product: yup.string().required('Product is required'),
  quantitySets: yup.number().min(1, 'Must dispatch at least 1 set').required('Quantity required'),
  pricePerSet: yup.number().min(0.01, 'Price must be positive').required('Price required'),
});

export const dispatchSchema = yup.object({
  client: yup.string().required('Client is required'),
  dispatchDate: yup.date().required('Dispatch date is required'),
  paymentType: yup
    .string()
    .oneOf(['Credit', 'Advance', 'Partial', 'Cash'])
    .required('Payment type is required'),
  amountPaid: yup.number().min(0).default(0),
  items: yup
    .array(dispatchItemSchema)
    .min(1, 'At least one item is required')
    .required('Items are required'),
  notes: yup.string().optional(),
});

// ---------------------------------------------------------------------------
// Payment Validator
// ---------------------------------------------------------------------------
export const paymentSchema = yup.object({
  client: yup.string().required('Client is required'),
  dispatch: yup.string().optional(),
  amount: yup
    .number()
    .min(0.01, 'Amount must be positive')
    .required('Amount is required'),
  paymentMethod: yup
    .string()
    .oneOf(['Cash', 'Bank Transfer', 'UPI', 'Cheque'])
    .required('Payment method is required'),
  referenceNumber: yup.string().optional(),
  paymentDate: yup.date().required('Payment date is required'),
  notes: yup.string().optional(),
});

// ---------------------------------------------------------------------------
// Credit Record Validator
// ---------------------------------------------------------------------------
export const creditRecordSchema = yup.object({
  entity: yup.string().oneOf(['Client', 'Worker', 'Employee']).default('Client'),
  entityRef: yup.string().required('Entity is required'),
  entityName: yup.string().required('Entity name is required'),
  creditType: yup
    .string()
    .oneOf(['Goods Credit', 'Cash Advance', 'Payment Deferral'])
    .required('Credit type is required'),
  amountOrValueApproved: yup
    .number()
    .min(1, 'Approved amount must be positive')
    .required('Approved amount is required'),
  dueDate: yup.date().optional(),
  notes: yup.string().optional(),
});

// ---------------------------------------------------------------------------
// Expense Validator
// ---------------------------------------------------------------------------
export const expenseSchema = yup.object({
  category: yup
    .string()
    .oneOf(['Transport', 'Tea & Refreshments', 'Misc Work', 'Utilities', 'Repairs', 'Other'])
    .required('Category is required'),
  description: yup.string().min(5, 'Description too short').required('Description is required'),
  amount: yup
    .number()
    .min(0.01, 'Amount must be positive')
    .required('Amount is required'),
  expenseDate: yup.date().required('Date is required'),
  notes: yup.string().optional(),
});
