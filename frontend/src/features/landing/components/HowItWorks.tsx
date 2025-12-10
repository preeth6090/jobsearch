import { motion } from 'framer-motion';
import { Search, FileText, Bot, CheckCircle } from 'lucide-react';

const steps = [
    {
        icon: Search,
        title: 'Find Jobs',
        description: 'Search and save interesting job postings from anywhere',
        color: 'text-blue-600',
        bgColor: 'bg-blue-500/10',
    },
    {
        icon: FileText,
        title: 'Analyze JDs',
        description: 'Get AI-powered match scores and recommendations',
        color: 'text-purple-600',
        bgColor: 'bg-purple-500/10',
    },
    {
        icon: Bot,
        title: 'Practice Interviews',
        description: 'Prepare with AI coach and get instant feedback',
        color: 'text-green-600',
        bgColor: 'bg-green-500/10',
    },
    {
        icon: CheckCircle,
        title: 'Land the Job',
        description: 'Track everything and stay organized until you succeed',
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-500/10',
    },
];

export function HowItWorks() {
    return (
        <section className="py-24 bg-background">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-16"
                >
                    <h2 className="text-4xl md:text-5xl font-bold mb-4">
                        How It Works
                    </h2>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Get started in minutes and streamline your entire job search process
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {steps.map((step, index) => {
                        const Icon = step.icon;
                        return (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="relative"
                            >
                                {/* Connection Line */}
                                {index < steps.length - 1 && (
                                    <div className="hidden lg:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-primary/50 to-transparent -z-10" />
                                )}

                                <div className="text-center">
                                    <div className={`w-20 h-20 ${step.bgColor} rounded-full flex items-center justify-center mx-auto mb-4 relative`}>
                                        <Icon className={`w-10 h-10 ${step.color}`} />
                                        <div className="absolute -top-2 -right-2 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                                            {index + 1}
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                                    <p className="text-muted-foreground">{step.description}</p>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
