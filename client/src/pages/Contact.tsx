import { Mail, Phone, MapPin, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const Contact = () => {
    const contactDetails = {
        email: "anjanraj814102@gmail.com",
        phone: "+916206540205",
        whatsapp: "+916206540205",
        address: "Dumka, Jharkhand, India"
    };

    return (
        <>
            {/* Header Section */}
            <section className="bg-white py-20 lg:py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <p className="text-lg font-semibold text-pink-600">We're here for you</p>
                    <h1 className="mt-2 text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900">
                        Get In Touch
                    </h1>
                    <p className="mt-6 max-w-3xl mx-auto text-xl text-gray-600">
                        Whether you have a question, a comment, or a partnership inquiry, our team is ready to assist you.
                    </p>
                </div>
            </section>
            
            {/* --- NEW Contact Actions Section --- */}
            <section className="py-20 bg-gradient-to-br from-pink-50 to-rose-50">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Card className="w-full shadow-2xl bg-white/70 backdrop-blur-sm border-pink-100">
                        <CardHeader className="text-center">
                            <CardTitle className="text-3xl">Contact Us Directly</CardTitle>
                            <CardDescription>Choose your preferred way to connect with our team.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* --- Email Action --- */}
                            <div className="flex flex-col sm:flex-row items-center gap-4 border p-4 rounded-lg">
                                <div className="bg-pink-100 p-3 rounded-full flex-shrink-0">
                                    <Mail className="h-6 w-6 text-pink-600" />
                                </div>
                                <div className="flex-grow text-center sm:text-left">
                                    <h3 className="font-semibold">Email Us</h3>
                                    <p className="text-muted-foreground">{contactDetails.email}</p>
                                </div>
                                <a href={`mailto:${contactDetails.email}`} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
                                    <Button className="w-full">Draft an Email</Button>
                                </a>
                            </div>

                            {/* --- WhatsApp Action --- */}
                             <div className="flex flex-col sm:flex-row items-center gap-4 border p-4 rounded-lg">
                                <div className="bg-green-100 p-3 rounded-full flex-shrink-0">
                                    <MessageCircle className="h-6 w-6 text-green-700" />
                                </div>
                                <div className="flex-grow text-center sm:text-left">
                                    <h3 className="font-semibold">Chat on WhatsApp</h3>
                                    <p className="text-muted-foreground">{contactDetails.whatsapp}</p>
                                </div>
                                <a href={`https://wa.me/${contactDetails.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
                                    <Button className="w-full bg-green-600 hover:bg-green-700">Start Chat</Button>
                                </a>
                            </div>
                            
                            {/* --- Call Action --- */}
                             <div className="flex flex-col sm:flex-row items-center gap-4 border p-4 rounded-lg">
                                <div className="bg-blue-100 p-3 rounded-full flex-shrink-0">
                                    <Phone className="h-6 w-6 text-blue-600" />
                                </div>
                                <div className="flex-grow text-center sm:text-left">
                                    <h3 className="font-semibold">Call Our Support</h3>
                                    <p className="text-muted-foreground">Mon-Fri, 9am - 6pm EST</p>
                                </div>
                                <a href={`tel:${contactDetails.phone}`} className="w-full sm:w-auto">
                                    <Button className="w-full bg-blue-600 hover:bg-blue-700">Call Now</Button>
                                </a>
                            </div>
                            
                            <Separator className="my-8" />
                            
                            {/* --- Office Address --- */}
                            <div className="flex items-start gap-4 text-center sm:text-left">
                                <div className="bg-slate-100 p-3 rounded-full flex-shrink-0 mt-1">
                                    <MapPin className="h-6 w-6 text-slate-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">Main Office</h3>
                                    <p className="text-muted-foreground">{contactDetails.address}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </section>
        </>
    );
};

export default Contact;