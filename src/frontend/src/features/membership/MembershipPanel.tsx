import { useState } from 'react';
import { useSelectMembershipTier, useGetCallerUserProfile } from '../../hooks/useQueries';
import { useStripeConfig } from './useStripeConfig';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Check, ExternalLink, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { MembershipTier } from '../../backend';

const TIERS = [
  {
    id: MembershipTier.free,
    name: 'Free',
    price: '$0',
    features: ['Basic DAW controls', 'Voice commands', 'Standard support'],
  },
  {
    id: MembershipTier.kSilver,
    name: 'K-Silver',
    price: '$4.99',
    features: ['All Free features', 'Full mute capability', 'Priority support'],
  },
  {
    id: MembershipTier.kGold,
    name: 'K-Gold',
    price: '$9.99',
    features: ['All Silver features', 'Enhanced control capabilities', 'Priority support', 'Advanced commands'],
  },
  {
    id: MembershipTier.kDiamond,
    name: 'K-Diamond',
    price: '$15.99',
    features: ['All Gold features', 'Full DAW access', 'Exclusive content', 'Advanced customization', 'Premium support'],
  },
];

export default function MembershipPanel() {
  const { data: userProfile } = useGetCallerUserProfile();
  const selectTier = useSelectMembershipTier();
  const { config, isConfigured } = useStripeConfig();
  const [selectedTier, setSelectedTier] = useState<MembershipTier | null>(
    userProfile?.selectedTier || null
  );

  const handleSelectTier = async (tier: MembershipTier) => {
    try {
      await selectTier.mutateAsync(tier);
      setSelectedTier(tier);
      toast.success(`Successfully selected ${TIERS.find(t => t.id === tier)?.name}`);
    } catch (error) {
      toast.error('Failed to select membership tier');
      console.error(error);
    }
  };

  const handleUpgrade = (tier: MembershipTier) => {
    if (!isConfigured) {
      toast.error('Stripe checkout is not configured. Please configure it in Settings.');
      return;
    }

    let paymentLink = '';
    if (tier === MembershipTier.kSilver) {
      paymentLink = config.paymentLinks.kSilver;
    } else if (tier === MembershipTier.kGold) {
      paymentLink = config.paymentLinks.kGold;
    } else if (tier === MembershipTier.kDiamond) {
      paymentLink = config.paymentLinks.kDiamond;
    }

    if (paymentLink) {
      // Add return URL parameters
      const returnUrl = `${window.location.origin}${window.location.pathname}?checkout_success=true`;
      const cancelUrl = `${window.location.origin}${window.location.pathname}?checkout_canceled=true`;
      
      // Open Stripe Payment Link in new tab
      window.open(paymentLink, '_blank');
      toast.info('Checkout opened in new tab. Complete payment to upgrade your tier.');
    } else {
      toast.error('Payment link not configured for this tier');
    }
  };

  const currentTier = userProfile?.selectedTier;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-sm font-medium">Choose Your Tier</h3>
        <p className="text-xs text-muted-foreground">
          Start free and upgrade when you're ready for advanced features
        </p>
      </div>

      {!isConfigured && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Stripe checkout is not configured. Configure it in the Settings tab to enable paid tier upgrades.
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-3">
        {TIERS.map((tier) => {
          const isSelected = currentTier === tier.id;
          const isFree = tier.id === MembershipTier.free;
          const isPaid = !isFree;

          return (
            <Card key={tier.id} className={isSelected ? 'border-primary' : ''}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">{tier.name}</CardTitle>
                    <CardDescription className="text-lg font-bold mt-1">
                      {tier.price}<span className="text-xs font-normal">/month</span>
                    </CardDescription>
                  </div>
                  {isSelected && (
                    <Badge variant="default">Current</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <ul className="space-y-2">
                  {tier.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs">
                      <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                
                {isFree ? (
                  <Button
                    onClick={() => handleSelectTier(tier.id)}
                    disabled={isSelected || selectTier.isPending}
                    className="w-full"
                    variant={isSelected ? 'secondary' : 'default'}
                    size="sm"
                  >
                    {isSelected ? 'Selected' : 'Select Free Tier'}
                  </Button>
                ) : (
                  <div className="space-y-2">
                    {!isSelected && (
                      <Button
                        onClick={() => handleUpgrade(tier.id)}
                        disabled={!isConfigured}
                        className="w-full gap-2"
                        variant="default"
                        size="sm"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Upgrade to {tier.name}
                      </Button>
                    )}
                    {isSelected && (
                      <Button
                        disabled
                        className="w-full"
                        variant="secondary"
                        size="sm"
                      >
                        Current Tier
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
