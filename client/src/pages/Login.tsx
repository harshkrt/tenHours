import { GoogleLogin, CredentialResponse } from "@react-oauth/google";
import { useState, FormEvent } from "react";
import { setCredentials } from "@/features/auth/authSlice";
import { fetchCart, mergeCartDB } from "@/features/cart/cartSlice";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import API from "@/api/axiosConfig";
import { useAppDispatch } from "@/features/store";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { getErrorMessage, isValidEmail } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { toast } = useToast();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!isValidEmail(email)) {
      toast({
        variant: "destructive",
        title: "Invalid Email",
        description: "Please enter a valid email address.",
      });
      return;
    }

    setLoading(true);

    try {
      const { data } = await API.post("/auth/login", { email, password });
      dispatch(setCredentials(data));

      if (data.role === "admin") {
        toast({
          title: "Admin Login Successful",
          description: "Welcome back, Admin!",
        });
        navigate("/admin/dashboard");
      } else {
        const guestCart = JSON.parse(
          localStorage.getItem("cart_guest") || "null"
        );
        if (guestCart && guestCart.items.length > 0) {
          await dispatch(mergeCartDB(guestCart.items)).unwrap();
        } else {
          dispatch(fetchCart());
        }

        toast({ title: "Login Successful", description: "Welcome back!" });
        navigate("/");
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: getErrorMessage(error),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (
    credentialResponse: CredentialResponse
  ) => {
    setLoading(true);
    try {
      const { data } = await API.post("auth/google", {
        credential: credentialResponse.credential,
      });

      dispatch(setCredentials(data));
      dispatch(fetchCart());
      toast({ title: "Login Successful", description: "Welcome back!" });
      navigate("/");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Google Sign-In Failed",
        description: getErrorMessage(error),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    toast({
      variant: "destructive",
      title: "Google Login Failed",
      description: "Authentication failed. Please try again.",
    });
  };

  return (
    <div className="container mx-auto flex items-center justify-center py-12">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">Welcome Back!</CardTitle>
          <CardDescription>Login to access your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="grid w-full items-center gap-4">
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link to="/forgot-password" className="text-sm underline text-pink-600">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute inset-y-0 right-0 h-full px-3"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-500" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-500" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
            <Button
              type="submit"
              className="w-full mt-6 bg-gradient-to-r from-pink-500 to-rose-400 text-white"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {loading ? "Logging in..." : "Login"}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>
          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              theme="outline"
              shape="pill"
              width="300px"
            />
          </div>

          <div className="mt-4 text-center text-sm">
            Don't have an account?{" "}
            <Link to="/register" className="underline text-pink-600">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
