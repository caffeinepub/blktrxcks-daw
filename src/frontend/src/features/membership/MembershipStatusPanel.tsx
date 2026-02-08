import { useEffect, useState } from 'react';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { MembershipTier } from '../../backend';

const TIER_NAMES: Record<MembershipTier, string> = {
  [MembershipTier.free]: 'Free',
  [MembershipTier.kSilver]: 'K-Silver',
  [MembershipTier.kGold]: 'K-Gold',
  [MembershipTier.kDiamond]: 'K-Diamond',
};

interface CheckoutResult {
  status: 'success' | 'canceled' | 'pending';
  timestamp: number;
}

const CHECKOUT_RESULT_KEY = 'blktrxcks_last_checkout';

export default function MembershipStatusPanel() {
  const { data: userProfile } = useGetCallerUserProfile();
  const [checkoutResult, setCheckoutResult] = useState<CheckoutResult | null>(null);

  useEffect(() => {
    // Check URL parameters for checkout result
    const params = new URLSearchParams(window.location.search);
    const success = params.get('checkout_success');
    const canceled = params.get('checkout_canceled');

    if (success === 'true') {
      const result: CheckoutResult = { status: 'success', timestamp: Date.now() };
      localStorage.setItem(CHECKOUT_RESULT_KEY, JSON.stringify(result));
      setCheckoutResult(result);
      // Clean URL
      window.history.replaceState({}, '', window.location.pathname);
    } else if (canceled === 'true') {
      const result: CheckoutResult = { status: 'canceled', timestamp: Date.now() };
      localStorage.setItem(CHECKOUT_RESULT_KEY, JSON.stringify(result));
      setCheckoutResult(result);
      // Clean URL
      window.history.replaceState({}, '', window.location.pathname);
    } else {
      // Load last result from storage
      try {
        const stored = localStorage.getItem(CHECKOUT_RESULT_KEY);
        if (stored) {
          setCheckoutResult(JSON.parse(stored));
        }
      } catch (error) {
        console.error('Failed to load checkout result:', error);
      }
    }
  }, []);

  const currentTier = userProfile?.selectedTier;
  const tierName = currentTier ? TIER_NAMES[currentTier] : 'Unknown';

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Membership Status</CardTitle>
          <CardDescription>
            Your current membership tier and recent checkout activity
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Current Tier</p>
              <p className="text-xs text-muted-foreground">Active membership level</p>
            </div>
            <Badge variant={currentTier === MembershipTier.free ? 'secondary' : 'default'} className="text-sm">
              {tierName}
            </Badge>
          </div>

          {checkoutResult && (
            <Alert variant={checkoutResult.status === 'success' ? 'default' : 'destructive'}>
              {checkoutResult.status === 'success' && <CheckCircle className="h-4 w-4" />}
              {checkoutResult.status === 'canceled' && <XCircle className="h-4 w-4" />}
              {checkoutResult.status === 'pending' && <AlertCircle className="h-4 w-4" />}
              <AlertDescription>
                {checkoutResult.status === 'success' && (
                  <>
                    Checkout completed successfully! Your membership tier has been updated. 
                    If you don't see changes, please refresh the page.
                  </>
                )}
                {checkoutResult.status === 'canceled' && (
                  <>
                    Checkout was canceled. You can try again anytime by selecting a tier and clicking Upgrade.
                  </>
                )}
                {checkoutResult.status === 'pending' && (
                  <>
                    Checkout is pending. Please complete the payment process to activate your membership.
                  </>
                )}
              </AlertDescription>
            </Alert>
          )}

          <div className="text-xs text-muted-foreground space-y-1">
            <p>• Free tier: Basic DAW controls and voice commands</p>
            <p>• Paid tiers: Full mute capability and advanced features</p>
            <p>• Upgrade anytime from the Membership tab</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
