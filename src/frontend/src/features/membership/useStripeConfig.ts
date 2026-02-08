import { useState, useEffect } from 'react';

export interface StripeConfig {
  publishableKey: string;
  paymentLinks: {
    kSilver: string;
    kGold: string;
    kDiamond: string;
  };
}

const STORAGE_KEY = 'blktrxcks_stripe_config';

const DEFAULT_CONFIG: StripeConfig = {
  publishableKey: '',
  paymentLinks: {
    kSilver: '',
    kGold: '',
    kDiamond: '',
  },
};

export function useStripeConfig() {
  const [config, setConfig] = useState<StripeConfig>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load Stripe config:', error);
    }
    return DEFAULT_CONFIG;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch (error) {
      console.error('Failed to save Stripe config:', error);
    }
  }, [config]);

  const updateConfig = (updates: Partial<StripeConfig>) => {
    setConfig((prev) => ({
      ...prev,
      ...updates,
      paymentLinks: {
        ...prev.paymentLinks,
        ...(updates.paymentLinks || {}),
      },
    }));
  };

  const isConfigured = () => {
    return (
      config.publishableKey.trim() !== '' &&
      config.paymentLinks.kSilver.trim() !== '' &&
      config.paymentLinks.kGold.trim() !== '' &&
      config.paymentLinks.kDiamond.trim() !== ''
    );
  };

  return {
    config,
    updateConfig,
    isConfigured: isConfigured(),
  };
}
