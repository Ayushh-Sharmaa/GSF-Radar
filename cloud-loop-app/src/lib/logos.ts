/**
 * Unified provider/company/organizer logo resolver for Events, Jobs, Internships, and Programs.
 * Maps multi-word organization names to their official domain for high-res favicon/logo retrieval.
 */

const ORG_DOMAIN_MAP: Array<[RegExp, string]> = [
  [/google|gemini|deepmind|gcp/i, "google.com"],
  [/tata/i, "tata.com"],
  [/\bey\b|ernst/i, "ey.com"],
  [/whosthat360/i, "whosthat360.com"],
  [/gresbond|kajaria/i, "kajariaceramics.com"],
  [/loreal|l'oréal|l’oréal|women for worth|aspire for her/i, "loreal.com"],
  [/unstop/i, "unstop.com"],
  [/sbi\s*life/i, "sbilife.co.in"],
  [/mondelez|mondelēz/i, "mondelezinternational.com"],
  [/pepsi|pep\s*agro/i, "pepsico.com"],
  [/atlas\s*skilltech|atlas\s*university/i, "atlasuniversity.edu.in"],
  [/microsoft|azure/i, "microsoft.com"],
  [/aws|amazon/i, "aws.amazon.com"],
  [/github/i, "github.com"],
  [/meta|facebook/i, "meta.com"],
  [/ibm/i, "ibm.com"],
  [/oracle/i, "oracle.com"],
  [/nvidia/i, "nvidia.com"],
  [/adobe/i, "adobe.com"],
  [/salesforce/i, "salesforce.com"],
  [/cisco/i, "cisco.com"],
  [/intel/i, "intel.com"],
  [/qualcomm/i, "qualcomm.com"],
  [/atlassian/i, "atlassian.com"],
  [/postman/i, "postman.com"],
  [/figma/i, "figma.com"],
  [/vercel/i, "vercel.com"],
  [/supabase/i, "supabase.com"],
  [/flipkart/i, "flipkart.com"],
  [/razorpay/i, "razorpay.com"],
  [/zomato/i, "zomato.com"],
  [/swiggy/i, "swiggy.com"],
  [/phonepe/i, "phonepe.com"],
  [/paytm/i, "paytm.com"],
  [/infosys/i, "infosys.com"],
  [/\btcs\b/i, "tcs.com"],
  [/wipro/i, "wipro.com"],
  [/hcl/i, "hcltech.com"],
  [/accenture/i, "accenture.com"],
  [/deloitte/i, "deloitte.com"],
  [/kpmg/i, "kpmg.com"],
  [/pwc/i, "pwc.com"],
  [/jpmorgan|jp\s*morgan/i, "jpmorganchase.com"],
  [/goldman/i, "goldmansachs.com"],
  [/morgan\s*stanley/i, "morganstanley.com"],
  [/uber/i, "uber.com"],
  [/stripe/i, "stripe.com"],
  [/cloudflare/i, "cloudflare.com"],
  [/mongodb/i, "mongodb.com"],
  [/docker/i, "docker.com"],
  [/red\s*hat/i, "redhat.com"],
  [/linux\s*foundation/i, "linuxfoundation.org"],
  [/cncf/i, "cncf.io"],
  [/devfolio/i, "devfolio.co"],
  [/luma|founders connect|founders & creators/i, "luma.com"],
  [/wemakedevs/i, "wemakedevs.org"],
  [/nymble/i, "thenymble.com"],
  [/tech4hack|growth-loop/i, "growth-loop.in"],
  [/aethos/i, "aethos.eu.cc"],
  [/mlh|major league hacking/i, "mlh.io"],
  [/hugging\s*face/i, "huggingface.co"],
  [/openai/i, "openai.com"],
  [/anthropic/i, "anthropic.com"],
];

export function resolveProviderDomain(orgName: string, explicitDomain?: string): string {
  const trimmed = explicitDomain?.trim();
  if (trimmed && trimmed.includes(".")) {
    return trimmed;
  }

  for (const [pattern, domain] of ORG_DOMAIN_MAP) {
    if (pattern.test(orgName)) {
      return domain;
    }
  }

  const clean = orgName.toLowerCase().replace(/[^a-z0-9]/g, "");
  return `${clean || "google"}.com`;
}

export function getProviderLogoUrl(orgName: string, explicitDomain?: string): string {
  const domain = resolveProviderDomain(orgName, explicitDomain);
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
}
