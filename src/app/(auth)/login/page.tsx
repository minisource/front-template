'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { useLogin, useSendOTP, useVerifyOTP } from '@/hooks';
import { useAuthStore } from '@/stores';
import { config } from '@/config';
import { Mail, Phone, Loader2 } from 'lucide-react';

const emailLoginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

const otpSendSchema = z.object({
  phone: z.string().min(10, 'Please enter a valid phone number'),
});

const otpVerifySchema = z.object({
  code: z.string().length(6, 'OTP must be 6 digits'),
});

type EmailLoginFormData = z.infer<typeof emailLoginSchema>;
type OTPSendFormData = z.infer<typeof otpSendSchema>;
type OTPVerifyFormData = z.infer<typeof otpVerifySchema>;

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState('email');
  const [otpSent, setOtpSent] = useState(false);
  const [otpTarget, setOtpTarget] = useState('');

  const { rememberMe, setRememberMe } = useAuthStore();
  const { mutate: login, isPending: isLoggingIn } = useLogin();
  const { mutate: sendOTP, isPending: isSendingOTP } = useSendOTP();
  const { mutate: verifyOTP, isPending: isVerifyingOTP } = useVerifyOTP();

  const emailForm = useForm<EmailLoginFormData>({
    resolver: zodResolver(emailLoginSchema),
  });

  const otpSendForm = useForm<OTPSendFormData>({
    resolver: zodResolver(otpSendSchema),
  });

  const otpVerifyForm = useForm<OTPVerifyFormData>({
    resolver: zodResolver(otpVerifySchema),
  });

  const onEmailLogin = (data: EmailLoginFormData) => {
    login({ ...data, rememberMe });
  };

  const onSendOTP = (data: OTPSendFormData) => {
    sendOTP(
      { phone: data.phone, type: 'login' },
      {
        onSuccess: () => {
          setOtpSent(true);
          setOtpTarget(data.phone);
        },
      }
    );
  };

  const onVerifyOTP = (data: OTPVerifyFormData) => {
    verifyOTP({ target: otpTarget, code: data.code, type: 'login', rememberMe });
  };

  return (
    <Card className="w-full">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
        <CardDescription>Sign in to your Minisource account</CardDescription>
      </CardHeader>
      <CardContent>
        {process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_DEV_ADMIN_EMAIL && (
          <div className="mb-4 rounded-md border border-dashed border-yellow-400 bg-yellow-50 p-3 text-xs text-yellow-700 dark:border-yellow-600 dark:bg-yellow-950 dark:text-yellow-300">
            <p className="font-medium">Dev Mode</p>
            <p>Email: <code className="font-mono">{process.env.NEXT_PUBLIC_DEV_ADMIN_EMAIL}</code></p>
            <p>Password: <code className="font-mono">Admin@12345</code></p>
          </div>
        )}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="email" className="gap-2">
              <Mail className="h-4 w-4" />
              Email
            </TabsTrigger>
            <TabsTrigger value="phone" className="gap-2">
              <Phone className="h-4 w-4" />
              Phone OTP
            </TabsTrigger>
          </TabsList>

          <TabsContent value="email" className="mt-4">
            <form onSubmit={emailForm.handleSubmit(onEmailLogin)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  {...emailForm.register('email')}
                  error={emailForm.formState.errors.email?.message}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    href="/forgot-password"
                    className="text-sm text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  {...emailForm.register('password')}
                  error={emailForm.formState.errors.password?.message}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <label
                  htmlFor="remember-me"
                  className="text-sm leading-none select-none cursor-pointer"
                >
                  Remember me
                </label>
              </div>
              <Button type="submit" className="w-full" disabled={isLoggingIn}>
                {isLoggingIn && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign In
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="phone" className="mt-4">
            {!otpSent ? (
              <form onSubmit={otpSendForm.handleSubmit(onSendOTP)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1234567890"
                    {...otpSendForm.register('phone')}
                    error={otpSendForm.formState.errors.phone?.message}
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter your phone number with country code
                  </p>
                </div>
                <Button type="submit" className="w-full" disabled={isSendingOTP}>
                  {isSendingOTP && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Send OTP
                </Button>
              </form>
            ) : (
              <form onSubmit={otpVerifyForm.handleSubmit(onVerifyOTP)} className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Enter the 6-digit code sent to {otpTarget}
                </p>
                <div className="space-y-2">
                  <Label htmlFor="otp-code">OTP Code</Label>
                  <Input
                    id="otp-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    className="text-center text-2xl tracking-widest"
                    {...otpVerifyForm.register('code')}
                    error={otpVerifyForm.formState.errors.code?.message}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isVerifyingOTP}>
                  {isVerifyingOTP && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Verify & Sign In
                </Button>
                <Button
                  type="button"
                  variant="link"
                  className="w-full"
                  onClick={() => setOtpSent(false)}
                >
                  Change phone number
                </Button>
              </form>
            )}
          </TabsContent>
        </Tabs>

        <div className="relative my-6">
          <Separator />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
            OR CONTINUE WITH
          </span>
        </div>

        <Button variant="outline" className="w-full" asChild>
          <a href={`${config.api.baseUrl}/auth/google`} className="inline-flex items-center gap-2">
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Google
          </a>
        </Button>
      </CardContent>
      <CardFooter className="justify-center">
        <p className="text-sm text-muted-foreground">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Sign up
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
