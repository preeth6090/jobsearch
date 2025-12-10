import { motion } from 'framer-motion';
import { Briefcase, Brain, BarChart3, Target, Zap, Shield } from 'lucide-react';

const features = [
    {
        icon: Briefcase,
        title: 'Application Tracking',
        description: 'Kanban-style pipeline to track all your applications from saved to offer stage.',
        color: 'text-blue-600',
        bgColor: 'bg-blue-500/10',
    },
    {
        icon: Brain,
        title: 'AI-Powered JD Analysis',
        description: 'Get instant match scores and recommendations based on your profile and skills.',
        color: 'text-purple-600',
        bgColor: 'bg-purple-500/10',
    },
    {
        icon: Target,
        title: 'Interview Coach',
        description: 'Practice with AI, get feedback on answers, and prepare for common questions.',
        color: 'text-green-600',
        bgColor: 'bg-green-500/10',
    },
    {
        icon: BarChart3,
        title: 'Analytics & Insights',
        description: 'Track your progress with detailed analytics and identify improvement areas.',
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-500/10',
    },
    {
        icon: Zap,
        title: 'Smart Task Management',
        description: 'Never miss a deadline with intelligent task reminders and calendar integration.',
        color: 'text-red-600',
        bgColor: 'bg-red-500/10',
    },
    {
        icon: Shield,
        title: 'Secure & Private',
        description: 'Your data is encrypted and private. We never share your information.',
        color: 'text-indigo-600',
        bgColor: 'bg-indigo-500/10',
    },
];

export function Features() {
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
                        Everything You Need to
                        <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent"> Succeed</span>
                    </h2>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Powerful features designed to accelerate your job search and help you stand out
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => {
                        const Icon = feature.icon;
                        return (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                                className="bg-card p-6 rounded-xl border border-border hover:shadow-lg transition-shadow"
                            >
                                <div className={`w-12 h-12 ${feature.bgColor} rounded-lg flex items-center justify-center mb-4`}>
                                    <Icon className={`w-6 h-6 ${feature.color}`} />
                                </div>
                                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                                <p className="text-muted-foreground">{feature.description}</p>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
