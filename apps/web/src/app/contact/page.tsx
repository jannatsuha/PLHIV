import { ContactPageView } from "@/components/PageViews";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata(
  "en",
  "/contact",
  "যোগাযোগ ও ভুল সংশোধন",
  "Contact & Report Issue",
  "সাধারণ যোগাযোগ অথবা কোনো তথ্যে ভুল সংশোধনের জন্য ন্যূনতম তথ্যে বার্তা পাঠান।",
  "Send a general message or report outdated information with minimal data collection.",
);

export default function EnglishContactPage() {
  return <ContactPageView lang="en" />;
}
