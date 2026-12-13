import { useState, type FC } from "react";
import { Box, Card, Text, TextButton } from "@wix/design-system";
import * as Icons from "@wix/wix-ui-icons-common";
import { pickCrossSellApps } from "./more-apps-catalog";
import { trackMoreAppClick } from "./track-more-app";
import { AppCard } from "./ui/appCard";
import purpleLogoImg from "./assets/purple-logo.png";

const PURPLE_DEVELOPER_URL = "https://www.wix.com/app-market/developer/purple";

const toUrl = (asset: string | { src?: string }): string =>
  typeof asset === "string" ? asset : (asset?.src ?? "");

export const MoreAppsByUs: FC = () => {
  // Pick a fresh (shuffled, category-weighted) set of apps per mount.
  const [apps] = useState(() => pickCrossSellApps());

  return (
    <Card>
      <Card.Header
        title="More apps by us"
        suffix={
          <TextButton
            size="small"
            as="a"
            href={PURPLE_DEVELOPER_URL}
            target="_blank"
            rel="noopener noreferrer"
            suffixIcon={<Icons.ExternalLinkSmall />}
            onClick={() => {
              void trackMoreAppClick("Explore more");
            }}
          >
            Explore more apps
          </TextButton>
        }
      />
      <Card.Divider />
      <Card.Content>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: 8,
          }}
        >
          {apps.map((app) => (
            <AppCard key={app.id} app={app} />
          ))}
        </div>
      </Card.Content>
      <Card.Divider />
      <Card.Content>
        <Box direction="horizontal" align="right" verticalAlign="middle">
          <Box direction="horizontal" verticalAlign="middle" gap="8px">
            <Text size="tiny" secondary>
              Powered by
            </Text>
            <img
              src={toUrl(purpleLogoImg)}
              alt="PURPLE"
              style={{ height: 18, display: "block" }}
            />
          </Box>
        </Box>
      </Card.Content>
    </Card>
  );
};
