import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "@/api/axiosConfig";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { getErrorMessage } from "@/lib/utils";
import { useToast } from "../hooks/use-toast";
import { useSelector } from "react-redux";
import { RootState } from "@/features/store";
import { IProduct } from "@/types";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2 } from "lucide-react";

// Zod Schema for form validation
const inquirySchema = z.object({
  phone: z.string().min(10, "A valid 10-digit phone number is required."),
  gstin: z
    .string()
    .length(15, "GSTIN must be exactly 15 characters long.")
    .regex(
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
      "Please enter a valid GSTIN format."
    ),
  message: z.string().optional(),
});

type InquiryFormValues = z.infer<typeof inquirySchema>;

const WholesaleInquiry = () => {
  const { id: productId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { userInfo } = useSelector((state: RootState) => state.auth);

  const [product, setProduct] = useState<IProduct | null>(null);
  const [loading, setLoading] = useState(true);

  const form = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: { phone: "", gstin: "", message: "" },
  });

  useEffect(() => {
    if (!productId) return;
    API.get(`/products/${productId}`)
      .then((res) => setProduct(res.data))
      .catch(() =>
        toast({
          variant: "destructive",
          title: "Error",
          description: "Could not load product information.",
        })
      )
      .finally(() => setLoading(false));
  }, [productId, toast]);

  const onSubmit = async (data: InquiryFormValues) => {
    if (!product || !userInfo) return;
    try {
      const inquiryData = {
        name: userInfo.name,
        email: userInfo.email,
        phone: data.phone,
        gstin: data.gstin.toUpperCase(),
        message: data.message,
        productName: product.name,
        productId: product._id,
      };
      await API.post("/inquiries", inquiryData);
      toast({
        title: "Inquiry Sent!",
        description:
          "Thank you! We'll review your application and get back to you shortly.",
      });
      navigate(`/product/${product._id}`, {
        replace: true,
        state: { inquiryStatus: "pending" },
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: getErrorMessage(error),
      });
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-16 w-16 animate-spin" />
      </div>
    );

  return (
    <div className="container max-w-4xl mx-auto py-12">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-3xl">Wholesale Inquiry Form</CardTitle>
          <CardDescription>
            Apply to get exclusive wholesale pricing for{" "}
            <span className="font-semibold text-pink-600">{product?.name}</span>
            . Our team will review your application and upgrade your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 p-4 bg-slate-50 rounded-lg grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Discounted Price</p>
              <p className="font-bold text-2xl text-pink-600">
                ₹{product?.wholesalePrice.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                Min. Order Quantity
              </p>
              <p className="font-bold text-2xl">50 Units</p>
            </div>
          </div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-medium">Full Name</label>
                  <Input value={userInfo?.name} disabled />
                </div>
                <div className="space-y-1.5">
                  <label className="font-medium">Email Address</label>
                  <Input value={userInfo?.email} disabled />
                </div>

                <FormField
                  name="phone"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="Your contact number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="gstin"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>GST Identification Number (GSTIN)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., 29ABCDE1234F1Z5"
                          {...field}
                          className="uppercase"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                name="message"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Tell us about your business or any specific requirements."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Submit Application
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default WholesaleInquiry;
