import { useState } from 'react';
import { Link, useSearch } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, Sparkles, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

export default function ResetPasswordPage() {
    const search = useSearch({ from: '/auth/reset-password' });
    const token = (search as any)?.token || '';

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [formData, setFormData] = useState({
        password: '',
        confirmPassword: '',
    });
    const [isSuccess, setIsSuccess] = useState(false);

    const resetPasswordMutation = useMutation({
        mutationFn: (data: { token: string; password: string }) =>
            apiClient.post('/auth/reset-password', data),
        onSuccess: () => {
            setIsSuccess(true);
            setTimeout(() => {
                window.location.href = '/auth/login';
            }, 3000);
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            alert('Passwords do not match');
            return;
        }
        resetPasswordMutation.mutate({ token, password: formData.password });
    };

    const passwordStrength = (password: string) => {
        if (password.length === 0) return { strength: 0, label: '', color: '' };
        if (password.length < 6) return { strength: 25, label: 'Weak', color: 'bg-red-500' };
        if (password.length < 10 && !/[A-Z]/.test(password))
            return { strength: 50, label: 'Fair', color: 'bg-yellow-500' };
        if (password.length >= 10 && /[A-Z]/.test(password) && /[0-9]/.test(password))
            return { strength: 100, label: 'Strong', color: 'bg-green-500' };
        return { strength: 75, label: 'Good', color: 'bg-blue-500' };
    };

    const strength = passwordStrength(formData.password);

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
                    <h1 className="text-3xl font-bold mb-2">Reset Your Password</h1>
                    <p className="text-muted-foreground">
                        {!isSuccess ? 'Enter your new password below' : 'Password reset successful!'}
                    </p>
                </div>

                {/* Card */}
                <div className="bg-card border border-border rounded-xl shadow-lg p-8">
                    {!isSuccess ? (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Password Input */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    New Password
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                    <Input
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Enter new password"
                                        value={formData.password}
                                        onChange={(e) =>
                                            setFormData({ ...formData, password: e.target.value })
                                        }
                                        className="pl-10 pr-10"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="w-5 h-5" />
                                        ) : (
                                            <Eye className="w-5 h-5" />
                                        )}
                                    </button>
                                </div>
                                {/* Password Strength Indicator */}
                                {formData.password && (
                                    <div className="mt-2">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-xs text-muted-foreground">
                                                Password strength
                                            </span>
                                            <span
                                                className={`text-xs font-medium ${strength.strength === 100 ? 'text-green-600' : strength.strength >= 75 ? 'text-blue-600' : strength.strength >= 50 ? 'text-yellow-600' : 'text-red-600'}`}
                                            >
                                                {strength.label}
                                            </span>
                                        </div>
                                        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                                            <div
                                                className={`h-full transition-all duration-300 ${strength.color}`}
                                                style={{ width: `${strength.strength}%` }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Confirm Password Input */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Confirm New Password
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                    <Input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        placeholder="Confirm new password"
                                        value={formData.confirmPassword}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                confirmPassword: e.target.value,
                                            })
                                        }
                                        className="pl-10 pr-10"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff className="w-5 h-5" />
                                        ) : (
                                            <Eye className="w-5 h-5" />
                                        )}
                                    </button>
                                </div>
                                {formData.confirmPassword &&
                                    formData.password !== formData.confirmPassword && (
                                        <p className="text-xs text-red-600 mt-1">
                                            Passwords do not match
                                        </p>
                                    )}
                                {formData.confirmPassword &&
                                    formData.password === formData.confirmPassword && (
                                        <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                                            <Check className="w-3 h-3" />
                                            Passwords match
                                        </p>
                                    )}
                            </div>

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                variant="primary"
                                className="w-full"
                                disabled={resetPasswordMutation.isPending}
                            >
                                {resetPasswordMutation.isPending
                                    ? 'Resetting...'
                                    : 'Reset Password'}
                            </Button>

                            {/* Error Message */}
                            {resetPasswordMutation.isError && (
                                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-600 dark:text-red-400">
                                    Failed to reset password. The link may have expired.
                                </div>
                            )}
                        </form>
                    ) : (
                        <div className="text-center space-y-6">
                            {/* Success Icon */}
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10 border-2 border-green-500/20">
                                <Check className="w-8 h-8 text-green-600" />
                            </div>

                            {/* Success Message */}
                            <div>
                                <h3 className="font-semibold text-lg mb-2">
                                    Password Reset Successfully!
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Your password has been reset. Redirecting to login...
                                </p>
                            </div>

                            {/* Login Link */}
                            <Link to="/auth/login">
                                <Button variant="primary" className="w-full">
                                    Go to Login
                                </Button>
                            </Link>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
