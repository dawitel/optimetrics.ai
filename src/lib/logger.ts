const isDevelopment = process.env.NODE_ENV === "development";

function formatTimestamp(): string {
  return new Date().toISOString();
}

function formatMessage(level: string, message: string, context?: any): string {
  if (isDevelopment) {
    const color =
      level === "ERROR"
        ? "\x1b[31m"
        : level === "WARN"
          ? "\x1b[33m"
          : "\x1b[32m";
    const reset = "\x1b[0m";
    const contextStr = context ? ` ${JSON.stringify(context, null, 2)}` : "";
    return `${color}[${formatTimestamp()}] ${level}: ${message}${contextStr}${reset}`;
  } else {
    const log = {
      timestamp: formatTimestamp(),
      level,
      message,
      ...(context || {}),
    };
    return JSON.stringify(log);
  }
}

const logger = {
  debug(message: string, context?: any) {
    if (isDevelopment) {
      console.debug(formatMessage("DEBUG", message, context));
    }
  },
  info(message: string, context?: any) {
    console.info(formatMessage("INFO", message, context));
  },
  warn(message: string, context?: any) {
    console.warn(formatMessage("WARN", message, context));
  },
  error(message: string, context?: any) {
    console.error(formatMessage("ERROR", message, context));
  },
};

export default logger;
