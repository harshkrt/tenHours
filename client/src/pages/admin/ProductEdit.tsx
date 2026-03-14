import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import API from '@/api/axiosConfig';
import type { UseFormReturn } from 'react-hook-form';

import { productSchema, ProductFormValues } from '@/lib/validators';
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from '@/lib/utils';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from "@/components/ui/input";
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2, Trash } from 'lucide-react';
import ImageUploader from './ImageUploader';

const ProductEdit = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { toast } = useToast();

    const isEditMode = !!id;
    const [loading, setLoading] = useState(isEditMode);


    const form: UseFormReturn<ProductFormValues> = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            name: '',
            description: '',
            category: '',
            brand: '',
            retailPrice: 0,
            wholesalePrice: 0,
            countInStock: 0,
            images: [],
        },
    });
    
    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "images",
    });
    
    // Data fetching logic to populate the form in edit mode
    const fetchProduct = useCallback(async () => {
        try {
            const { data } = await API.get(`/products/${id}`);
            // Transform API data (array of strings) to form data (array of objects)
            const transformedData = {
                ...data,
                images: data.images.map((url: string) => ({ value: url })),
            };
            form.reset(transformedData);
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: getErrorMessage(error) });
            navigate('/admin/products');
        } finally {
            setLoading(false);
        }
    }, [id, form, navigate, toast]);

    useEffect(() => {
        if (isEditMode) {
            fetchProduct();
        }
    }, [isEditMode, fetchProduct]);

    // Form submission handler
    const onSubmit = async (data: ProductFormValues) => {
        const apiPayload = {
            ...data,
            images: data.images.map(img => typeof img === 'string' ? img : img.value),
        };


        try {
            if (isEditMode) {
                await API.put(`/products/${id}`, apiPayload);
                toast({ title: "Success", description: "Product updated successfully." });
            } else {
                await API.post('/products', apiPayload);
                toast({ title: "Success", description: "Product created successfully." });
            }
            navigate('/admin/products');
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: getErrorMessage(error) });
        }
    };
    
    if (loading) return <div className="flex justify-center py-10"><Loader2 className="h-8 w-8 animate-spin" /></div>;

    return (
        <Card>
            <CardHeader>
                <CardTitle>{isEditMode ? 'Edit Product' : 'Create New Product'}</CardTitle>
                <CardDescription>
                    Fill out the form to {isEditMode ? 'update the' : 'add a new'} product.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        <div className="grid md:grid-cols-2 gap-4">
                            <FormField name="name" control={form.control} render={({ field }) => (<FormItem><FormLabel>Product Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField name="brand" control={form.control} render={({ field }) => (<FormItem><FormLabel>Brand</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        </div>
                        
                        <FormField name="description" control={form.control} render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                        
                        <div className="grid md:grid-cols-3 gap-4">
                            <FormField name="retailPrice" control={form.control} render={({ field }) => (<FormItem><FormLabel>Retail Price (₹)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField name="wholesalePrice" control={form.control} render={({ field }) => (<FormItem><FormLabel>Wholesale Price (₹)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField name="countInStock" control={form.control} render={({ field }) => (<FormItem><FormLabel>Count In Stock</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                        </div>
                        
                        <FormField name="category" control={form.control} render={({ field }) => (<FormItem><FormLabel>Category</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        
                        <div className="space-y-4">
                            <FormLabel>Product Images</FormLabel>
                            {fields.length > 0 && (
                                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                                    {fields.map((field, index) => (
                                        <div key={field.id} className="relative">
                                            <img src={field.value} alt={`Product image ${index+1}`} className="w-full h-auto aspect-square object-cover rounded-md"/>
                                            <Button type="button" variant="destructive" size="icon" 
                                                className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                                                onClick={() => remove(index)}>
                                                <Trash className="h-4 w-4"/>
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <ImageUploader 
                                onUploadSuccess={(url) => {
                                    append({ value: url });
                                }} 
                            />
                            {form.formState.errors.images && <p className="text-sm font-medium text-destructive">{form.formState.errors.images.message}</p>}
                        </div>
                        
                        <Button type="submit" disabled={form.formState.isSubmitting}>
                            {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isEditMode ? 'Save Changes' : 'Create Product'}
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
};

export default ProductEdit;