'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  Plus,
  X,
  Eye,
  Edit2,
  Trash2,
  ChevronDown,
  ChevronUp,
  Clock,
  User,
  Check,
  Building2,
  ArrowUpDown,
} from 'lucide-react';
import {
  useGetProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  Product,
} from '../../../hooks/useProducts';
import { useGetStock } from '../../../hooks/useWarehouseStock';
import { useAuthStore } from '../../../store/useAuthStore';
import { formatDateTime } from '../../../utils/formatters';

const KARKHANAS = [
  'Karkhana 1',
  'Karkhana 2',
  'Karkhana 3',
  'Karkhana 4',
  'Karkhana 5',
];

interface ProductFormData {
  name: string;
  type: string; // '1pes' | '2pes' | '3pes' | custom like '4pes'
  customTypeNum: string;
  pricePerSet: number | '';
  workshop: string;
  quantity: number | ''; // Sets
  color: string;
  description: string;
}

const EMPTY_FORM: ProductFormData = {
  name: '',
  type: '3pes',
  customTypeNum: '',
  pricePerSet: '',
  workshop: 'Karkhana 1',
  quantity: '',
  color: '',
  description: '',
};

type SortOption = 'default' | 'price-asc' | 'price-desc' | 'sets-desc' | 'sets-asc';

export default function WarehousePage() {
  const { user: currentUser } = useAuthStore();

  // Search & Filter state (Unified "Product available in Inventory:" single search bar)
  const [search, setSearch] = useState('');
  const [selectedProductFilter, setSelectedProductFilter] = useState('All');
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const filterDropdownRef = useRef<HTMLDivElement>(null);

  // Sorting state (Price and Sets number)
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortDropdownRef = useRef<HTMLDivElement>(null);

  // Modal State: mode can be 'add' | 'view' | 'edit'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'view' | 'edit'>('add');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(EMPTY_FORM);
  const [customTypeActive, setCustomTypeActive] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Workshop select dynamic arrow state
  const [isWorkshopOpen, setIsWorkshopOpen] = useState(false);
  const workshopSelectRef = useRef<HTMLDivElement>(null);

  // API Queries & Mutations
  const { data: products = [], isLoading: productsLoading } = useGetProducts();
  const { data: stockList = [], isLoading: stockLoading } = useGetStock();
  const createProductMutation = useCreateProduct();
  const updateProductMutation = useUpdateProduct(activeProduct?._id || '');
  const deleteProductMutation = useDeleteProduct();

  // Map product._id to available currentStock (in Sets)
  const stockMap = useMemo(() => {
    const map: Record<string, number> = {};
    stockList.forEach((s: any) => {
      const pid = s.product?._id ?? s.product;
      map[pid] = s.currentStock ?? 0;
    });
    return map;
  }, [stockList]);

  // Total available sets across all active products
  const totalAvailableSets = useMemo(() => {
    return products.reduce((sum, p) => sum + (stockMap[p._id] ?? 0), 0);
  }, [products, stockMap]);

  // Total dispatched sets across all stock records
  const totalDispatchedSets = useMemo(() => {
    return stockList.reduce((sum: number, s: any) => sum + (s.totalSetsDispatched ?? 0), 0);
  }, [stockList]);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(event.target as Node)
      ) {
        setIsFilterDropdownOpen(false);
      }
      if (
        workshopSelectRef.current &&
        !workshopSelectRef.current.contains(event.target as Node)
      ) {
        setIsWorkshopOpen(false);
      }
      if (
        sortDropdownRef.current &&
        !sortDropdownRef.current.contains(event.target as Node)
      ) {
        setIsSortOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered & Sorted product rows
  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      const query = search.trim().toLowerCase();
      const matchSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.productCode.toLowerCase().includes(query) ||
        (p.type && p.type.toLowerCase().includes(query)) ||
        (p.workshop && p.workshop.toLowerCase().includes(query)) ||
        (p.color && p.color.toLowerCase().includes(query)) ||
        (p.description && p.description.toLowerCase().includes(query));

      const matchProductFilter =
        selectedProductFilter === 'All' || p.name === selectedProductFilter;

      return matchSearch && matchProductFilter;
    });

    return [...list].sort((a, b) => {
      const priceA = a.pricePerSet || a.wholesalePrice || 0;
      const priceB = b.pricePerSet || b.wholesalePrice || 0;
      const setsA = stockMap[a._id] ?? 0;
      const setsB = stockMap[b._id] ?? 0;

      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'sets-desc') return setsB - setsA;
      if (sortBy === 'sets-asc') return setsA - setsB;
      return 0; // default (preserves newest from backend)
    });
  }, [products, search, selectedProductFilter, sortBy, stockMap]);

  // Handle open Add Modal
  const handleOpenAdd = () => {
    setActiveProduct(null);
    setModalMode('add');
    setFormData(EMPTY_FORM);
    setCustomTypeActive(false);
    setIsModalOpen(true);
  };

  // Handle open View Modal (Full Form opens in View mode with Delete, Edit, Close)
  const handleOpenView = (p: Product) => {
    setActiveProduct(p);
    setModalMode('view');
    const isStandard = ['1pes', '2pes', '3pes'].includes(p.type || '');
    setCustomTypeActive(!isStandard);
    setFormData({
      name: p.name,
      type: p.type || '3pes',
      customTypeNum: !isStandard ? (p.type || '').replace(/[^0-9]/g, '') : '',
      pricePerSet: p.pricePerSet || p.wholesalePrice || '',
      workshop: p.workshop || 'Karkhana 1',
      quantity: stockMap[p._id] !== undefined ? stockMap[p._id] : '',
      color: p.color || '',
      description: p.description || '',
    });
    setIsModalOpen(true);
  };

  // Switch from View mode into Edit mode without closing modal
  const handleSwitchToEdit = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setModalMode('edit');
  };

  // Handle Save (Create or Update)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setIsSaving(true);
    try {
      const finalType = customTypeActive
        ? `${formData.customTypeNum || '1'}pes`
        : formData.type;

      const payload = {
        name: formData.name.trim(),
        type: finalType,
        pricePerSet: Number(formData.pricePerSet) || 0,
        wholesalePrice: Number(formData.pricePerSet) || 0,
        workshop: formData.workshop,
        quantity: Number(formData.quantity) || 0,
        initialStock: Number(formData.quantity) || 0,
        color: formData.color.trim(),
        description: formData.description.trim(),
      };

      if (modalMode === 'edit' && activeProduct) {
        await updateProductMutation.mutateAsync(payload);
      } else {
        await createProductMutation.mutateAsync(payload);
      }

      setIsModalOpen(false);
      setFormData(EMPTY_FORM);
      setActiveProduct(null);
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Failed to save product');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Delete
  const handleDeleteProduct = async () => {
    if (!activeProduct) return;
    if (
      !confirm(
        `Are you sure you want to delete ${activeProduct.name} (${activeProduct.productCode})?`
      )
    )
      return;

    try {
      await deleteProductMutation.mutateAsync(activeProduct._id);
      setIsModalOpen(false);
      setActiveProduct(null);
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Failed to delete product');
    }
  };

  return (
    <div className="warehouse-page-container">
      {/* ── TOP SECTION: TITLE, AVAILABLE KPI & ACTIONS (RESPONSIVE) ── */}
      <div className="wh-top-section">
        <div className="wh-header-text">
          <h1 className="wh-main-title">Warehouse</h1>
          <p className="wh-subtitle">Warehouse & Inventory Management — sets received from workshops</p>
        </div>

        <div className="wh-header-actions">
          {/* AVAILABLE SETS BADGE */}
          <div className="available-kpi-card" id="kpi-available-sets">
            <div className="available-kpi-header">Available</div>
            <div className="available-kpi-number">
              {productsLoading || stockLoading ? '—' : totalAvailableSets}
            </div>
            <div className="available-kpi-footer">Sets in Stock</div>
          </div>

          {/* DISPATCHED SETS BADGE */}
          <div className="available-kpi-card dispatched-kpi-card" id="kpi-dispatched-sets">
            <div className="available-kpi-header dispatched-kpi-header">Dispatched</div>
            <div className="available-kpi-number">
              {productsLoading || stockLoading ? '—' : totalDispatchedSets}
            </div>
            <div className="available-kpi-footer">Sets Sent Out</div>
          </div>

          {/* ADD PRODUCT BUTTON */}
          <button
            id="btn-add-product"
            className="btn btn-primary btn-add-product"
            onClick={handleOpenAdd}
          >
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      {/* ── SEARCH & SORT CONTROLS ROW ── */}
      <div className="wh-search-sort-row">
        {/* SINGLE UNIFIED SEARCH BAR: "Product available in Inventory:" WITH LEFT SIDE DROPDOWN ARROW */}
        <div className="wh-search-bar-container">
          <label className="wh-search-label" htmlFor="wh-inventory-search-input">
            Product available in Inventory:
          </label>

          <div className="wh-search-box-unified" ref={filterDropdownRef}>
            {/* Left-side arrow button that opens the product list dropdown */}
            <button
              type="button"
              className="left-arrow-dropdown-btn"
              id="btn-inventory-dropdown-toggle"
              onClick={() => setIsFilterDropdownOpen((prev) => !prev)}
              title="Click to select product design from dropdown"
              aria-label="Toggle product list"
            >
              <span className="dropdown-btn-text">
                {selectedProductFilter === 'All' ? 'All Products' : selectedProductFilter}
              </span>
              {isFilterDropdownOpen ? (
                <ChevronUp size={15} className="dropdown-arrow-icon" />
              ) : (
                <ChevronDown size={15} className="dropdown-arrow-icon" />
              )}
            </button>

            {/* Search Input for typing name, code, type, workshop, color, description */}
            <div className="wh-search-input-wrap">
              <Search size={15} className="wh-search-input-icon" />
              <input
                id="wh-inventory-search-input"
                type="text"
                className="wh-unified-input"
                placeholder="Search by product name, code (e.g. PW46), type (e.g. 3pes), workshop (From)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="wh-clear-search-btn"
                  onClick={() => setSearch('')}
                  title="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Dropdown menu showing existing products */}
            {isFilterDropdownOpen && (
              <div className="wh-product-dropdown-menu" id="dropdown-product-list">
                <button
                  type="button"
                  className={`wh-dropdown-item ${selectedProductFilter === 'All' ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedProductFilter('All');
                    setIsFilterDropdownOpen(false);
                  }}
                >
                  <span className="dropdown-item-name">All Products ({products.length})</span>
                  {selectedProductFilter === 'All' && <Check size={14} />}
                </button>

                <div className="dropdown-divider" />

                {products.map((p) => {
                  const sets = stockMap[p._id] ?? 0;
                  return (
                    <button
                      key={p._id}
                      type="button"
                      className={`wh-dropdown-item ${selectedProductFilter === p.name ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedProductFilter(p.name);
                        setIsFilterDropdownOpen(false);
                      }}
                    >
                      <div className="dropdown-item-left">
                        <span className="item-code">{p.productCode}</span>
                        <span className="dropdown-item-name">{p.name}</span>
                      </div>
                      <span className="item-stock-tag">{sets} sets</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* SORT CONTROLS: RIGHT OF SEARCH BAR FOR PRICE & SETS NUMBER */}
        <div className="wh-sort-container" ref={sortDropdownRef}>
          <label className="wh-sort-label" htmlFor="btn-sort-toggle">
            Sort by:
          </label>
          <div className="wh-sort-box">
            <button
              type="button"
              className="wh-sort-btn"
              id="btn-sort-toggle"
              onClick={() => setIsSortOpen((prev) => !prev)}
              aria-label="Sort products by price or sets"
            >
              <ArrowUpDown size={14} className="wh-sort-icon" />
              <span className="wh-sort-label-text">
                {sortBy === 'default'
                  ? 'Default'
                  : sortBy === 'price-asc'
                  ? 'Price: Low → High'
                  : sortBy === 'price-desc'
                  ? 'Price: High → Low'
                  : sortBy === 'sets-desc'
                  ? 'Sets: High → Low'
                  : 'Sets: Low → High'}
              </span>
              <ChevronDown size={14} className={`wh-sort-arrow ${isSortOpen ? 'open' : ''}`} />
            </button>

            {isSortOpen && (
              <div className="wh-sort-dropdown" id="dropdown-sort-options">
                <button
                  type="button"
                  className={`wh-sort-item ${sortBy === 'default' ? 'active' : ''}`}
                  onClick={() => {
                    setSortBy('default');
                    setIsSortOpen(false);
                  }}
                >
                  <span>Default (Newest)</span>
                  {sortBy === 'default' && <Check size={14} />}
                </button>

                <div className="dropdown-divider" />
                <div className="wh-sort-header">PRICE PER SET</div>

                <button
                  type="button"
                  className={`wh-sort-item ${sortBy === 'price-asc' ? 'active' : ''}`}
                  onClick={() => {
                    setSortBy('price-asc');
                    setIsSortOpen(false);
                  }}
                >
                  <span>Price: Low → High (₹ ↑)</span>
                  {sortBy === 'price-asc' && <Check size={14} />}
                </button>

                <button
                  type="button"
                  className={`wh-sort-item ${sortBy === 'price-desc' ? 'active' : ''}`}
                  onClick={() => {
                    setSortBy('price-desc');
                    setIsSortOpen(false);
                  }}
                >
                  <span>Price: High → Low (₹ ↓)</span>
                  {sortBy === 'price-desc' && <Check size={14} />}
                </button>

                <div className="dropdown-divider" />
                <div className="wh-sort-header">SETS IN INVENTORY</div>

                <button
                  type="button"
                  className={`wh-sort-item ${sortBy === 'sets-desc' ? 'active' : ''}`}
                  onClick={() => {
                    setSortBy('sets-desc');
                    setIsSortOpen(false);
                  }}
                >
                  <span>Sets: High → Low (Most)</span>
                  {sortBy === 'sets-desc' && <Check size={14} />}
                </button>

                <button
                  type="button"
                  className={`wh-sort-item ${sortBy === 'sets-asc' ? 'active' : ''}`}
                  onClick={() => {
                    setSortBy('sets-asc');
                    setIsSortOpen(false);
                  }}
                >
                  <span>Sets: Low → High (Least)</span>
                  {sortBy === 'sets-asc' && <Check size={14} />}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── PRODUCT TABLE MATCHING WAREHOUSE.PNG WITH 'FROM' COLUMN ── */}
      <div className="wh-table-card">
        <div className="wh-table-responsive">
          <table className="wh-table" id="warehouse-table">
            <thead>
              <tr>
                <th style={{ width: '12%' }}>Id</th>
                <th style={{ width: '28%' }}>Product</th>
                <th style={{ width: '12%' }}>Type</th>
                <th style={{ width: '18%' }}>From</th>
                <th style={{ width: '12%' }}>Price(Rs)</th>
                <th style={{ width: '10%' }}>Sets</th>
                <th style={{ width: '8%', textAlign: 'center' }}>Edit</th>
              </tr>
            </thead>
            <tbody>
              {productsLoading ? (
                <tr>
                  <td colSpan={7} className="table-status-cell">
                    Loading inventory data...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="table-status-cell">
                    No products found in inventory. Click <strong>Add Product</strong> to register a new design.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const availableSets = stockMap[p._id] ?? 0;
                  const price = p.pricePerSet || p.wholesalePrice || 0;
                  return (
                    <tr key={p._id} className="wh-table-row">
                      {/* 1. Id: e.g. PW46, PW94 */}
                      <td className="wh-id-cell">
                        <span className="wh-code-badge">{p.productCode}</span>
                      </td>

                      {/* 2. Product Name & Color preview */}
                      <td className="wh-name-cell">
                        <div className="wh-product-name">{p.name}</div>
                        {p.color && <div className="wh-product-meta-sub">Color: {p.color}</div>}
                      </td>

                      {/* 3. Type: e.g. 3pes, 2pes, 1pes */}
                      <td className="wh-type-cell">
                        <span className="wh-type-badge">{p.type || '3pes'}</span>
                      </td>

                      {/* 4. From: Workshop / Karkhana (Searchable) */}
                      <td className="wh-from-cell">
                        <div className="wh-workshop-tag">
                          <Building2 size={13} className="workshop-icon" />
                          <span>{p.workshop || 'Karkhana 1'}</span>
                        </div>
                      </td>

                      {/* 5. Price(Rs): Price per set */}
                      <td className="wh-price-cell">
                        <span className="wh-price-val">₹{price}</span>
                      </td>

                      {/* 6. Sets: available sets in warehouse */}
                      <td className="wh-sets-cell">
                        <span
                          className={`wh-sets-badge ${
                            availableSets <= 0 ? 'zero' : availableSets < 10 ? 'low' : 'good'
                          }`}
                        >
                          {availableSets}
                        </span>
                      </td>

                      {/* 7. Action: View Button (opens full product form in View mode) */}
                      <td className="wh-action-cell" style={{ textAlign: 'center' }}>
                        <button
                          className="btn-view-pill"
                          id={`btn-view-${p.productCode}`}
                          onClick={() => handleOpenView(p)}
                          title="View product details"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── FULL PRODUCT FORM MODAL (ADD, VIEW, EDIT MODES) ── */}
      {isModalOpen && (
        <div className="wh-modal-overlay">
          <div className="wh-modal-card" id="modal-product-form">
            {/* Modal Header: Pinned at top */}
            <div className="wh-modal-header">
              <div className="wh-header-title-wrap">
                <h2 className="wh-modal-title">
                  {modalMode === 'add'
                    ? 'Add Product Form'
                    : modalMode === 'edit'
                    ? `Edit Product Form (${activeProduct?.productCode || ''})`
                    : `Product Details (${activeProduct?.productCode || ''})`}
                </h2>
                {modalMode === 'view' && (
                  <span className="view-mode-badge">Read Only</span>
                )}
                {modalMode === 'edit' && (
                  <span className="edit-mode-badge">Editing</span>
                )}
              </div>
              <button
                type="button"
                className="wh-modal-close-btn"
                onClick={() => setIsModalOpen(false)}
                id="btn-close-modal"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body: Scrollable container with internal custom slim scrollbar */}
            <form
              id="wh-product-form"
              onSubmit={handleSaveProduct}
              className="wh-modal-body"
            >
              {/* 1. Type Product Name: String or dropdown */}
              <div className="wh-form-field">
                <label className="wh-form-label" htmlFor="input-product-name">
                  Type Product Name:
                </label>
                <input
                  id="input-product-name"
                  type="text"
                  className="wh-modal-input"
                  required
                  placeholder="e.g. Anarkali Floral, Lal Kurta with pant"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={modalMode === 'view'}
                  list="existing-product-names"
                  autoFocus={modalMode !== 'view'}
                />
                <datalist id="existing-product-names">
                  {products.map((p) => (
                    <option key={p._id} value={p.name} />
                  ))}
                </datalist>
              </div>

              {/* 2. Type: [1pes] [2pes] [3pes] [Custom] (NO 'C', NO 'Note:') */}
              <div className="wh-form-field">
                <label className="wh-form-label">
                  Type (Dress Pieces in 1 Set):
                </label>
                <div className="type-toggle-row">
                  {(['1pes', '2pes', '3pes'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`type-btn ${
                        !customTypeActive && formData.type === t ? 'active' : ''
                      }`}
                      onClick={() => {
                        if (modalMode === 'view') return;
                        setCustomTypeActive(false);
                        setFormData({ ...formData, type: t });
                      }}
                      disabled={modalMode === 'view'}
                      id={`type-btn-${t}`}
                    >
                      {t}
                    </button>
                  ))}
                  {/* Button displays "Custom" instead of "C" */}
                  <button
                    type="button"
                    className={`type-btn ${customTypeActive ? 'active' : ''}`}
                    onClick={() => {
                      if (modalMode === 'view') return;
                      setCustomTypeActive(true);
                    }}
                    disabled={modalMode === 'view'}
                    id="type-btn-custom"
                  >
                    Custom
                  </button>
                </div>

                {/* If Custom is selected, show numeric input for custom piece count */}
                {customTypeActive && (
                  <div className="custom-type-input-wrap">
                    <span className="custom-type-prefix">Custom Pieces:</span>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      className="wh-modal-input custom-type-num"
                      placeholder=""
                      value={formData.customTypeNum}
                      onChange={(e) =>
                        setFormData({ ...formData, customTypeNum: e.target.value })
                      }
                      disabled={modalMode === 'view'}
                      required
                    />
                    <span className="custom-type-suffix">Pieces per set</span>
                  </div>
                )}
              </div>

              {/* 3. Price per set: Rs: [ ___ ] */}
              <div className="wh-form-field">
                <label className="wh-form-label" htmlFor="input-price-per-set">
                  Price per set:
                </label>
                <div className="price-input-wrap">
                  <span className="price-prefix">Rs:</span>
                  <input
                    id="input-price-per-set"
                    type="number"
                    min={0}
                    className="wh-modal-input price-input"
                    required
                    placeholder="0"
                    value={formData.pricePerSet === 0 ? '' : formData.pricePerSet}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        pricePerSet: e.target.value === '' ? '' : Number(e.target.value),
                      })
                    }
                    disabled={modalMode === 'view'}
                  />
                </div>
              </div>

              {/* 4. From where : Custom Dropdown with single dynamic arrow */}
              <div className="wh-form-field" ref={workshopSelectRef}>
                <label className="wh-form-label">
                  From where :
                </label>
                <div className="custom-workshop-dropdown">
                  <button
                    type="button"
                    className={`workshop-select-btn ${modalMode === 'view' ? 'disabled' : ''}`}
                    onClick={() => {
                      if (modalMode === 'view') return;
                      setIsWorkshopOpen((prev) => !prev);
                    }}
                    disabled={modalMode === 'view'}
                    id="btn-select-workshop"
                  >
                    <span>{formData.workshop || 'Select Karkhana'}</span>
                    {isWorkshopOpen ? (
                      <ChevronUp size={16} className="dynamic-arrow" />
                    ) : (
                      <ChevronDown size={16} className="dynamic-arrow" />
                    )}
                  </button>

                  {isWorkshopOpen && (
                    <div className="workshop-options-menu">
                      {KARKHANAS.map((k) => (
                        <button
                          key={k}
                          type="button"
                          className={`workshop-option-item ${
                            formData.workshop === k ? 'selected' : ''
                          }`}
                          onClick={() => {
                            setFormData({ ...formData, workshop: k });
                            setIsWorkshopOpen(false);
                          }}
                        >
                          <span>{k}</span>
                          {formData.workshop === k && <Check size={14} />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 5. Quantity : [ 20 ] Sets */}
              <div className="wh-form-field">
                <label className="wh-form-label" htmlFor="input-quantity-sets">
                  Quantity :
                </label>
                <div className="qty-input-wrap">
                  <input
                    id="input-quantity-sets"
                    type="number"
                    min={0}
                    className="wh-modal-input qty-input"
                    required
                    placeholder="0"
                    value={formData.quantity === 0 ? '' : formData.quantity}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        quantity: e.target.value === '' ? '' : Number(e.target.value),
                      })
                    }
                    disabled={modalMode === 'view'}
                  />
                  <span className="qty-suffix">Sets</span>
                </div>
              </div>

              {/* 6. Optional fields: Color & Description (Available in Add, View, and Edit modes) */}
              <div className="optional-fields-section">
                <div className="optional-section-title">
                  <span>Additional Details (Optional)</span>
                </div>

                <div className="wh-form-field">
                  <label className="wh-form-label" htmlFor="input-product-color">
                    Color:
                  </label>
                  <input
                    id="input-product-color"
                    type="text"
                    className="wh-modal-input"
                    placeholder="e.g. Red, Blue Floral, Maroon"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    disabled={modalMode === 'view'}
                  />
                </div>

                <div className="wh-form-field">
                  <label className="wh-form-label" htmlFor="input-product-description">
                    Description:
                  </label>
                  <textarea
                    id="input-product-description"
                    className="wh-modal-textarea"
                    rows={2}
                    placeholder="e.g. Premium summer collection dress with hand embroidery"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    disabled={modalMode === 'view'}
                  />
                </div>
              </div>

              {/* 7. Automatic Date, Time & User (Email ID) Audit Metadata */}
              {modalMode !== 'add' && activeProduct && (
                <div className="audit-metadata-box" id="product-audit-info">
                  <div className="audit-row">
                    <Clock size={13} className="audit-icon" />
                    <span>
                      <strong>Added:</strong> {formatDateTime(activeProduct.createdAt)}
                    </span>
                    <span className="audit-by">
                      by <User size={12} className="inline-icon" /> {activeProduct.createdByEmail || currentUser?.email || 'admin@wms.com'}
                    </span>
                  </div>

                  {activeProduct.updatedAt && activeProduct.updatedAt !== activeProduct.createdAt && (
                    <div className="audit-row">
                      <Clock size={13} className="audit-icon" />
                      <span>
                        <strong>Last Edited:</strong> {formatDateTime(activeProduct.updatedAt)}
                      </span>
                      <span className="audit-by">
                        by <User size={12} className="inline-icon" /> {activeProduct.updatedByEmail || currentUser?.email || 'sayedkaif76@gmail.com'}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </form>

            {/* Modal Footer: Fixed at bottom outside the form */}
            <div className="wh-modal-footer">
              {modalMode === 'view' ? (
                // In View Mode: [ Delete ] [ Close ] [ Edit ]
                <>
                  <button
                    key="btn-view-delete"
                    type="button"
                    className="btn btn-danger-pill"
                    onClick={handleDeleteProduct}
                    id="btn-modal-delete"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                  <button
                    key="btn-view-close"
                    type="button"
                    className="btn btn-ghost wh-footer-btn"
                    onClick={() => setIsModalOpen(false)}
                    id="btn-modal-close"
                  >
                    Close
                  </button>
                  <button
                    key="btn-view-edit"
                    type="button"
                    className="btn btn-primary wh-footer-btn"
                    onClick={handleSwitchToEdit}
                    id="btn-modal-edit"
                  >
                    <Edit2 size={14} /> Edit
                  </button>
                </>
              ) : modalMode === 'edit' ? (
                // In Edit Mode: [ Delete ] [ Cancel ] [ Save Changes ]
                <>
                  <button
                    key="btn-edit-delete"
                    type="button"
                    className="btn btn-danger-pill"
                    onClick={handleDeleteProduct}
                    style={{ marginRight: 'auto' }}
                    id="btn-modal-delete-edit"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                  <button
                    key="btn-edit-cancel"
                    type="button"
                    className="btn btn-ghost wh-footer-btn"
                    onClick={() => setModalMode('view')}
                    id="btn-modal-cancel"
                  >
                    Cancel
                  </button>
                  <button
                    key="btn-edit-save"
                    type="submit"
                    form="wh-product-form"
                    className="btn btn-primary wh-footer-btn"
                    disabled={isSaving}
                    id="btn-modal-save"
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </>
              ) : (
                // In Add Mode: [ Close ] [ Add Product ]
                <>
                  <button
                    key="btn-add-close"
                    type="button"
                    className="btn btn-ghost wh-footer-btn"
                    onClick={() => setIsModalOpen(false)}
                    id="btn-modal-cancel-add"
                  >
                    Close
                  </button>
                  <button
                    key="btn-add-save"
                    type="submit"
                    form="wh-product-form"
                    className="btn btn-primary wh-footer-btn"
                    disabled={isSaving}
                    id="btn-modal-save-add"
                  >
                    {isSaving ? 'Adding...' : 'Add Product'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── STYLES ── */}
      <style jsx>{`
        .warehouse-page-container {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        /* ── Top Header Section (Responsive) ── */
        .wh-top-section {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1rem;
          padding-bottom: 0.25rem;
        }

        .wh-header-text {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .wh-main-title {
          font-size: 1.75rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          letter-spacing: -0.02em;
          margin: 0;
        }

        .wh-subtitle {
          font-size: 0.875rem;
          color: var(--clr-text-muted);
          margin: 0;
        }

        .wh-header-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        /* Available & Dispatched KPI Cards — twin badge pair */
        .available-kpi-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, rgba(79, 70, 229, 0.08), rgba(99, 102, 241, 0.04));
          border: 1.5px solid rgba(79, 70, 229, 0.3);
          border-radius: 12px;
          padding: 0.5rem 1.25rem;
          min-width: 130px;
          box-shadow: 0 2px 8px rgba(79, 70, 229, 0.06);
          transition: transform 150ms ease, box-shadow 150ms ease;
        }
        .available-kpi-card:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 14px rgba(79, 70, 229, 0.12);
        }

        .dispatched-kpi-card {
          background: linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(251, 191, 36, 0.04));
          border-color: rgba(245, 158, 11, 0.35);
          box-shadow: 0 2px 8px rgba(245, 158, 11, 0.06);
        }
        .dispatched-kpi-card:hover {
          box-shadow: 0 4px 14px rgba(245, 158, 11, 0.14);
        }

        .available-kpi-header {
          font-size: 0.7rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--clr-accent);
        }
        .dispatched-kpi-header {
          color: var(--clr-warning);
        }

        .available-kpi-number {
          font-size: 1.85rem;
          font-weight: 900;
          line-height: 1.1;
          color: var(--clr-text-primary);
          font-family: monospace;
        }

        .available-kpi-footer {
          font-size: 0.6875rem;
          font-weight: 600;
          color: var(--clr-text-muted);
        }

        .btn-add-product {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 700;
          padding: 0.65rem 1.25rem;
          border-radius: 10px;
          box-shadow: 0 4px 12px rgba(184, 134, 11, 0.25);
        }

        /* ── Search & Sort Controls Row ── */
        .wh-search-sort-row {
          display: flex;
          align-items: flex-end;
          gap: 1rem;
          width: 100%;
        }

        /* Search Bar taking the primary width */
        .wh-search-bar-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
          min-width: 0;
        }

        .wh-search-label {
          font-size: 0.8125rem;
          font-weight: 700;
          color: var(--clr-text-secondary);
        }

        .wh-search-box-unified {
          position: relative;
          display: flex;
          align-items: center;
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 10px;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
          transition: border-color 150ms ease;
        }
        .wh-search-box-unified:focus-within {
          border-color: var(--clr-accent);
        }

        .left-arrow-dropdown-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          height: 42px;
          padding: 0 1rem;
          background: var(--clr-bg-elevated);
          border: none;
          border-right: 1.5px solid var(--clr-border);
          border-radius: 8px 0 0 8px;
          color: var(--clr-text-primary);
          font-weight: 700;
          font-size: 0.8125rem;
          cursor: pointer;
          white-space: nowrap;
          transition: background 120ms ease;
        }
        .left-arrow-dropdown-btn:hover {
          background: rgba(184, 134, 11, 0.08);
          color: var(--clr-accent);
        }

        .dropdown-btn-text {
          max-width: 140px;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .dropdown-arrow-icon {
          color: var(--clr-text-muted);
        }

        .wh-search-input-wrap {
          position: relative;
          flex: 1;
          display: flex;
          align-items: center;
          min-width: 0;
        }

        .wh-search-input-icon {
          position: absolute;
          left: 0.85rem;
          color: var(--clr-text-muted);
          pointer-events: none;
        }

        .wh-unified-input {
          width: 100%;
          height: 42px;
          padding: 0 2.25rem 0 2.35rem;
          background: transparent;
          border: none;
          font-size: 0.875rem;
          color: var(--clr-text-primary);
          outline: none;
        }

        .wh-clear-search-btn {
          position: absolute;
          right: 0.75rem;
          background: none;
          border: none;
          color: var(--clr-text-muted);
          cursor: pointer;
          padding: 4px;
        }
        .wh-clear-search-btn:hover {
          color: var(--clr-text-primary);
        }

        /* Product Dropdown Menu */
        .wh-product-dropdown-menu {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          z-index: 50;
          min-width: 280px;
          max-width: 380px;
          max-height: 320px;
          overflow-y: auto;
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 10px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
          padding: 0.4rem;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .wh-dropdown-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.55rem 0.75rem;
          background: none;
          border: none;
          border-radius: 6px;
          color: var(--clr-text-primary);
          font-size: 0.8125rem;
          cursor: pointer;
          text-align: left;
          transition: background 120ms ease;
        }
        .wh-dropdown-item:hover {
          background: var(--clr-bg-elevated);
        }
        .wh-dropdown-item.active {
          background: rgba(184, 134, 11, 0.12);
          color: var(--clr-accent);
          font-weight: 700;
        }

        .dropdown-item-left {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          overflow: hidden;
        }

        .item-code {
          font-weight: 800;
          font-family: monospace;
          background: var(--clr-bg-elevated);
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 0.75rem;
        }

        .dropdown-item-name {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .item-stock-tag {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--clr-text-muted);
          white-space: nowrap;
        }

        .dropdown-divider {
          height: 1px;
          background: var(--clr-border);
          margin: 0.3rem 0;
        }

        /* ── Sort by Price & Sets Controls (Requirement 4) ── */
        .wh-sort-container {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
          flex-shrink: 0;
        }

        .wh-sort-label {
          font-size: 0.8125rem;
          font-weight: 700;
          color: var(--clr-text-secondary);
        }

        .wh-sort-box {
          position: relative;
        }

        .wh-sort-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          height: 42px;
          padding: 0 0.95rem;
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 10px;
          color: var(--clr-text-primary);
          font-size: 0.8125rem;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
          transition: all 120ms ease;
        }
        .wh-sort-btn:hover {
          border-color: var(--clr-accent);
          color: var(--clr-accent);
        }

        .wh-sort-icon {
          color: var(--clr-accent);
        }

        .wh-sort-label-text {
          font-weight: 700;
        }

        .wh-sort-arrow {
          color: var(--clr-text-muted);
          transition: transform 150ms ease;
        }
        .wh-sort-arrow.open {
          transform: rotate(180deg);
        }

        .wh-sort-dropdown {
          position: absolute;
          top: calc(100% + 4px);
          right: 0;
          z-index: 60;
          min-width: 220px;
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 10px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
          padding: 0.4rem;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .wh-sort-header {
          font-size: 0.65rem;
          font-weight: 800;
          letter-spacing: 0.06em;
          color: var(--clr-text-muted);
          padding: 0.25rem 0.65rem 0.1rem;
        }

        .wh-sort-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.5rem 0.65rem;
          background: none;
          border: none;
          border-radius: 6px;
          color: var(--clr-text-primary);
          font-size: 0.8125rem;
          cursor: pointer;
          text-align: left;
          transition: background 120ms ease;
        }
        .wh-sort-item:hover {
          background: var(--clr-bg-elevated);
        }
        .wh-sort-item.active {
          background: rgba(184, 134, 11, 0.12);
          color: var(--clr-accent);
          font-weight: 700;
        }

        /* ── Product Table ── */
        .wh-table-card {
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
        }

        .wh-table-responsive {
          width: 100%;
          overflow-x: auto;
        }

        .wh-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.875rem;
          text-align: left;
        }

        .wh-table thead th {
          background: var(--clr-bg-elevated);
          padding: 0.875rem 1rem;
          font-size: 0.75rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--clr-text-secondary);
          border-bottom: 1.5px solid var(--clr-border);
          white-space: nowrap;
        }

        .wh-table-row {
          border-bottom: 1px solid var(--clr-border);
          transition: background 100ms ease;
        }
        .wh-table-row:hover {
          background: var(--clr-bg-elevated);
        }

        .wh-table td {
          padding: 0.875rem 1rem;
          vertical-align: middle;
        }

        .wh-code-badge {
          display: inline-block;
          font-family: monospace;
          font-weight: 800;
          font-size: 0.8125rem;
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          padding: 2px 7px;
          border-radius: 6px;
          color: var(--clr-text-primary);
        }

        .wh-product-name {
          font-weight: 700;
          color: var(--clr-text-primary);
        }

        .wh-product-meta-sub {
          font-size: 0.75rem;
          color: var(--clr-text-muted);
          margin-top: 2px;
        }

        .wh-type-badge {
          display: inline-block;
          font-size: 0.75rem;
          font-weight: 800;
          background: rgba(184, 134, 11, 0.1);
          color: var(--clr-accent);
          border: 1px solid rgba(184, 134, 11, 0.25);
          padding: 2px 8px;
          border-radius: 6px;
        }

        .wh-workshop-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--clr-text-secondary);
          background: var(--clr-bg-elevated);
          padding: 3px 8px;
          border-radius: 6px;
          border: 1px solid var(--clr-border);
        }

        .workshop-icon {
          color: var(--clr-accent);
        }

        .wh-price-val {
          font-weight: 800;
          font-family: monospace;
          color: var(--clr-text-primary);
        }

        .wh-sets-badge {
          display: inline-block;
          font-weight: 800;
          font-family: monospace;
          padding: 2px 10px;
          border-radius: 6px;
          font-size: 0.8125rem;
        }
        .wh-sets-badge.good {
          background: rgba(16, 185, 129, 0.12);
          color: #10b981;
          border: 1px solid rgba(16, 185, 129, 0.25);
        }
        .wh-sets-badge.low {
          background: rgba(245, 158, 11, 0.12);
          color: #f59e0b;
          border: 1px solid rgba(245, 158, 11, 0.25);
        }
        .wh-sets-badge.zero {
          background: rgba(239, 68, 68, 0.12);
          color: #ef4444;
          border: 1px solid rgba(239, 68, 68, 0.25);
        }

        .btn-view-pill {
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          color: var(--clr-text-primary);
          font-weight: 700;
          font-size: 0.8125rem;
          padding: 4px 14px;
          border-radius: 20px;
          cursor: pointer;
          transition: all 120ms ease;
        }
        .btn-view-pill:hover {
          background: var(--clr-accent);
          color: #ffffff;
          border-color: var(--clr-accent);
        }

        .table-status-cell {
          text-align: center;
          padding: 2.5rem 1rem;
          color: var(--clr-text-muted);
        }

        /* ── Modal Dialog (Requirement 3: Better side scroll bar inside form) ── */
        .wh-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 70;
          background: rgba(0, 0, 0, 0.65);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        }

        .wh-modal-card {
          width: 100%;
          max-width: 500px;
          max-height: 88vh;
          display: flex;
          flex-direction: column;
          overflow: hidden; /* Clips all inner content to rounded corners */
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 18px;
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.22);
        }

        /* Pinned Modal Header */
        .wh-modal-header {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.1rem 1.25rem;
          border-bottom: 1px solid var(--clr-border);
          background: var(--clr-bg-card);
          z-index: 2;
        }

        .wh-header-title-wrap {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .wh-modal-title {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          margin: 0;
        }

        .view-mode-badge {
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          color: var(--clr-text-muted);
          font-size: 0.6875rem;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 4px;
        }

        .edit-mode-badge {
          background: rgba(184, 134, 11, 0.15);
          border: 1px solid var(--clr-accent);
          color: var(--clr-accent);
          font-size: 0.6875rem;
          font-weight: 800;
          padding: 2px 6px;
          border-radius: 4px;
        }

        .wh-modal-close-btn {
          background: none;
          border: none;
          color: var(--clr-text-muted);
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 6px;
          transition: color 120ms ease;
        }
        .wh-modal-close-btn:hover {
          color: var(--clr-text-primary);
          background: var(--clr-bg-elevated);
        }

        /* Scrollable Modal Body with Slim Custom Internal Scrollbar */
        .wh-modal-body {
          flex: 1 1 auto;
          min-height: 0;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 1.25rem 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        /* Slim elegant internal scrollbar */
        .wh-modal-body::-webkit-scrollbar {
          width: 6px;
        }
        .wh-modal-body::-webkit-scrollbar-track {
          background: transparent;
          margin: 6px 0;
        }
        .wh-modal-body::-webkit-scrollbar-thumb {
          background: var(--clr-border);
          border-radius: 99px;
        }
        .wh-modal-body::-webkit-scrollbar-thumb:hover {
          background: var(--clr-text-muted);
        }
        .wh-modal-body {
          scrollbar-width: thin;
          scrollbar-color: var(--clr-border) transparent;
        }

        .wh-form-field {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .wh-form-label {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--clr-text-secondary);
        }

        .wh-modal-input {
          width: 100%;
          height: 42px;
          background: var(--clr-bg-elevated);
          border: 1.5px solid var(--clr-border);
          border-radius: 8px;
          padding: 0 0.875rem;
          font-size: 0.875rem;
          color: var(--clr-text-primary);
          outline: none;
          font-family: inherit;
          transition: border-color 120ms ease;
        }
        .wh-modal-input:focus:not(:disabled) {
          border-color: var(--clr-accent);
        }
        .wh-modal-input:disabled {
          background: var(--clr-bg-base);
          color: var(--clr-text-primary);
          cursor: default;
          opacity: 0.9;
        }

        .wh-modal-textarea {
          width: 100%;
          background: var(--clr-bg-elevated);
          border: 1.5px solid var(--clr-border);
          border-radius: 8px;
          padding: 0.5rem 0.875rem;
          font-size: 0.875rem;
          color: var(--clr-text-primary);
          outline: none;
          font-family: inherit;
          resize: none;
          transition: border-color 120ms ease;
        }
        .wh-modal-textarea:focus:not(:disabled) {
          border-color: var(--clr-accent);
        }
        .wh-modal-textarea:disabled {
          background: var(--clr-bg-base);
          opacity: 0.9;
        }

        /* Type Toggles: [ 1pes ] [ 2pes ] [ 3pes ] [ Custom ] */
        .type-toggle-row {
          display: flex;
          gap: 0.5rem;
        }

        .type-btn {
          flex: 1;
          height: 38px;
          border: 1.5px solid var(--clr-border);
          border-radius: 8px;
          background: var(--clr-bg-elevated);
          color: var(--clr-text-secondary);
          font-weight: 800;
          font-size: 0.8125rem;
          cursor: pointer;
          transition: all 120ms ease;
        }
        .type-btn:hover:not(:disabled) {
          border-color: var(--clr-border-hover);
        }
        .type-btn.active {
          border-color: var(--clr-accent);
          background: rgba(184, 134, 11, 0.12);
          color: var(--clr-accent);
        }
        .type-btn:disabled {
          cursor: default;
        }

        .custom-type-input-wrap {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 0.35rem;
        }
        .custom-type-prefix {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--clr-text-secondary);
        }
        .custom-type-num {
          width: 70px;
          height: 36px;
          text-align: center;
          font-weight: 700;
        }
        .custom-type-suffix {
          font-size: 0.75rem;
          color: var(--clr-text-muted);
        }

        /* Price Wrap */
        .price-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .price-prefix {
          position: absolute;
          left: 0.85rem;
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--clr-text-secondary);
          pointer-events: none;
        }
        .price-input {
          padding-left: 2.5rem;
          font-weight: 700;
          font-family: monospace;
          font-size: 0.95rem;
        }

        /* Custom Workshop Dropdown with Dynamic Arrow */
        .custom-workshop-dropdown {
          position: relative;
          width: 100%;
        }

        .workshop-select-btn {
          width: 100%;
          height: 42px;
          background: var(--clr-bg-elevated);
          border: 1.5px solid var(--clr-border);
          border-radius: 8px;
          padding: 0 0.875rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.875rem;
          color: var(--clr-text-primary);
          cursor: pointer;
          outline: none;
          transition: border-color 120ms ease;
        }
        .workshop-select-btn:hover:not(:disabled) {
          border-color: var(--clr-border-hover);
        }
        .workshop-select-btn.disabled {
          background: var(--clr-bg-base);
          cursor: default;
          opacity: 0.9;
        }

        .dynamic-arrow {
          color: var(--clr-text-muted);
          transition: transform 150ms ease;
        }

        .workshop-options-menu {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          right: 0;
          z-index: 60;
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 8px;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
          padding: 0.35rem;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .workshop-option-item {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.55rem 0.75rem;
          background: none;
          border: none;
          border-radius: 6px;
          color: var(--clr-text-primary);
          font-size: 0.8125rem;
          cursor: pointer;
          text-align: left;
        }
        .workshop-option-item:hover {
          background: var(--clr-bg-elevated);
        }
        .workshop-option-item.selected {
          background: rgba(184, 134, 11, 0.12);
          color: var(--clr-accent);
          font-weight: 700;
        }

        /* Quantity Wrap */
        .qty-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .qty-input {
          padding-right: 3rem;
          font-weight: 700;
          font-family: monospace;
          font-size: 0.95rem;
        }
        .qty-suffix {
          position: absolute;
          right: 0.85rem;
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--clr-text-muted);
          pointer-events: none;
        }

        /* Optional Fields Section (Color & Description) */
        .optional-fields-section {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          padding: 0.75rem 0.85rem;
          background: var(--clr-bg-elevated);
          border: 1px dashed var(--clr-border);
          border-radius: 10px;
        }

        .optional-section-title {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--clr-text-secondary);
        }

        /* Audit Metadata Box */
        .audit-metadata-box {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          padding: 0.65rem 0.85rem;
          background: var(--clr-bg-base);
          border: 1px solid var(--clr-border);
          border-radius: 8px;
          font-size: 0.75rem;
          color: var(--clr-text-secondary);
        }

        .audit-row {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          flex-wrap: wrap;
        }

        .audit-icon {
          color: var(--clr-accent);
        }

        .audit-by {
          display: inline-flex;
          align-items: center;
          gap: 0.2rem;
          color: var(--clr-text-muted);
        }

        .inline-icon {
          margin-top: 1px;
        }

        /* Pinned Modal Footer */
        .wh-modal-footer {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 0.75rem;
          padding: 0.85rem 1.25rem;
          border-top: 1px solid var(--clr-border);
          background: var(--clr-bg-card);
          z-index: 2;
        }

        .wh-footer-btn {
          min-width: 90px;
          padding: 0.5rem 1rem;
          font-weight: 700;
          border-radius: 8px;
        }

        .btn-danger-pill {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          background: rgba(220, 38, 38, 0.1);
          border: 1px solid rgba(220, 38, 38, 0.3);
          color: #dc2626;
          padding: 0.45rem 0.95rem;
          border-radius: 8px;
          font-weight: 700;
          font-size: 0.8125rem;
          cursor: pointer;
        }
        .btn-danger-pill:hover {
          background: rgba(220, 38, 38, 0.2);
        }

        @media (max-width: 768px) {
          .wh-search-sort-row {
            flex-direction: column;
            align-items: stretch;
          }
          .wh-sort-btn {
            width: 100%;
            justify-content: space-between;
          }
        }
      `}</style>
    </div>
  );
}
