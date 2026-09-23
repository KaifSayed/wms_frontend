'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useGetProducts, Product, useCreateProduct } from '../../../hooks/useProducts';
import { useGetStock } from '../../../hooks/useWarehouseStock';
import ProductCard from '../../../components/warehouse/ProductCard';

const CATEGORIES = ['All', 'Suit', 'Kurti', 'Lehenga', 'Saree'];
const SEASONS = ['All', 'Summer', 'Festive', 'All-season', 'Winter'];

export default function ProductsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSeason, setSelectedSeason] = useState('All');
  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New product form state
  const [newProduct, setNewProduct] = useState({
    name: '',
    nameHi: '',
    category: 'Suit',
    pieceType: '3-piece' as '1-piece' | '2-piece' | '3-piece',
    piecesPerSet: 3,
    pieceBreakdownStr: 'Top, Bottom, Dupatta',
    wholesalePrice: 850,
    retailPrice: 1250,
    color: '',
    size: 'Free Size',
    season: 'Festive',
    description: '',
  });

  const { data: products = [], isLoading } = useGetProducts({
    category: selectedCategory === 'All' ? undefined : selectedCategory,
    season: selectedSeason === 'All' ? undefined : selectedSeason,
    search: search || undefined,
  });

  const { data: stockItems = [] } = useGetStock();
  const createProductMutation = useCreateProduct();

  // Create stock lookup map
  const stockMap = React.useMemo(() => {
    const map: Record<string, number> = {};
    stockItems.forEach((item) => {
      const prodId = typeof item.product === 'object' ? item.product._id : item.product;
      map[prodId] = item.currentStock;
    });
    return map;
  }, [stockItems]);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const breakdown = newProduct.pieceBreakdownStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    await createProductMutation.mutateAsync({
      ...newProduct,
      pieceBreakdown: breakdown,
      piecesPerSet: Number(newProduct.piecesPerSet),
      wholesalePrice: Number(newProduct.wholesalePrice),
      retailPrice: Number(newProduct.retailPrice),
      isActive: true,
    });

    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Dress Products Catalogue</h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse dress designs, bundle set specifications, and wholesale pricing.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/warehouse/stock"
            className="px-3.5 py-2 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
          >
            📦 Stock Overview
          </Link>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-600/30 transition-all"
          >
            + Add New Product
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 flex flex-wrap items-center gap-4">
        {/* Search */}
        <div className="flex-1 min-w-[220px]">
          <input
            type="text"
            placeholder="Search by dress name, code, or color..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Season Filter */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span>Season:</span>
          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white focus:outline-none"
          >
            {SEASONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {isLoading ? (
        <div className="py-20 text-center text-slate-500 text-sm">Loading product catalogue...</div>
      ) : products.length === 0 ? (
        <div className="bg-slate-900/40 rounded-2xl p-12 text-center border border-slate-800">
          <p className="text-slate-400 text-sm">No dress styles found matching the criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              stock={stockMap[product._id] ?? 100}
            />
          ))}
        </div>
      )}

      {/* Add Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">Add New Dress Product</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Product Name (EN) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Chanderi Silk Kurti"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Product Name (Hindi)</label>
                  <input
                    type="text"
                    placeholder="उदा. चंदेरी सिल्क कुर्ती"
                    value={newProduct.nameHi}
                    onChange={(e) => setNewProduct({ ...newProduct, nameHi: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Category *</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                  >
                    <option value="Suit">Suit</option>
                    <option value="Kurti">Kurti</option>
                    <option value="Lehenga">Lehenga</option>
                    <option value="Saree">Saree</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Piece Type *</label>
                  <select
                    value={newProduct.pieceType}
                    onChange={(e) => {
                      const type = e.target.value as '1-piece' | '2-piece' | '3-piece';
                      const count = type === '1-piece' ? 1 : type === '2-piece' ? 2 : 3;
                      setNewProduct({ ...newProduct, pieceType: type, piecesPerSet: count });
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                  >
                    <option value="1-piece">1-Piece (Single)</option>
                    <option value="2-piece">2-Piece (Top + Bottom)</option>
                    <option value="3-piece">3-Piece (Top + Bottom + Dupatta)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Piece Breakdown (Comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Top, Bottom, Dupatta"
                  value={newProduct.pieceBreakdownStr}
                  onChange={(e) => setNewProduct({ ...newProduct, pieceBreakdownStr: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Wholesale Price / Set (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newProduct.wholesalePrice}
                    onChange={(e) => setNewProduct({ ...newProduct, wholesalePrice: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Retail MRP / Set (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newProduct.retailPrice}
                    onChange={(e) => setNewProduct({ ...newProduct, retailPrice: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Color</label>
                  <input
                    type="text"
                    placeholder="e.g. Teal Blue"
                    value={newProduct.color}
                    onChange={(e) => setNewProduct({ ...newProduct, color: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Size</label>
                  <input
                    type="text"
                    value={newProduct.size}
                    onChange={(e) => setNewProduct({ ...newProduct, size: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Season</label>
                  <select
                    value={newProduct.season}
                    onChange={(e) => setNewProduct({ ...newProduct, season: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                  >
                    <option value="Festive">Festive</option>
                    <option value="Summer">Summer</option>
                    <option value="Winter">Winter</option>
                    <option value="All-season">All-season</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  placeholder="Design details, fabric notes, work type..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createProductMutation.isPending}
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg transition-all"
                >
                  {createProductMutation.isPending ? 'Saving...' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
