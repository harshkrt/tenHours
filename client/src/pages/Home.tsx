import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Star, ChevronRight, Loader2 } from "lucide-react";
import { IProduct } from "@/types";
import ProductCard from "@/components/shared/ProductCard";

import API from "@/api/axiosConfig";
import { getErrorMessage } from "@/lib/utils";

const Home = () => {
  const [product, setProduct] = useState<IProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const testimonials = [
    {
      name: "Silpi Sharma",
      text: "These pads have changed my period experience. So comfortable and reliable!",
      rating: 5,
    },
    {
      name: "Neha Kumari",
      text: "I love that they're organic and eco-friendly. Perfect for sensitive skin.",
      rating: 5,
    },
    {
      name: "Vidya Tiwari",
      text: "Really great pads. No leaks, super comfortable, and great value for money.",
      rating: 5,
    },
  ];

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      setLoading(true);
      setError(null);

      try {
        const { data } = await API.get<IProduct[]>("/products");
        if (data && data.length > 0) {
          setProduct(data[0]);
        }
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  return (
    <>
      <div className="min-h-screen">
        <section className="relative overflow-hidden py-20 lg:py-32">
          <div className="absolute inset-0 bg-gradient-to-br from-pink-100/30 to-rose-100/40 transform -skew-y-3"></div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="text-center md:text-left">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                  Comfort & Care,
                  <span className="block bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                    Redefined
                  </span>
                </h1>
                <p className="text-xl text-gray-600 mb-8 max-w-xl mx-auto md:mx-0">
                  Experience the ultimate in feminine care with our premium
                  collection of organic, ultra-comfortable sanitary pads.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                  <Button
                    asChild
                    size="lg"
                    className="bg-gradient-to-r from-pink-500 to-rose-400 hover:from-pink-600 hover:to-rose-500 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
                  >
                    <Link to="/buy">
                      Shop Now
                      <ChevronRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="border-pink-300 text-pink-600 hover:bg-pink-50 hover:border-pink-400"
                  >
                    <Link to="/about">Learn More</Link>
                  </Button>
                </div>
              </div>

              <div className="hidden relative md:flex justify-center items-center">
                <div className="w-full max-w-lg p-4 bg-white/50 backdrop-blur-md rounded-3xl shadow-2xl transform rotate-3 hover:rotate-1 transition-transform duration-500">
                  <img
                    src="https://images.unsplash.com/photo-1712648266611-6f5168c7a077?q=80&w=2273&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                    alt="Comfortable and gentle sanitary pads"
                    className="rounded-2xl w-full h-auto object-cover"
                  />
                </div>
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-pink-200/50 rounded-full filter blur-xl opacity-70 animate-blob"></div>
                <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-rose-200/50 rounded-full filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="products"
          className="py-20 bg-gradient-to-br from-pink-50 to-rose-50"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Meet Our Product
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                A curated selection of our most-loved products.
              </p>
            </div>

            {loading ? (
              <div className="flex justify-center items-center h-48">
                <Loader2 className="h-12 w-12 animate-spin text-pink-500" />
              </div>
            ) : error ? (
              <div className="text-center text-red-500 bg-red-100 p-4 rounded-lg">
                {error}
              </div>
            ) : product ? (
              <div className="flex justify-center">
                <div className="w-full max-w-sm">
                  <ProductCard product={product} />
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500">
                <p>Our featured product is not available at the moment.</p>
              </div>
            )}
          </div>
        </section>

        <section id="about" className="py-20 bg-white"></section>

        <section className="py-20 bg-gradient-to-br from-pink-50 to-rose-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                What Our Customers Say
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Hear from our happy customers about their experience with our
                products.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <Card key={index} className="border-0 shadow-lg bg-white">
                  <CardHeader>
                    <div className="flex items-center mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star
                          key={i}
                          className="h-5 w-5 text-yellow-400 fill-current"
                        />
                      ))}
                    </div>
                    <CardTitle className="text-lg">
                      {testimonial.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 italic">"{testimonial.text}"</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default Home;
