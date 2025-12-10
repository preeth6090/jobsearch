import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const testimonials = [
    {
        name: 'Sarah Chen',
        role: 'Software Engineer at Google',
        avatar: 'SC',
        content: 'This tool helped me organize 50+ applications and land my dream job at Google. The AI interview coach was a game-changer!',
        rating: 5,
    },
    {
        name: 'Michael Rodriguez',
        role: 'Product Manager at Microsoft',
        avatar: 'MR',
        content: 'The JD analyzer saved me hours of work. I could instantly see which jobs matched my skills and prioritize my applications.',
        rating: 5,
    },
    {
        name: 'Emily Watson',
        role: 'Data Scientist at Meta',
        avatar: 'EW',
        content: 'Finally, a job search tool that actually works! The kanban board view made tracking my pipeline so much easier.',
        rating: 5,
    },
];

export function Testimonials() {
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
                        Loved by Job Seekers
                    </h2>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Join thousands of professionals who landed their dream jobs using our platform
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {testimonials.map((testimonial, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.2 }}
                            className="bg-card p-6 rounded-xl border border-border"
                        >
                            <div className="flex gap-1 mb-4">
                                {[...Array(testimonial.rating)].map((_, i) => (
                                    <Star key={i} className="w-5 h-5 fill-yellow-500 text-yellow-500" />
                                ))}
                            </div>

                            <p className="text-muted-foreground mb-6 italic">
                                "{testimonial.content}"
                            </p>

                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary">
                                    {testimonial.avatar}
                                </div>
                                <div>
                                    <p className="font-semibold">{testimonial.name}</p>
                                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
