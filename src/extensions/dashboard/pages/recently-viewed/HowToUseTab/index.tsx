import type { FC } from "react";
import {
  Accordion,
  accordionItemBuilder,
  Box,
  Button,
  Card,
  Cell,
  Heading,
  Layout,
  Text,
} from "@wix/design-system";
import * as Icons from "@wix/wix-ui-icons-common";
import { openRatePopup } from "../../../_shared/rate-popup";

const SUPPORT_EMAIL = "apps-support@prpl.io";

const STEPS = [
  'In the Editor, open Add Elements → App Widgets and add "Recently Viewed Products" to your page.',
  'Select the widget and click "Widget Settings" in its action bar to choose what shows when there are no items (Show Text or Hide Widget).',
  "Publish your site. As visitors browse product pages, their history is saved privately in their browser.",
  "The widget automatically shows each visitor the products they recently viewed.",
  'To remove the "Powered by PURPLE" watermark, click "Remove Watermark" in the action bar and upgrade to Premium.',
];

const FAQ = [
  {
    title: "What is the Recently Viewed Store Product app used for?",
    answer:
      "This app creates a dedicated section on your website that displays items a customer has previously looked at during their session. It helps visitors quickly navigate back to products they are interested in without needing to search through your entire catalog again. By providing this shortcut, you make the shopping experience more efficient and user-friendly for your customers.",
  },
  {
    title: "How can this app help improve conversions on my website?",
    answer:
      "The app increases sales by keeping your products visible to shoppers as they continue to browse different pages. When a customer sees a reminder of an item they liked, they are significantly more likely to return to that product and add it to their cart. This consistent visibility reduces the steps needed to complete a purchase, which directly boosts your store's conversion rates.",
  },
  {
    title: "Does using this app help build customer confidence and trust?",
    answer:
      "Yes. Implementing a recently viewed section creates a professional shopping environment similar to major global retailers, which helps your brand appear more established. When your website remembers a visitor's interests, it shows that you value their time and are providing a personalized shopping experience. This level of attention to detail helps build long-term trust with your audience.",
  },
  {
    title: "Can I match the app appearance to my brand identity?",
    answer:
      "Yes. You have full control over the visual style of the widget to ensure it blends naturally with your store's design. In the app settings, you can adjust colors, fonts, and layout options to match your existing branding perfectly. Maintaining a consistent look across your site helps maintain a professional image and strengthens your brand recognition.",
  },
  {
    title:
      "Why is displaying recently viewed products important for business growth?",
    answer:
      "It is important because it encourages repeat engagement and helps increase the average order value of your customers. By making it easy for users to find and compare products they have already considered, you maximize the potential of every visitor who lands on your site. This simple feature helps you grow your business by turning casual browsers into returning buyers.",
  },
  {
    title: "How do I install and set up the app on my Wix site?",
    answer:
      "You can install the app by finding it in the Wix App Market and clicking the Add to Site button. Once it is added, you will need to open the Wix Editor, locate the app widget, and access the settings menu to enable its features. After you have configured the display to your liking, you must publish your website for the changes to become visible to your visitors.",
  },
  {
    title: "Can I place the widget anywhere on my website?",
    answer:
      "Yes. You can move the recently viewed section to any location on your site by dragging and dropping the element within the Wix Editor. Many store owners prefer to place it at the bottom of product pages or on the shopping cart page to serve as a helpful reminder. You should experiment with different placements to see where it best serves your customers' needs.",
  },
  {
    title: "Is the widget mobile-friendly for shoppers on phones?",
    answer:
      "Yes. The widget is fully responsive and automatically optimizes its layout to fit mobile devices and tablets perfectly. You can check how the section appears on smaller screens by switching to the Mobile View inside your Wix Editor. This ensures that your customers have a high-quality browsing experience regardless of the device they are using to shop.",
  },
  {
    title: "Why is the widget not appearing on my live site?",
    answer:
      "This typically happens if you have not clicked the Publish button in the Wix Editor after adding the app to your page. Additionally, the widget may not appear if you are viewing the site as a new visitor who has not yet looked at any products. You can test the feature by browsing a few of your store items yourself to see the list populate in real time.",
  },
  {
    title: "How do I manage the customization settings for the app?",
    answer:
      "You can manage all settings by clicking on the widget inside the Wix Editor and selecting the Settings button that appears above it. From there, you can change the number of products shown, edit the section title, and update the button styles. Always remember to save your changes and publish your website to ensure the live version of your store is updated.",
  },
];

// GuideJar interactive guide. type=1 embeds use a standard ~54.07% aspect ratio
// (matching the wix-cli-howto-faq skill / guidejar-integration.md references);
// the +32px reserves space for the controls bar.
const GUIDEJAR_EMBED_URL =
  "https://www.guidejar.com/embed/6227d480-bf06-4cb9-bea8-b57667b4061d?type=1&controls=on&skipIntro=false";

export const HowToUseTab: FC = () => (
  <Layout>
    <Cell span={12}>
      <Card>
        <Card.Header
          title="Interactive guide"
          subtitle="Follow along step by step"
        />
        <Card.Divider />
        <Card.Content>
          <div
            style={{
              position: "relative",
              height: 0,
              width: "100%",
              overflow: "hidden",
              zIndex: 0,
              borderRadius: "6px",
              boxSizing: "border-box",
              paddingBottom: "calc(54.06666667% + 32px)",
            }}
          >
            <iframe
              src={GUIDEJAR_EMBED_URL}
              width="100%"
              height="100%"
              style={{ position: "absolute", inset: 0 }}
              allowFullScreen
              frameBorder="0"
              title="Interactive Guide"
            />
          </div>
        </Card.Content>
      </Card>
    </Cell>

    <Cell span={12}>
      <Card>
        <Card.Header title="How it works" />
        <Card.Divider />
        <Card.Content>
          <Box direction="vertical" gap="16px">
            {STEPS.map((step, i) => (
              <Box key={i} gap="10px" verticalAlign="top">
                <Text weight="bold" size="small">
                  {i + 1}.
                </Text>
                <Text size="small">{step}</Text>
              </Box>
            ))}
          </Box>
        </Card.Content>
      </Card>
    </Cell>

    <Cell span={12}>
      <Card>
        <Card.Header title="Frequently asked questions" />
        <Card.Divider />
        <Card.Content>
          <Accordion
            multiple
            items={FAQ.map((item) =>
              accordionItemBuilder({
                title: item.title,
                children: (
                  <Text size="small" secondary>
                    {item.answer}
                  </Text>
                ),
              }),
            )}
          />
        </Card.Content>
      </Card>
    </Cell>

    <Cell span={12}>
      <Card>
        <Card.Content>
          <Box verticalAlign="middle" gap="12px">
            <Icons.ChatFilled />
            <Box flex="1" direction="vertical">
              <Text weight="bold">Need help?</Text>
              <Text size="small" secondary>
                We usually reply within one business day.
              </Text>
            </Box>
            <Button
              as="a"
              href={`mailto:${SUPPORT_EMAIL}`}
              prefixIcon={<Icons.Email />}
              skin="dark"
              priority="secondary"
            >
              {SUPPORT_EMAIL}
            </Button>
          </Box>
        </Card.Content>
      </Card>
    </Cell>
  </Layout>
);
