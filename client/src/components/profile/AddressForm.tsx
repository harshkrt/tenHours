import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch } from '@/features/store';
import { addAddress, updateAddress } from '@/features/address/addressSlice';
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from '@/lib/utils';
import { addressSchema, AddressFormValues } from '@/lib/validators';
import { IAddress } from '@/types';

// --- UI Imports ---
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2 } from 'lucide-react';

interface AddressFormProps {
    initialData?: IAddress | null;
    onSuccess: (newOrUpdatedAddress: IAddress) => void;
    onCancel?: () => void;
}

const AddressForm = ({ initialData, onSuccess, onCancel }: AddressFormProps) => {
    const dispatch = useAppDispatch();
    const { toast } = useToast();
    const isEditing = !!initialData;

    const form = useForm<AddressFormValues>({
        resolver: zodResolver(addressSchema),
        defaultValues: initialData || {
            addressLine1: '', addressLine2: '', landmark: '', city: '',
            state: '', postalCode: '', country: 'India', phone: ''
        }
    });

    const { isSubmitting } = form.formState;

    const onSubmit = async (data: AddressFormValues) => {
        try {
            let resultAction;
            if (isEditing && initialData) {
                resultAction = await dispatch(updateAddress({ addressId: initialData._id!, addressData: data }));
            } else {
                resultAction = await dispatch(addAddress({
                    ...data,
                    addressLine2: data.addressLine2 ?? '',
                    landmark: data.landmark ?? ''
                }));
            }

            if (addAddress.fulfilled.match(resultAction) || updateAddress.fulfilled.match(resultAction)) {
                 toast({ title: "Success", description: `Address has been ${isEditing ? 'updated' : 'saved'}.` });
                 // Find the newly saved address from the returned list
                 const savedAddress = isEditing
                    ? resultAction.payload.find((addr: IAddress) => addr._id === initialData._id)
                    : resultAction.payload[resultAction.payload.length - 1];
                 onSuccess(savedAddress || resultAction.payload[0]);
            } else {
                throw new Error(resultAction.payload as string || "An error occurred");
            }
        } catch (error) {
            toast({ variant: 'destructive', title: 'Action Failed', description: getErrorMessage(error) });
        }
    };

    return (
        // The <Form> component provides the context for the fields
        <Form {...form}>
            {/* The standard <form> handles the submit event */}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {/* Phone Number */}
                <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl><Input placeholder="For delivery updates" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                
                {/* Address Lines */}
                <FormField control={form.control} name="addressLine1" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Address Line 1</FormLabel>
                        <FormControl><Input placeholder="House No., Building, Street, Area" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                <FormField control={form.control} name="addressLine2" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Address Line 2 (Optional)</FormLabel>
                        <FormControl><Input placeholder="Apartment, suite, etc." {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                <FormField control={form.control} name="landmark" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Landmark (Optional)</FormLabel>
                        <FormControl><Input placeholder="Near City Park" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>

                {/* City / State / Postal Code in a grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                     <FormField control={form.control} name="city" render={({ field }) => (
                        <FormItem><FormLabel>City</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                     <FormField control={form.control} name="state" render={({ field }) => (
                        <FormItem><FormLabel>State / Province</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="postalCode" render={({ field }) => (
                        <FormItem><FormLabel>Postal Code</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                </div>

                {/* Country */}
                <FormField control={form.control} name="country" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Country</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                
                {/* Form Action Buttons */}
                <div className="flex gap-4 pt-4">
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                        {isEditing ? 'Save Changes' : 'Save Address'}
                    </Button>
                    {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>}
                </div>
            </form>
        </Form>
    );
};

export default AddressForm;