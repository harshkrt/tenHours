import { useState, useEffect } from 'react';
import ProductCard from '@/components/shared/ProductCard';
import API from '@/api/axiosConfig';
// import { IProduct } from '../../../../server/src/models/product.model';
import { Loader2 } from 'lucide-react';

// For simplicity, let's redefine the interface here
interface Product {
  _id: string;
  name: string;
  description: string;
  images: string[];
  retailPrice: number;
  wholesalePrice: number;
  rating: number;
  numReviews: number;
  countInStock: number;
}


const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await API.get('/products');
        setProducts(data);
      } catch (error) {
        console.error("Failed to fetch products", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-16 w-16 animate-spin text-pink-500" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Our Premium Collection
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Choose the best care for yourself. Available for retail customers and wholesale partners.
        </p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map(product => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default Products;