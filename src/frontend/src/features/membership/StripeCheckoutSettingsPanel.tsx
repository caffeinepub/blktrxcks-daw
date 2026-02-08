import { useState } from 'react';
import { useStripeConfig } from './useStripeConfig';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Save, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function StripeCheckoutSettingsPanel() {
  const { config, updateConfig, isConfigured } = useStripeConfig();
  const [publishableKey, setPublishableKey] = useState(config.publishableKey);
  const [kSilverLink, setKSilverLink] = useState(config.paymentLinks.kSilver);
  const [kGoldLink, setKGoldLink] = useState(config.paymentLinks.kGold);
  const [kDiamondLink, setKDiamondLink] = useState(config.paymentLinks.kDiamond);

  const handleSave = () => {
    updateConfig({
      publishableKey,
      paymentLinks: {
        kSilver: kSilverLink,
        kGold: kGoldLink,
        kDiamond: kDiamondLink,
      },
    });
    toast.success('Stripe configuration saved');
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Stripe Checkout Configuration</CardTitle>
          <CardDescription>
            Configure your Stripe payment links to enable checkout for paid tiers. 
            Only non-secret values should be entered here.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isConfigured && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Stripe checkout is not configured. Enter your Stripe publishable key and payment links below to enable upgrades.
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="publishable-key">Stripe Publishable Key</Label>
            <Input
              id="publishable-key"
              type="text"
              placeholder="pk_test_..."
              value={publishableKey}
              onChange={(e) => setPublishableKey(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Your Stripe publishable key (starts with pk_test_ or pk_live_)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="silver-link">K-Silver Payment Link</Label>
            <Input
              id="silver-link"
              type="url"
              placeholder="https://buy.stripe.com/..."
              value={kSilverLink}
              onChange={(e) => setKSilverLink(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="gold-link">K-Gold Payment Link</Label>
            <Input
              id="gold-link"
              type="url"
              placeholder="https://buy.stripe.com/..."
              value={kGoldLink}
              onChange={(e) => setKGoldLink(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="diamond-link">K-Diamond Payment Link</Label>
            <Input
              id="diamond-link"
              type="url"
              placeholder="https://buy.stripe.com/..."
              value={kDiamondLink}
              onChange={(e) => setKDiamondLink(e.target.value)}
            />
          </div>

          <Button onClick={handleSave} className="w-full gap-2">
            <Save className="w-4 h-4" />
            Save Configuration
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
