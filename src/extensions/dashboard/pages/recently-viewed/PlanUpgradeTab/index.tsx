import { type FC, useState } from "react";
import { Box, Card, Loader } from "@wix/design-system";
import CurrentPlanCard from "../CurrentPlanCard";
import { styles } from "./styles";
import { buildPricingTiers } from "./utils";
import PricingCardHeader from "./ui/cardHeader";
import PricingTierCard from "./ui/pricingTierCard";

type Props = {
  isPremium: boolean;
  upgradeUrl: string | undefined;
  planPricing: PlanPricing | null;
  freeTrialAvailable?: boolean;
  onFreeTrial?: boolean;
  freeTrialDaysLeft?: number;
};

export const PlanUpgradeTab: FC<Props> = ({
  isPremium,
  upgradeUrl,
  planPricing,
  freeTrialAvailable,
  onFreeTrial,
  freeTrialDaysLeft,
}) => {
  // Opens on Yearly (decision 4); falls back to Monthly when no tier has a
  // yearly price, and the toggle is hidden in that case.
  const [yearlySelected, setYearlySelected] = useState(true);
  const plansLoading = planPricing === null;
  const pricingTiers = buildPricingTiers(planPricing);
  const resolvedUpgradeUrl = upgradeUrl ?? "";
  const currency = planPricing?.currency ?? "USD";
  const hasYearlyOption = pricingTiers.some((t) => t.yearlyPrice);
  const isYearly = yearlySelected && hasYearlyOption;
  const currentTier = pricingTiers.find((tier) => {
    const isFreeOrBasic = ["free", "basic"].includes(tier.name.toLowerCase());
    return isFreeOrBasic ? !isPremium : isPremium;
  });

  return (
    <Box marginTop="SP5" direction="vertical" gap="SP4">
      <div>
        <CurrentPlanCard
          isPremium={isPremium}
          currentTier={currentTier}
          upgradeUrl={resolvedUpgradeUrl}
          freeTrialAvailable={freeTrialAvailable}
          onFreeTrial={onFreeTrial}
          freeTrialDaysLeft={freeTrialDaysLeft}
        />
      </div>
      <div>
        <Card>
          <PricingCardHeader
            plansLoading={plansLoading}
            hasYearlyOption={hasYearlyOption}
            isYearly={isYearly}
            onSetYearly={setYearlySelected}
          />
          <Card.Divider />
          <Card.Content>
            {plansLoading ? (
              <Box align="center" padding="40px">
                <Loader size="small" />
              </Box>
            ) : (
              <div style={styles.plansGrid}>
                {pricingTiers.map((tier) => (
                  <PricingTierCard
                    key={tier.name}
                    tier={tier}
                    isPremium={isPremium}
                    isYearly={isYearly}
                    currency={currency}
                    resolvedUpgradeUrl={resolvedUpgradeUrl}
                    freeTrialAvailable={freeTrialAvailable}
                  />
                ))}
              </div>
            )}
          </Card.Content>
        </Card>
      </div>
    </Box>
  );
};

export default PlanUpgradeTab;
