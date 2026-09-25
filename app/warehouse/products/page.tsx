'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, Plus, X, Eye, Package, ChevronDown } from 'lucide-react';
import { useGetProducts, useCreateProduct, Product } from '../../../hooks/useProducts';
import { useGetStock } from '../../../hooks/useWarehouseStock';
import { useTranslation } from '../../../hooks/useTranslation';
import { formatCurrencyINR } from '../../../utils/formatters';

/* ------------------------------------------------------------------ */
/*  Constants                                                           */
/* ------------------------------------------------------------------ */

const CATEGORIES = ['All', 'Suit', 'Kurti', 'Lehenga', 'Saree'];
const SEASONS    = ['All', 'Summer', 'Festive', 'All-season', 'Winter'];

const PIECE_TYPE_LABEL: Record<string, string> = {
  '1-piece': '1pc',
  '2-piece': '2pc',
  '3-piece': '3pc',
};

const PIECE_BREAKDOWN_DEFAULTS: Record<string, string> = {
  '1-piece': 'Top',
  '2-piece': 'Top, Bottom',
  '3-piece': 'Top, Bottom, Dupatta',
};

const PIECE_COUNT: Record<string, number> = {
  '1-piece': 1,
  '2-piece': 2,
  '3-piece': 3,
};

const EMPTY_FORM = {
  name:              '',
  nameHi:            '',
  category:          'Suit',
  pieceType:         '3-piece' as '1-piece' | '2-piece' | '3-piece',
  piecesPerSet:      3,
  pieceBreakdownStr: 'Top, Bottom, Dupatta',
  wholesalePrice:    850,
  retailPrice:       1250,
  color:             '',
  size:              'Free Size',
  season:            'Festive',
  description:       '',
};

/* ------------------------------------------------------------------ */
/*  Sub-components                                                      */
/* ------------------------------------------------------------------ */

/** Compact piece-type badge */
function PieceBadge({ pieceType }: { pieceType: string }) {
  return (
    <span className="wh-type-badge">
      {PIECE_TYPE_LABEL[pieceType] ?? pieceType}
    </span>
  );
}

/** Stock level chip */
function StockChip({ stock }: { stock: number }) {
  if (stock <= 0)  return <span className="wh-stock-chip wh-stock-out">0 sets</span>;
  if (stock < 10)  return <span className="wh-stock-chip wh-stock-low">{stock} sets</span>;
  return               <span className="wh-stock-chip wh-stock-ok">{stock} sets</span>;
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                           */
/* ------------------------------------------------------------------ */

export default function ProductsPage() {
  const { t } = useTranslation();

  /* ---------- filter state ---------- */
  const [search,           setSearch]           = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSeason,   setSelectedSeason]   = useState('All');
  const [showSeasonDrop,   setShowSeasonDrop]   = useState(false);

  /* ---------- modal state ---------- */
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  /* ---------- data ---------- */
  const { data: products = [], isLoading } = useGetProducts({
    category: selectedCategory === 'All' ? undefined : selectedCategory,
    season:   selectedSeason   === 'All' ? undefined : selectedSeason,
    search:   search           || undefined,
  });

  const { data: stockItems = [] } = useGetStock();
  const createProductMutation     = useCreateProduct();

  /* Build stock lookup */
  const stockMap = useMemo(() => {
    const map: Record<string, number> = {};
    stockItems.forEach((item) => {
      const prodId = typeof item.product === 'object' ? item.product._id : item.product;
      map[prodId] = item.currentStock;
    });
    return map;
  }, [stockItems]);

  /* ---------- helpers ---------- */
  const openModal  = () => { setForm({ ...EMPTY_FORM }); setIsModalOpen(true); };
  const closeModal = () => setIsModalOpen(false);

  const handlePieceTypeChange = (type: '1-piece' | '2-piece' | '3-piece') => {
    setForm({
      ...form,
      pieceType:         type,
      piecesPerSet:      PIECE_COUNT[type],
      pieceBreakdownStr: PIECE_BREAKDOWN_DEFAULTS[type],
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const breakdown = form.pieceBreakdownStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    await createProductMutation.mutateAsync({
      ...form,
      pieceBreakdown: breakdown,
      piecesPerSet:   Number(form.piecesPerSet),
      wholesalePrice: Number(form.wholesalePrice),
      retailPrice:    Number(form.retailPrice),
      isActive:       true,
    });

    closeModal();
  };

  /* ---------- derived ---------- */
  const totalProducts = products.length;

  /* ---------------------------------------------------------------- */
  return (
    <div className="wh-page">

      {/* ============================================================
          PAGE HEADER
      ============================================================ */}
      <div className="wh-header">
        {/* Title + description */}
        <div className="wh-header-left">
          <h1 className="wh-title">{t('warehouse.title')}</h1>
          <p className="wh-subtitle">{t('warehouse.productCatalogue')}</p>
        </div>

        {/* Count badge */}
        <div className="wh-count-badge" title="Total products in catalogue">
          <span className="wh-count-number">{isLoading ? '—' : totalProducts}</span>
          <span className="wh-count-label">
            {t('warehouse.productCatalogue')}
          </span>
        </div>
      </div>

      {/* ============================================================
          SEARCH + FILTER BAR
      ============================================================ */}
      <div className="wh-toolbar">
        {/* Search input */}
        <div className="wh-search-wrap">
          <Search size={15} className="wh-search-icon" />
          <input
            id="product-search"
            type="text"
            className="wh-search-input"
            placeholder="Search by name, code, or color…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              className="wh-search-clear"
              onClick={() => setSearch('')}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Category filter */}
        <div className="wh-filter-group" role="group" aria-label="Filter by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`wh-filter-btn ${selectedCategory === cat ? 'wh-filter-btn--active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Season dropdown */}
        <div className="wh-season-wrap">
          <button
            className="wh-season-btn"
            onClick={() => setShowSeasonDrop((v) => !v)}
            aria-expanded={showSeasonDrop}
          >
            <span>{selectedSeason === 'All' ? 'Season' : selectedSeason}</span>
            <ChevronDown size={13} />
          </button>
          {showSeasonDrop && (
            <div className="wh-season-drop">
              {SEASONS.map((s) => (
                <button
                  key={s}
                  className={`wh-season-opt ${selectedSeason === s ? 'wh-season-opt--active' : ''}`}
                  onClick={() => { setSelectedSeason(s); setShowSeasonDrop(false); }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Spacer */}
        <div className="wh-toolbar-spacer" />

        {/* Add Product */}
        <button
          id="btn-add-product"
          onClick={openModal}
          className="wh-add-btn"
        >
          <Plus size={15} />
          <span>{t('warehouse.addProduct')}</span>
        </button>
      </div>

      {/* ============================================================
          PRODUCT TABLE
      ============================================================ */}
      <div className="wh-table-card">
        {isLoading ? (
          <div className="wh-state">
            <div className="spinner" />
            <span>Loading catalogue…</span>
          </div>
        ) : products.length === 0 ? (
          <div className="wh-state">
            <Package size={36} className="wh-state-icon" />
            <p className="wh-state-text">No products found matching the criteria.</p>
            <button onClick={openModal} className="btn btn-primary" style={{ marginTop: '0.75rem' }}>
              <Plus size={14} /> {t('warehouse.addProduct')}
            </button>
          </div>
        ) : (
          <div className="wh-table-wrap">
            <table className="wh-table" aria-label="Product catalogue">
              <thead>
                <tr>
                  <th className="wh-th wh-th--id">ID</th>
                  <th className="wh-th wh-th--name">Product</th>
                  <th className="wh-th wh-th--cat">Category</th>
                  <th className="wh-th wh-th--type">Type</th>
                  <th className="wh-th wh-th--price">Price / Set</th>
                  <th className="wh-th wh-th--stock">Sets</th>
                  <th className="wh-th wh-th--action" aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const stock = stockMap[product._id] ?? 0;
                  return (
                    <tr key={product._id} className="wh-tr">
                      {/* ID */}
                      <td className="wh-td wh-td--id">
                        <span className="wh-code">{product.productCode}</span>
                      </td>

                      {/* Product name */}
                      <td className="wh-td wh-td--name">
                        <span className="wh-prod-name">{product.name}</span>
                        {product.nameHi && (
                          <span className="wh-prod-name-hi">{product.nameHi}</span>
                        )}
                      </td>

                      {/* Category */}
                      <td className="wh-td wh-td--cat">
                        <span className="wh-cat-tag">{product.category}</span>
                      </td>

                      {/* Piece type */}
                      <td className="wh-td wh-td--type">
                        <PieceBadge pieceType={product.pieceType} />
                      </td>

                      {/* Price */}
                      <td className="wh-td wh-td--price">
                        <span className="wh-price">{formatCurrencyINR(product.wholesalePrice)}</span>
                      </td>

                      {/* Stock */}
                      <td className="wh-td wh-td--stock">
                        <StockChip stock={stock} />
                      </td>

                      {/* Action */}
                      <td className="wh-td wh-td--action">
                        <Link
                          href={`/warehouse/products/${product._id}`}
                          className="wh-view-btn"
                          aria-label={`View ${product.name}`}
                        >
                          <Eye size={14} />
                          <span>View</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Table footer */}
        {!isLoading && products.length > 0 && (
          <div className="wh-table-footer">
            <span>{products.length} product{products.length !== 1 ? 's' : ''} shown</span>
          </div>
        )}
      </div>

      {/* ============================================================
          ADD PRODUCT MODAL
      ============================================================ */}
      {isModalOpen && (
        <div
          className="wh-modal-backdrop"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div className="wh-modal">

            {/* Modal header */}
            <div className="wh-modal-header">
              <h3 className="wh-modal-title">{t('warehouse.addProduct')}</h3>
              <button
                onClick={closeModal}
                className="wh-modal-close"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal body — form */}
            <form onSubmit={handleSubmit} className="wh-modal-body" noValidate>

              {/* Product Name */}
              <div className="form-group">
                <label className="form-label">{t('warehouse.productName')} *</label>
                <input
                  type="text"
                  required
                  className="input"
                  placeholder="e.g. Anarkali Floral Suit"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              {/* Product Name (Hindi) */}
              <div className="form-group">
                <label className="form-label">{t('warehouse.productNameHindi')}</label>
                <input
                  type="text"
                  className="input"
                  placeholder="उदा. अनारकली फ्लोरल सूट"
                  value={form.nameHi}
                  onChange={(e) => setForm({ ...form, nameHi: e.target.value })}
                />
              </div>

              {/* Category + Season row */}
              <div className="wh-form-row">
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">{t('warehouse.category')} *</label>
                  <select
                    className="input"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="Suit">Suit</option>
                    <option value="Kurti">Kurti</option>
                    <option value="Lehenga">Lehenga</option>
                    <option value="Saree">Saree</option>
                  </select>
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">{t('warehouse.season')}</label>
                  <select
                    className="input"
                    value={form.season}
                    onChange={(e) => setForm({ ...form, season: e.target.value })}
                  >
                    <option value="Festive">Festive</option>
                    <option value="Summer">Summer</option>
                    <option value="Winter">Winter</option>
                    <option value="All-season">All-season</option>
                  </select>
                </div>
              </div>

              {/* Piece Type toggle */}
              <div className="form-group">
                <label className="form-label">{t('warehouse.pieceType')} *</label>
                <div className="wh-piece-toggle">
                  {(['1-piece', '2-piece', '3-piece'] as const).map((pt) => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => handlePieceTypeChange(pt)}
                      className={`wh-piece-btn ${form.pieceType === pt ? 'wh-piece-btn--active' : ''}`}
                    >
                      {PIECE_TYPE_LABEL[pt]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Piece Breakdown */}
              <div className="form-group">
                <label className="form-label">{t('warehouse.pieceBreakdown')}</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Top, Bottom, Dupatta"
                  value={form.pieceBreakdownStr}
                  onChange={(e) => setForm({ ...form, pieceBreakdownStr: e.target.value })}
                />
              </div>

              {/* Prices row */}
              <div className="wh-form-row">
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">{t('warehouse.wholesalePrice')} *</label>
                  <div className="wh-price-input-wrap">
                    <span className="wh-price-prefix">₹</span>
                    <input
                      type="number"
                      required
                      min="1"
                      className="input wh-price-input"
                      value={form.wholesalePrice}
                      onChange={(e) => setForm({ ...form, wholesalePrice: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">{t('warehouse.retailPrice')} (MRP) *</label>
                  <div className="wh-price-input-wrap">
                    <span className="wh-price-prefix">₹</span>
                    <input
                      type="number"
                      required
                      min="1"
                      className="input wh-price-input"
                      value={form.retailPrice}
                      onChange={(e) => setForm({ ...form, retailPrice: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </div>

              {/* Color + Size row */}
              <div className="wh-form-row">
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">{t('warehouse.color')}</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Teal Blue"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">{t('warehouse.size')}</label>
                  <input
                    type="text"
                    className="input"
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                    placeholder="e.g. Free Size"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="form-group">
                <label className="form-label">{t('warehouse.description')}</label>
                <textarea
                  rows={2}
                  className="input"
                  style={{ resize: 'vertical', minHeight: '60px' }}
                  placeholder="Fabric details, design notes…"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              {/* Modal actions */}
              <div className="wh-modal-actions">
                <button type="button" onClick={closeModal} className="btn btn-ghost">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createProductMutation.isPending}
                  className="btn btn-primary"
                >
                  {createProductMutation.isPending ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span className="wh-spin" />
                      Saving…
                    </span>
                  ) : (
                    <><Plus size={14} /> {t('warehouse.addProduct')}</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          SCOPED STYLES
      ============================================================ */}
      <style jsx>{`
        /* ─────────────────────────────────────────────
           PAGE LAYOUT
        ───────────────────────────────────────────── */
        .wh-page {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          max-width: 1100px;
          margin: 0 auto;
        }

        /* ─────────────────────────────────────────────
           HEADER
        ───────────────────────────────────────────── */
        .wh-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .wh-header-left { display: flex; flex-direction: column; gap: 2px; }

        .wh-title {
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          letter-spacing: -0.02em;
          line-height: 1.15;
        }

        .wh-subtitle {
          font-size: 0.8125rem;
          color: var(--clr-text-secondary);
        }

        /* Count badge */
        .wh-count-badge {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 84px;
          padding: 0.625rem 1rem;
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          border-radius: 14px;
          box-shadow: var(--shadow-card);
          text-align: center;
          flex-shrink: 0;
        }

        .wh-count-number {
          font-size: 1.75rem;
          font-weight: 800;
          color: var(--clr-accent);
          line-height: 1;
          font-variant-numeric: tabular-nums;
        }

        .wh-count-label {
          font-size: 0.5625rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--clr-text-muted);
          margin-top: 3px;
        }

        /* ─────────────────────────────────────────────
           TOOLBAR (search + filters + add button)
        ───────────────────────────────────────────── */
        .wh-toolbar {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          flex-wrap: wrap;
        }

        /* Search */
        .wh-search-wrap {
          position: relative;
          display: flex;
          align-items: center;
          min-width: 220px;
          flex: 1;
        }

        .wh-search-icon {
          position: absolute;
          left: 0.75rem;
          color: var(--clr-text-muted);
          pointer-events: none;
          flex-shrink: 0;
        }

        .wh-search-input {
          width: 100%;
          height: 38px;
          padding: 0 2rem 0 2.25rem;
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          border-radius: 10px;
          color: var(--clr-text-primary);
          font-size: 0.8125rem;
          font-family: inherit;
          outline: none;
          transition: border-color 150ms ease, box-shadow 150ms ease;
        }
        .wh-search-input::placeholder { color: var(--clr-text-muted); }
        .wh-search-input:focus {
          border-color: var(--clr-accent);
          box-shadow: 0 0 0 2px var(--clr-accent-glow);
        }

        .wh-search-clear {
          position: absolute;
          right: 0.5rem;
          background: none;
          border: none;
          cursor: pointer;
          color: var(--clr-text-muted);
          display: flex;
          align-items: center;
          padding: 2px;
          border-radius: 4px;
          transition: color 150ms;
        }
        .wh-search-clear:hover { color: var(--clr-text-primary); }

        /* Category filter pills */
        .wh-filter-group {
          display: flex;
          align-items: center;
          gap: 2px;
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          border-radius: 10px;
          padding: 3px;
          flex-shrink: 0;
        }

        .wh-filter-btn {
          height: 30px;
          padding: 0 0.75rem;
          border: none;
          border-radius: 7px;
          font-size: 0.75rem;
          font-weight: 600;
          font-family: inherit;
          cursor: pointer;
          background: transparent;
          color: var(--clr-text-secondary);
          transition: all 150ms ease;
          white-space: nowrap;
        }
        .wh-filter-btn:hover { color: var(--clr-text-primary); background: var(--clr-bg-card); }
        .wh-filter-btn--active {
          background: var(--clr-accent);
          color: #fff;
          box-shadow: 0 1px 4px rgba(79,70,229,0.3);
        }

        /* Season dropdown */
        .wh-season-wrap { position: relative; flex-shrink: 0; }

        .wh-season-btn {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          height: 38px;
          padding: 0 0.875rem;
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          border-radius: 10px;
          font-size: 0.75rem;
          font-weight: 600;
          font-family: inherit;
          color: var(--clr-text-secondary);
          cursor: pointer;
          transition: all 150ms;
          white-space: nowrap;
        }
        .wh-season-btn:hover {
          border-color: var(--clr-border-hover);
          color: var(--clr-text-primary);
        }

        .wh-season-drop {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          min-width: 140px;
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          border-radius: 10px;
          box-shadow: var(--shadow-card-hover);
          padding: 4px;
          z-index: 20;
          display: flex;
          flex-direction: column;
          gap: 1px;
        }

        .wh-season-opt {
          width: 100%;
          text-align: left;
          padding: 0.5rem 0.75rem;
          border: none;
          border-radius: 7px;
          background: transparent;
          font-size: 0.8125rem;
          font-family: inherit;
          color: var(--clr-text-secondary);
          cursor: pointer;
          transition: all 120ms;
        }
        .wh-season-opt:hover { background: var(--clr-bg-elevated); color: var(--clr-text-primary); }
        .wh-season-opt--active { color: var(--clr-accent); font-weight: 600; background: var(--clr-accent-glow); }

        .wh-toolbar-spacer { flex: 1; }

        /* Add button */
        .wh-add-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          height: 38px;
          padding: 0 1.125rem;
          background: var(--clr-accent);
          color: #fff;
          border: none;
          border-radius: 10px;
          font-size: 0.8125rem;
          font-weight: 700;
          font-family: inherit;
          cursor: pointer;
          transition: background 150ms ease;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .wh-add-btn:hover { background: var(--clr-accent-hover); }

        /* ─────────────────────────────────────────────
           TABLE CARD
        ───────────────────────────────────────────── */
        .wh-table-card {
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          border-radius: 16px;
          box-shadow: var(--shadow-card);
          overflow: hidden;
        }

        .wh-table-wrap {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }

        .wh-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 600px;
        }

        /* Table header */
        .wh-th {
          padding: 0.75rem 1rem;
          font-size: 0.625rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--clr-text-muted);
          background: var(--clr-bg-elevated);
          border-bottom: 1px solid var(--clr-border);
          text-align: left;
          white-space: nowrap;
        }

        .wh-th--id     { width: 120px; }
        .wh-th--name   { min-width: 160px; }
        .wh-th--cat    { width: 100px; }
        .wh-th--type   { width: 72px; text-align: center; }
        .wh-th--price  { width: 120px; text-align: right; }
        .wh-th--stock  { width: 110px; text-align: center; }
        .wh-th--action { width: 80px; text-align: center; }

        /* Table rows */
        .wh-tr {
          border-bottom: 1px solid var(--clr-border);
          transition: background 120ms ease;
        }
        .wh-tr:last-child { border-bottom: none; }
        .wh-tr:hover { background: var(--clr-bg-elevated); }

        .wh-td {
          padding: 0.875rem 1rem;
          font-size: 0.8125rem;
          color: var(--clr-text-primary);
          vertical-align: middle;
        }

        .wh-td--id     { }
        .wh-td--name   { }
        .wh-td--cat    { }
        .wh-td--type   { text-align: center; }
        .wh-td--price  { text-align: right; }
        .wh-td--stock  { text-align: center; }
        .wh-td--action { text-align: center; }

        /* Cell content */
        .wh-code {
          font-family: ui-monospace, monospace;
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--clr-accent);
          background: var(--clr-accent-glow);
          padding: 2px 8px;
          border-radius: 6px;
          border: 1px solid var(--clr-border);
          white-space: nowrap;
        }

        .wh-prod-name {
          display: block;
          font-weight: 600;
          color: var(--clr-text-primary);
        }

        .wh-prod-name-hi {
          display: block;
          font-size: 0.6875rem;
          color: var(--clr-text-muted);
          margin-top: 1px;
        }

        .wh-cat-tag {
          font-size: 0.6875rem;
          font-weight: 600;
          padding: 2px 8px;
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          border-radius: 6px;
          color: var(--clr-text-secondary);
          white-space: nowrap;
        }

        /* Piece type badge */
        .wh-type-badge {
          display: inline-block;
          font-size: 0.6875rem;
          font-weight: 700;
          font-family: ui-monospace, monospace;
          padding: 3px 9px;
          border-radius: 6px;
          background: var(--clr-accent-glow);
          color: var(--clr-accent);
          border: 1px solid var(--clr-border);
          white-space: nowrap;
        }

        .dark .wh-type-badge {
          background: rgba(99,102,241,0.15);
          border-color: rgba(99,102,241,0.3);
          color: #a5b4fc;
        }

        /* Price */
        .wh-price {
          font-family: ui-monospace, monospace;
          font-weight: 700;
          font-size: 0.8125rem;
          color: var(--clr-text-primary);
        }

        /* Stock chips */
        .wh-stock-chip {
          display: inline-block;
          font-size: 0.6875rem;
          font-weight: 600;
          padding: 3px 9px;
          border-radius: 99px;
          white-space: nowrap;
        }

        .wh-stock-ok {
          background: rgba(22,163,74,0.1);
          color: #15803d;
          border: 1px solid rgba(22,163,74,0.2);
        }
        .dark .wh-stock-ok { background: rgba(34,197,94,0.1); color: #4ade80; border-color: rgba(34,197,94,0.2); }

        .wh-stock-low {
          background: rgba(245,158,11,0.1);
          color: #b45309;
          border: 1px solid rgba(245,158,11,0.2);
        }
        .dark .wh-stock-low { background: rgba(245,158,11,0.1); color: #fbbf24; border-color: rgba(245,158,11,0.2); }

        .wh-stock-out {
          background: rgba(220,38,38,0.08);
          color: #b91c1c;
          border: 1px solid rgba(220,38,38,0.2);
        }
        .dark .wh-stock-out { background: rgba(239,68,68,0.1); color: #f87171; border-color: rgba(239,68,68,0.2); }

        /* View button */
        .wh-view-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 7px;
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          color: var(--clr-text-secondary);
          text-decoration: none;
          transition: all 150ms ease;
          white-space: nowrap;
        }
        .wh-view-btn:hover {
          background: var(--clr-accent);
          border-color: var(--clr-accent);
          color: #fff;
        }

        /* Table footer */
        .wh-table-footer {
          padding: 0.625rem 1rem;
          border-top: 1px solid var(--clr-border);
          font-size: 0.75rem;
          color: var(--clr-text-muted);
          background: var(--clr-bg-elevated);
        }

        /* Empty / loading state */
        .wh-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          padding: 4rem 2rem;
          color: var(--clr-text-muted);
          font-size: 0.875rem;
          text-align: center;
        }

        .wh-state-icon { opacity: 0.35; }
        .wh-state-text { color: var(--clr-text-secondary); }

        /* ─────────────────────────────────────────────
           MODAL
        ───────────────────────────────────────────── */
        .wh-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 50;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0,0,0,0.5);
          backdrop-filter: blur(4px);
          padding: 1rem;
          animation: wh-fade 180ms ease;
        }

        @keyframes wh-fade {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        .wh-modal {
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          border-radius: 18px;
          width: 100%;
          max-width: 500px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0,0,0,0.2);
          animation: wh-slide 200ms ease;
        }

        @keyframes wh-slide {
          from { transform: translateY(14px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }

        .wh-modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid var(--clr-border);
          position: sticky;
          top: 0;
          background: var(--clr-bg-card);
          z-index: 1;
        }

        .wh-modal-title {
          font-size: 1rem;
          font-weight: 700;
          color: var(--clr-text-primary);
        }

        .wh-modal-close {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--clr-text-muted);
          display: flex;
          align-items: center;
          padding: 4px;
          border-radius: 6px;
          transition: color 150ms;
          outline: none;
        }
        .wh-modal-close:hover { color: var(--clr-text-primary); }

        .wh-modal-body {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        /* Two-column row */
        .wh-form-row {
          display: flex;
          gap: 0.875rem;
          flex-wrap: wrap;
        }
        .wh-form-row > .form-group {
          min-width: 120px;
        }

        /* Piece type toggle */
        .wh-piece-toggle {
          display: flex;
          gap: 6px;
        }

        .wh-piece-btn {
          flex: 1;
          height: 38px;
          border: 1px solid var(--clr-border);
          border-radius: 8px;
          background: var(--clr-bg-elevated);
          color: var(--clr-text-secondary);
          font-size: 0.8125rem;
          font-weight: 700;
          font-family: inherit;
          cursor: pointer;
          transition: all 150ms ease;
        }
        .wh-piece-btn:hover { border-color: var(--clr-border-hover); color: var(--clr-text-primary); }
        .wh-piece-btn--active {
          background: var(--clr-accent);
          border-color: var(--clr-accent);
          color: #fff;
        }

        /* Price prefix input */
        .wh-price-input-wrap {
          display: flex;
          align-items: center;
          background: var(--clr-bg-base);
          border: 1.5px solid var(--clr-border);
          border-radius: 10px;
          overflow: hidden;
          transition: border-color 150ms, box-shadow 150ms;
        }
        .wh-price-input-wrap:focus-within {
          border-color: var(--clr-accent);
          box-shadow: 0 0 0 2px var(--clr-accent-glow);
        }

        .wh-price-prefix {
          padding: 0 0.625rem;
          font-size: 0.875rem;
          font-weight: 700;
          color: var(--clr-text-muted);
          background: var(--clr-bg-elevated);
          border-right: 1px solid var(--clr-border);
          height: 100%;
          display: flex;
          align-items: center;
          user-select: none;
        }

        .wh-price-input {
          border: none !important;
          border-radius: 0 !important;
          background: transparent !important;
          box-shadow: none !important;
          flex: 1;
          min-width: 0;
        }
        .wh-price-input:focus {
          outline: none;
          border: none !important;
          box-shadow: none !important;
        }

        /* Modal action row */
        .wh-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 0.75rem;
          padding-top: 0.25rem;
          flex-wrap: wrap;
        }

        .wh-modal-actions .btn {
          min-width: 110px;
          justify-content: center;
        }

        /* Inline spinner */
        .wh-spin {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: #fff;
          border-radius: 50%;
          display: inline-block;
          animation: spin 0.65s linear infinite;
          flex-shrink: 0;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        /* ─────────────────────────────────────────────
           RESPONSIVE
        ───────────────────────────────────────────── */
        @media (max-width: 768px) {
          .wh-toolbar { gap: 0.5rem; }
          .wh-search-wrap { min-width: 0; width: 100%; }
          .wh-filter-group { flex-wrap: wrap; }
          .wh-toolbar-spacer { display: none; }
          .wh-add-btn { width: 100%; justify-content: center; }
          .wh-count-badge { min-width: 72px; }
          .wh-count-number { font-size: 1.375rem; }
        }

        @media (max-width: 480px) {
          .wh-header { flex-direction: column; align-items: flex-start; }
          .wh-count-badge { align-self: flex-start; flex-direction: row; gap: 0.5rem; padding: 0.5rem 0.875rem; }
          .wh-count-label { margin-top: 0; }
          .wh-modal-body { padding: 1.25rem 1rem; }
          .wh-form-row { flex-direction: column; gap: 1rem; }
          .wh-modal-actions { flex-direction: column-reverse; }
          .wh-modal-actions .btn { width: 100%; }
          .wh-piece-btn { font-size: 0.75rem; }
        }
      `}</style>
    </div>
  );
}
