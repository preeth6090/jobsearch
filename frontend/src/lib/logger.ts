/* eslint-disable @typescript-eslint/no-explicit-any */

type LogLevel = 'info' | 'warn' | 'error' | 'event';

interface LogEntry {
    timestamp: string;
    level: LogLevel;
    message: string;
    data?: any;
}

class Logger {
    private formatLog(level: LogLevel, message: string, data?: any): LogEntry {
        return {
            timestamp: new Date().toISOString(),
            level,
            message,
            data,
        };
    }

    private log(level: LogLevel, message: string, data?: any): void {
        const entry = this.formatLog(level, message, data);

        // In development, log to console with formatting
        if (import.meta.env.DEV) {
            const style = this.getConsoleStyle(level);
            console.log(
                `%c[${level.toUpperCase()}]%c ${message}`,
                style,
                'color: inherit',
                data || ''
            );
        } else {
            // In production, log as JSON (ready for external service)
            console.log(JSON.stringify(entry));
        }
    }

    private getConsoleStyle(level: LogLevel): string {
        const styles = {
            info: 'color: #3b82f6; font-weight: bold',
            warn: 'color: #f59e0b; font-weight: bold',
            error: 'color: #ef4444; font-weight: bold',
            event: 'color: #10b981; font-weight: bold',
        };
        return styles[level];
    }

    logInfo(message: string, data?: any): void {
        this.log('info', message, data);
    }

    logWarn(message: string, data?: any): void {
        this.log('warn', message, data);
    }

    logError(message: string, error?: any): void {
        this.log('error', message, error instanceof Error ? {
            name: error.name,
            message: error.message,
            stack: error.stack,
        } : error);
    }

    logEvent(eventName: string, properties?: any): void {
        this.log('event', eventName, properties);
    }
}

export const logger = new Logger();
