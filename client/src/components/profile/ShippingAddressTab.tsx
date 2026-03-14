import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState, useAppDispatch } from '@/features/store';
import { fetchAddresses, deleteAddress } from '@/features/address/addressSlice';
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from '@/lib/utils';
import { IAddress } from '@/types';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, Trash, Pencil, PlusCircle } from 'lucide-react';
import {
    AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import AddressForm from './AddressForm';

const ShippingAddressTab = () => {
    const dispatch = useAppDispatch();
    const { toast } = useToast();
    // const { addresses, status } = useSelector((state: RootState) => state.addresses);
    const addresses = useSelector((state: RootState) => state.addresses.addresses);
    const addressStatus = useSelector((state: RootState) => state.addresses.status);
    
    // UI State to manage the Add/Edit form dialog
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState<IAddress | null>(null);

    // const fetchUserAddresses = useCallback(() => {
        // Only fetch if addresses haven't been loaded yet or a refresh is needed.
    //     if (status === 'idle') {
    //         dispatch(fetchAddresses());
    //     }
    // }, [dispatch, status]);
    
    // useEffect(() => {
    //     fetchUserAddresses();
    // }, [fetchUserAddresses]);

    useEffect(() => {
        dispatch(fetchAddresses());
    }, [dispatch]);
    
    // if (addressStatus === 'loading') {
    //     return (
    //         <Card>
    //             <CardHeader>...</CardHeader>
    //             <CardContent>
    //                 <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin"/></div>
    //             </CardContent>
    //         </Card>
    //     );
    // }

    // if (addressStatus === 'succeeded') {
    //     return (
    //         <Card>
    //       <CardHeader>...</CardHeader>
    //       <CardContent>
    //         {addresses.length === 0 ? (
    //             <div className="text-center text-muted-foreground p-8 ...">
    //                 You have no saved addresses.
    //             </div>
    //         ) : (
    //             <div className="space-y-4">
    //               {addresses.map(addr => (
    //                   <div key={addr._id}> {/* Your address list item JSX */} </div>
    //               ))}
    //             </div>
    //         )}
    //       </CardContent>
    //       <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
    //           {/* ... Your Dialog with the AddressForm ... */}
    //       </Dialog>
    //     </Card>
    //     );
    // }

    // if(addressStatus === 'failed') {
    //     return <p className="text-destructive">Could not load addresses.</p>
    // }

    // --- Handlers for opening the form dialog ---
    const handleAddNew = () => {
        setSelectedAddress(null); // Clear selected address to indicate "add" mode
        setIsFormOpen(true);
    };

    const handleEdit = (address: IAddress) => {
        setSelectedAddress(address);
        setIsFormOpen(true);
    };
    
    const handleDelete = async (addressId: string) => {
        try {
            await dispatch(deleteAddress(addressId)).unwrap();
            toast({ title: "Success", description: "Address has been deleted." });
        } catch(error) {
            toast({ variant: 'destructive', title: 'Deletion Failed', description: getErrorMessage(error) });
        }
    };
    
    const handleFormSuccess = () => {
        setIsFormOpen(false);
    };

    return (
        <Card>
            <CardHeader className="flex flex-row justify-between items-center">
                <div>
                    <CardTitle>My Addresses</CardTitle>
                    <CardDescription>Manage your saved shipping addresses for faster checkout.</CardDescription>
                </div>
                <Button onClick={handleAddNew}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add New
                </Button>
            </CardHeader>
            <CardContent>
                {addressStatus === 'loading' && <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground"/></div>}
                
                {addressStatus === 'succeeded' && (
                    <div className="space-y-4">
                        {addresses.length === 0 ? (
                            <div className="text-center text-muted-foreground p-8 border-2 border-dashed rounded-lg">
                                You haven't saved any addresses yet.
                            </div>
                        ) : (
                            addresses.map(addr => (
                                <div key={addr._id} className="border p-4 rounded-lg flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                                   <div className="flex-grow">
                                       <p className="font-semibold">{addr.addressLine1}</p>
                                       <p className="text-sm text-muted-foreground">{addr.city}, {addr.state} - {addr.postalCode}</p>
                                       <p className="text-sm text-muted-foreground">Ph: {addr.phone}</p>
                                   </div>
                                   <div className="flex items-center flex-shrink-0">
                                       <Button variant="outline" size="sm" onClick={() => handleEdit(addr)} className="mr-2">
                                           <Pencil className="mr-2 h-4 w-4" /> Edit
                                       </Button>
                                       <AlertDialog>
                                           <AlertDialogTrigger asChild>
                                                <Button variant="outline" size="icon" className="text-destructive hover:border-destructive/30 hover:text-red-700">
                                                    <Trash className="h-4 w-4"/>
                                                </Button>
                                           </AlertDialogTrigger>
                                           <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                    <AlertDialogDescription>This will permanently delete this address.</AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => handleDelete(addr._id!)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                                </AlertDialogFooter>
                                           </AlertDialogContent>
                                       </AlertDialog>
                                   </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
                 {addressStatus === 'failed' && <p className="text-destructive text-center">Failed to load addresses.</p>}
            </CardContent>

            {/* The Dialog which contains our reusable form */}
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogContent>
                     <DialogHeader>
                        <DialogTitle>{selectedAddress ? 'Edit Shipping Address' : 'Add a New Address'}</DialogTitle>
                     </DialogHeader>
                     <AddressForm
                        initialData={selectedAddress}
                        onSuccess={handleFormSuccess}
                        onCancel={() => setIsFormOpen(false)}
                     />
                </DialogContent>
            </Dialog>
        </Card>
    );

    return null;
};
export default ShippingAddressTab;