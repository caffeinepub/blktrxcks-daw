type CommandHandler = (payload?: any) => void;

class CommandRouter {
  private handlers: Map<string, CommandHandler> = new Map();

  register(action: string, handler: CommandHandler) {
    this.handlers.set(action, handler);
  }

  unregister(action: string) {
    this.handlers.delete(action);
  }

  dispatch(action: string, payload?: any) {
    const handler = this.handlers.get(action);
    if (handler) {
      handler(payload);
      return true;
    }
    return false;
  }

  clear() {
    this.handlers.clear();
  }
}

export const commandRouter = new CommandRouter();
