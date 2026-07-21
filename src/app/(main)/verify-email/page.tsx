'use client';

import { useState } from 'react';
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
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuthStore } from '@/stores';
import { Mail, Phone, Loader2, CheckCircle2, Send } from 'lucide-react';

const verifySchema = z.object({
  code: z.string().length(6, 'Verification code must be 6 digits'),
});

type VerifyFormData = z.infer<typeof verifySchema>;

export default function VerifyEmailPage() {
  const { user } = useAuthStore();
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [target, setTarget] = useState<'email' | 'phone'>('email');

  const form = useForm<VerifyFormData>({
    resolver: zodResolver(verifySchema),
  });

  const handleResend = async () => {
    setIsSending(true);
    try {
      const { authApi } = await import('@/api');
      await authApi.resendVerification({
        email: target === 'email' ? user?.email : undefined,
        phone: target === 'phone' ? user?.phone : undefined,
        type: target === 'email' ? 'email_verification' : 'phone_verification',
      });
      setSent(true);
    } catch {
      // error handled by interceptor
    }
    setIsSending(false);
  };

  const handleVerify = async (data: VerifyFormData) => {
    try {
      const { authApi } = await import('@/api');
      await authApi.verifyEmail({
        target: target === 'email' ? user?.email || '' : user?.phone || '',
        code: data.code,
        type: target === 'email' ? 'email_verification' : 'phone_verification',
      });
      alert('Verification successful!');
      window.location.reload();
    } catch {
      // error handled by interceptor
    }
  };

  return (
    <div className="container py-8">
      <div className="mx-auto max-w-lg">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Mail className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold">Verify Your Contact</CardTitle>
            <CardDescription>
              Verify your email address or phone number to activate your account
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Select target */}
            <div className="flex justify-center gap-4">
              <Button
                variant={target === 'email' ? 'default' : 'outline'}
                onClick={() => setTarget('email')}
                className="gap-2"
              >
                <Mail className="h-4 w-4" />
                Email
              </Button>
              <Button
                variant={target === 'phone' ? 'default' : 'outline'}
                onClick={() => setTarget('phone')}
                className="gap-2"
                disabled={!user?.phone}
              >
                <Phone className="h-4 w-4" />
                Phone
              </Button>
            </div>

            {/* Target info */}
            <div className="rounded-lg bg-muted p-4 text-center">
              <p className="text-sm text-muted-foreground">
                Send verification code to:
              </p>
              <p className="mt-1 font-medium">
                {target === 'email' ? user?.email : user?.phone || 'No phone on file'}
              </p>
              {target === 'email' && user?.emailVerified && (
                <p className="mt-1 flex items-center justify-center gap-1 text-sm text-green-600">
                  <CheckCircle2 className="h-4 w-4" />
                  Already verified
                </p>
              )}
              {target === 'phone' && user?.phoneVerified && (
                <p className="mt-1 flex items-center justify-center gap-1 text-sm text-green-600">
                  <CheckCircle2 className="h-4 w-4" />
                  Already verified
                </p>
              )}
            </div>

            {/* Send / Resend button */}
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={handleResend}
              disabled={isSending}
            >
              {isSending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {sent ? 'Resend Code' : 'Send Verification Code'}
            </Button>

            {sent && (
              <form onSubmit={form.handleSubmit(handleVerify)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="code">Verification Code</Label>
                  <Input
                    id="code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    className="text-center text-2xl tracking-widest"
                    {...form.register('code')}
                    error={form.formState.errors.code?.message}
                  />
                  <p className="text-xs text-muted-foreground text-center">
                    Enter the 6-digit code sent to your{' '}
                    {target === 'email' ? 'email' : 'phone'}
                  </p>
                </div>
                <Button type="submit" className="w-full gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Verify
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
