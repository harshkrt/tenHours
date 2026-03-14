import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState, useAppDispatch } from '@/features/store';
import { setCredentials, logout } from '@/features/auth/authSlice';
import { clearCartOnLogout } from '@/features/cart/cartSlice';
import { profileSchema, ProfileFormValues } from '@/lib/validators'; // Assumes schema is in /lib/validators.ts
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from '@/lib/utils';
import API from '@/api/axiosConfig';

// --- UI Component Imports ---
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Loader2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const EditProfileTab = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { toast } = useToast();

    // Get current user info from Redux
    const { userInfo } = useSelector((state: RootState) => state.auth);

    // Initialize react-hook-form, pre-filling with current user data
    const form = useForm<ProfileFormValues>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            name: userInfo?.name || '',
        },
    });
    
    const { isSubmitting } = form.formState;

    // Handler for submitting the name change form
    const onSubmit = async (data: ProfileFormValues) => {
        try {
            // This API call hits: PUT /api/users/profile
            const { data: updatedUser } = await API.put('/users/profile', { name: data.name });

            // Dispatch the updated credentials to Redux. This is crucial for instantly
            // updating the UI (like the Navbar name) without a page refresh.
            // We spread userInfo to keep the token, email, role, etc.
            dispatch(setCredentials({ ...userInfo!, ...updatedUser }));
            
            toast({ title: "Profile Updated", description: "Your name has been successfully changed." });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Update Failed', description: getErrorMessage(error) });
        }
    };

    // Handler for the logout button
    const handleLogout = () => {
        dispatch(logout());           // Clears user info from authSlice & localStorage
        dispatch(clearCartOnLogout()); // Clears cart state
        toast({ description: "You have been successfully logged out." });
        navigate('/login');           // Redirect to the login page
    };
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Edit Profile</CardTitle>
                <CardDescription>Update your personal information here.</CardDescription>
            </CardHeader>
            <CardContent>
                {/* --- Edit Name Form --- */}
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            name="name"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Full Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Your full name" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        
                        {/* Display-only email field */}
                        <div>
                            <Label>Email Address</Label>
                            <Input value={userInfo?.email || ''} disabled className="mt-2" />
                            <p className="text-xs text-muted-foreground mt-1">Email address cannot be changed.</p>
                        </div>
                        
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                            Save Changes
                        </Button>
                    </form>
                </Form>
                
                <Separator className="my-8" />
                
                {/* --- Logout Section --- */}
                <div>
                    <h3 className="text-lg font-semibold text-destructive">Log Out</h3>
                    <p className="text-sm text-muted-foreground mb-4">This will end your current session on this device.</p>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive">Log Out of Account</Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure you want to log out?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    You will be returned to the login page.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleLogout}>Confirm Log Out</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </CardContent>
        </Card>
    );
};

export default EditProfileTab;