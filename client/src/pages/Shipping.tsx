import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState, useAppDispatch } from '@/features/store';
import { saveShippingAddress } from '@/features/cart/cartSlice';
import { fetchAddresses } from '@/features/address/addressSlice';
import { useToast } from "@/hooks/use-toast";
import { IAddress } from '@/types';
import { cn } from '@/lib/utils';

// UI Imports
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';
import AddressForm from '@/components/profile/AddressForm';

const Shipping = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { toast } = useToast();

    const { addresses, status } = useSelector((state: RootState) => state.addresses);
    const [selectedAddress, setSelectedAddress] = useState<IAddress | null>(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    
    useEffect(() => {
        dispatch(fetchAddresses());
    }, [dispatch]);

    // An effect to automatically show the form if the user has no addresses after the fetch completes.
    useEffect(() => {
        if (status === 'succeeded' && addresses.length === 0) {
            setIsFormOpen(true);
        }
    }, [status, addresses]);
    

    const handleContinueToPayment = () => {
        if (!selectedAddress) {
            toast({ variant: 'destructive', title: 'Please select an address' });
            return;
        }
        dispatch(saveShippingAddress(selectedAddress));
        navigate('/payment');
    };

    const handleFormSuccess = (newAddress: IAddress) => {
        setSelectedAddress(newAddress);
        setIsFormOpen(false);
    }
    
    // The main loading state is for fetching the list of addresses
    if (status === 'loading' && addresses.length === 0) {
        return <div className="flex justify-center items-center h-[60vh]"><Loader2 className="h-16 w-16 animate-spin" /></div>
    }

    return (
        <div className="container max-w-4xl mx-auto py-12">
            <Card>
                <CardHeader>
                    <CardTitle className="text-3xl">Select a Shipping Address</CardTitle>
                    <CardDescription>Choose from your saved addresses or add a new one for this order.</CardDescription>
                </CardHeader>
                <CardContent>
                    {addresses.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            {addresses.map(addr => (
                                <div
                                    key={addr._id}
                                    className={cn('p-4 border rounded-lg cursor-pointer transition-all', selectedAddress?._id === addr._id ? 'ring-2 ring-pink-500 bg-pink-50/50' : 'bg-background hover:bg-slate-50')}
                                    onClick={() => setSelectedAddress(addr)}
                                >
                                    <p className="font-semibold">{addr.addressLine1}</p>
                                    <p className="text-sm text-muted-foreground">{addr.city}, {addr.state} {addr.postalCode}</p>
                                    <p className="text-sm text-muted-foreground">Phone: {addr.phone}</p>
                                </div>
                            ))}
                        </div>
                    )}
                    
                    <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t">
                        <Button className="w-full sm:w-auto" onClick={handleContinueToPayment} disabled={!selectedAddress}>
                            Use this Address & Continue
                        </Button>
                        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                           <DialogTrigger asChild>
                             <Button variant="secondary" className="w-full sm:w-auto">Add a New Address</Button>
                           </DialogTrigger>
                           <DialogContent>
                                <DialogHeader><DialogTitle>Add a New Delivery Address</DialogTitle></DialogHeader>
                                <AddressForm
                                    onSuccess={handleFormSuccess}
                                    onCancel={() => setIsFormOpen(false)}
                                />
                           </DialogContent>
                        </Dialog>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
export default Shipping;