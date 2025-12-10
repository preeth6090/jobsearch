import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, Sparkles, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const forgotPasswordMutation = useMutation({
        mutationFn: (email: string) =>
            apiClient.post('/auth/forgot-password', { email }),
        onSuccess: () => {
            setIsSubmitted(true);
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        forgotPasswordMutation.mutate(email);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                {/* Logo and Header */}
                <div className="text-center mb-8">
                    <Link to="/" className="inline-flex items-center gap-2 mb-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/60 rounded-lg flex items-center justify-center">
                            <Sparkles className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                            JobSearch AI
                        </span>
                    </Link>
                    <h1 className="text-3xl font-bold mb-2">Forgot Password?</h1>
                    <p className="text-muted-foreground">
                        {!isSubmitted
                            ? "No worries, we'll send you reset instructions"
                            : 'Check your email for reset instructions'}
                    </p>
                </div>

                {/* Card */}
                <div className="bg-card border border-border rounded-xl shadow-lg p-8">
                    {!isSubmitted ? (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Email Input */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                    <Input
                                        type="email"
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="pl-10"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                variant="primary"
                                className="w-full"
                                disabled={forgotPasswordMutation.isPending}
                            >
                                {forgotPasswordMutation.isPending
                                    ? 'Sending...'
                                    : 'Send Reset Link'}
                            </Button>

                            {/* Error Message */}
                            {forgotPasswordMutation.isError && (
                                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-600 dark:text-red-400">
                                    Failed to send reset link. Please try again.
                                </div>
                            )}

                            {/* Back to Login */}
                            <Link
                                to="/auth/login"
                                className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Back to login
                            </Link>
                        </form>
                    ) : (
                        <div className="text-center space-y-6">
                            {/* Success Icon */}
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10 border-2 border-green-500/20">
                                <Check className="w-8 h-8 text-green-600" />
                            </div>

                            {/* Success Message */}
                            <div>
                                <h3 className="font-semibold text-lg mb-2">Check your email</h3>
                                <p className="text-sm text-muted-foreground">
                                    We've sent a password reset link to{' '}
                                    <span className="font-medium text-foreground">{email}</span>
                                </p>
                            </div>

                            {/* Instructions */}
                            <div className="p-4 bg-primary/5 rounded-lg border border-primary/20 text-left">
                                <p className="text-sm text-muted-foreground">
                                    <strong className="text-foreground">Didn't receive the email?</strong>
                                    <br />
                                    Check your spam folder or{' '}
                                    <button
                                        onClick={() => setIsSubmitted(false)}
                                        className="text-primary hover:underline"
                                    >
                                        try another email address
                                    </button>
                                </p>
                            </div>

                            {/* Back to Login */}
                            <Link
                                to="/auth/login"
                                className="inline-flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Back to login
                            </Link>
                        </div>
                    )}
                </div>

                {/* Help Text */}
                <p className="text-center text-sm text-muted-foreground mt-6">
                    Need help?{' '}
                    <a href="#" className="text-primary hover:underline">
                        Contact support
                    </a>
                </p>
            </motion.div>
        </div>
    );
}
