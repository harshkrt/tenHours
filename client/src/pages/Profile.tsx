import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Package, MapPin } from 'lucide-react';

// Import the individual components that will render inside each tab
import EditProfileTab from "@/components/profile/EditProfileTab";
import OrderHistoryTab from "@/components/profile/OrderHistoryTab";
import ShippingAddressTab from "@/components/profile/ShippingAddressTab";
import { useSelector } from "react-redux";
import { RootState } from "@/features/store";

const Profile = () => {
    const { userInfo } = useSelector((state: RootState) => state.auth);

    return (
        <div className="container max-w-6xl mx-auto py-12 px-4">
            <div className="mb-8">
                <h1 className="text-4xl font-bold">My Account</h1>
                <p className="text-muted-foreground">Manage your profile, orders, and addresses.</p>
            </div>
            
            <Tabs defaultValue="profile" className="flex flex-col md:flex-row gap-8 items-start">
                {/* Left Column: Tab Navigation */}
                <TabsList className="flex flex-col h-auto w-full md:w-56 p-2 bg-muted/50 rounded-lg">
                    {/* Welcome Header */}
                    <div className="px-4 py-2 mb-4">
                        <p className="text-sm text-muted-foreground">Welcome back,</p>
                        <p className="font-semibold truncate">{userInfo?.name}</p>
                    </div>

                    {/* Tab Triggers */}
                    <TabsTrigger value="profile" className="w-full justify-start py-3 text-base">
                        <User className="mr-2 h-5 w-5" />
                        Edit Profile
                    </TabsTrigger>
                    <TabsTrigger value="orders" className="w-full justify-start py-3 text-base">
                        <Package className="mr-2 h-5 w-5" />
                        Order History
                    </TabsTrigger>
                    <TabsTrigger value="address" className="w-full justify-start py-3 text-base">
                        <MapPin className="mr-2 h-5 w-5" />
                        Shipping Addresses
                    </TabsTrigger>
                </TabsList>
                
                {/* Right Column: Tab Content */}
                <div className="flex-1 w-full">
                    <TabsContent value="profile" className="mt-0">
                        <EditProfileTab />
                    </TabsContent>
                    <TabsContent value="orders" className="mt-0">
                        <OrderHistoryTab />
                    </TabsContent>
                    <TabsContent value="address" className="mt-0">
                        <ShippingAddressTab />
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    );
};

export default Profile;