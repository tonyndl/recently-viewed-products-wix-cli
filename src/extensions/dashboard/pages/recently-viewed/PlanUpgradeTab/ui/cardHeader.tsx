import { type FC } from "react";
import { SegmentedToggle, Text } from "@wix/design-system";
import { styles } from "./styles/cardHeader";

type Props = {
  plansLoading: boolean;
  hasYearlyOption: boolean;
  isYearly: boolean;
  onSetYearly: (value: boolean) => void;
};

/**
 * The Monthly/Yearly switch is the Calendly app's, exactly: a plain WDS
 * `SegmentedToggle`, medium, in a 240px slot, with no savings badge beside
 * "Yearly" (Tony, 2026-10-28). The theme draws it, so it matches every other
 * toggle on the page.
 */
const PricingCardHeader: FC<Props> = ({
  plansLoading,
  hasYearlyOption,
  isYearly,
  onSetYearly,
}) => (
  <div style={styles.header}>
    <div style={styles.titleSection}>
      <Text weight="bold">Plans & Pricing</Text>
      <Text size="small" secondary>
        Choose the plan that fits your needs.
      </Text>
    </div>

    {!plansLoading && hasYearlyOption && (
      <div style={styles.toggle}>
        <SegmentedToggle
          dataHook="billing-toggle"
          size="medium"
          selected={isYearly ? "yearly" : "monthly"}
          onClick={(_event, value) => onSetYearly(value === "yearly")}
        >
          <SegmentedToggle.Button value="monthly">
            Monthly
          </SegmentedToggle.Button>
          <SegmentedToggle.Button value="yearly">
            Yearly
          </SegmentedToggle.Button>
        </SegmentedToggle>
      </div>
    )}
  </div>
);

export default PricingCardHeader;
