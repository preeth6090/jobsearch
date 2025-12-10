import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const plans = [
    {
        name: 'Free',
        price: '₹0',
        period: 'forever',
        description: 'Perfect for getting started',
        features: [
            'Track up to 10 applications',
            'Basic task management',
            'AI JD analysis (5/month)',
            'Community support',
        ],
        cta: 'Get Started',
        popular: false,
    },
    {
        name: 'Pro',
        price: '₹499',
        period: 'per month',
        description: 'For serious job seekers',
        features: [
            'Unlimited applications',
            'Advanced task management',
            'Unlimited AI JD analysis',
            'AI Interview Coach',
            'Advanced analytics',
            'Priority support',
            'Resume library',
        ],
        cta: 'Start Free Trial',
        popular: true,
    },
    {
        name: 'Enterprise',
        price: 'Custom',
        period: 'contact us',
        description: 'For teams and organizations',
        features: [
            'Everything in Pro',
            'Team collaboration',
            'Admin dashboard',
            'Custom integrations',
            'Dedicated support',
            'SLA guarantee',
        ],
        cta: 'Contact Sales',
        popular: false,
    },
];

export function Pricing() {
    return (
        <section className="py-24 bg-muted/30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-16"
                >
                    <h2 className="text-4xl md:text-5xl font-bold mb-4">
                        Simple, Transparent Pricing
                    </h2>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Choose the plan that's right for you. No hidden fees.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {plans.map((plan, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className={`bg-card p-8 rounded-xl border-2 ${plan.popular
                                    ? 'border-primary shadow-lg scale-105'
                                    : 'border-border'
                                } relative`}
                        >
                            {plan.popular && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                                    <span className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                                        Most Popular
                                    </span>
                                </div>
                            )}

                            <div className="mb-6">
                                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                                <p className="text-muted-foreground text-sm mb-4">{plan.description}</p>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-4xl font-bold">{plan.price}</span>
                                    <span className="text-muted-foreground">/ {plan.period}</span>
                                </div>
                            </div>

                            <Button
                                className="w-full mb-6"
                                variant={plan.popular ? 'primary' : 'secondary'}
                            >
                                {plan.cta}
                            </Button>

                            <div className="space-y-3">
                                {plan.features.map((feature, i) => (
                                    <div key={i} className="flex items-start gap-3">
                                        <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                                        <span className="text-sm">{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
