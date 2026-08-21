import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Leaf, Heart, Users, ChevronRight } from "lucide-react";

const About = () => {
  const values = [
    {
      icon: Heart,
      title: "Uncompromising Comfort",
      description: "We believe feminine care should never be a compromise. Our products are designed for maximum comfort, allowing you to live without limits.",
    },
    {
      icon: Leaf,
      title: "Sustainability at our Core",
      description: "We are committed to the planet. From our 100% organic cotton to our biodegradable packaging, every choice is made with the earth in mind.",
    },
    {
      icon: Users,
      title: "Community & Empowerment",
      description: "BloomCare is more than a brand; it's a community. We support and uplift women through education, advocacy, and social initiatives.",
    },
  ];

  return (
    <>
      {/* Hero Section */}
      <section className="bg-white py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-lg font-semibold text-pink-600">Our Story</p>
          <h1 className="mt-2 text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900">
            Crafted with Care, For You.
          </h1>
          <p className="mt-6 max-w-3xl mx-auto text-xl text-gray-600">
            TenHours was born from a simple yet powerful idea: that every woman deserves access to premium, healthy, and comfortable feminine care.
          </p>
        </div>
      </section>

      {/* Founder Story Section */}
      <section className="py-20 bg-gradient-to-br from-pink-50 to-rose-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-12 items-center">
            <div className="mb-12 lg:mb-0">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                A Mission of Empowerment
              </h2>
              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                Our journey began when our founder, Sarah, realized the products available on the market were filled with harsh chemicals and uncomfortable materials. She envisioned something better.
              </p>
              <p className="text-lg text-gray-600 leading-relaxed">
                She spent two years working with gynecologists, textile experts, and environmental scientists to create a line of sanitary pads that were not only incredibly effective and comfortable but also kind to the body and the planet. BloomCare is the result of that passion.
              </p>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-pink-200 to-rose-200 rounded-3xl p-8 shadow-2xl transform -rotate-2 hover:rotate-0 transition-transform duration-500">
                <img
                  src="https://res.cloudinary.com/dp3vqucsa/image/upload/v1786111265/pexels-equalstock-31030910_l8iztm.jpg"
                  alt="A woman working with passion"
                  className="rounded-2xl w-full h-auto shadow-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Our Values Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Core Values
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              These principles guide every decision we make.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 bg-gradient-to-br from-white to-pink-50/30 text-center">
                <CardHeader>
                  <div className="bg-gradient-to-r from-pink-500 to-rose-400 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <value.icon className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-gray-900">{value.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">
                    {value.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

       {/* CTA Section */}
       <section className="py-20 bg-gradient-to-br from-pink-50 to-rose-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
            Experience the TenHours Difference
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join millions of women who have chosen a healthier, more comfortable period.
          </p>
          <Button asChild size="lg" className="bg-gradient-to-r from-pink-500 to-rose-400 text-white shadow-xl hover:scale-105 transition-transform">
             <Link to="/buy">
                Shop Our Collection <ChevronRight className="ml-2 h-5 w-5"/>
             </Link>
          </Button>
        </div>
      </section>
    </>
  );
};

export default About;