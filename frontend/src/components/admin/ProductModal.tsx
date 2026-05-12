'use client';

import { useState, useEffect } from 'react';
import { X, Upload, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: any;
  onSuccess: () => void;
}

interface Category {
  _id: string;
  name: string;
  slug: string;
  displayOrder: number;
}

const ProductModal = ({ isOpen, onClose, product, onSuccess }: ProductModalProps) => {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    brand: '',
    fragranceType: '',
    gender: '',
    size: '',
    stock: '',
    images: [] as string[],
    isFeatured: false,
    isBestSeller: false,
    tags: [] as string[],
    variants: [] as Array<{
      size: string;
      price: string;
      stock: string;
      sku: string;
    }>
  });
  const [newTag, setNewTag] = useState('');
  const [newVariant, setNewVariant] = useState({
    size: '',
    price: '',
    stock: '',
    sku: ''
  });

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
      if (product) {
        setFormData({
          name: product.name || '',
          description: product.description || '',
          price: product.price || '',
          category: product.category?._id || '',
          brand: product.brand || '',
          fragranceType: product.fragranceType || '',
          gender: product.gender || '',
          size: product.size || '',
          stock: product.stock || '',
          images: product.images || [],
          isFeatured: product.isFeatured || false,
          isBestSeller: product.isBestSeller || false,
          tags: product.tags || [],
          variants: product.variants || []
        });
      } else {
        resetForm();
      }
    }
  }, [isOpen, product]);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch categories');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      brand: '',
      fragranceType: '',
      gender: '',
      size: '',
      stock: '',
      images: [],
      isFeatured: false,
      isBestSeller: false,
      tags: [],
      variants: []
    });
    setNewTag('');
    setNewVariant({ size: '', price: '', stock: '', sku: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        variants: formData.variants.map(v => ({
          ...v,
          price: parseFloat(v.price),
          stock: parseInt(v.stock)
        }))
      };

      if (product) {
        await api.put(`/products/${product._id}`, payload);
        toast.success('Product updated successfully');
      } else {
        await api.post('/products', payload);
        toast.success('Product created successfully');
      }

      onSuccess();
      onClose();
      resetForm();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const uploadPromises = Array.from(files).map(async (file) => {
      const formData = new FormData();
      formData.append('image', file);

      try {
        const response = await api.post('/upload', formData);
        return response.data.url;
      } catch (error) {
        toast.error('Failed to upload image');
        return null;
      }
    });

    const uploadedImages = await Promise.all(uploadPromises);
    const validImages = uploadedImages.filter(Boolean) as string[];
    
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...validImages]
    }));
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  const addVariant = () => {
    if (newVariant.size && newVariant.price && newVariant.stock) {
      setFormData(prev => ({
        ...prev,
        variants: [...prev.variants, { ...newVariant }]
      }));
      setNewVariant({ size: '', price: '', stock: '', sku: '' });
    }
  };

  const removeVariant = (index: number) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index)
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-gray-900 rounded-lg w-full max-w-4xl mx-4 my-8">
        <div className="flex justify-between items-center p-6 border-b border-gray-800">
          <h2 className="text-2xl font-bold text-white">
            {product ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Price *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.price}
                onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Category *
              </label>
              <select
                required
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-gold focus:outline-none"
              >
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Brand
              </label>
              <input
                type="text"
                value={formData.brand}
                onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
                className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Fragrance Type
              </label>
              <select
                value={formData.fragranceType}
                onChange={(e) => setFormData(prev => ({ ...prev, fragranceType: e.target.value }))}
                className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-gold focus:outline-none"
              >
                <option value="">Select Type</option>
                <option value="floral">Floral</option>
                <option value="woody">Woody</option>
                <option value="citrus">Citrus</option>
                <option value="oriental">Oriental</option>
                <option value="fresh">Fresh</option>
                <option value="spicy">Spicy</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Gender
              </label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value }))}
                className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-gold focus:outline-none"
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="unisex">Unisex</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Size
              </label>
              <input
                type="text"
                value={formData.size}
                onChange={(e) => setFormData(prev => ({ ...prev, size: e.target.value }))}
                className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-gold focus:outline-none"
                placeholder="e.g., 50ml, 100ml"
              />
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Stock *
              </label>
              <input
                type="number"
                required
                value={formData.stock}
                onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
              className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-gold focus:outline-none"
            />
          </div>

          {/* Images */}
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Images
            </label>
            <div className="space-y-4">
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-800 hover:bg-gray-700">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-4 text-gray-400" />
                    <p className="mb-2 text-sm text-gray-400">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-400">PNG, JPG, GIF up to 10MB</p>
                  </div>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {formData.images.length > 0 && (
                <div className="grid grid-cols-4 gap-4">
                  {formData.images.map((image, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={image}
                        alt={`Product ${index + 1}`}
                        className="w-full h-24 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Tags
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                className="flex-1 bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-gold focus:outline-none"
                placeholder="Add a tag"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-4 py-2 bg-gold text-black rounded hover:bg-yellow-500"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gray-700 text-white rounded-full text-sm flex items-center gap-2"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Variants */}
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Variants
            </label>
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-2">
                <input
                  type="text"
                  value={newVariant.size}
                  onChange={(e) => setNewVariant(prev => ({ ...prev, size: e.target.value }))}
                  className="bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-gold focus:outline-none"
                  placeholder="Size"
                />
                <input
                  type="number"
                  step="0.01"
                  value={newVariant.price}
                  onChange={(e) => setNewVariant(prev => ({ ...prev, price: e.target.value }))}
                  className="bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-gold focus:outline-none"
                  placeholder="Price"
                />
                <input
                  type="number"
                  value={newVariant.stock}
                  onChange={(e) => setNewVariant(prev => ({ ...prev, stock: e.target.value }))}
                  className="bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-gold focus:outline-none"
                  placeholder="Stock"
                />
                <button
                  type="button"
                  onClick={addVariant}
                  className="px-4 py-2 bg-gold text-black rounded hover:bg-yellow-500"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {formData.variants.length > 0 && (
                <div className="space-y-2">
                  {formData.variants.map((variant, index) => (
                    <div key={index} className="flex items-center gap-2 bg-gray-800 p-2 rounded">
                      <span className="text-white flex-1">{variant.size}</span>
                      <span className="text-gray-300">${variant.price}</span>
                      <span className="text-gray-300">Stock: {variant.stock}</span>
                      <button
                        type="button"
                        onClick={() => removeVariant(index)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Featured Options */}
          <div className="flex gap-4">
            <label className="flex items-center text-white">
              <input
                type="checkbox"
                checked={formData.isFeatured}
                onChange={(e) => setFormData(prev => ({ ...prev, isFeatured: e.target.checked }))}
                className="mr-2"
              />
              Featured Product
            </label>
            <label className="flex items-center text-white">
              <input
                type="checkbox"
                checked={formData.isBestSeller}
                onChange={(e) => setFormData(prev => ({ ...prev, isBestSeller: e.target.checked }))}
                className="mr-2"
              />
              Best Seller
            </label>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-gold text-black rounded hover:bg-yellow-500 disabled:opacity-50"
            >
              {loading ? 'Saving...' : (product ? 'Update Product' : 'Create Product')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductModal;
