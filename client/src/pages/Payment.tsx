import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState, useAppDispatch } from '@/features/store';
import { savePaymentMethod } from '@/features/cart/cartSlice';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

const Payment = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { paymentMethod: currentPaymentMethod } = useSelector((state: RootState) => state.cart);

    const [paymentMethod, setPaymentMethod] = useState(currentPaymentMethod || 'Razorpay');

    const submitHandler = (e: React.FormEvent) => {
        e.preventDefault();
        dispatch(savePaymentMethod(paymentMethod));
        navigate('/placeorder');
    };

    return (
        <div className="container max-w-2xl mx-auto py-12">
            <Card>
                <CardHeader>
                    <CardTitle className="text-3xl">Payment Method</CardTitle>
                    <CardDescription>Select how you'd like to pay.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submitHandler}>
                        <RadioGroup defaultValue={paymentMethod} onValueChange={setPaymentMethod} className="space-y-4">
                            <div className="flex items-center space-x-2 border p-4 rounded-lg">
                                <RadioGroupItem value="Razorpay" id="razorpay" />
                                <Label htmlFor="razorpay" className="text-lg">Razorpay (Cards, UPI, Netbanking)</Label>
                            </div>
                            {/* You could add more options like "Cash on Delivery" here */}
                        </RadioGroup>
                        <Button type="submit" className="w-full text-lg mt-8">Continue</Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};
export default Payment;