import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ProductModal } from './ProductModal';

const ProductCard = ({ product, onViewDetails, onToggleFavorite, isFavorite }) => {
  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    onToggleFavorite(product.id);
  };

  return (
    <div
      className='group relative bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col border border-gray-100'
      onClick={() => onViewDetails(product)}
    >
      <div className='absolute top-3 right-3 z-10'>
        <button
          onClick={handleFavoriteClick}
          className='p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:scale-110 transition-transform duration-200'
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <svg
            xmlns='http://www.w3.org/2000/svg'
            className={`h-6 w-6 ${isFavorite ? 'text-red-500 fill-current' : 'text-gray-400 hover:text-red-400'
              }`}
            viewBox='0 0 20 20'
            fill='currentColor'
          >
            <path
              fillRule='evenodd'
              d='M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z'
              clipRule='evenodd'
            />
          </svg>
        </button>
      </div>

      <div className='relative h-56 bg-gray-50 flex items-center justify-center p-6'>
        <img
          className='max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105'
          src={product.image}
          alt={product.title}
          loading='lazy'
        />
      </div>

      <div className='p-5 flex flex-col flex-grow'>
        <div className='flex-grow'>
          <span className='inline-block px-3 py-1 text-xs font-semibold text-blue-600 bg-blue-50 rounded-full mb-2'>
            {product.category}
          </span>
          <h3 className='font-bold text-gray-900 text-lg mb-2 line-clamp-2 leading-tight'>
            {product.title}
          </h3>
        </div>
        <div className='mt-4 flex items-center justify-between'>
          <div>
            <p className='text-xl font-bold text-gray-900'>${product.price}</p>
          </div>
          <button className='px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200'>
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

export const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [favorites, setFavorites] = useState(new Set());
  const [sortOrder, setSortOrder] = useState('default');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get('https://fakestoreapi.com/products');
        setProducts(response.data);
      } catch (err) {
        setError('Failed to fetch products. Please try again later.');
        console.error('Error fetching products:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    let result = [...products];

    if (search) {
      const term = search.toLowerCase();
      result = result.filter(
        (product) =>
          product.title.toLowerCase().includes(term) ||
          product.description.toLowerCase().includes(term) ||
          product.category.toLowerCase().includes(term),
      );
    }

    if (sortOrder === 'price_asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOrder === 'price_desc') {
      result.sort((a, b) => b.price - a.price);
    }

    setFilteredProducts(result);
  }, [search, products, sortOrder]);

  const handleViewDetails = (product) => {
    setSelectedProduct(product);
  };

  const handleCloseModal = () => {
    setSelectedProduct(null);
  };

  const toggleFavorite = (productId) => {
    setFavorites((prevFavorites) => {
      const newFavorites = new Set(prevFavorites);
      newFavorites.has(productId) ? newFavorites.delete(productId) : newFavorites.add(productId);
      return new Set(newFavorites);
    });
  };

  if (isLoading) {
    return (
      <div className='min-h-screen bg-gradient-to-br from-blue-50 to-white flex flex-col items-center justify-center p-6'>
        <div className='relative'>
          <div className='w-16 h-16 border-4 border-blue-100 border-t-blue-500 rounded-full animate-spin'></div>
          <div className='absolute inset-0 flex items-center justify-center'>
            <div className='w-8 h-8 bg-blue-500 rounded-full animate-pulse'></div>
          </div>
        </div>
        <h2 className='mt-6 text-2xl font-bold text-gray-800'>Loading Products</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className='text-center py-10'>
        <p className='text-red-500 text-lg'>{error}</p>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 py-8'>
      <h1 className='text-3xl font-bold text-center mb-2'>Our Products</h1>
      <div className='max-w-2xl mx-auto mb-8 space-y-4'>
        <input
          type='text'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder='Search products...'
          className='w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
        />
        <div className='flex space-x-4'>
          <span className='text-gray-700'>Sort by:</span>
          <button
            onClick={() => setSortOrder('default')}
            className={`px-3 py-1 rounded ${sortOrder === 'default' ? 'bg-blue-500 text-white' : 'bg-gray-200'
              }`}
          >
            Default
          </button>
          <button
            onClick={() => setSortOrder('price_asc')}
            className={`px-3 py-1 rounded ${sortOrder === 'price_asc' ? 'bg-blue-500 text-white' : 'bg-gray-200'
              }`}
          >
            Price: Low to High
          </button>
          <button
            onClick={() => setSortOrder('price_desc')}
            className={`px-3 py-1 rounded ${sortOrder === 'price_desc' ? 'bg-blue-500 text-white' : 'bg-gray-200'
              }`}
          >
            Price: High to Low
          </button>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className='text-center py-10'>
          <p className='text-gray-600 text-lg'>No products found matching "{search}"</p>
          <button
            onClick={() => setSearch('')}
            className='mt-4 text-blue-500 hover:text-blue-700 font-medium'
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'>
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewDetails={handleViewDetails}
              onToggleFavorite={toggleFavorite}
              isFavorite={favorites.has(product.id)}
            />
          ))}
        </div>
      )}

      {selectedProduct && <ProductModal product={selectedProduct} onClose={handleCloseModal} />}
    </div>
  );
};
